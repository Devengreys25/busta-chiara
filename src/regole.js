// Le regole, anno per anno. Ogni numero ha la sua fonte: vedi vault/Regole/2026.md e 2027.md.
// Un anno che non c'è qui non si controlla: meglio dire «non lo so» che usare le regole sbagliate.
export const FONTI = {
  irpef: { nome: 'Legge 199/2025 (Bilancio 2026)', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2025-12-30;199' },
  cuneo: { nome: 'Legge 207/2024, art. 1, commi 4-9', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2024-12-30;207' },
  tuir: { nome: 'TUIR, art. 13', url: 'https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.del.presidente.della.repubblica:1986-12-22;917~art13' },
  inps: { nome: 'INPS, circolare 6 del 30 gennaio 2026' },
  irpef2027: { nome: 'Legge di bilancio 2027, commi 29-31', url: 'https://documenti.camera.it/leg19/dossier/pdf/ID0016i.pdf' },
  under30: { nome: 'Legge di bilancio 2027, comma 174', url: 'https://documenti.camera.it/leg19/dossier/Pdf/ID0016d.pdf' },
};

export const REGOLE = {
  2026: {
    scaglioni: [[28000, 0.23], [50000, 0.33], [Infinity, 0.43]],
    aliquoteIvs: [
      [0.0919, 'l\'aliquota più comune nel settore privato'],
      [0.0949, 'l\'aliquota delle aziende con cassa integrazione straordinaria'],
      [0.0584, 'l\'aliquota degli apprendisti'],
    ],
    fonteIrpef: FONTI.irpef,
    sogliaAggiuntivoMese: 4685,
    detrazioneLavoro(r) {
      if (r <= 15000) return 1955;
      if (r <= 28000) return 1910 + 1190 * (28000 - r) / 13000;
      if (r <= 50000) return 1910 * (50000 - r) / 22000;
      return 0;
    },
    // Comma 1.1: sta a parte perché non tutti i programmi paghe la mettono nella stessa casella.
    aumentoDetrazione: r => (r > 25000 && r <= 35000 ? 65 : 0),
    ulterioreDetrazione(r) {
      if (r <= 20000 || r > 40000) return 0;
      return r <= 32000 ? 1000 : 1000 * (40000 - r) / 8000;
    },
    quotaSommaEsente(r) {
      if (r > 20000) return 0;
      return r <= 8500 ? 0.071 : r <= 15000 ? 0.053 : 0.048;
    },
  },
};

// 2027: cambia solo il secondo scaglione, e per quest'anno soltanto. Detrazioni e bonus restano quelli del 2026.
// La soglia dell'1% INPS del 2027 esce a fine gennaio: fino ad allora vale quella vecchia, e i controlli lasciano un margine.
REGOLE[2027] = {
  ...REGOLE[2026],
  scaglioni: [[28000, 0.23], [55000, 0.33], [Infinity, 0.43]],
  fonteIrpef: FONTI.irpef2027,
  inpsProvvisorio: true,
  // Primo contratto fisso della vita, firmato nel 2026 o 2027 prima dei 30 anni: il 30% della paga non paga IRPEF, fino a 40.000 €.
  under30: { quota: 0.3, tetto: 40000 },
};
export const senzaTasse = (R, imponibile) => R.under30 ? Math.min(imponibile, R.under30.tetto) * R.under30.quota : 0;

// L'anno di cui usare le regole: quello di oggi, se lo conosciamo, altrimenti l'ultimo che c'è.
export const annoRegole = (oggi = new Date()) => { const a = oggi.getFullYear(), noti = Object.keys(REGOLE).map(Number); return REGOLE[a] ? a : a < noti[0] ? noti[0] : noti.at(-1); };

export function irpefLordaMese(regole, imponibile) {
  let resto = imponibile, giu = 0, tot = 0;
  for (const [su, a] of regole.scaglioni) {
    const fetta = Math.min(resto, su / 12 - giu);
    if (fetta <= 0) break;
    tot += fetta * a; resto -= fetta; giu = su / 12;
  }
  return tot;
}

export function irpefAnno(R, imponibile) {
  let giu = 0, tot = 0;
  for (const [su, a] of R.scaglioni) { tot += Math.max(0, Math.min(imponibile, su) - giu) * a; giu = su; }
  return tot;
}
