// Sağlık verisi denemesi: telefondan okunan ham değerler, Sağlık / Health Connect ile karşılaştırmak için.
// Hiçbir değer Denge kayıtlarına yazılmaz, gönderilmez. "Kopyala" yalnız dokununca panoya yazar.
import { gunlereCevir, kapsam, ornekHam } from './saglik.js';

const kap = window.Capacitor, telefonda = !!kap?.isNativePlatform?.();
const Saglik = telefonda ? (kap.Plugins?.Saglik ?? kap.registerPlugin?.('Saglik')) : null;
const iPhone = kap?.getPlatform?.() === 'ios';
const T = {
  tr: { bagla: ['Sağlık verini bağla', 'Adım, tempolu dakika, kat, uyku ve kuvvet çalışması okunur. Veri bu telefonda kalır.', 'Bağla'],
    oku: 'Okunuyor…', hazir: ['Son 7 gün', iPhone ? 'Bu değerleri Sağlık uygulamasındakilerle karşılaştır. Denge kayıtların değişmez.' : 'Bu değerleri Health Connect’teki kayıtlarla karşılaştır. Denge kayıtların değişmez.', 'Yenile', 'Değerleri kopyala'], kopya: 'Kopyalandı', kopyaYok: 'Kopyalanamadı',
    bos: ['Veri gelmedi', iPhone ? 'Kayıt yok ya da izin kapalı. Ayarlar › Uygulamalar › Sağlık › Veri Erişimi ve Aygıtlar › Denge yolundan izinleri aç, sonra yenile.' : 'Kayıt yok ya da izin kapalı. Telefon adımı ilk izinden sonra saymaya başlar; biraz yürü, sonra yenile.', 'Yenile', 'Health Connect’i aç'],
    kur: ['Health Connect gerekli', 'Bu telefonda Health Connect kurulu ya da güncel değil. Play’den kur, sonra buraya dön.', 'Play’de aç', 'Yenile'],
    yok: ['Bu cihazda sağlık verisi yok', 'Telefonun sağlık verisi okumayı desteklemiyor.', 'Yenile'], kilit: ['Telefon kilitliydi', 'Sağlık verisi kilitliyken okunamaz.', 'Yenile'], hata: ['Okunamadı', '', 'Yenile'],
    sutun: ['Gün', 'Adım', 'Dakika', 'Kat', 'Uyku', 'Kuvvet'], bugun: 'bugün', var: 'Var', yokk: 'Yok', kapsam: 'Son 28 günde veri gelen gün', kap: { adim: 'Adım', dk: 'Tempolu dakika', kat: 'Çıkılan kat', uyku: 'Uyku', guc: 'Kuvvet çalışması' },
    ornek: 'Tarayıcıda açıldığı için örnek değerler gösteriliyor.' },
  en: { bagla: ['Connect your health data', 'Steps, brisk minutes, floors, sleep and strength sessions are read. Data stays on this phone.', 'Connect'],
    oku: 'Reading…', hazir: ['Last 7 days', iPhone ? 'Compare these values with the Health app. Your Denge records do not change.' : 'Compare these values with the records in Health Connect. Your Denge records do not change.', 'Refresh', 'Copy values'], kopya: 'Copied', kopyaYok: 'Could not copy',
    bos: ['No data arrived', iPhone ? 'There are no records or access is off. Turn access on in Settings › Apps › Health › Data Access & Devices › Denge, then refresh.' : 'There are no records or access is off. The phone starts counting steps after the first permission; walk a little, then refresh.', 'Refresh', 'Open Health Connect'],
    kur: ['Health Connect is needed', 'Health Connect is missing or out of date on this phone. Install it from Play, then come back.', 'Open in Play', 'Refresh'],
    yok: ['No health data on this device', 'Your phone does not support reading health data.', 'Refresh'], kilit: ['The phone was locked', 'Health data cannot be read while locked.', 'Refresh'], hata: ['Could not read', '', 'Refresh'],
    sutun: ['Day', 'Steps', 'Min', 'Floors', 'Sleep', 'Gym'], bugun: 'today', var: 'Yes', yokk: 'No', kapsam: 'Days with data in the last 28', kap: { adim: 'Steps', dk: 'Brisk minutes', kat: 'Floors climbed', uyku: 'Sleep', guc: 'Strength sessions' },
    ornek: 'Sample values are shown because this is open in a browser.' }
};
let kutu = null, dil = 'tr', gunler = [], durumAdi = '', okunuyor = false;
const acik = () => !!kutu?.isConnected;
const yerel = () => (dil === 'tr' ? 'tr-TR' : 'en-GB');
const sayi = v => (v == null ? '–' : Math.round(v).toLocaleString(yerel()));
const sure = v => { if (v == null) return '–'; const d = Math.round(v * 60); return `${d / 60 | 0}:${String(d % 60).padStart(2, '0')}`; };
const saat = v => { const d = Math.round(v * 60) % 1440; return `${String(d / 60 | 0).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`; };
const oge = (ad, yazi, sinif) => { const e = document.createElement(ad); if (yazi != null) e.textContent = yazi; if (sinif) e.className = sinif; return e; };

function kart(ad, bir, iki, ek, veri = false) {
  durumAdi = ad; if (!acik()) return;
  const [b, y, d1, d2] = T[dil][ad], bas = oge('h3', b), dugme = oge('button', d1, 'btn g'), sira = oge('div', null, 'row');
  bas.id = 'sgBaslik'; bas.style.margin = '0 0 4px'; dugme.id = 'sgBir'; dugme.style.minHeight = '44px'; dugme.onclick = bir; sira.append(dugme);
  if (iki) { const i = oge('button', d2, 'btn'); i.id = 'sgIki'; i.style.minHeight = '44px'; i.onclick = iki; sira.append(i); }
  const p = oge('p', ek ?? y); p.style.cssText = 'margin:0 0 10px;font-size:14px;line-height:1.45';
  kutu.replaceChildren(bas, p, sira, ...(veri ? tablolar() : []));
}
function tablolar() {
  const t = T[dil], tb = oge('table', null, 'fm'), bas = oge('tr'); tb.id = 'sgTablo'; tb.style.cssText = 'width:100%;margin-top:12px;font-size:14px';
  t.sutun.forEach((s, i) => { const h = oge('th', s); h.scope = 'col'; if (i) h.style.textAlign = 'right'; bas.append(h); }); tb.append(bas);
  for (const g of gunler.slice(-7).reverse()) {
    const [y, a, d] = g.gun.split('-').map(Number), r = oge('tr'), alt = s => { const k = oge('div', s, 'muted'); k.style.fontSize = '12px'; return k; };
    const gun = oge('td', new Date(y, a - 1, d).toLocaleDateString(yerel(), { day: 'numeric', month: 'short' })); gun.style.whiteSpace = 'nowrap'; if (g.bugun) gun.append(alt(t.bugun));
    const uyku = oge('td', sure(g.uyku), 'num'); if (g.yatis != null) uyku.append(alt(saat(g.yatis)));
    r.append(gun, oge('td', sayi(g.adim), 'num'), oge('td', sayi(g.dk), 'num'), oge('td', sayi(g.kat), 'num'), uyku, oge('td', g.guc == null ? '–' : g.guc ? t.var : t.yokk, 'num')); tb.append(r);
  }
  const k = kapsam(gunler.filter(g => !g.bugun)), l = oge('table', null, 'fm'); l.style.cssText = 'width:100%;font-size:14px';
  for (const a in t.kap) { const r = oge('tr'); r.append(oge('td', t.kap[a]), oge('td', `${k[a]} / 28`, 'num')); l.append(r); }
  const h = oge('h3', t.kapsam); h.style.margin = '14px 0 4px';
  return [tb, h, l];
}
async function kopyala() {
  const m = ['gun\tadim\tdk\tdkKaynak\tkat\tuyku\tyatis\tuykuKaynak\tguc', ...gunler.slice(-7).map(g => [g.gun, g.adim, g.dk, g.dkKaynak, g.kat, g.uyku, g.yatis, g.uykuKaynak, g.guc].map(v => v ?? '-').join('\t'))].join('\n');
  let ok = true; try { await navigator.clipboard.writeText(m); } catch { ok = false; }
  const i = document.getElementById('sgIki'); if (i) i.textContent = T[dil][ok ? 'kopya' : 'kopyaYok'];
}
async function oku() {
  if (okunuyor) return; okunuyor = true;
  const d = document.getElementById('sgBir'); if (d) { d.disabled = true; d.textContent = T[dil].oku; } else if (acik()) kutu.textContent = T[dil].oku;
  try {
    gunler = gunlereCevir(Saglik ? await Saglik.oku({ gun: 29 }) : ornekHam());
    if (Object.values(kapsam(gunler)).some(Boolean)) kart('hazir', oku, kopyala, Saglik ? undefined : T[dil].ornek, true);
    else kart('bos', oku, iPhone ? null : () => Saglik.ayarlariAc());
  } catch (e) { if (e.code === 'KILITLI') kart('kilit', oku); else kart('hata', oku, null, String(e.message || e)); }
  finally { okunuyor = false; }
}
async function bak(d) {
  try {
    d ??= Saglik ? await Saglik.durum() : { durum: 'soruldu' };
    if (d.durum === 'kur') kart('kur', () => Saglik.ayarlariAc(), () => bak());
    else if (d.durum === 'yok') kart('yok', () => bak());
    else if (d.durum === 'sorulmadi') kart('bagla', bagla);
    else await oku();
  } catch (e) { kart('hata', () => bak(), null, String(e.message || e)); }
}
async function bagla() {
  try { const d = await Saglik.izinIste(); if (d.durum === 'sorulmadi') await oku(); else await bak(d); }
  catch (e) { kart('hata', bagla, null, String(e.message || e)); }
}
export function ac(hedef, seciliDil) { kutu = hedef; dil = seciliDil === 'en' ? 'en' : 'tr'; return bak(); }
// Ayarlardan ya da Play'den dönünce pencere açıksa tazelenir
document.addEventListener('visibilitychange', () => { if (!document.hidden && acik() && Saglik && ['hazir', 'bos', 'kur', 'kilit'].includes(durumAdi)) bak(); });
