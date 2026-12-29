import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTRATTI, conPaghe } from '../src/contratti.js';
import { controlla, ogniCento } from '../src/controlli.js';
import { bustaDaOfferta, letteraOfferta, offerta } from '../src/offerta.js';
import { anno } from '../src/simula.js';
const quando = '2026-12-30', c2 = n => Math.round(n * 100) / 100;

test('la busta infornata torna sempre, per ogni contratto, livello, orario e tipo', () => {
  for (const [ccnl, c] of conPaghe) for (const livello of c.paghe.ordine) for (const orario of [100, 50]) for (const tipo of ['fisso', 'apprendista']) {
    const r = bustaDaOfferta({ ccnl, livello, modo: 'minimo', orario, tipo, quando }, 8), s = r.s, t = l => c2(s.voci.reduce((n, v) => n + v[l], 0)), q = `${ccnl} ${livello} ${orario} ${tipo}`;
    assert.equal(t('comp'), s.campi.totComp, q); assert.equal(t('tratt'), s.campi.totTratt, q); assert.ok(Math.abs(s.campi.netto - r.o.mese) <= 0.03 || s.campi.netto < r.o.mese, q); assert.ok(s.campi.netto > 0 && s.voci.every(v => v.comp >= 0 && v.tratt >= 0), q);
    assert.equal(s.fuori[0].comp, 160); assert.ok(ogniCento(s).reduce((n, p) => n + p.su100, 0) === 100, q); assert.ok(!controlla(s).some(x => x.stato === 'chiedi' && /^(?:somma[CT]|netto)/.test(x.id)), q);
  }
});
test('RAL, netto e solo livello danno lo stesso mese del simulatore', () => {
  const r = offerta({ ccnl: 'H011', livello: '4', modo: 'ral', cifra: 26000, quando }); assert.equal(r.o.mese, anno({ ral: 26000, mensilita: 14 }).mese); assert.ok(r.extra > 0 && !r.sotto);
  assert.ok(Math.abs(offerta({ modo: 'netto', cifra: 1500, quando }).o.mese - 1500) < 0.1); assert.equal(offerta({ modo: 'ral', cifra: 20000, quando }).mensilita, 13);
});
test('livello: si ipotizza solo se manca, e sotto il minimo si chiede', () => {
  const p = CONTRATTI.H011.paghe; assert.equal(offerta({ ccnl: 'H011', modo: 'ral', cifra: 26000, quando }).forse, '4'); assert.equal(offerta({ ccnl: 'H011', livello: '5', modo: 'ral', cifra: 26000, quando }).forse, null);
  assert.equal(offerta({ ccnl: 'H011', livello: '2', modo: 'ral', cifra: 24000, quando }).sotto, true); const basso = offerta({ ccnl: 'H011', modo: 'ral', cifra: 12000, quando }); assert.ok(basso.sotto && basso.forse === null && basso.piuBasso > 1000); assert.equal(offerta({ ccnl: 'H011', livello: '2', modo: 'ral', cifra: 24000, tipo: 'apprendista', quando }).sotto, false); assert.ok(p.mensilita === 14);
  for (const d of [{}, { modo: 'minimo' }, { modo: 'minimo', ccnl: 'H011' }, { modo: 'ral', cifra: 5 }, { modo: 'netto', cifra: 9e9 }]) assert.equal(bustaDaOfferta({ ...d, quando }), null);
});
test('la risposta chiede quello che manca e fa scrivere quello che è promesso', () => {
  const t = letteraOfferta({ ccnl: '', livello: '', tipo: 'termine', pasti: 8, promesse: ['casa'] }); for (const x of ['codice CNEL', 'il livello con cui', 'date di inizio e fine', '8 € al giorno', 'da casa']) assert.ok(t.includes(x), x);
  assert.ok(!letteraOfferta({ ccnl: 'H011', livello: '4', tipo: 'fisso' }).includes('CNEL'));
});
