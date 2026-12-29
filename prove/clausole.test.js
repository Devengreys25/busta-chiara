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

test('perché questo contratto: ogni contratto ha un settore, e con l\'agenzia cambia la storia', async () => {
  const { SETTORE, passi } = await import('../src/scelta-contratto.js'), { CONTRATTI, AGENZIE, A_MANO } = await import('../src/contratti.js');
  for (const k of Object.keys(CONTRATTI)) if (k !== A_MANO && !AGENZIE.includes(k)) assert.ok(SETTORE[k], k);
  const testo = x => passi(x).flat().join(' '); assert.match(testo({ ccnl: 'H011', nome: 'Commercio' }), /negozi, uffici/); assert.match(testo({ ccnl: 'I192', nome: 'Autostrade e trafori', agenzia: true }), /applica Autostrade/); assert.match(testo({ ccnl: 'V212', nome: 'x', agenzia: true, soloAgenzia: true }), /utilizzatrice/);
});

test('da dove viene la paga: pezzi, gruppi, e il totale solo se è la somma', async () => {
  const { pezziPaga, domandaOrigine } = await import('../src/origine.js'), { leggi } = await import('../src/lettura.js');
  const P = (t, x, y) => ({ t, x, y, w: t.length * 4.5, h: 8, pag: 1 }), foglio = tot => [P('Paga base', 20, 621), P('2000,00', 170, 621), P('Contingenza', 220, 621), P('500,00', 330, 621), P('EDR', 380, 621), P('10,33', 540, 621), P('EAR', 20, 611), P('40,00', 170, 611), P('Integrazioni', 220, 611), P('150,00', 330, 611), P('XYZK', 380, 611), P('20,00', 540, 611), P("Scatti Anzianita'", 20, 600), P('28,59', 170, 600), P('TOTALE', 505, 593), P(tot, 535, 580), P('CNEL I192', 20, 660), P('LIVELLO B1', 200, 660)];
  const s = leggi(foglio('2748,92')); assert.equal(s.mensile, 2748.92); assert.equal(leggi(foglio('2700,00')).mensile, null);
  const p = pezziPaga(s); assert.deepEqual(p.map(x => [x.id, x.euro, x.gruppo]), [['base', 2000, 'contratto'], ['contingenza', 500, 'contratto'], ['edr', 10.33, 'contratto'], ['ear', 40, 'contratto'], ['scatti', 28.59, 'tempo'], ['integrazioni', 150, 'accordo'], ['altro', 20, 'boh']]);
  assert.match(p[4].testo, /corrisponde a uno scatto del tuo livello/); assert.match(p[5].testo, /articolo 32/); assert.ok(!JSON.stringify([s, p]).includes('XYZK')); assert.match(domandaOrigine(p), /«Integrazioni» \(150,00 €\) e gli altri 20,00 € fissi\. Da quale accordo vengono/); assert.equal(domandaOrigine(p.slice(0, 2)), null); assert.deepEqual(pezziPaga(null), []);
  const q = pezziPaga({ ...s, mensile: 2757.47 }); assert.deepEqual(q.map(x => x.id), ['base', 'contingenza', 'edr', 'ear', 'idr', 'scatti', 'integrazioni']); assert.equal(q[4].gruppo, 'contratto'); assert.match(domandaOrigine(q), /accordo viene\? E in caso di aumento del contratto resta uguale/);
  assert.equal(pezziPaga({ ...s, livello: 'C', mensile: 2757.47 }).at(-1).id, 'altro');
});
