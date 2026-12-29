// Buste inventate con impaginazioni combinate a caso: nomi delle colonne, abbreviazioni, ordine, totali sotto o di lato, contributi in tabella o in un riquadro.
// Non sono moduli veri: servono a misurare quanto regge la lettura quando il modulo non l'abbiamo mai visto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { leggi } from '../src/lettura.js';
import { controlla } from '../src/controlli.js';

let seme = 42;
const caso = n => { seme = (seme + 0x6D2B79F5) | 0; let t = Math.imul(seme ^ (seme >>> 15), 1 | seme); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }, uno = a => a[caso(a.length)], c2 = n => Math.round(n * 100) / 100;
const it = n => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }), us = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const TITOLI = [['COMPETENZE', 'TRATTENUTE'], ['Competenze', 'Ritenute'], ['Spettanze', 'Trattenute'], ['Importo competenze', 'Importo trattenute'], ['Accrediti', 'Addebiti'], ['COMPETENZE IN EURO', 'RITENUTE IN EURO'], ['A credito', 'A debito']];
const VOCE = ['Descrizione', 'DESCRIZIONE VOCE', 'Voce', 'Causale', 'Elementi', 'DESCRIZIONE DEI CODICI', 'Dettaglio'];
const NOMI = {
  paga: ['Retribuzione ordinaria', 'Stipendio base', 'Paga base', 'Retrib. mensile', 'Stipendio tabellare', 'Emolumenti mese', 'Ore ordinarie', 'RETR. ORDINARIA'],
  straordinario: ['Straordinario 25%', 'Straord. diurno', 'Lav. straord. feriale', 'STR. 15%', 'Ore supplementari'], permessi: ['Permessi goduti', 'Perm. retribuiti', 'ROL goduti', 'Ex festività godute'], ferie: ['Ferie godute', 'FERIE', 'Ferie god. mese'],
  indennita: ['Ind. di cassa', 'Ind. disagio', 'Indenn. funzione', 'Ind. reperibilità'], trasferta: ['Rimb. spese', 'Trasferta Italia', 'Rimborso chilometrico', 'Rimb. km auto'],
  ivs: ['Contributi IVS', 'Contr. INPS c/dip.', 'Ritenute previdenziali', 'INPS c/dipendente', 'CTR IVS FPLD', 'Rit. INPS'], irpef: ['Ritenute IRPEF', 'IRPEF netta', 'Ritenute fiscali', 'Rit. IRPEF mese', 'Imposta netta', 'I.R.P.E.F.'],
  addreg: ['Addizionale regionale 2025', 'Add. reg. IRPEF rata', 'ADD.LE REGIONALE AP', 'Addiz. Regione'], addcom: ['Addizionale comunale 2025', 'Add. com. acconto 2026', 'Addiz. Comune saldo'], sindacato: ['Quota sindacale', 'Tratt. sind. FILCAMS', 'Contr. associativo sindacale'], fondopensione: ['Fondo pensione', 'Contr. Cometa c/dip', 'Previdenza complementare'],
};
const TOT = { C: ['TOTALE COMPETENZE', 'Totale lordo', 'Tot. spettanze', 'TOT. COMPETENZE LORDE', 'Totale accrediti'], T: ['TOTALE TRATTENUTE', 'Totale ritenute', 'Tot. tratt.', 'Totale ritenute e trattenute', 'TOTALE ADDEBITI'], N: ['NETTO IN BUSTA', 'Netto a pagare', 'NETTO PAGATO (euro)', 'Totale netto', 'Netto del mese', 'Netto a Voi spettante', 'IMPORTO NETTO', 'Netto corrisposto'] };
const CAS = { impPrev: ['Imponibile INPS', 'Imp. previdenziale', 'IMP.LE CONTRIBUTIVO', 'Imponibile sociale'], impFisc: ['Imponibile fiscale', 'Imp. IRPEF mese', 'Imponibile IRPEF'], irpefLorda: ['IRPEF lorda', 'Imposta lorda', 'TOT. IRPEF LORDA'], detrLav: ['Detr. lavoro dipendente', 'DETR. ART. 13', 'Detrazioni lav. dip.'] };

function busta() {
  const f = caso(8) ? it : us, pezzi = [], alto = 8, scrivi = (t, x, y, destra) => { const w = t.length * 4.2; pezzi.push({ t, x: destra ? x - w : x, y, w, h: alto, pag: 1 }); };
  const paga = 1300 + caso(150000) / 100, voci = [['paga', paga, 0]];
  for (const id of ['straordinario', 'permessi', 'ferie', 'indennita', 'trasferta']) if (caso(2)) voci.push([id, c2(20 + caso(20000) / 100), 0]);
  const lordo = c2(voci.reduce((s, v) => s + v[1], 0)), ivs = c2(lordo * 0.0919), fisc = c2(lordo - ivs), lorda = c2(Math.min(fisc, 28000 / 12) * 0.23 + Math.max(0, fisc - 28000 / 12) * 0.33), detr = c2(120 + caso(6000) / 100), irpef = c2(lorda - detr);
  const riquadro = caso(4) === 0; // contributi e IRPEF fuori dalla tabella
  const tolte = [['ivs', 0, ivs], ['irpef', 0, irpef]]; for (const id of ['addreg', 'addcom', 'sindacato', 'fondopensione']) if (caso(2)) tolte.push([id, 0, c2(3 + caso(4000) / 100)]);
  const tratt = c2(tolte.reduce((s, v) => s + v[2], 0)), netto = c2(lordo - tratt), tutte = [...voci, ...tolte];
  scrivi('AZIENDA INVENTATA SRL', 30, 800); scrivi('Rossi Mario', 30, 780); const mese = 1 + caso(11), M = 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre'.split(' ')[mese - 1], mm = String(mese).padStart(2, '0'); scrivi(uno([`Periodo di paga ${M} 2026`, `${M.toUpperCase()} 2026`, `Mese di retribuzione: ${M} 2026`, `Rata ${M} 2026`, `Periodo ${mm}/2026`, `Periodo dal 01/${mm}/2026 al 28/${mm}/2026`]), 300, 780); scrivi('Data assunzione 01/02/2020', 30, 765);
  const inverso = caso(2), [tc, tt] = uno(TITOLI), xc = inverso ? 460 : 540, xt = inverso ? 540 : 460, senza = caso(7) === 0; let y = 700;
  if (!senza) { if (caso(6)) { scrivi(uno(VOCE), 60, y); if (caso(2)) scrivi(uno(['Quantità', 'Ore/gg', 'Rif.']), 300, y, 1); if (caso(2)) scrivi(uno(['Importo unitario', 'Base', 'Valore unit.']), 385, y, 1); scrivi(tc, xc, y, 1); scrivi(tt, xt, y, 1); } else { const [p, q] = inverso ? [tc, tt] : [tt, tc], t = p + ' '.repeat(Math.max(2, Math.round((80 - q.length * 4.2) / 4.2))) + q; scrivi(uno(VOCE), 60, y); scrivi(t, 540, y, 1); } }
  y -= 16;
  for (const [id, a, b] of tutte) { if (riquadro && ['ivs', 'irpef'].includes(id)) continue; if (caso(2)) scrivi(String(100 + caso(9000)), 30, y); scrivi(uno(NOMI[id]), 60, y); if (id === 'paga' && caso(2)) scrivi(f(168), 300, y, 1); scrivi(f(a || b), a ? xc : xt, y, 1); y -= 12; }
  y -= 20;
  const cas = { impPrev: lordo, impFisc: fisc, irpefLorda: lorda, detrLav: detr }; let x = 40;
  for (const [k, n] of Object.entries(cas)) { scrivi(uno(CAS[k]), x, y); scrivi(f(n), x + 80, y - 11, 1); x += 135; }
  y -= 34;
  if (riquadro) { scrivi(uno(['Totale contributi', 'Tot. contr. c/dip', 'Ritenute sociali']), 40, y); scrivi(f(ivs), 120, y - 11, 1); scrivi(uno(['IRPEF netta', 'Imposta netta']), 175, y); scrivi(f(irpef), 255, y - 11, 1); y -= 34; }
  const modo = caso(3), tot = [[uno(TOT.C), lordo], [uno(TOT.T), tratt], [uno(TOT.N), netto]];
  if (modo === 0) tot.forEach(([t, n], i) => { scrivi(t, 40 + i * 180, y); scrivi(f(n), 130 + i * 180, y - 12, 1); });
  else if (modo === 1) tot.forEach(([t, n], i) => { scrivi(t, 330, y - i * 14); scrivi(f(n) + (caso(3) ? '' : ' €'), 545, y - i * 14, 1); });
  else tot.forEach(([t, n], i) => { scrivi(f(n), 130 + i * 180, y, 1); scrivi(t, 40 + i * 180, y - 11); });
  return { pezzi, tutte, atteso: { totComp: lordo, totTratt: tratt, netto, ...cas }, mese, tipo: { senza, riquadro, modo, straniero: f === us } };
}
test('600 impaginazioni mai viste: totali giusti e quasi tutte le righe capite', () => {
  const N = 600; let tot = 0, righe = 0, capite = 0, caselle = 0, falsi = 0, mesi = 0; const male = {};
  for (let i = 0; i < N; i++) {
    const b = busta(), s = leggi(b.pezzi), ok = ['totComp', 'totTratt', 'netto'].every(k => Math.abs((s.campi[k] ?? NaN) - b.atteso[k]) <= 0.02);
    if (ok) tot++; else { const k = JSON.stringify(b.tipo); male[k] = (male[k] || 0) + 1; }
    for (const [id, a, t] of b.tutte) { righe++; if (s.voci.some(v => v.id === id && Math.abs(v.comp - a) < 0.02 && Math.abs(v.tratt - t) < 0.02)) capite++; else if (process.env.VEDI) male[id] = (male[id] || 0) + 1; }
    if (s.mese === b.mese && s.anno === 2026) mesi++;
    if (['impPrev', 'impFisc', 'irpefLorda', 'detrLav'].every(k => s.campi[k] === b.atteso[k])) caselle++;
    if (controlla(s).some(c => c.stato === 'chiedi' && /^(sommaComp|sommaTratt|netto|irpefNetta)$/.test(c.id))) falsi++; // qui i conti tornano sempre: un «chiedi» è un falso allarme
  }
  const p = (a, b) => Math.round(a / b * 1000) / 10;
  if (process.env.VEDI) console.log({ totali: p(tot, N), righe: p(capite, righe), caselle: p(caselle, N), mesi: p(mesi, N), falsi: p(falsi, N), male });
  assert.ok(mesi / N >= 0.98, `mesi ${p(mesi, N)}%`); assert.ok(tot / N >= 0.98, `totali ${p(tot, N)}%`); assert.ok(capite / righe >= 0.97, `righe ${p(capite, righe)}%`); assert.ok(caselle / N >= 0.95, `caselle ${p(caselle, N)}%`); assert.ok(falsi / N <= 0.02, `falsi allarmi ${p(falsi, N)}%`);
});

test('cedolino pubblico: subtotali nelle colonne, dettaglio con imponibile e aliquota', () => {
  const pezzi = [], S = (t, x, y, d) => { const w = t.length * 4.2; pezzi.push({ t, x: d ? x - w : x, y, w, h: 8, pag: 1 }); };
  S('Rata: ottobre 2026', 40, 800); S('Codice voce', 40, 700); S('Descrizione voce', 110, 700); S('Imponibile', 340, 700, 1); S('Aliquota', 390, 700, 1); S('Ritenute', 470, 700, 1); S('Competenze', 545, 700, 1);
  [['Stipendio tabellare', 1700], ['Ind. di cassa', 120.5], ['Assegno pensionabile docenti', 180]].forEach(([t, n], i) => { S('KZ0' + i, 40, 685 - i * 12); S(t, 110, 685 - i * 12); S(it(n), 545, 685 - i * 12, 1); });
  [['INPDAP', 2000.5, 8.8, 176.04], ['Fondo credito', 2000.5, 0.35, 7]].forEach(([t, b, a, n], i) => { S(t, 110, 640 - i * 12); S(it(b), 340, 640 - i * 12, 1); S(it(a), 390, 640 - i * 12, 1); S(it(n), 470, 640 - i * 12, 1); });
  S('Totale ritenute fiscali al netto delle detrazioni', 110, 610); S(it(253.1), 470, 610, 1);
  S('Totale', 110, 580); S(it(436.14), 470, 580, 1); S(it(2000.5), 545, 580, 1); S('Totale netto', 110, 566); S(it(1564.36), 545, 566, 1);
  const s = leggi(pezzi);
  assert.deepEqual([s.mese, s.campi.totComp, s.campi.totTratt, s.campi.netto], [10, 2000.5, 436.14, 1564.36]);
  assert.deepEqual(s.voci.map(v => v.id), ['paga', 'indennita', null, 'ivs', 'pubblici', 'irpef']);
  assert.ok(!controlla(s).some(c => c.stato === 'chiedi' && /^somma|^netto$/.test(c.id)));
});
