import test from 'node:test';
import assert from 'node:assert/strict';
import { birlestir, gununUykusu, gunlereCevir, kapsam, ornekHam } from '../www/saglik/saglik.js';

const t = (g, s, d = 0) => new Date(2026, 11, g, s, d).getTime();
const ham = (gunler, uyku = [], antrenman = []) => ({ gunler, uyku, antrenman });
const bos = { adim: null, kat: null, egzersizDk: null, tempoDk: null };

test('çakışan uyku iki kez sayılmaz', () => {
  assert.deepEqual(birlestir([{ bas: 5, bit: 9 }, { bas: 1, bit: 6 }, { bas: 20, bit: 30 }, { bas: 7, bit: 7 }]), [{ bas: 1, bit: 9 }, { bas: 20, bit: 30 }]);
  const u = gununUykusu([{ bas: t(21, 23), bit: t(22, 7), tur: 'uyku' }, { bas: t(21, 23, 30), bit: t(22, 6), tur: 'uyku' }], '2026-12-22');
  assert.equal(u.uyku, 8); assert.equal(u.yatis, 23);
});
test('gece yarısından sonra yatmak 24 üstü yazılır, uyanılan güne düşer', () => {
  const k = [{ bas: t(22, 0, 30), bit: t(22, 7), tur: 'uyku' }];
  assert.deepEqual(gununUykusu(k, '2026-12-22'), { uyku: 6.5, yatis: 24.5, uykuKaynak: 'uyku' });
  assert.equal(gununUykusu(k, '2026-12-21').uyku, null);
  assert.equal(gununUykusu(k, '2026-12-23').uyku, null);
});
test('öğle uykusu süreye eklenir, yatış saatini bozmaz', () => {
  const u = gununUykusu([{ bas: t(21, 23), bit: t(22, 6), tur: 'uyku' }, { bas: t(22, 14), bit: t(22, 15), tur: 'uyku' }], '2026-12-22');
  assert.equal(u.uyku, 8); assert.equal(u.yatis, 23);
});
test('evreler arasındaki uyanıklık uykuya eklenmez', () => {
  const u = gununUykusu([{ bas: t(21, 23), bit: t(22, 2), tur: 'uyku' }, { bas: t(22, 2, 30), bit: t(22, 6, 30), tur: 'uyku' }], '2026-12-22');
  assert.equal(u.uyku, 7); assert.equal(u.yatis, 23);
});
test('uyku kaydı yoksa yatakta geçen süre yedektir, varsa karışmaz', () => {
  const y = { bas: t(21, 22), bit: t(22, 7), tur: 'yatak' };
  assert.equal(gununUykusu([y], '2026-12-22').uykuKaynak, 'yatak');
  assert.equal(gununUykusu([y, { bas: t(21, 23), bit: t(22, 6), tur: 'uyku' }], '2026-12-22').uyku, 7);
});
test('hiç veri yoksa her alan boştur, 0 değildir', () => {
  const [g] = gunlereCevir(ham([{ gun: '2026-12-22', ...bos }]), new Date(2026, 11, 23));
  for (const k of ['adim', 'dk', 'kat', 'uyku', 'yatis', 'guc']) assert.equal(g[k], null, k);
});
test('kat: telefon ölçebiliyorsa boş gün 0, ölçemiyorsa bilinmez', () => {
  const g = (gun, adim, kat) => ({ gun, adim, kat, egzersizDk: null, tempoDk: null });
  assert.deepEqual(gunlereCevir(ham([g('2026-12-20', 100, 3), g('2026-12-21', 100, null), g('2026-12-22', null, null)])).map(x => x.kat), [3, 0, null]);
  assert.equal(gunlereCevir(ham([g('2026-12-20', 100, null)]))[0].kat, null);
});
test('tempolu dakika iki ölçünün büyüğüdür, toplanmaz', () => {
  const g = (e, m) => gunlereCevir(ham([{ gun: '2026-12-22', adim: 1, kat: null, egzersizDk: e, tempoDk: m }]))[0];
  assert.deepEqual([g(30, 20).dk, g(30, 20).dkKaynak], [30, 'egzersiz']);
  assert.deepEqual([g(null, 12).dk, g(null, 12).dkKaynak], [12, 'tempo']);
  assert.deepEqual([g(5, 12).dk, g(5, 12).dkKaynak], [12, 'tempo']);
});
test('kuvvet: antrenman kaydı hiç yoksa bilinmez, varsa gün gün 0/1', () => {
  const g = ['2026-12-21', '2026-12-22'].map(gun => ({ gun, ...bos }));
  assert.deepEqual(gunlereCevir(ham(g, [], [{ bas: t(22, 19), bit: t(22, 20), kuvvet: true }])).map(x => x.guc), [0, 1]);
  assert.deepEqual(gunlereCevir(ham(g)).map(x => x.guc), [null, null]);
});
test('bugün işaretlenir, örnek veri biçime uyar', () => {
  const s = new Date(2026, 11, 23, 12), r = gunlereCevir(ornekHam(s), s);
  assert.equal(r.length, 29); assert.deepEqual(r.filter(x => x.bugun).map(x => x.gun), ['2026-12-23']);
  assert.equal(kapsam(r).adim, 29); assert.ok(kapsam(r).uyku < 29);
});
