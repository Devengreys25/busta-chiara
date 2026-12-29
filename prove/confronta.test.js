import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { pezziDaPdf } from '../src/pdf.js';
import { leggi } from '../src/lettura.js';
import { confronta, perchéNo } from '../src/confronta.js';
const dir = new URL('./cedolini/', import.meta.url);
const apri = async n => leggi(await pezziDaPdf(new Uint8Array(readFileSync(new URL(n, dir)))));

test('luglio e ottobre: tariffa, ore e rimborso separati', async () => {
  const [l, o] = [await apri('agenzia-luglio.pdf'), await apri('agenzia-giusto.pdf')], r = confronta(o, l);
  assert.equal(r.a.mese, 7, 'il mese più vecchio va prima, in qualunque ordine arrivino');
  const c = Object.fromEntries(r.cause.map(x => [x.id, x]));
  assert.equal(c.ore.effetto, -120); assert.equal(c.ore.prima, 184); assert.equal(c.ore.dopo, 176); // 8 ore in meno a 15 €
  assert.equal(c.tariffa.effetto, 88); assert.equal(c.tariffa.aumento, '2026-08-01'); // 176 ore per 50 centesimi
  assert.equal(c.conguagliocredito.effetto, -30); assert.equal(c.conguagliocredito.dopo, 0);
  assert.ok(!c.altro && !c.sconosciute);
});
test('le cause fanno sempre la differenza esatta, con qualunque coppia', async () => {
  const s = await Promise.all(readdirSync(dir).filter(f => f.endsWith('.pdf')).map(apri)); let n = 0;
  for (const a of s) for (const b of s) if (!perchéNo(a, b)) { const r = confronta(a, b); n++; assert.ok(Math.abs(r.cause.reduce((t, c) => t + c.effetto, 0) - r.totale) < 0.006); }
  assert.ok(n > 100);
});
test('dice quando non si può confrontare', async () => {
  const s = await apri('agenzia-giusto.pdf');
  assert.match(perchéNo(s, s), /stesso mese/); assert.match(perchéNo(s, { ...s, mese: null }), /non trovo il mese/); assert.match(perchéNo(s, { ...s, mese: 9, campi: {} }), /netto/);
});
