// Sağlık verisinin ortak hesabı: iPhone ve Android'den gelen ham kayıt -> gün başına tek satır.
// Bilinmeyen değer 0 değil null'dur. Telefona özgü hiçbir şey burada yoktur; test/saglik.test.js ile sınanır.

const DK = 60000, SA = 60 * DK;
const p2 = n => String(n).padStart(2, '0');
export const gunAnahtari = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const tarih = (g, saat = 0, fark = 0) => { const [y, a, d] = g.split('-').map(Number); return new Date(y, a - 1, d + fark, saat); };

/** Çakışan aralıkları birleştirir: telefon ve saat aynı geceyi iki kez saymaz. */
export function birlestir(aralik) {
  const r = [];
  for (const a of aralik.filter(x => x.bit > x.bas).sort((x, y) => x.bas - y.bas)) {
    const son = r[r.length - 1];
    if (son && a.bas <= son.bit) son.bit = Math.max(son.bit, a.bit);
    else r.push({ bas: a.bas, bit: a.bit });
  }
  return r;
}

/** Bir günün uykusu: önceki akşam 18.00 ile o gün 18.00 arasında biten uyku, uyanılan güne yazılır. */
export function gununUykusu(kayit, gun) {
  const alt = tarih(gun, 18, -1).getTime(), ust = tarih(gun, 18).getTime();
  const pencere = tur => birlestir(kayit.filter(k => k.tur === tur)).filter(k => k.bit > alt && k.bit <= ust);
  let u = pencere('uyku'), kaynak = 'uyku';
  if (!u.length) { u = pencere('yatak'); kaynak = 'yatak'; }
  if (!u.length) return { uyku: null, yatis: null, uykuKaynak: null };
  // Yatış saati en uzun uyku öbeğinin başıdır; 2 saatten uzun ara yeni öbek açar (öğle uykusu yatış saatini bozmaz).
  const obek = [];
  for (const k of u) {
    const s = obek[obek.length - 1];
    if (s && k.bas - s.bit <= 2 * SA) { s.bit = k.bit; s.sure += k.bit - k.bas; }
    else obek.push({ bas: k.bas, bit: k.bit, sure: k.bit - k.bas });
  }
  const ana = obek.reduce((a, b) => (b.sure > a.sure ? b : a));
  const b = new Date(ana.bas), saat = b.getHours() + b.getMinutes() / 60;
  return {
    uyku: Math.round(u.reduce((t, k) => t + k.bit - k.bas, 0) / SA * 100) / 100,
    yatis: Math.round((saat < 12 ? saat + 24 : saat) * 100) / 100, // 00.30 -> 24,5
    uykuKaynak: kaynak
  };
}

/** Ham okuma -> [{gun, bugun, adim, dk, kat, uyku, yatis, guc, dkKaynak, uykuKaynak}] */
export function gunlereCevir(ham, simdi = new Date()) {
  const bugun = gunAnahtari(simdi);
  const katVar = ham.gunler.some(g => g.kat != null);
  const antrenmanVar = ham.antrenman.length > 0;
  return ham.gunler.map(g => {
    const olculen = [g.egzersizDk, g.tempoDk].filter(x => x != null);
    const dk = olculen.length ? Math.max(...olculen) : null;
    return {
      gun: g.gun, bugun: g.gun === bugun,
      adim: g.adim,
      dk, dkKaynak: dk == null ? null : g.egzersizDk != null && g.egzersizDk >= (g.tempoDk ?? 0) ? 'egzersiz' : 'tempo',
      // Bu telefon kat ölçebiliyorsa ve o gün adım varsa kaydın olmaması "0 kat" demektir; hiç ölçemiyorsa bilinmez.
      kat: g.kat ?? (katVar && g.adim != null ? 0 : null),
      ...gununUykusu(ham.uyku, g.gun),
      guc: antrenmanVar ? +ham.antrenman.some(a => a.kuvvet && gunAnahtari(new Date(a.bas)) === g.gun) : null
    };
  });
}

/** Hangi veriden kaç gün geldi? */
export const kapsam = gunler => Object.fromEntries(['adim', 'dk', 'kat', 'uyku', 'guc'].map(k => [k, gunler.filter(g => g[k] != null).length]));

/** Tarayıcıda ekranı denemek için uydurma kayıt; telefonda hiç kullanılmaz. */
export function ornekHam(simdi = new Date(), n = 29) {
  const gunler = [], uyku = [], antrenman = [];
  for (let i = n - 1; i >= 0; i--) {
    const g = gunAnahtari(new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() - i));
    gunler.push({ gun: g, adim: 4200 + i * 977 % 5200, kat: i % 5 ? i % 9 : null, egzersizDk: null, tempoDk: i * 7 % 34 });
    if (i % 6 !== 2) {
      const b = tarih(g, 23, -1).getTime() + i % 4 * 25 * DK;
      uyku.push({ bas: b, bit: b + (6.3 + i % 5 * .4) * SA, tur: 'uyku' });
    }
    if (i % 4 === 1) antrenman.push({ bas: tarih(g, 19).getTime(), bit: tarih(g, 20).getTime(), kuvvet: i % 8 === 1 });
  }
  return { platform: 'web', gunler, uyku, antrenman };
}
