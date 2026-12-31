import test from 'node:test';
import assert from 'node:assert/strict';
import { MEDIE, casa, dividi, macchina, perEuro, provaCasa, provaMacchina, rataMassima } from '../src/soldi.js';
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
  const m = macchina({ rata: 200, tasso: 10.8, mesi: 60, budget: 1000 }); vicino(m.prestito, 9241, 5); vicino(m.prezzo, m.prestito + 1000); vicino(m.interessi, 12000 - m.prestito);
});
test('dividere la paga: 50/30/20, spese vere, spese troppo alte', () => {
  const d = dividi({ mese: 1500 }); assert.deepEqual([d.necessarie, d.piacere, d.via].map(Math.round), [750, 450, 300]); assert.equal(d.mesi, 8);
  const e = dividi({ mese: 1500, necessarie: 1000 }); vicino(e.piacere, 300); vicino(e.via, 200); vicino(e.necessarie + e.piacere + e.via, 1500);
  vicino(dividi({ mese: 1500, necessarie: 1700 }).manca, 200); assert.equal(dividi({ mese: 1500, necessarie: 1500 }).mesi, null);
});
test('questa macchina la reggo? sì, al limite, no, senza rate', () => {
  const b = { reggi: 250, tasso: 10.8, mesi: 60 };
  assert.equal(provaMacchina({ ...b, prezzo: 8000 }).esito, 'si'); assert.equal(provaMacchina({ ...b, prezzo: 11000 }).esito, 'limite'); assert.equal(provaMacchina({ ...b, prezzo: 5000, budget: 6000 }).prestito, 0);
  const no = provaMacchina({ ...b, prezzo: 15000, budget: 1000 }); assert.equal(no.esito, 'no');
  // con il budget che manca la rata diventa proprio quella che si regge
  vicino(provaMacchina({ ...b, prezzo: 15000, budget: 1000 + no.manca }).rata, 250, 0.01);
  const lungo = provaMacchina({ ...b, prezzo: 13000 }); assert.equal(lungo.piu.mesi, 72); assert.ok(lungo.piu.rata <= 250 && lungo.piu.interessi > lungo.interessi); assert.equal(provaMacchina({ ...b, prezzo: 13000, massimo: 60 }).piu, null);
});
test('questa casa la reggo? budget e rata, e il prezzo massimo torna indietro', () => {
  const b = { reggi: 600, tasso: 3.75, anni: 30 };
  for (const budget of [20000, 40000, 80000, 200000]) {
    const h = casa({ rata: 600, tasso: 3.75, anni: 30, budget }); vicino(h.servono, budget, 1); assert.ok(h.mutuo <= h.prezzo * 0.8 + 1);
    assert.notEqual(provaCasa({ ...b, prezzo: h.prezzo - 100, budget }).esito, 'no'); assert.equal(provaCasa({ ...b, prezzo: h.prezzo + 500, budget }).esito, 'no');
    const c = provaCasa({ ...b, prezzo: h.prezzo + 20000, budget }); assert.ok(c.manca > 0); assert.notEqual(provaCasa({ ...b, prezzo: h.prezzo + 20000, budget: budget + c.manca + 1 }).esito, 'no');
  }
  assert.equal(provaCasa({ ...b, prezzo: 100000, budget: 200000 }).mutuo, 0); assert.equal(casa({ rata: 600, tasso: 3.75, anni: 30, budget: 3000 }).prezzo, 0);
});
