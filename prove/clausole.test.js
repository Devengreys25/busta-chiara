import test from 'node:test';
import assert from 'node:assert/strict';
import { AGENZIA, CLAUSOLE, PER_LEGGE } from '../src/clausole.js';
import { CONTRATTI } from '../src/contratti.js';

test('ogni scheda ha numero, titolo e testo, senza doppioni', () => {
  for (const [k, f] of Object.entries(CLAUSOLE)) { assert.ok(CONTRATTI[k], k); for (const l of [undefined, ...CONTRATTI[k].paghe.ordine]) { const x = f(l); assert.equal(new Set(x.map(c => c.id)).size, x.length, k); for (const c of x) assert.ok(c.titolo && c.grande && c.sotto && c.testo.length && c.testo.every(t => t.endsWith('.') && !t.includes('undefined')), `${k} ${c.id}`); } }
  for (const c of [...AGENZIA, ...PER_LEGGE]) assert.ok(c.titolo && c.grande && c.testo.length, c.id);
});
test('Autostrade: prova e preavviso cambiano con il livello, anche nei livelli «plus»', () => {
  const v = l => CLAUSOLE.I192(l).find(c => c.id === 'dimissioni').testo.join(' ');
  assert.match(v('B1 plus'), /1 mese e 15 giorni fino a 5 anni.*è di 3 mesi/); assert.match(v('A'), /2 mesi e 15 giorni.*è di 6 mesi/); assert.match(v(undefined), /da 1 mese a 4 mesi e mezzo/);
});
