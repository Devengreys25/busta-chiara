import test from 'node:test';
import assert from 'node:assert/strict';
import { conguaglio, dueTfr, finePreavviso, giorniPreavviso, mesiMaturati, minimo, naspi, offerta, oraExtra, uscita, prossimo, sommaScritto } from '../src/strumenti.js';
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
test('preavviso del Commercio: solo dal 1° o dal 16', () => {
  assert.equal(giorniPreavviso('H011', '4', 5), 15); assert.equal(giorniPreavviso('H011', '4', 6), 20); assert.equal(giorniPreavviso('H011', '1', 11), 90); assert.equal(giorniPreavviso('I192', 'B1', 1), null);
  assert.deepEqual(finePreavviso('2026-04-10', 15, true), { da: '2026-04-16', a: '2026-04-30' });
  assert.deepEqual(finePreavviso('2026-07-31', 20, true), { da: '2026-08-01', a: '2026-08-20' });
  assert.deepEqual(finePreavviso('2026-12-20', 15, true), { da: '2027-01-01', a: '2027-01-15' });
  assert.deepEqual(finePreavviso('2026-02-20', 30, false), { da: '2026-02-21', a: '2026-03-22' });
});
test('mesi maturati alla data di uscita', () => {
  assert.deepEqual(mesiMaturati('2026-04-30', 3), { m13: 4, m14: 10 }); assert.deepEqual(mesiMaturati('2026-07-10', 3), { m13: 6, m14: 0 });
  assert.deepEqual(mesiMaturati('2026-06-30', 3), { m13: 6, m14: 12 }); assert.deepEqual(mesiMaturati('2026-12-31', 0.5), { m13: 6, m14: 6 });
});
test('uscita: le parti fanno il totale', () => {
  // 25.200 / 14 = 1.800; 40 ore = 428,57; 6/12 e 3/12 = 900 e 450; netto × 0,9081 × 0,77
  const u = uscita({ ral: 25200, mensilita: 14, divisore: 168, ferieOre: 40, mesi13: 6, mesi14: 3, anni: 2 });
  vicino(u.ferie, 428.57); vicino(u.t13, 900); vicino(u.t14, 450); vicino(u.netto, 1243.64); vicino(u.tfr, 2680.63); vicino(u.totale, u.netto + u.tfr);
  assert.equal(uscita({ ral: 25200, mensilita: 14, divisore: 168, tfrQui: false, anni: 3 }).totale, 0); vicino(uscita({ ral: 25200, mensilita: 14, divisore: 168, saltati: 15 }).preavviso, 1050);
});
test('minimo scritto sulla busta: somma e prossimo aumento', () => {
  vicino(sommaScritto({ base: 1500, contingenza: 520, edr: 10.33, ear: 40.28 }), 2070.61); assert.equal(sommaScritto(null), 0);
  assert.deepEqual(prossimo('H011', '4', '2026-08-01'), { dal: '2026-11-01', minimo: 1816.68 }); assert.equal(prossimo('H011', '4', '2099-01-01'), null); assert.equal(prossimo('J241', 'x', '2026-01-01'), null);
});
test('NASpI: soglia, massimo, tredici settimane', () => { vicino(naspi(14400, 52).importo, 900); vicino(naspi(24000, 52).importo, 1228.36); assert.equal(naspi(90000, 52).importo, 1584.7); assert.equal(naspi(24000, 12).mesi, 0); assert.equal(naspi(24000, 300).mesi, 24); });
test('offerte: la strada conta', () => {
  const a = offerta({ ral: 24000, ore: 40, ferie: 20 }), b = offerta({ ral: 24000, ore: 40, ferie: 20, minuti: 60, viaggio: 100 });
  assert.equal(a.tempo, 1840); assert.equal(b.tempo, 2300); vicino(a.valore - b.valore, 1200); assert.ok(b.allOra < a.allOra);
  assert.ok(offerta({ ral: 24000, ore: 40, ferie: 30 }).allOra > a.allOra); vicino(offerta({ ral: 24000, ore: 40, ferie: 20, buono: 8, sede: 3 }).buoni, 1104);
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
