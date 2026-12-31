import test from 'node:test';
import assert from 'node:assert/strict';
import { MEDIE, casa, dividi, macchina, perEuro, rataMassima } from '../src/soldi.js';
const vicino = (a, b, t = 0.5) => assert.ok(Math.abs(a - b) <= t, `${a} ≠ ${b}`);

test('rata: un prestito restituito mese per mese finisce a zero', () => {
  for (const [tasso, mesi] of [[3.75, 360], [10.8, 60], [0, 24]]) { let d = perEuro(tasso, mesi) * 100; for (let i = 0; i < mesi; i++) d = d * (1 + tasso / 1200) - 100; vicino(d, 0, 0.01); }
});
test('rata massima: un terzo, rate che ci sono già, uso della macchina, spese', () => {
  const g = { mese: 1500, medio: 1620 };
  vicino(rataMassima(g).rata, 540); vicino(rataMassima({ ...g, altre: 100, uso: 290 }).rata, 150);
  const s = rataMassima({ ...g, spese: 1000 }); vicino(s.rata, 350); assert.equal(s.frena, 'spese');
  assert.equal(rataMassima({ ...g, spese: 2000 }).rata, 0); assert.equal(rataMassima({ ...g, altre: 900 }).rata, 0);
});
test('casa: mutuo all\'80% e soldi da avere', () => {
  const h = casa({ rata: 500, tasso: 3.75, anni: 30 }); vicino(h.mutuo, 107964, 5); vicino(h.prezzo * 0.8, h.mutuo); vicino(h.servono, h.prezzo * 0.2366 + h.mutuo * 0.0025 + MEDIE.speseCasa);
});
test('macchina: anticipo e interessi', () => {
  const m = macchina({ rata: 200, tasso: 10.8, mesi: 60, anticipo: 1000 }); vicino(m.prestito, 9241, 5); vicino(m.prezzo, m.prestito + 1000); vicino(m.interessi, 12000 - m.prestito);
});
test('dividere la paga: 50/30/20, spese vere, spese troppo alte', () => {
  const d = dividi({ mese: 1500 }); assert.deepEqual([d.necessarie, d.piacere, d.via].map(Math.round), [750, 450, 300]); assert.equal(d.mesi, 8);
  const e = dividi({ mese: 1500, necessarie: 1000 }); vicino(e.piacere, 300); vicino(e.via, 200); vicino(e.necessarie + e.piacere + e.via, 1500);
  vicino(dividi({ mese: 1500, necessarie: 1700 }).manca, 200); assert.equal(dividi({ mese: 1500, necessarie: 1500 }).mesi, null);
});
