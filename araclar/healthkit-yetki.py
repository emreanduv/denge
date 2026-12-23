#!/usr/bin/env python3
"""App ID'de HealthKit yeteneğini açar; zaten açıksa dokunmaz. Kullanım: healthkit-yetki.py <bundle>"""
import os, sys, time
import jwt, requests

API = 'https://api.appstoreconnect.apple.com/v1'
an = int(time.time())
jeton = jwt.encode({'iss': os.environ['ASC_ISSUER_ID'], 'iat': an, 'exp': an + 600, 'aud': 'appstoreconnect-v1'},
                   os.environ['P8'], algorithm='ES256', headers={'kid': os.environ['ASC_KEY_ID'], 'typ': 'JWT'})
B = {'Authorization': 'Bearer ' + jeton}
bundle = sys.argv[1]

def iste(yontem, yol, **k):
    r = requests.request(yontem, API + yol, headers=B, timeout=60, **k)
    if r.status_code >= 400:
        sys.exit(f'::error::{yol} {r.status_code} {r.text[:400]}')
    return r.json()

kimlik = [d for d in iste('GET', '/bundleIds', params={'filter[identifier]': bundle})['data'] if d['attributes']['identifier'] == bundle]
if not kimlik:
    sys.exit(f'::error::Bundle ID kayıtlı değil: {bundle}')
bid = kimlik[0]['id']
var = [y['attributes']['capabilityType'] for y in iste('GET', f'/bundleIds/{bid}/bundleIdCapabilities')['data']]
if 'HEALTHKIT' in var:
    print('✓ HealthKit zaten açık')
else:
    iste('POST', '/bundleIdCapabilities', json={'data': {'type': 'bundleIdCapabilities', 'attributes': {'capabilityType': 'HEALTHKIT'},
         'relationships': {'bundleId': {'data': {'type': 'bundleIds', 'id': bid}}}}})
    print('✓ HealthKit açıldı')
