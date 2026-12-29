// Il cedolino rifatto semplice: prima i dati (qui sotto, provati), poi il disegno su un foglio A4.
// Non porta nomi, azienda o codici, perché la lettura non li conserva. E dice chiaro che non è un documento ufficiale.
import { controlla, euro, giroContabile, ogniCento } from './controlli.js';
import { GRUPPI } from './copia.js';
import { MESI, PER_ID, RATEI } from './voci.js';

const c2 = n => Math.round(n * 100) / 100;
const MASSIMO = 11;

export function datiSemplici(s, { nascondi = false } = {}) {
  const giro = giroContabile(s), somma = l => s.voci.reduce((t, v) => t + v[l], 0);
  const totComp = c2((s.campi.totComp ?? somma('comp')) - giro), totTratt = c2((s.campi.totTratt ?? somma('tratt')) - giro);
  const netto = s.campi.netto ?? c2(totComp - totTratt);
  const lato = (l, totale) => {
    const m = new Map(), metti = (id, nome, spiega, n) => { const x = m.get(id) || { id, nome, spiega, importo: 0 }; x.importo = c2(x.importo + n); m.set(id, x); };
    for (const v of s.voci) {
      if (!v[l] || v.id === 'assenzepagate') continue;
      const p = PER_ID[v.id];
      if (!p) metti('ignota', 'Voci non riconosciute', 'Cercale sul cedolino originale.', v[l]);
      else if (nascondi && p.delicata) metti('altro', 'Altre voci', '', v[l]);
      else metti(v.id, p.nome, p.spiega.split(/(?<=[.:])\s/)[0].replace(/:$/, '.'), v[l]);
    }
    // le assenze pagate sono un giro contabile: si tolgono dalla paga intera, dove erano state contate due volte
    if (l === 'comp' && giro && m.has('paga')) m.get('paga').importo = c2(m.get('paga').importo - giro);
    let r = [...m.values()].sort((a, b) => b.importo - a.importo);
    if (r.length > MASSIMO) { const coda = r.slice(MASSIMO - 1); r = [...r.slice(0, MASSIMO - 1), { id: 'coda', nome: `Altre ${coda.length} voci più piccole`, spiega: '', importo: c2(coda.reduce((t, x) => t + x.importo, 0)) }]; }
    const resto = c2(totale - r.reduce((t, x) => t + x.importo, 0));
    if (Math.abs(resto) >= 0.01) r.push({ id: 'resto', nome: 'Il resto, che non ho letto', spiega: 'Cercalo sul cedolino originale.', importo: resto });
    return r;
  };
  const arrotondamento = c2(netto - (totComp - totTratt));
  return {
    quando: s.mese ? `${MESI[s.mese - 1][0].toUpperCase()}${MESI[s.mese - 1].slice(1)} ${s.anno}` : 'Il tuo mese', netto, totComp, totTratt, arrotondamento,
    guadagnato: lato('comp', totComp), tolto: lato('tratt', totTratt), parti: (ogniCento(s) || []).filter(p => p.su100 > 0),
    scorte: (s.ratei || []).map(x => ({ nome: RATEI.find(r => r.id === x.id).nome, valore: x.saldo, ore: s.ore })),
    chiedi: controlla(s).filter(x => x.stato === 'chiedi').map(x => x.titolo), delicate: s.voci.some(v => PER_ID[v.id]?.delicata),
  };
}

const L = 1240, H = 1754, BLU = '#2234a4', SCURO = '#151b3d', TENUE = '#545c7c', RIGA = '#dde1ee', CHIARO = '#d5dcff';
export function disegnaFoglio(d, aMano) {
  const t = document.createElement('canvas'), k = 4 / 3; t.width = L * k; t.height = H * k;
  const g = t.getContext('2d'); g.scale(k, k);
  const f = (peso, px, colore) => { g.font = `${peso} ${px}px Gabarito,"Segoe UI",system-ui,sans-serif`; if (colore) g.fillStyle = colore; };
  const s = (testo, x, y, destra) => { g.textAlign = destra ? 'right' : 'left'; g.fillText(testo, x, y); };
  const quadro = (id, x, y, l) => { const c = GRUPPI[id].col; g.beginPath(); g.roundRect(x, y, l, l, l * 0.16); if (c) { g.fillStyle = c; g.fill(); } else { g.strokeStyle = CHIARO; g.lineWidth = 2; g.stroke(); } };
  // accorcia con i puntini solo se non ci sta davvero
  const entro = (testo, largo) => { if (g.measureText(testo).width <= largo) return testo; let x = testo; while (x && g.measureText(x + '…').width > largo) x = x.slice(0, -1); return x.replace(/[\s,.;:]+$/, '') + '…'; };
  g.fillStyle = '#fff'; g.fillRect(0, 0, L, H);

  // la risposta
  g.fillStyle = BLU; g.fillRect(0, 0, L, 520);
  f(700, 34, CHIARO); s(d.quando, 72, 104);
  f(700, 40, '#fff'); s('Ti arrivano', 72, 196);
  let px = 128; do { f(800, px); px -= 4; } while (g.measureText(euro(d.netto)).width > 600); g.fillStyle = '#fff'; s(euro(d.netto), 66, 316);
  f(500, 28, CHIARO); s(`Hai guadagnato ${euro(d.totComp)}`, 72, 390); s(`e ti hanno tolto ${euro(d.totTratt)}.`, 72, 428);
  let i = 0; for (const p of d.parti) for (let n = 0; n < p.su100; n++, i++) quadro(p.id, 706 + (i % 10) * 27, 84 + Math.floor(i / 10) * 27, 23);
  d.parti.forEach((p, n) => { const y = 102 + n * 60; quadro(p.id, 1000, y - 16, 18); f(800, 32, '#fff'); s(`${p.su100}%`, 1030, y + 4); f(500, 20, CHIARO); s(GRUPPI[p.id].nome, 1030, y + 26); });
  f(500, 20, CHIARO); s('Un quadratino è l\'1% di quello che hai guadagnato.', 706, 428);

  // le due colonne
  // poche righe: più aria e spiegazione intera su due righe; tante righe: si stringe
  const passo = Math.min(104, 700 / Math.max(d.guadagnato.length, d.tolto.length, 1));
  const colonna = (titolo, totale, righe, x, segno) => {
    const w = 508; let y = 604; f(800, 38, SCURO); s(titolo, x, y); f(800, 32); s(euro(totale), x + w, y, true); y += 24;
    const alto = passo;
    for (const r of righe) {
      g.fillStyle = RIGA; g.fillRect(x, y, w, 2);
      f(700, 26, SCURO); const imp = `${segno}${euro(Math.abs(r.importo))}`, largo = g.measureText(imp).width; s(imp, x + w, y + 33, true); s(entro(r.nome, w - largo - 24), x, y + 33);
      if (r.spiega && alto >= 58) {
        f(400, 19, TENUE); let uno = r.spiega, due = '';
        if (alto >= 88) while (g.measureText(uno).width > w) { const k = uno.lastIndexOf(' '); if (k < 0) break; due = uno.slice(k + 1) + (due ? ' ' + due : ''); uno = uno.slice(0, k); }
        s(entro(uno, w), x, y + 59); if (due) s(entro(due, w), x, y + 83);
      }
      y += alto;
    }
    g.fillStyle = RIGA; g.fillRect(x, y, w, 2); return y;
  };
  const fine = Math.max(colonna('Guadagnato', d.totComp, d.guadagnato, 72, ''), colonna('Tolto', d.totTratt, d.tolto, 660, '−'));

  // in fondo: da parte e da chiedere
  let y = Math.max(fine + 68, 1330); f(800, 30, SCURO);
  if (d.scorte.length) {
    s('Hai da parte', 72, y);
    d.scorte.slice(0, 4).forEach((x, n) => { const a = 72 + n * 132, v = x.ore ? x.valore / 8 : x.valore; f(800, 46, SCURO); s(v.toLocaleString('it-IT', { maximumFractionDigits: 1 }), a, y + 62); f(500, 19, TENUE); s(x.nome, a, y + 90); });
    f(400, 18, TENUE); s(d.scorte[0].ore ? 'Giornate da 8 ore.' : 'Ore o giorni, come sul cedolino.', 72, y + 122);
  }
  const X = d.scorte.length ? 660 : 72; f(800, 30, SCURO); s(d.chiedi.length ? 'Da chiedere all\'ufficio paghe' : 'I conti che posso fare tornano', X, y);
  f(500, 22, d.chiedi.length ? '#8a3d00' : TENUE);
  (d.chiedi.length ? d.chiedi.slice(0, 4) : ['Somme, contributi e tasse, dove si può controllare.']).forEach((x, n) => s(entro(x, L - 72 - X), X, y + 42 + n * 32));

  g.fillStyle = RIGA; g.fillRect(72, H - 142, L - 144, 2);
  f(700, 22, SCURO); s('Riepilogo personale, non è un documento ufficiale', 72, H - 100);
  f(400, 19, TENUE); s(`Non vale come busta paga e non la sostituisce. ${aMano ? 'I numeri sono stati scritti a mano. ' : ''}Fatto con Busta Chiara.`, 72, H - 70);
  t.setAttribute('role', 'img'); t.setAttribute('aria-label', `${d.quando}: ti arrivano ${euro(d.netto)}. Guadagnato ${euro(d.totComp)}: ${d.guadagnato.map(r => `${r.nome} ${euro(r.importo)}`).join(', ')}. Tolto ${euro(d.totTratt)}: ${d.tolto.map(r => `${r.nome} ${euro(r.importo)}`).join(', ')}. Riepilogo personale, non ufficiale.`);
  return t;
}

// Un PDF di una pagina A4 che contiene l'immagine. Si scrive a mano: niente librerie.
export function pdfDaJpeg(jpeg, w, h) {
  const e = new TextEncoder(), pezzi = [], inizi = []; let n = 0;
  const metti = x => { const b = typeof x === 'string' ? e.encode(x) : x; pezzi.push(b); n += b.length; };
  const ogg = (i, testo, dati) => { inizi[i] = n; metti(`${i} 0 obj\n${testo}\n`); if (dati) { metti('stream\n'); metti(dati); metti('\nendstream\n'); } metti('endobj\n'); };
  const cont = e.encode('q 595.28 0 0 841.89 0 0 cm /F Do Q');
  metti('%PDF-1.4\n%\u00e2\u00e3\n');
  ogg(1, '<</Type/Catalog/Pages 2 0 R/Lang(it-IT)>>'); ogg(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  ogg(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</F 4 0 R>>>>/Contents 5 0 R>>');
  ogg(4, `<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpeg.length}>>`, jpeg);
  ogg(5, `<</Length ${cont.length}>>`, cont); ogg(6, '<</Title(Riepilogo personale non ufficiale)/Creator(Busta Chiara)>>');
  const x = n; metti(`xref\n0 7\n0000000000 65535 f \n${[1, 2, 3, 4, 5, 6].map(i => String(inizi[i]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 7/Root 1 0 R/Info 6 0 R>>\nstartxref\n${x}\n%%EOF`);
  const tutto = new Uint8Array(n); let o = 0; for (const p of pezzi) { tutto.set(p, o); o += p.length; } return tutto;
}
