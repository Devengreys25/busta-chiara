import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { pezziDaPdf } from '../src/pdf.js';
import { leggi } from '../src/lettura.js';
import { datiSemplici, pdfDaJpeg } from '../src/semplice.js';
const dir = new URL('./cedolini/', import.meta.url), apri = async n => leggi(await pezziDaPdf(new Uint8Array(readFileSync(new URL(n, dir)))));
const tot = r => Math.round(r.reduce((t, x) => t + x.importo, 0) * 100) / 100;

test('nel foglio semplice le righe fanno sempre i totali, anche unendo le voci personali', async () => {
  for (const f of readdirSync(dir).filter(x => x.endsWith('.pdf'))) for (const nascondi of [false, true]) {
    const d = datiSemplici(await apri(f), { nascondi });
    assert.equal(tot(d.guadagnato), d.totComp, f); assert.equal(tot(d.tolto), d.totTratt, f);
    assert.ok(d.guadagnato.length <= 12 && d.tolto.length <= 12);
  }
});
test('le voci personali spariscono e le assenze pagate non confondono', async () => {
  const s = await apri('giusto-c.pdf');
  assert.ok(datiSemplici(s).tolto.some(x => x.id === 'pignoramento')); assert.ok(!JSON.stringify(datiSemplici(s, { nascondi: true })).includes('104') && !datiSemplici(s, { nascondi: true }).tolto.some(x => x.id === 'pignoramento'));
  const z = datiSemplici(await apri('zucchetti-giusto.pdf'));
  assert.ok(!z.tolto.some(x => x.id === 'assenzepagate')); assert.equal(z.guadagnato.find(x => x.id === 'paga').importo, 2140 - 196.8);
});
test('il PDF si apre', async () => { const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs'); assert.equal((await getDocument({ data: pdfDaJpeg(new Uint8Array([255, 216, 255, 217]), 1, 1), verbosity: 0 }).promise).numPages, 1); });
