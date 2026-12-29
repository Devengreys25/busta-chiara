// La promessa: dalla lettura non esce NESSUN testo del documento, qualunque cosa ci sia scritto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { leggi, cfValido, ibanValido } from '../src/lettura.js';
import { ogniCento } from '../src/controlli.js';
import { CONTRATTI } from '../src/contratti.js';
import { CHI, PERCHE } from '../src/perche.js';
import { PER_ID, RATEI, VOCI, riconosci } from '../src/voci.js';

let seme = 20261229;
const caso = n => (seme = (seme * 1103515245 + 12345) % 2147483648) % n;
const uno = a => a[caso(a.length)];
const PAROLE = ['Premio', 'Ferie', 'Netto', 'Stipendio', 'Mario', 'Contributi IVS', 'Quota sindacale', 'De Rossi', 'IT60X0542811101000000123456', 'RSSMRA80A01H501U', 'Totale competenze', 'Via Roma 3', '00123', '1.234,56', '01/01/1980', 'IRPEF', 'CCNL H011', 'H0119', 'CCNL', 'CCNL Terziario Mario', 'Contratto Metalmeccanici', 'Livello 4', 'Inquadramento', 'Ferie', 'ROL', 'Maturato', 'Goduto', 'Saldo', 'Residuo AP', 'Ferie residue', 'Ferie godute', 'Ferie maturate', 'constructor', 'CNEL V212', 'FERIE : Matur. 1,000 Goduto 1,000 Saldo 2,000', 'Mario : Matur. 1,000 Goduto Saldo 2,000', 'Ottobre', '2026', 'mario@example.it', '333 1234567', 'Novembre 2026', 'FERIE (ORE)', 'PERMESSI RIDUZIONE ORARIO (ORE)', 'Maturati', 'Residui totali', 'U.D.', 'Paga base', 'Contingenza', 'Superm. assor.', 'Integrazioni', 'Scatti Anzianita', 'Retribuzione mensile', 'Retribuzione oraria', 'Imposta sostitutiva', 'Imponibile', 'Imposta', 'Competenze', 'Trattenute', 'Imponibile INPS'];

function soloPermesso(o) {
  const chiavi = new Set(['daNome', 'livelloPer', 'agenzia', 'finora', 'mensile', 'giornaliera', 'oraria', 'scritto', 'aParte', 'ratei', 'ore', 'fuori', 'dedotti', 'ccnl', 'mese', 'anno', 'voci', 'campi', 'coperti', 'livello', 'qualifica']);
  for (const k of Object.keys(o)) assert.ok(chiavi.has(k), k);
  for (const v of [...o.voci, ...o.fuori]) for (const [k, x] of Object.entries(v)) {
    if (k === 'id') assert.ok(x === null || PER_ID[x], 'id sconosciuto: ' + x);
    else { assert.ok(['comp', 'tratt', 'base', 'aliq', 'ore', 'giorni'].includes(k), k); assert.equal(typeof x, 'number'); }
  }
  assert.equal(typeof o.daNome, 'boolean'); for (const [k, l] of Object.entries(o.livelloPer)) assert.ok(CONTRATTI[k]?.paghe?.ordine.includes(l), l);
  assert.ok(o.dedotti.every(k => ['totComp', 'totTratt', 'netto'].includes(k)));
  for (const x of Object.values(o.campi)) assert.equal(typeof x, 'number');
  for (const x of Object.values(o.coperti)) assert.equal(typeof x, 'number');
  assert.equal(typeof o.agenzia, 'boolean'); assert.equal(typeof o.ore, 'boolean'); for (const k of ['finora', 'mensile', 'giornaliera', 'oraria', 'aParte']) assert.ok(o[k] === null || typeof o[k] === 'number', k);
  for (const x of o.ratei) for (const [k, v] of Object.entries(x)) k === 'id' ? assert.ok(RATEI.some(r => r.id === v)) : assert.equal(typeof v, 'number');
  if (o.scritto) for (const [k, v] of Object.entries(o.scritto)) { assert.ok(['base', 'contingenza', 'edr', 'ear', 'superAss', 'superNo', 'super', 'integrazioni', 'scatti'].includes(k)); assert.equal(typeof v, 'number'); }
  assert.ok(o.ccnl === null || Object.hasOwn(CONTRATTI, o.ccnl));
  assert.ok(o.livello === null || CONTRATTI[o.ccnl]?.paghe?.ordine.includes(o.livello), 'livello fuori tabella'); assert.ok([null, 'impiegato', 'operaio', 'apprendista'].includes(o.qualifica));
  assert.ok(o.mese === null || Number.isInteger(o.mese));
  assert.ok(o.anno === null || Number.isInteger(o.anno));
}

test('20.000 fogli a caso: escono solo id della lista e numeri', () => {
  for (let n = 0; n < 20000; n++) {
    const pezzi = [{ t: 'Descrizione', x: 40, y: 700, w: 50, h: 8, pag: 1 }, { t: 'Trattenute', x: 400, y: 700, w: 50, h: 8, pag: 1 }, { t: 'Competenze', x: 500, y: 700, w: 50, h: 8, pag: 1 }];
    for (let i = 0; i < 12; i++) {
      const t = Array.from({ length: 1 + caso(3) }, () => uno(PAROLE)).join(uno([' ', '-', '  ']));
      pezzi.push({ t, x: uno([40, 200, 410, 510]), y: 720 - i * uno([5, 12]), w: t.length * 4, h: 8, pag: 1 });
      if (caso(2)) pezzi.push({ t: '1.234,56', x: uno([410, 510]), y: 720 - i * 12, w: 32, h: 8, pag: 1 });
    }
    soloPermesso(leggi(pezzi));
  }
});
test('una voce con dentro altro testo resta coperta', () => {
  for (const t of ['Premio al sig. Rossi', 'Ferie Gioia', 'Stipendio di Mario', 'Quota sindacale Mario Rossi', 'Netto', 'Rossi Premio', 'Pignoramento Banca Tale', 'IRPEF Mario'])
    assert.deepEqual(riconosci(t).map(v => v.id), [], t);
});
test('nessuna voce resta senza perché', () => {
  assert.deepEqual(Object.keys(PERCHE).sort(), VOCI.map(v => v.id).sort());
  for (const [id, p] of Object.entries(PERCHE)) { assert.ok(CHI[p.chi], id); assert.ok(p.perche && p.controlla, id); if (p.chi === 'contratto') assert.ok(p.cerca, id + ': che capitolo cerco?'); }
  for (const c of Object.values(CONTRATTI)) for (const id of Object.keys(c.articoli || {})) assert.ok(PER_ID[id], id);
});
test('livello e qualifica: solo se noti, e nel dubbio niente', () => {
  const foglio = (...righe) => leggi(righe.map((t, i) => ({ t, x: 40, y: 700 - i * 14, w: t.length * 5, h: 8, pag: 1 })));
  const l = (...r) => { const o = foglio(...r); soloPermesso(o); return [o.livello, o.qualifica]; };
  assert.deepEqual(l('CCNL H011', 'Livello 4', 'Impiegato'), ['4', 'impiegato']); assert.deepEqual(l('CCNL H011', 'Livello IV'), ['4', null]); assert.deepEqual(l('CCNL C011', 'Livello C3', 'Operai'), ['C3', 'operaio']);
  assert.deepEqual(l('CCNL I100', 'Livello 3 Super'), ['3S', null]); assert.deepEqual(l('CCNL C011', 'Livello 4'), [null, null], 'non è un livello di quel contratto');
  assert.deepEqual(l('CCNL H011', 'Livello 4', 'Livello 3'), [null, null], 'due livelli diversi: non scelgo'); assert.deepEqual(l('Livello 4', 'Operaio Mario', 'LIVELLO ROSSI'), [null, null]);
  assert.deepEqual(l('CCNL H011', 'Impiegato', 'Operaio'), [null, null]);
});
test('trattenute non lette: si dicono, non diventano «altre»', () => {
  const x = ogniCento({ campi: { totComp: 3000, totTratt: 1000, netto: 2000 }, voci: [] });
  assert.equal(x.find(p => p.id === 'altre').euro, 0); assert.equal(x.find(p => p.id === 'ignote').euro, 1000);
});
test('le voci scritte in modi diversi si riconoscono', () => {
  const casi = { 'Add.le regionale 2025': 'addreg', 'ADDIZIONALE COMUNALE 2025': 'addcom', 'Straordinario 15%': 'straordinario', 'Lavoro straordinario 30 %': 'straordinario', 'Ctr. IVS': 'ivs', 'Contributo INPS': 'ivs', 'Scatti anzianità': 'scatti', 'Permessi L.104/92': 'permessi104', '13ma mensilità': 'tredicesima', 'Ritenute IRPEF': 'irpef', 'Trattamento integrativo L.21/2020': 'trattint', 'Contributo FIS': 'ammortizzatori', 'INPS-FPLD/IVS -c/DIP': 'ivs', 'FSBS-Somministr. TI-c/DIP': 'ammortizzatori', "FESTIVITA' NO TFR": 'festivita', 'IND.SOST. MENSA NO TFR': 'mensa', 'SMART WORKING': 'smart', 'TRATTENUTA MENSA MC': 'mensatratt', 'Totale crediti da 730': 'conguagliocredito', 'Saldo cont. 730 da rimb.': 'conguagliocredito', 'ASSENZA RETRIBUITA': 'assenzapagata', 'Cessione del quinto': 'quinto', 'Addizionale regionale 2025 rata 3/11': 'addreg' };
  for (const [t, id] of Object.entries(casi)) assert.ok(riconosci(t).some(v => v.id === id), t);
});
test('nessuna forma di scrittura appartiene a due voci dello stesso lato', () => {
  for (const t of ['Ferie', 'Malattia', 'IRPEF', 'Mensa', 'Contributo aggiuntivo 1', 'Festività', 'Acconto', 'Conguaglio IRPEF']) {
    const lati = riconosci(t).map(v => v.lato); assert.equal(new Set(lati).size, lati.length, t);
  }
  assert.equal(new Set(VOCI.map(v => v.id)).size, VOCI.length);
});
test('codice fiscale e IBAN: vero il giusto, falso il sbagliato', () => {
  assert.ok(ibanValido('IT60 X054 2811 1010 0000 0123 456')); assert.ok(!ibanValido('IT61X0542811101000000123456'));
  assert.ok(cfValido('RSSMRA80A01H501U')); assert.ok(!cfValido('RSSMRA80A01H501A'));
});
