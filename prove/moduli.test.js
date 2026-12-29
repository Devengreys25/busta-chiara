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
