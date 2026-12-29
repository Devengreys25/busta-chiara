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
    assert.ok(d.guadagnato.length <= 12 && d.tolto.length <= 20);
    // stessi gruppi e stessi numeri dello scontrino nella schermata
    for (const p of d.parti.filter(p => p.id !== 'netto')) assert.ok(Math.abs(tot(d.tolto.filter(x => x.gruppo === p.id)) - p.euro) < 0.03, `${f}: ${p.id}`);
  }
});
test('le voci personali spariscono e le assenze pagate non confondono', async () => {
  const s = await apri('giusto-c.pdf');
  assert.ok(datiSemplici(s).tolto.some(x => x.id === 'pignoramento')); assert.ok(!JSON.stringify(datiSemplici(s, { nascondi: true })).includes('104') && !datiSemplici(s, { nascondi: true }).tolto.some(x => x.id === 'pignoramento'));
  const z = datiSemplici(await apri('zucchetti-giusto.pdf'));
  assert.ok(!z.tolto.some(x => x.id === 'assenzepagate')); assert.equal(z.guadagnato.find(x => x.id === 'paga').importo, 2140 - 196.8);
});
test('il PDF si apre', async () => { const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs'); assert.equal((await getDocument({ data: pdfDaJpeg(new Uint8Array([255, 216, 255, 217]), 1, 1), verbosity: 0 }).promise).numPages, 1); });

test('mese finito: al passato; mese in corso o senza data: al presente', async () => {
  const { giaPassato } = await import('../src/voci.js'), oggi = new Date(2026, 11, 29);
  assert.ok(giaPassato({ mese: 8, anno: 2026 }, oggi)); assert.ok(giaPassato({ mese: 12, anno: 2025 }, oggi));
  assert.ok(!giaPassato({ mese: 12, anno: 2026 }, oggi)); assert.ok(!giaPassato({ mese: 1, anno: 2027 }, oggi)); assert.ok(!giaPassato({ mese: null, anno: 2026 }, oggi));
});
