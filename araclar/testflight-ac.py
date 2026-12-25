#!/usr/bin/env python3
"""TestFlight: son derlemeyi bekle, dış test grubunu kur, testçileri ekle, derlemeyi ver, Beta incelemesine gönder."""
import os, time, jwt, requests
from test_ekibi import ekip, gizle
B='https://api.appstoreconnect.apple.com/v1'
GRUP='Mr. Anduv! Testçileri'
def H():
    t=jwt.encode({'iss':os.environ['ASC_ISSUER_ID'],'iat':int(time.time()),'exp':int(time.time())+900,'aud':'appstoreconnect-v1'},os.environ['P8'],algorithm='ES256',headers={'kid':os.environ['ASC_KEY_ID'],'typ':'JWT'})
    return {'Authorization':'Bearer '+t,'Content-Type':'application/json'}
def get(p,**q):
    r=requests.get(B+p,headers=H(),params=q); r.raise_for_status(); return r.json()
def ekip_get(p):
    r=requests.get(B[:-3]+p,headers=H()); return r.json() if r.ok else None
def post(p,body):
    r=requests.post(B+p,headers=H(),json=body)
    if r.status_code>=400: print('!',p,r.status_code,gizle(r.text[:600]))
    return r
def patch(p,body):
    r=requests.patch(B+p,headers=H(),json=body)
    if r.status_code>=400: print('!',p,r.status_code,gizle(r.text[:600]))
    return r
APP=os.environ.get('APP_ID') or ''
if not APP:
    d=get('/apps',**{'filter[bundleId]':os.environ['BUNDLE_ID']})['data']
    if not d: raise SystemExit('App Store Connect kaydı yok: '+os.environ['BUNDLE_ID']+' için Uygulamalar → + Yeni Uygulama açılmalı')
    APP=d[0]['id']
print('uygulama',APP)
# 1) son derleme işlensin
build=None
MIN=int(os.environ.get('MIN_BUILD') or (open('store/DERLEME').read().strip() if os.path.exists('store/DERLEME') else 0) or 0)
print('beklenen derleme no ≥',MIN)
for i in range(70):
    d=get('/builds',**{'filter[app]':APP,'sort':'-uploadedDate','limit':1})['data']
    if d and int(d[0]['attributes']['version'])<MIN: print('derleme',MIN,'henüz görünmüyor'); time.sleep(60); continue
    if d:
        st=d[0]['attributes']['processingState']; print('derleme',d[0]['attributes']['version'],st)
        if st=='VALID': build=d[0]; break
        if st in ('FAILED','INVALID'): raise SystemExit('Derleme işlenemedi: '+st)
    time.sleep(60)
if not build: raise SystemExit('Derleme 70 dakikada işlenmedi')
bid=build['id']
# 2) ihracat uyumu (şifreleme yok)
if build['attributes'].get('usesNonExemptEncryption') is None:
    patch(f'/builds/{bid}',{'data':{'type':'builds','id':bid,'attributes':{'usesNonExemptEncryption':False}}})
# 3) test bilgileri (Malazgirt'ten iletişim bilgisi kopyala)
src=get('/apps',**{'filter[bundleId]':os.environ['KAYNAK_BUNDLE']})['data']
if src:
    try:
        sd=get(f"/apps/{src[0]['id']}/betaAppReviewDetail")['data']['attributes']
        md=get(f'/apps/{APP}/betaAppReviewDetail')['data']
        at={k:sd.get(k) for k in ('contactFirstName','contactLastName','contactPhone','contactEmail')}
        at.update({'demoAccountRequired':False,'notes':'Kalori, su, adım, egzersiz, kilo ve sağlık takibi. Hesap/giriş yok; veriler cihazda tutulur. İlk ekranda dil, sonra Serbest Mod (ücretsiz) ya da Program Modu (Tam Sürüm). Kamera yalnız öğün fotoğrafı için kullanılır.'})
        patch(f"/betaAppReviewDetails/{md['id']}",{'data':{'type':'betaAppReviewDetails','id':md['id'],'attributes':at}})
    except Exception as e: print('iletişim kopyalanamadı:',e)
    try:
        sl=get(f"/apps/{src[0]['id']}/betaAppLocalizations")['data']
        ml={x['attributes']['locale']:x for x in get(f'/apps/{APP}/betaAppLocalizations')['data']}
        for s in sl:
            loc=s['attributes']['locale']; a={'feedbackEmail':s['attributes'].get('feedbackEmail'),'description':'Denge: kalori, besin değeri, su, adım ve kilo takibi.'}
            if loc in ml: patch(f"/betaAppLocalizations/{ml[loc]['id']}",{'data':{'type':'betaAppLocalizations','id':ml[loc]['id'],'attributes':a}})
            else: post('/betaAppLocalizations',{'data':{'type':'betaAppLocalizations','attributes':dict(a,locale=loc),'relationships':{'app':{'data':{'type':'apps','id':APP}}}}})
    except Exception as e: print('yerelleştirme kopyalanamadı:',e)
# 4) "Neyi test etmeli"
for loc,txt in [('tr','İlk test sürümü. Lütfen deneyin: dil seçimi, Serbest Mod, öğün ekleme (besin arama, fotoğraflı öğün, elle giriş), su, adım ve egzersiz, kilo grafiği, Program kurulumu, sağlık ölçümleri, diyet listesi, Devam ile gün raporu, Ayarlar (paylaş, puan, bize yaz, verilerimi sil). Menü sekmeleri arasında gezinirken menünün yerinde kaldığını kontrol edin.'),('en-US','First test build. Please try: language choice, Free Mode, adding meals (food search, meal photo, manual), water, steps and workouts, weight chart, Program setup, health logs, diet plan, Continue day report and Settings.')]:
    ex=[x for x in get(f'/builds/{bid}/betaBuildLocalizations')['data'] if x['attributes']['locale']==loc]
    if ex: patch(f"/betaBuildLocalizations/{ex[0]['id']}",{'data':{'type':'betaBuildLocalizations','id':ex[0]['id'],'attributes':{'whatsNew':txt}}})
    else: post('/betaBuildLocalizations',{'data':{'type':'betaBuildLocalizations','attributes':{'locale':loc,'whatsNew':txt},'relationships':{'build':{'data':{'type':'builds','id':bid}}}}})
# 5) dış grup
g=[x for x in get(f'/apps/{APP}/betaGroups')['data'] if x['attributes']['name']==GRUP]
if g: gid=g[0]['id']
else:
    r=post('/betaGroups',{'data':{'type':'betaGroups','attributes':{'name':GRUP,'publicLinkEnabled':False},'relationships':{'app':{'data':{'type':'apps','id':APP}}}}}); r.raise_for_status(); gid=r.json()['data']['id']
print('grup',gid)
# 6) testçiler
var={t['attributes']['email'].lower() for t in get(f'/betaGroups/{gid}/betaTesters',limit=200)['data']}
EKIP,IC_EKIP=ekip(ekip_get)
zaten=0
for e in EKIP:
    if e in var: zaten+=1; continue
    r=post('/betaTesters',{'data':{'type':'betaTesters','attributes':{'email':e},'relationships':{'betaGroups':{'data':[{'type':'betaGroups','id':gid}]}}}})
    print('testçi eklendi',r.status_code)
print('✓ zaten grupta:',zaten)
# 7) derlemeyi gruba ver + incelemeye gönder
post(f'/betaGroups/{gid}/relationships/builds',{'data':[{'type':'builds','id':bid}]})
r=post('/betaAppReviewSubmissions',{'data':{'type':'betaAppReviewSubmissions','relationships':{'build':{'data':{'type':'builds','id':bid}}}}})
print('beta incelemesi',r.status_code)
print('✓ Bitti: derleme',build['attributes']['version'],'→',GRUP)
