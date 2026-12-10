#!/usr/bin/env node
/* Tanımsız isim denetimi (Mr. Anduv! ortak, 10 Aralık 2026)
   Neden: 8 Aralık 2026'da Malazgirt'te KERVAN_AT tanımı silindi; 1923 bölümün 696'sı ReferenceError ile
   açılmadı. `node --check` bunu görmez, çünkü söz dizimi doğrudur; hata yalnız o kod çalışınca çıkar.
   Bu denetim oyunun BÜTÜN betiklerini (ayrı .js dosyaları + HTML içindeki <script>) birlikte okur, her
   dosyanın üst düzey tanımlarını ortak alan sayar ve hiçbir yerde tanımlanmamış bir isim kullanılıyorsa
   derlemeyi durdurur. Hangi bölümde çalışacağına bakmaz: kod yolu hiç oynanmasa da yakalar.
   Kullanım: node tanimsiz-denetimi.cjs <www klasörü> [--izin AD,AD]   Çıkış 0 = temiz, 1 = tanımsız isim var. */
const fs = require('fs'), path = require('path');
const { Linter } = require('eslint');
const espree = require('espree');
const globals = require('globals');

const kok = path.resolve(process.argv[2] || 'www');
const izinIdx = process.argv.indexOf('--izin');
const izin = new Set(izinIdx > 0 ? process.argv[izinIdx + 1].split(',') : []);
const ATLA = /(^|\/)(node_modules|lib|libs|vendor|three|cordova|capacitor|plugins|Build|build|dist)(\/|$)|\.min\.js$|(^|\/)(cordova|cordova_plugins|native-bridge)\.js$|three\.module|\.framework\.js$|\.loader\.js$|\.wasm/i;

function dosyalar(d, out = []) {
  for (const a of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, a.name), r = path.relative(kok, p);
    if (a.isDirectory()) { if (!ATLA.test(r + '/')) dosyalar(p, out); }
    else if (/\.(js|mjs|html)$/.test(a.name) && !ATLA.test(r) && fs.statSync(p).size < 4e6) out.push(p);
  }
  return out;
}

// Her parça: {ad, kod, modul, satirFark}
const parcalar = [];
for (const f of dosyalar(kok)) {
  const t = fs.readFileSync(f, 'utf8'), r = path.relative(kok, f);
  if (f.endsWith('.html')) {
    const rx = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi; let m;
    while ((m = rx.exec(t))) {
      const att = m[1];
      if (/\bsrc\s*=/.test(att) || /type\s*=\s*["']?(application\/json|text\/template|importmap|application\/ld\+json|x-shader)/i.test(att)) continue;
      const satir = t.slice(0, m.index + m[0].indexOf('>') + 1).split('\n').length - 1;
      parcalar.push({ ad: r, kod: m[2], modul: /type\s*=\s*["']?module/i.test(att), satirFark: satir });
    }
  } else parcalar.push({ ad: r, kod: t, modul: /^\s*(import|export)\s/m.test(t) || f.endsWith('.mjs'), satirFark: 0 });
}

// Yüklenmeyen klasik .js dosyaları (ör. derlemede index.html'e gömülen parça: Tulpar/Gökalp gorsel.js) atlanır:
// bir .js, ağaçtaki başka bir dosyada adıyla anılmıyorsa sayfaya girmiyordur.
{ const tumMetin = dosyalar(kok).map(f => fs.readFileSync(f, 'utf8')).join('\n');
  for (let i = parcalar.length - 1; i >= 0; i--) { const p = parcalar[i];
    if (p.ad.endsWith('.html') || p.modul) continue;
    const ad = path.basename(p.ad); if (!tumMetin.includes(ad.replace(/\.js$/, '')) ) parcalar.splice(i, 1);
    else if (!new RegExp('["\'/]' + ad.replace(/[.]/g, '\\.') + '(["\'?#]|$)').test(tumMetin.split(p.kod).join(''))) parcalar.splice(i, 1); } }

// 1. geçiş: klasik betiklerin üst düzey tanımları ve window./self./globalThis. atamaları ortak alandır
const ortak = new Set();
const ekle = n => n && ortak.add(n);
function desen(p) {
  if (!p) return;
  if (p.type === 'Identifier') ekle(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach(q => desen(q.value || q.argument));
  else if (p.type === 'ArrayPattern') p.elements.forEach(desen);
  else if (p.type === 'RestElement') desen(p.argument);
  else if (p.type === 'AssignmentPattern') desen(p.left);
}
function gez(n, f) { if (!n || typeof n.type !== 'string') return; f(n); for (const k in n) { const v = n[k]; if (k === 'parent') continue; if (Array.isArray(v)) v.forEach(x => x && typeof x.type === 'string' && gez(x, f)); else if (v && typeof v.type === 'string') gez(v, f); } }
const ayrisma = [];
for (const p of parcalar) {
  let ast;
  try { ast = espree.parse(p.kod, { ecmaVersion: 'latest', sourceType: p.modul ? 'module' : 'script', loc: true }); }
  catch (e) { ayrisma.push(`${p.ad}:${(e.lineNumber || 0) + p.satirFark}: söz dizimi: ${e.message}`); p.bozuk = true; continue; }
  if (!p.modul) for (const s of ast.body) {
    if (s.type === 'VariableDeclaration') s.declarations.forEach(d => desen(d.id));
    else if (s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration') ekle(s.id && s.id.name);
  }
  gez(ast, n => {
    if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed &&
        n.left.object.type === 'Identifier' && /^(window|self|globalThis|W|w|g|root)$/.test(n.left.object.name)) ekle(n.left.property.name);
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Object' &&
        n.callee.property.name === 'defineProperty' && n.arguments[0] && /^(window|globalThis|self)$/.test(n.arguments[0].name) &&
        n.arguments[1] && n.arguments[1].type === 'Literal') ekle(n.arguments[1].value);
  });
}

// 2. geçiş: tanımsız isim
const bilinen = Object.assign({}, globals.browser, globals.es2024, globals.serviceworker,
  { Capacitor: 'readonly', CdvPurchase: 'readonly', cordova: 'readonly', THREE: 'readonly', Phaser: 'readonly', PIXI: 'readonly',
    webkitAudioContext: 'readonly', module: 'readonly', exports: 'readonly', webkitSpeechRecognition: 'readonly', claude: 'readonly', XRWebGLBinding: 'readonly', XRRigidTransform: 'readonly' });
for (const n of ortak) bilinen[n] = 'writable';
for (const n of izin) bilinen[n] = 'readonly';
const linter = new Linter();
const bulgu = [...ayrisma];
for (const p of parcalar) {
  if (p.bozuk) continue;
  // aynı dosyada `typeof X` ile varlığı sınanan isim koşullu kullanılıyordur (ör. Howler, module): alarm değil
  const korunan = {}; let ast2; try { ast2 = espree.parse(p.kod, { ecmaVersion: 'latest', sourceType: p.modul ? 'module' : 'script' }); } catch (e) {}
  if (ast2) gez(ast2, n => { if (n.type === 'UnaryExpression' && n.operator === 'typeof' && n.argument.type === 'Identifier') korunan[n.argument.name] = 'readonly';
    if (n.type === 'MemberExpression' && !n.computed && n.object.type === 'Identifier' && /^(window|W|globalThis|self)$/.test(n.object.name) && n.property.type === 'Identifier') korunan[n.property.name] = 'readonly'; });
  const m = linter.verify(p.kod, [{ languageOptions: { ecmaVersion: 'latest', sourceType: p.modul ? 'module' : 'script', globals: Object.assign({}, bilinen, korunan) }, rules: { 'no-undef': ['error', { typeof: false }] } }]);
  for (const x of m) bulgu.push(`${p.ad}:${x.line + p.satirFark}: ${x.message.replace("is not defined.", "tanımlı değil")}`);
}
const tekil = [...new Set(bulgu)];
tekil.slice(0, 40).forEach(b => console.log('  ' + b));
console.log(`tanımsız isim denetimi: ${parcalar.length} betik, ${tekil.length} sorun`);
process.exit(tekil.length ? 1 : 0);
