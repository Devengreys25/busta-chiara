// Ogni cedolino finto: si legge giusto? Trova gli errori messi apposta, e SOLO quelli?
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pezziDaPdf } from '../src/pdf.js';
import { leggi } from '../src/lettura.js';
import { controlla, ogniCento } from '../src/controlli.js';
import { ralDaBusta } from '../src/stipendio.js';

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
  assert.equal(s.ccnl, /^(zucchetti|job)/.test(nome) ? 'C011' : /^agenzia/.test(nome) ? 'I192' : 'H011');
  if (/^agenzia/.test(nome)) { assert.ok(s.agenzia && s.ore); assert.deepEqual(s.ratei.map(r => [r.id, r.saldo]), [['ferie', 21], ['exfest', 30.5], ['rol', 12]]); assert.ok(s.finora > 0); assert.deepEqual(s.scritto, { base: 1900, contingenza: 500, edr: 0, ear: 40, superAss: 0, superNo: 0, super: 0, integrazioni: 159, scatti: 0 }); }
  if (/^job-asterischi/.test(nome)) {
    assert.deepEqual(s.scritto, { base: 1500, contingenza: 520, edr: 0, ear: 0, superAss: 60, superNo: 0, super: 0, integrazioni: 0, scatti: 0 }); assert.equal(s.mensile, 2080); assert.equal(s.giornaliera, 80); assert.equal(s.oraria, 12.38095); assert.equal(s.aParte, 118); assert.ok(s.ore && s.finora > s.campi.impFisc * 7 && s.campi.ultDetr > 0);
    assert.deepEqual(s.ratei, [{ id: 'ferie', maturato: 120, goduto: 125.5, residuo: 0, saldo: -5.5 }, { id: 'rol', maturato: 20, goduto: 16, residuo: 4, saldo: 8 }]);
    const paga = s.voci.find(v => v.id === 'paga'); assert.equal(paga.giorni, 24); assert.equal(paga.ore, undefined); assert.equal(ralDaBusta(s).mese, 2080);
    assert.equal(controlla(s).find(c => c.id === 'impFisc').stato, 'ok'); assert.deepEqual(s.fuori.map(v => [v.id, v.comp, v.giorni]), [['tfrfondo', 139.9, undefined], ['mensa', 96, 12]]); assert.ok(!s.voci.some(v => v.id === 'mensa'), 'il buono pasto senza asterisco non entra nei conti');
  }
  assert.equal(s.coperti.cf, 1); assert.equal(s.coperti.iban, 1);
  // solo i valori: «netto» è anche il nome di una nostra casella
  const valori = o => o && typeof o === 'object' ? Object.values(o).flatMap(valori) : [String(o)];
  const uscita = valori(s).join('\n').toUpperCase();
  for (const x of a.segreti) assert.ok(!uscita.includes(x.toUpperCase()), 'è uscito: ' + x);
});
