import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { annoIntero, letteraAnno } from '../src/anno-intero.js';
import { netto } from '../src/confronta.js';
import { leggi } from '../src/lettura.js';
import { pezziDaPdf } from '../src/pdf.js';

const apri = async nome => leggi(await pezziDaPdf(new Uint8Array(readFileSync(new URL(`./cedolini/${nome}.pdf`, import.meta.url)))));
const sposta = (s, mese, anno = 2026) => ({ ...structuredClone(s), mese, anno });
const giusta = await apri('giusto-a'), storta = await apri('errore-irpef-a');

test('il totale è la somma dei netti e le fette fanno 100', () => {
  const m = [sposta(giusta, 3), sposta(giusta, 1), sposta(giusta, 2)], r = annoIntero(m);
  assert.ok(Math.abs(r.netto - 3 * netto(giusta)) < 0.02); assert.equal(r.parti.reduce((t, p) => t + p.su100, 0), 100); assert.deepEqual(r.mesi.map(s => s.mese), [1, 2, 3]); assert.equal(r.periodo, 'da gennaio a marzo');
  assert.ok(Math.abs(r.lordo - r.parti.reduce((t, p) => t + p.euro, 0)) < 0.02); assert.deepEqual(r.mancano, []);
});
test('i mesi che mancano, anche a cavallo di due anni', () => {
  assert.deepEqual(annoIntero([sposta(giusta, 11, 2025), sposta(giusta, 2), sposta(giusta, 3)]).mancano, ['dicembre 2025', 'gennaio 2026']);
  assert.equal(annoIntero(Array.from({ length: 15 }, (_, i) => sposta(giusta, i % 12 + 1, 2025 + Math.floor(i / 12)))).mesi.length, 12);
});
test('la stessa domanda in tre mesi si fa una volta sola', () => {
  const r = annoIntero([4, 5, 6].map(m => sposta(storta, m))), d = r.domande.find(x => /tassa piena/.test(x.titolo)), l = letteraAnno(r);
  assert.deepEqual(d.mesi, ['aprile', 'maggio', 'giugno']); assert.match(l, /Aprile, maggio e giugno\. Prendo come esempio giugno/); assert.equal(l.split(d.domanda).length, 2); assert.doesNotMatch(l, /sbagliat|errore/i);
});
test('la paga fissa che scende si chiede, se sale o cambia contratto no', () => {
  const paga = (m, x, ccnl = 'H011') => ({ ...sposta(giusta, m), mensile: x, ccnl }), chiede = m => annoIntero(m).domande.some(d => /scesa/.test(d.titolo));
  assert.ok(chiede([paga(1, 2000), paga(2, 1900), paga(3, 1900)])); assert.ok(!chiede([paga(1, 1900), paga(2, 2000), paga(3, 2000)])); assert.ok(!chiede([paga(1, 2000), paga(2, 1900, 'I192')]));
});
test('niente domande, niente lettera', () => assert.equal(letteraAnno({ domande: [], periodo: '' }), null));
