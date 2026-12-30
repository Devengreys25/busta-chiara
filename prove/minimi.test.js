import test from 'node:test';
import assert from 'node:assert/strict';
import { controlla } from '../src/controlli.js';

const busta = x => ({ mese: 12, anno: 2026, ccnl: 'H011', livello: '4', qualifica: null, mensile: 1900, scritto: null, aParte: null, finora: null, ratei: [], ore: false, fuori: [], dedotti: [], voci: [], campi: {}, ...x });
const minimi = x => controlla(busta(x)).find(e => e.id === 'minimi');
test('paga minima: sopra torna, sotto non accusa, senza dati non lo sa', () => {
  assert.equal(minimi({}).stato, 'ok'); assert.match(minimi({}).testo, /1\.816,68/); assert.match(minimi({}).testo, /1° novembre 2026/);
  assert.equal(minimi({ mensile: 1816.68 }).stato, 'ok');
  assert.equal(minimi({ mensile: 1200 }).stato, 'boh'); assert.match(minimi({ mensile: 1200 }).testo, /part-time/);
  for (const x of [{ livello: null }, { ccnl: null }, { mese: null }, { qualifica: 'apprendista' }, { mensile: null }]) assert.equal(minimi(x).stato, 'boh');
});
