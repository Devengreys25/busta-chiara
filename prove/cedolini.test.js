// Ogni cedolino finto: si legge giusto? Trova gli errori messi apposta, e SOLO quelli?
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pezziDaPdf } from '../src/pdf.js';
import { leggi } from '../src/lettura.js';
import { controlla, ogniCento } from '../src/controlli.js';

const dir = new URL('./cedolini/', import.meta.url);
const attesi = JSON.parse(readFileSync(new URL('attesi.json', dir)));
for (const [nome, a] of Object.entries(attesi)) test(nome, async () => {
  const s = leggi(await pezziDaPdf(new Uint8Array(readFileSync(new URL(nome + '.pdf', dir)))));
  for (const [k, v] of Object.entries(a.campi)) assert.equal(s.campi[k] ?? 0, v, k);
  assert.equal(s.voci.length, a.righe, 'righe lette');
  assert.equal(s.voci.filter(v => !v.id).length, a.ignote, 'righe non riconosciute');
  assert.deepEqual(controlla(s).filter(c => c.stato === 'chiedi').map(c => c.id), a.chiedi);
  assert.equal(ogniCento(s).reduce((t, p) => t + p.su100, 0), 100);
  if (!a.ignote && !a.chiedi.includes('sommaTratt')) assert.equal(ogniCento(s).find(p => p.id === 'ignote').euro, 0, 'trattenute non riconosciute');
  assert.equal(s.ccnl, /^(zucchetti|job)/.test(nome) ? 'C011' : 'H011');
  assert.equal(s.coperti.cf, 1); assert.equal(s.coperti.iban, 1);
  // solo i valori: «netto» è anche il nome di una nostra casella
  const valori = o => o && typeof o === 'object' ? Object.values(o).flatMap(valori) : [String(o)];
  const uscita = valori(s).join('\n').toUpperCase();
  for (const x of a.segreti) assert.ok(!uscita.includes(x.toUpperCase()), 'è uscito: ' + x);
});
