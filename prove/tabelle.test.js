import test from 'node:test';
import assert from 'node:assert/strict';
import { A_MANO, CONTRATTI, conPaghe } from '../src/contratti.js';
import { anno, daLivello, futuro, tabella } from '../src/simula.js';
import { minimo } from '../src/strumenti.js';
const Q = '2026-12-29';

test('ogni tabella è completa, ordinata e sale nel tempo', () => {
  assert.equal(conPaghe.length, 13);
  for (const [k, { paghe: p }] of conPaghe) {
    const t = tabella(k, Q); assert.ok(p.ordine.includes(p.solito), k); assert.ok(p.divisore >= 160 && p.divisore <= 175 && p.mensilita >= 13, k);
    for (const l of p.ordine) {
      assert.ok(t.livelli[l] > 1200 && t.livelli[l] < 4000, `${k} ${l}: ${t.livelli[l]}`); assert.ok(p.etichetta(l).length > 3);
      const v = p.tabelle.map(x => x.livelli[l]).filter(Boolean); assert.ok(v.every((n, i) => !i || (n > v[i - 1] && n < v[i - 1] * 1.06)), `${k} ${l} sale poco e sempre`);
      const s = p.scatti.importo[l]; assert.ok(s === undefined || s === 0 || (s > 15 && s < 60), `${k} ${l} scatto`);
      const r = daLivello({ ccnl: k, livello: l, anni: 4, quando: Q }); assert.ok(r.oggi.mese > 900 && r.casi.every(c => c.ral > r.oggi.ral), `${k} ${l} simula`); assert.ok(futuro({ ccnl: k, livello: l, quando: Q }).every(x => x.valore > 0));
      assert.equal(minimo({ ccnl: k, livello: l, fissa: t.livelli[l], quando: Q }).esito, 'ok');
    }
    assert.ok(p.tabelle.every((x, i) => !i || x.dal > p.tabelle[i - 1].dal), k);
  }
});
test('coincide con i valori di una seconda fonte', () => {
  for (const [k, l, v] of [['C011', 'C3', 2211.43], ['C011', 'A1', 2907.01], ['C018', '5', 2245.87], ['C030', '4', 1676.98], ['H05Y', '4', 1692.69], ['H05Y', '7', 1390.20], ['H052', '4', 1695.69], ['I100', '3S', 2000.37], ['I100', '6', 1648.74], ['T151', 'D2', 1727.83], ['T151', 'A1', 1359.85], ['K511', '2', 1403.17], ['H442', '3S', 1742.20], ['H442', '2', 1878.26], ['E012', '3A', 2283.00]]) assert.equal(tabella(k, Q).livelli[l], v, `${k} ${l}`);
  for (const l of CONTRATTI.H008.paghe.ordine.slice(0, 8)) assert.equal(Math.round((tabella('H008', Q).livelli[l] - tabella('H011', Q).livelli[l]) * 100), 207, `H008 ${l}`);
});
test('quello che manca non si indovina', () => {
  const s = daLivello({ ccnl: 'T151', livello: 'C1', anni: 9, quando: Q }); assert.equal(s.sa, false); assert.equal(s.scatti, 0); assert.ok(!s.casi.some(c => c.id === 'scatto'));
  assert.equal(minimo({ ccnl: 'I100', livello: '5', fissa: 1761.64, quando: '2027-01-02' }).vecchia, true); assert.equal(minimo({ ccnl: 'I100', livello: '5', fissa: 1761.64, quando: Q }).vecchia, false);
  assert.equal(minimo({ ccnl: 'C030', livello: '6', fissa: 1500, quando: '2025-08-01' }), null);
  assert.ok(!daLivello({ ccnl: 'I100', livello: 'C3', quando: Q }).casi.some(c => c.id === 'livello'), 'i viaggianti non salgono al sesto livello');
});
test('tredici mensilità e mezza', () => { const o = anno({ ral: 1545.21 * 13.5, mensilita: 13.5 }); assert.ok(Math.abs(o.mese * 12 + o.extra * 1.5 - o.netto) < 0.2); });
test('il contratto scritto a mano', () => {
  const p = CONTRATTI[A_MANO].paghe, prima = structuredClone({ t: p.tabelle, s: p.scatti });
  p.tabelle[0].livelli.mio = 1700; Object.assign(p.scatti, { ogniAnni: 3, massimo: 5, importo: { mio: 20 } });
  assert.equal(minimo({ ccnl: A_MANO, livello: 'mio', anni: 7, fissa: 1700, quando: Q }).esito, 'scatti'); assert.equal(daLivello({ ccnl: A_MANO, livello: 'mio', anni: 7, quando: Q }).oggi.lordoMese, 1740);
  Object.assign(p, { tabelle: prima.t }); Object.assign(p.scatti, prima.s);
});
