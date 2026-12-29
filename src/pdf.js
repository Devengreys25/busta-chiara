// pdf.js gira nella pagina stessa, senza processi separati e senza scaricare niente.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as lavoratore from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
globalThis.pdfjsWorker = lavoratore;

export async function pezziDaPdf(dati) {
  const doc = await pdfjs.getDocument({ data: dati, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, verbosity: 0 }).promise;
  const pezzi = [];
  for (let pag = 1; pag <= Math.min(doc.numPages, 6); pag++) {
    const t = await (await doc.getPage(pag)).getTextContent();
    for (const i of t.items) if (i.str) pezzi.push({ t: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: i.height || Math.abs(i.transform[3]) || 8, pag });
  }
  await doc.loadingTask.destroy();
  return pezzi;
}
