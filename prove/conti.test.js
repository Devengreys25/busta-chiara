import test from 'node:test';
import assert from 'node:assert/strict';
import { contiTasse, contoVoce, redditoStimato } from '../src/conti.js';
import { REGOLE } from '../src/regole.js';

test('IRPEF passo per passo: due scaglioni, sconti, netta', () => {
  const s = { anno: 2026, mese: 10, voci: [{ id: 'ivs', comp: 0, tratt: 275.7 }], campi: { impPrev: 3000, impFisc: 2724.3, irpefLorda: 665.69, detrLav: 80, irpefNetta: 585.69 } };
  const x = Object.fromEntries(contiTasse(s).map(c => [c.titolo, c]));
  assert.equal(x['Imponibile fiscale'].fa, 2724.3); assert.equal(x['IRPEF lorda'].passi.length, 2); assert.ok(x['IRPEF lorda'].torna); assert.equal(x['IRPEF netta'].fa, 585.69); assert.ok(x['IRPEF netta'].torna);
});
test('dalla detrazione al reddito, e ritorno', () => {
  for (const r of [18000, 24000, 30000, 45000]) assert.ok(Math.abs(redditoStimato(REGOLE[2026].detrazioneLavoro(r) * 31 / 365, 2026, 10) - r) < 1, r);
  assert.equal(redditoStimato(1955 * 31 / 365, 2026, 10), null);
});
test('una riga mostra il conto solo se torna', () => {
  assert.equal(contoVoce({ ore: 10, base: 12.5, comp: 125, tratt: 0 }), '10,00 ore × 12,50 € = 125,00 €');
  assert.equal(contoVoce({ ore: 10, base: 12.5, comp: 130, tratt: 0 }), '');
  assert.equal(contoVoce({ base: 2000, aliq: 9.19, comp: 0, tratt: 183.8 }), '2.000,00 € × 9,19% = 183,80 €');
});
