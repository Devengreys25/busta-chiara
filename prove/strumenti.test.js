import test from 'node:test';
import assert from 'node:assert/strict';
import { conguaglio, dueTfr, minimo, oraExtra, prossimo, sommaScritto } from '../src/strumenti.js';
const vicino = (a, b, t = 0.02) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);

test('minimo: sopra, senza scatti, sotto, part-time, data senza tabella', () => {
  const m = (fissa, x = {}) => minimo({ ccnl: 'H011', livello: '4', anni: 0, fissa, quando: '2026-12-01', ...x });
  assert.equal(m(1816.68).esito, 'ok'); assert.equal(m(1900).scarto, 83.32); assert.equal(m(1700).esito, 'sotto');
  assert.equal(m(1816.68, { anni: 7 }).esito, 'scatti'); vicino(m(1858, { anni: 7 }).atteso, 1858); assert.equal(m(1858, { anni: 7 }).esito, 'ok');
  vicino(m(908.34, { orario: 50 }).atteso, 908.34); assert.equal(m(1800, { quando: '2026-01-01' }), null);
});
test('conguaglio contato a mano', () => {
  // 30.000: IRPEF 6.440 + 660 − 1.736,36 − 65 − 1.000 = 4.298,64
  const a = conguaglio({ imponibile: 30000, irpef: 4800, mesi: 12 }); vicino(a.dovute, 4298.64); vicino(a.saldo, 501.36);
  // sei mesi uguali più sei da stimare: stessa cosa
  assert.deepEqual(conguaglio({ imponibile: 15000, irpef: 2400, mesi: 6, mancano: 6 }), a);
  // metà anno: sconti a metà, i 65 no (qui il reddito è sotto 25.000): 14.000 × 23% − 1.955 × 184/365 = 2.234,47
  const b = conguaglio({ imponibile: 14000, irpef: 2300, mesi: 6, giorni: 184 }); vicino(b.dovute, 2234.47); vicino(b.bonusSpetta, 14000 * 0.053 + 1200 * 184 / 365);
});
test('minimo scritto sulla busta: somma e prossimo aumento', () => {
  vicino(sommaScritto({ base: 1500, contingenza: 520, edr: 10.33, ear: 40.28 }), 2070.61); assert.equal(sommaScritto(null), 0);
  assert.deepEqual(prossimo('H011', '4', '2026-08-01'), { dal: '2026-11-01', minimo: 1816.68 }); assert.equal(prossimo('H011', '4', '2099-01-01'), null); assert.equal(prossimo('J241', 'x', '2026-01-01'), null);
});
test('ora in più, di giorno e di notte', () => {
  // 24.000 / 14 / 168 = 10,204; 10 ore + 15% = 117,35; imponibile + 106,56; IRPEF 23% + sconto perso 9,15% = 72,30
  const o = oraExtra({ ral: 24000, mensilita: 14, divisore: 168, percento: 15, ore: 10 }); vicino(o.lordo, 117.35); vicino(o.netto, 72.30, 0.03);
  assert.ok(oraExtra({ ral: 24000, mensilita: 14, divisore: 168, percento: 50, ore: 10, agevolata: true }).netto > oraExtra({ ral: 24000, mensilita: 14, divisore: 168, percento: 50, ore: 10 }).netto);
});
test('TFR: un anno solo, poi la tassa del fondo che scende', () => {
  const t = dueTfr({ ral: 27000, anni: 1, rendimento: 3 }); vicino(t.quota, 1865); vicino(t.azienda, 1865 * 0.77); vicino(t.fondo, 1865 * 0.85);
  vicino(dueTfr({ ral: 27000, anni: 25, rendimento: 3 }).tassaFondo, 0.12, 1e-9); vicino(dueTfr({ ral: 27000, anni: 40, rendimento: 3 }).tassaFondo, 0.09, 1e-9);
  assert.ok(dueTfr({ ral: 27000, anni: 10, rendimento: -5 }).fondo < dueTfr({ ral: 27000, anni: 10, rendimento: -5 }).azienda);
});

test('superminimo: l\'esempio della fonte, e un aumento più grande del superminimo', async () => {
  const { dopoAumento, dallaBusta } = await import('../src/superminimo.js'), k = (minimo, superminimo, aumento, assorbibile) => dopoAumento({ minimo, superminimo, aumento, assorbibile });
  assert.deepEqual(k(2000, 500, 250, true), { minimo: 2250, superminimo: 250, mangiato: 250, totale: 2500, piu: 0 }); assert.equal(k(2000, 500, 250, false).totale, 2750); assert.deepEqual(k(1500, 40, 100, true), { minimo: 1600, superminimo: 0, mangiato: 40, totale: 1600, piu: 60 });
  assert.equal(dallaBusta(null), null); assert.equal(dallaBusta({ voci: [{ id: 'superminimo', comp: 80, tratt: 0 }], scritto: null }).superminimo, 80);
});
test('riposo: i quadratini sommano i giorni, e i saldi sotto zero non contano', async () => {
  const { quadratini } = await import('../src/riposo.js'), q = quadratini([{ id: 'ferie', saldo: 35 }, { id: 'exfest', saldo: 74 }, { id: 'rol', saldo: -8 }, { id: 'bancaore', saldo: 4 }]), somma = id => q.flat().filter(p => !id || p.id === id).reduce((t, p) => t + p.a - p.da, 0);
  vicino(somma(), 113 / 8, 1e-6); vicino(somma('exfest'), 74 / 8, 1e-6); assert.equal(somma('rol'), 0); assert.equal(q.length, 15); assert.deepEqual(q[4].map(p => p.id), ['ferie', 'exfest']); assert.equal(quadratini([{ id: 'ferie', saldo: 0 }]).length, 0);
});

test('conguaglio: i mesi che mancano valgono come un mese normale, non come la media con i premi', () => {
  const a = conguaglio({ imponibile: 35000, irpef: 7900, mesi: 11, mancano: 1, normale: { imponibile: 2800, irpef: 640 } }); assert.equal(a.imponibile, 37800); assert.equal(a.tolte, 8540); assert.ok(conguaglio({ imponibile: 35000, irpef: 7900, mesi: 11, mancano: 1 }).imponibile > 38000);
});
