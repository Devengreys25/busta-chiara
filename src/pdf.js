// pdf.js gira nella pagina stessa, senza processi separati e senza scaricare niente.
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as lavoratore from 'pdfjs-dist/legacy/build/pdf.worker.mjs';
globalThis.pdfjsWorker = lavoratore;

export async function pezziDaPdf(dati) {
  const doc = await pdfjs.getDocument({ data: dati, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, useWorkerFetch: false, verbosity: 0 }).promise;
  const pezzi = [];
  for (let pag = 1; pag <= Math.min(doc.numPages, 6); pag++) {
    const foglio = await doc.getPage(pag), t = await foglio.getTextContent(), testi = t.items.filter(i => i.str);
    // fogli girati di lato, con la rotazione della pagina o con il testo scritto in verticale: si raddrizzano
    const lato = testi.reduce((n, i) => n + Math.sign(Math.abs(i.transform[1]) - Math.abs(i.transform[0])) * i.str.length, 0) > 0;
    const su = lato && testi.reduce((n, i) => n + i.transform[1] * i.str.length, 0) > 0;
    for (const i of testi) {
      const [a, b, c, d, x, y] = i.transform;
      if (lato !== Math.abs(b) > Math.abs(a)) continue; // scritte di traverso sul bordo
      pezzi.push({ t: i.str, x: lato ? (su ? y : -y) : x, y: lato ? (su ? -x : x) : y, w: i.width, h: i.height || Math.abs(lato ? c : d) || 8, pag });
    }
  }
  await doc.loadingTask.destroy();
  return pezzi;
}
