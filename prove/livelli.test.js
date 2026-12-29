import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTRATTI, conPaghe } from '../src/contratti.js';
import { LIVELLI, PASSAGGIO } from '../src/livelli.js';

test('ogni contratto descritto ha tutti i suoi gradini, e nessuno in più', () => {
  for (const [k, x] of Object.entries(LIVELLI)) assert.deepEqual(Object.keys(x).sort(), [...CONTRATTI[k].paghe.ordine].sort(), k);
  for (const [k, x] of Object.entries(LIVELLI)) for (const [l, d] of Object.entries(x)) assert.ok(d.length === 2 && d[0].endsWith('.') && !d[1].endsWith('.'), `${k} ${l}`);
  for (const k of Object.keys(PASSAGGIO)) assert.ok(conPaghe.some(([c]) => c === k), k);
});
