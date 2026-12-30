// Imitazioni di moduli pubblicati online (guide di sindacati, studi, software house). Etichette e posizioni dalle guide, numeri nostri.
// Da dove vengono: vault/Come-funziona/Moduli.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { leggi } from '../src/lettura.js';
import { controlla } from '../src/controlli.js';
import { datiCheContano } from '../src/essenziali.js';

const it = (n, d = 2) => n.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
function nuovo() { const pezzi = []; return { pezzi, S: (t, x, y, destra, l = 5) => { t = typeof t === 'number' ? it(t) : t; const w = t.length * l; pezzi.push({ t, x: destra ? x - w : x, y, w, h: 8, pag: 1 }); } }; }
const D = (t, x, y, S) => S(t, x, y, 1), ferie = (s, id = 'ferie') => { const x = s.ratei.find(r => r.id === id); return x && [x.residuo, x.maturato, x.goduto, x.saldo]; };

test('modulo con i due punti: paga in riga, tasse dentro la tabella, ferie e permessi affiancati', () => {
  const { pezzi, S } = nuovo(), p = 3;
  S('LIVELLO', 285, 780, 0, p); S('4', 292, 768); S('DATA ASSUNZIONE', 340, 780, 0, p); S('MESE RETRIBUITO', 30, 755, 0, p); S('NOVEMBRE 2026', 44, 743); S('ORE LAVORABILI', 162, 755, 0, p); D('168,00', 230, 743, S);
  S('PAGA BASE', 37, 728); S(':', 147, 728); D(1500, 242, 728, S); S("SCATTI ANZ.TA' :", 256, 728); D(20, 462, 728, S); S('SUP.ASSORB.', 476, 728); S(':', 585, 728); D(230, 680, 728, S);
  S('TIPO CONTR.: INDETERMINATO', 37, 650); S('TOTALE ELEMENTI', 500, 657, 0, p); D(1750, 682, 657, S);
  S('COD.', 40, 640, 0, p); S('DESCRIZIONE', 170, 640, 0, p); S('ORE/GG/%', 337, 640, 0, p); S('DATO BASE', 430, 640, 0, p); S('RITENUTE', 530, 640, 0, p); S('COMPETENZE', 622, 640, 0, p);
  const righe = [['110', 'RETRIBUZIONE DEL MESE', 160, 0, 0, 1666.67], ['140', 'FERIE USUFRUITE NEL MESE', 8, 0, 0, 83.33], ['06H', 'BUONI PASTO - VALORE ESENTE', 20, 160, 0, 0], ['063', 'FRINGE BENEFIT', 0, 100, 0, 0], ['', 'TOTALE COMPETENZE LORDE', 0, 1750, 0, 0], ['', 'QUOTA TFR MATURATA', 0, 121, 0, 0], ['', 'IMPONIBILE E CONTRIBUTO INPS', '9,19%', 1750, 160.83, 0], ['', 'IMPONIBILE INAIL', 0, 1750, 0, 0], ['', 'IMPONIBILE IRPEF', 0, 1589.17, 0, 0], ['', 'RITENUTA IRPEF LORDA', 0, 365.51, 0, 0], ['', 'TOTALE DETRAZIONI', 30, 200, 0, 0], ['', 'RITENUTA IRPEF NETTA', 0, 0, 165.51, 0], ['', 'TOT. IMP. INPS ANNUALE DIPEND.', 0, 19250, 0, 0], ['98P', 'TOTALE IMPONIB. IRPEF ANNUALE', 0, 17480.87, 0, 0], ['', 'TOTALE RITENUTA IRPEF ANNUALE', 0, 1820.61, 0, 0]];
  righe.forEach(([c, t, q, b, r, k], i) => { const y = 625 - i * 14.6; if (c) S(c, 37, y); S(t, 80, y); if (q) D(q, 388, y, S); if (b) D(b, 490, y, S); if (r) D(r, 586, y, S); if (k) D(k, 682, y, S); });
  S('TOTALE RITENUTE', 500, 118, 0, p); D(326.34, 586, 104, S); S('TOTALE COMPETENZE', 595, 118, 0, p); D(1750, 682, 104, S); S('ARR. PRECEDENTE', 353, 90, 0, p); S('ARR. ATTUALE', 427, 90, 0, p); D(0.34, 490, 76, S); S('NETTO IN BUSTA', 500, 80, 0, p); D(1424, 682, 80, S);
  const teste = [['RES. ANNO PREC.', 37, -3.4, 109], ['MATURATE', 118, 146.63, 197], ['GODUTE', 199, 100, 272], ['RESIDUE', 280, 43.23, 352], ['RES. ANNO PREC.', 367, 98, 439], ['MATURATI', 449, 66, 521], ['GODUTI', 530, 4, 602], ['RESIDUI', 610, 160, 682]];
  for (const [t, x, n, x1] of teste) { S(t, x, 61, 0, p); D(n, x1, 47, S); } [...'FERIE'].forEach((l, i) => S(l, 30, 40 + i * 3, 0, 2)); [...'PERM.'].forEach((l, i) => S(l, 360, 40 + i * 3, 0, 2));
  const s = leggi(pezzi);
  assert.deepEqual([s.mese, s.anno, s.campi.totComp, s.campi.totTratt, s.campi.netto, s.mensile, s.campi.impFisc, s.campi.irpefLorda, s.campi.irpefNetta], [11, 2026, 1750, 326.34, 1424, 1750, 1589.17, 365.51, 165.51]);
  assert.deepEqual(s.voci.map(v => [v.id, v.comp, v.tratt]), [['paga', 1666.67, 0], ['ferie', 83.33, 0], ['ivs', 0, 160.83], ['irpef', 0, 165.51]]); assert.equal(s.campi.impPrev, 1750);
  assert.equal(s.livelloPer.H011, '4'); assert.deepEqual([s.scritto.base, s.scritto.scatti, s.scritto.superAss], [1500, 20, 230]);
  assert.deepEqual(ferie(s), [-3.4, 146.63, 100, 43.23]); assert.deepEqual(ferie(s, 'rol'), [98, 66, 4, 160]);
  assert.deepEqual(datiCheContano(s).filter(d => !d.ho).map(d => d.id), ['contratto', 'livello']); assert.deepEqual(controlla(s).filter(c => c.stato === 'chiedi' && /^(?:somma|netto|rateo)/.test(c.id)), []);
});
test('ratei nelle viste di Zucchetti: spettante, residui, numeri col punto e «//»', () => {
  const prova = (teste, righe, ore, passo = 80) => { const { pezzi, S } = nuovo(); S('RATEI', 40, 100); teste.forEach((t, i) => S(t, 160 + i * passo, 100)); righe.forEach(([t, ...n], j) => { S(t, 40, 88 - j * 12); n.forEach((x, i) => x !== null && S(x, 160 + i * passo, 88 - j * 12)); if (ore) S('ORE', 500, 88 - j * 12); }); return leggi(pezzi); };
  assert.deepEqual(ferie(prova(['Residuo A.P', 'Spettante', 'Goduto', 'Saldo'], [['Ferie', '2.1666', '15.25', '//', '17.4166']])), [2.1666, 15.25, 0, 17.4166]);
  assert.deepEqual(ferie(prova(['Maturato', 'Goduto', 'Residuo', 'Residuo A.P'], [['Ferie', '20,00000', '5,00000', '18,00000', '3,00000'], ['Permessi', '40,00000', '8,00000', '32,00000', null]], 1)), [3, 20, 5, 18]);
  const s = prova(['Residuo AP', 'Maturato', 'Goduto', 'Saldo'], [['Ferie', '40,00000', '8,00000', null, '48,00000'], ['Perm.P.A.R.', '10,00000', '30,00000', '4,00000', '36,00000']], 1); assert.deepEqual([ferie(s), ferie(s, 'rol'), s.ore], [[40, 8, 0, 48], [10, 30, 4, 36], true]);
  assert.deepEqual(ferie(prova(['Annuale spettante', 'Residuo anno precedente', "Maturato dell'anno", "Pagate nell'anno", 'Residuo fine mese'], [['Ferie', '176,00', '10,00', '120,00', '30,00', '100,00']], 0, 140)), [10, 120, 30, 100]);
});
test('elementi della retribuzione su più righe, col totale in fondo al riquadro', () => {
  const { pezzi, S } = nuovo(); S('MINIMO', 60, 700); S('SCATTI', 140, 700); S('SUP.ASS.', 220, 700); D(1600, 120, 690, S); D(25, 200, 690, S); D(75, 280, 690, S); S('E.D.R.', 60, 678); D(10.33, 120, 668, S); S('TOTALE', 460, 650); D(1710.33, 540, 640, S);
  const s = leggi(pezzi); assert.deepEqual([s.scritto?.base, s.scritto?.scatti, s.scritto?.superAss, s.mensile], [1600, 25, 75, 1710.33]);
});
test('modulo delle Poste: ferie in una colonna, etichetta e numero', () => {
  const { pezzi, S } = nuovo();
  S('MESE RETRIBUTIVO', 40, 800); S('OTTOBRE 2026', 40, 789); S('04. MINIMO CONTRATTUALE', 40, 760); D(1400, 300, 760, S); S('05. CONTINGENZA', 40, 748); D(520, 300, 748, S); S('15. TOTALE RETRIBUZIONE', 40, 736); D(1920, 300, 736, S);
  S('CODICE', 40, 700); S('DESCRIZIONE DEI CODICI', 100, 700); S('QUANTITÀ', 300, 700); S('VALORE UNIT.', 360, 700); S('COMPETENZE', 440, 700); S('TRATTENUTE', 510, 700); S('0100', 40, 688); S('STIPENDIO', 100, 688); D(1920, 490, 688, S); S('0500', 40, 676); S('CONTRIBUTI', 100, 676); D(176.45, 560, 676, S); S('0510', 40, 664); S('IRPEF', 100, 664); D(200, 560, 664, S); S('TOTALE LORDO', 40, 640); D(1920, 200, 640, S); S('NETTO PAGATO (euro)', 300, 640); D(1543.55, 500, 640, S);
  [['Residuo Ferie A.P.', 5], ['Spett. Ferie A.C.', 26], ['Ferie fruite', 12], ['Residuo Ferie', 19], ['P.I.R. Spett.', 6], ['P.I.R. Fru.', 2], ['P.I.R. Res.', 4]].forEach(([t, n], i) => { S(t, 40, 600 - i * 12); D(n, 220, 600 - i * 12, S); });
  const s = leggi(pezzi); assert.deepEqual([s.mese, s.campi.netto, s.campi.totComp, s.mensile], [10, 1543.55, 1920, 1920]); assert.deepEqual(ferie(s), [5, 26, 12, 19]);
});

// Le buste difficili dell'anno: premio tassato a parte, anticipo di tredicesima, conguaglio di dicembre. IRPEF solo nei riquadri in fondo.
function mese({ nome, voci, contributi, sotto = [], netta, debito, credito, comp, tratt }) {
  const { pezzi, S } = nuovo(); let y = 700; S(nome, 400, 780);
  S('DESCRIZIONE VOCE', 60, y); S('IMPORTO UNITARIO', 260, y); S('COMPETENZE', 420, y); S('TRATTENUTE', 510, y);
  for (const [t, k, r] of [...voci, ...contributi]) { y -= 12; S(t, 60, y); if (k) D(k, 470, y, S); if (r) D(r, 560, y, S); }
  S('Ratei', 60, y -= 14); for (const r of sotto) { y -= 12; S(r[0], 60, y); r.slice(1).forEach((n, i) => D(n, 300 + i * 90, y, S)); }
  y -= 30; S('IMPOSTA NETTA', 480, y); D(netta, 545, y - 11, S); y -= 30; S('CONGUAGLIO CREDITO', 330, y, 0, 4); S('CONGUAGLIO DEBITO', 460, y, 0, 4); if (credito) D(credito, 402, y - 11, S); if (debito) D(debito, 528, y - 11, S);
  y -= 30; S('TOT COMPETENZE', 330, y, 0, 4); S('TOT TRATTENUTE', 460, y, 0, 4); D(comp, 386, y - 11, S); D(tratt, 516, y - 11, S); S('NETTO', 400, y - 30); S('****' + it(Math.round((comp - tratt) * 100) / 100), 440, y - 42); return leggi(pezzi);
}
const torna = s => { const t = l => Math.round(s.voci.reduce((n, v) => n + v[l], 0) * 100) / 100; assert.deepEqual([t('comp'), t('tratt')], [s.campi.totComp, s.campi.totTratt]); assert.ok(s.voci.every(v => v.id), JSON.stringify(s.voci)); return Object.fromEntries(s.voci.map(v => [v.id, v.comp - v.tratt])); };
test('premio tassato a parte: IRPEF e imposta ridotta entrano insieme', () => {
  const s = mese({ nome: 'Maggio 2026', voci: [['PREMIO NO TFR DETASSATO', 2000], ['RETRIBUZIONE', 3000]], contributi: [['INPS-FPLD/IVS -c/DIP', 0, 459.5], ['INPS-IVS Addiz. -c/DIP', 0, 3.15]], sotto: [["Imp. sost.dell'irpef", 1816.2, 18.16]], netta: 500, comp: 5000, tratt: 980.81 });
  assert.deepEqual(torna(s), { premio: 2000, paga: 3000, ivs: -459.5, ivs1: -3.15, irpef: -500, sostitutiva: -18.16 }); assert.equal(s.aParte, 1816.2); assert.ok(!controlla(s).some(c => c.id === 'ivs1'));
});
test('dicembre: conguaglio a debito, a credito, e 1% restituito', () => {
  const base = { nome: 'Dicembre 2026', voci: [['RETRIBUZIONE', 3000]], netta: 600, comp: 3000 }, ivs = ['INPS-FPLD/IVS -c/DIP', 0, 275.7], reso = ['INPS-IVS Addiz. -c/DIP', 20, 0];
  assert.deepEqual(torna(mese({ ...base, contributi: [ivs, reso], debito: 150, tratt: 1005.7 })), { paga: 3000, ivs: -275.7, ivs1meno: 20, irpef: -600, conguagliodebito: -150 });
  const c = mese({ ...base, contributi: [ivs, reso], credito: 180, tratt: 675.7 }); assert.deepEqual(torna(c), { paga: 3000, ivs: -275.7, ivs1meno: 20, irpef: -600, irpefmeno: 180 }); assert.ok(!controlla(c).some(x => x.stato === 'chiedi'));
  assert.ok(mese({ ...base, contributi: [ivs], credito: 180, tratt: 999 }).voci.every(v => v.id !== 'irpef'), 'se il totale non torna, niente');
});
test('anticipo di tredicesima: è una tredicesima', () => {
  assert.deepEqual(torna(mese({ nome: 'Novembre 2026', voci: [['RETRIBUZIONE', 3000], ['ANT.TREDICESIMA H', 2500]], contributi: [['INPS-FPLD/IVS -c/DIP', 0, 505.45]], netta: 1100, comp: 5500, tratt: 1605.45 })), { paga: 3000, tredicesima: 2500, ivs: -505.45, irpef: -1100 });
});

test('tredicesima a un\'ora più bassa: si dice quale pezzo resta fuori, e si chiede', () => {
  const w = { base: 2000, contingenza: 500, edr: 10.33, ear: 40, superAss: 0, superNo: 0, super: 0, integrazioni: 150, scatti: 0 }, mensile = 2728.88, ora = mensile / 173.33;
  const s = q => ({ ccnl: 'I192', livello: 'B1', mese: 11, anno: 2026, mensile, scritto: w, ratei: [], campi: {}, voci: [{ id: 'paga', ore: 100, base: ora, comp: 1, tratt: 0 }, { id: 'tredicesima', ore: 173, base: q / 173.33, comp: 1, tratt: 0 }] }), c = q => controlla(s(q)).find(x => x.id === 'mensilita');
  const due = c(mensile - 178.55); assert.equal(due.stato, 'chiedi'); assert.match(due.testo, /proprio Integrazioni \(150,00.€\) e IDR \(28,55.€\)/); assert.match(due.domanda, /articolo 75/);
  assert.match(c(mensile - 150).testo, /proprio Integrazioni \(150,00.€\)\./); assert.ok(!/IDR/.test(c(mensile - 150).testo)); assert.ok(!/proprio/.test(c(mensile - 77).testo)); assert.equal(c(mensile).stato, 'ok');
  const simili = s(2757.47 - 178.55); Object.assign(simili, { mensile: 2757.47, scritto: { ...w, scatti: 28.59 } }); simili.voci[0].base = 2757.47 / 173.33; assert.match(controlla(simili).find(x => x.id === 'mensilita').testo, /Integrazioni \(150,00.€\) e Scatti di anzianità \(28,59.€\) oppure IDR \(28,55.€\).*Se è l'IDR/);
});
