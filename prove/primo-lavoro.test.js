import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LETTERA, letteraFirma, provaMassima } from '../src/firma.js';
import { INGREDIENTI, ingredienti, letteraPizza, nomePizza } from '../src/ingredienti.js';
import { leggi } from '../src/lettura.js';
import { pezziDaPdf } from '../src/pdf.js';

test('prova: fisso sei mesi, a termine un giorno ogni quindici', () => {
  assert.equal(provaMassima(0).testo, '6 mesi');
  // sei mesi: 182 giorni diviso 15 fa 12; quattro mesi: 121 diviso 15 fa 8, come nell'esempio della fonte; un mese: il minimo, 2
  for (const [m, g] of [[1, 2], [4, 8], [6, 12], [9, 18], [24, 48]]) assert.equal(provaMassima(m).testo, `${g} giorni di lavoro`, m + ' mesi');
});
test('le domande si scrivono bene, anche con una cosa sola', () => {
  assert.match(letteraFirma([LETTERA[0]]), /alcune cose: quale contratto collettivo applicate, con il codice CNEL\. Potete/); assert.match(letteraFirma(LETTERA.slice(0, 3)), /; e la paga lorda/);
  assert.match(letteraPizza(INGREDIENTI.slice(0, 1)), /Potete dirmi se sono previsti/);
});
test('gli ingredienti vengono dalla busta, non dal niente', async () => {
  const apri = async n => leggi(await pezziDaPdf(new Uint8Array(readFileSync(new URL(`./cedolini/${n}.pdf`, import.meta.url))))), stati = s => Object.fromEntries(ingredienti(s).map(x => [x.id, x.stato]));
  assert.deepEqual(stati(await apri('job-asterischi')), { pasti: 'si', piu: 'si', pensione: 'si', sanita: 'si', casa: 'no', premio: 'no', quattordici: 'no', riposo: 'si' });
  assert.equal(stati(await apri('agenzia-giusto')).casa, 'si'); assert.equal(stati(await apri('job-alto')).casa, 'no'); assert.ok(ingredienti(null).every(x => x.stato === 'no'));
  assert.equal(nomePizza(0), 'Marinara'); assert.equal(nomePizza(8), 'Con tutto sopra');
});
