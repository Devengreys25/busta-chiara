// La paga è una pizza: ogni fetta è larga quanto la sua percentuale, e ogni voce ha il suo gusto.
// Qui si calcolano solo le forme, uguali per la pagina (SVG) e per le immagini (canvas).
export const GUSTI = {
  netto: ['#d9412a', '#a82612'], contributi: ['#f4dfb0', '#d3ae6a'], irpef: ['#f28a2e', '#c4611a'],
  addizionali: ['#f2c14b', '#c98f25'], altre: ['#4d8a4b', '#336634'], ignote: ['#9a8674', '#736151'],
};
const CROSTA = ['#c47a33', '#e2a257', '#b0662a'];
const n1 = n => Math.round(n * 10) / 10;
const punto = (r, a) => { const t = (a - 90) * Math.PI / 180; return [r * Math.cos(t), r * Math.sin(t)]; };
const cerchio = (x, y, r) => `M${n1(x - r)} ${n1(y)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`;
function spicchio(r, a, b, [u, v] = [0, 0]) {
  if (b - a > 359.9) return cerchio(0, 0, r);
  const [x, y] = punto(r, a).map((n, i) => n + [u, v][i]), [X, Y] = punto(r, b).map((n, i) => n + [u, v][i]);
  return `M${n1(u)} ${n1(v)}L${n1(x)} ${n1(y)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${n1(X)} ${n1(Y)}Z`;
}
function foglia(x, y, l, giro) {
  const c = Math.cos(giro), s = Math.sin(giro), p = (u, v) => `${n1(x + u * c - v * s)} ${n1(y + u * s + v * c)}`;
  return [`M${p(-l, 0)}C${p(-l * 0.5, -l * 0.75)} ${p(l * 0.55, -l * 0.7)} ${p(l, 0)}C${p(l * 0.55, l * 0.62)} ${p(-l * 0.5, l * 0.68)} ${p(-l, 0)}Z`, `M${p(-l, 0)}C${p(-l * 0.5, -l * 0.75)} ${p(l * 0.55, -l * 0.7)} ${p(l, 0)}Z`];
}

// Un pezzo d'ananas: uno spicchio di anello, con il bordo più scuro e le fibre.
function ananas(x, y, giro) {
  const q = (r, a) => { const t = giro + a; return `${n1(x + r * Math.cos(t) - 8.5 * Math.cos(giro))} ${n1(y + r * Math.sin(t) - 8.5 * Math.sin(giro))}`; };
  const pezzo = (r, R, a) => `M${q(r, -a * 1.15)}L${q(R, -a)}Q${q(R * 1.12, 0)} ${q(R, a)}L${q(r, a * 1.15)}Q${q(r * 0.9, 0)} ${q(r, -a * 1.15)}Z`;
  return [[pezzo(3.2, 16, 0.56), '#b9770f'], [pezzo(4.2, 14.6, 0.5), '#ffe36b'], ...[-0.26, 0, 0.26].map(a => [`M${q(6.5, a - 0.05)}L${q(13, a - 0.03)}L${q(13, a + 0.03)}L${q(6.5, a + 0.05)}Z`, '#e0a526'])];
}

// parti: [{ id, su100 }]. «A te» sta in basso, le fette degli altri in alto. Il caso è finto: stessi dati, stessa pizza.
export function fette(parti) {
  const vive = parti.filter(p => GUSTI[p.id] && p.su100 > 0), tot = vive.reduce((t, p) => t + p.su100, 0) || 1;
  let seme = 7; const caso = (a, b) => { seme = (seme * 16807) % 2147483647; return a + (b - a) * seme / 2147483647; };
  const mia = vive.find(p => p.id === 'netto')?.su100 || 0;
  let a = 180 + mia / tot * 180;
  if (!mia) a = 0;
  const ordine = [...vive.filter(p => p.id !== 'netto'), ...vive.filter(p => p.id === 'netto')];
  return ordine.map(({ id, su100 }) => {
    const da = a, fa = da + su100 / tot * 360, largo = fa - da, [base, bordo] = GUSTI[id], forme = [];
    a = fa;
    const metti = (d, c) => forme.push({ d, c });
    // la tua parte è già tagliata, come una pizza vera: spicchi uguali di circa un ottavo, con un filo di spazio in mezzo
    const tagli = id === 'netto' && largo > 60 && largo < 359 ? Math.round(largo / 45) : 1, passo = largo / tagli;
    const spicchi = Array.from({ length: tagli }, (_, i) => { const d = da + i * passo, f = d + passo; return { da: d, fa: f, via: tagli > 1 ? punto(3.4, (d + f) / 2) : [0, 0], posti: [] }; });
    for (const q of spicchi) {
      for (const [r, c] of [[100, CROSTA[0]], [97.5, CROSTA[1]], [85.5, bordo], [83.5, base]]) metti(spicchio(r, q.da, q.fa, q.via), c);
      for (let i = 0; i < Math.floor(passo / 11); i++) { const [x, y] = punto(caso(88.5, 95), caso(q.da + 2, q.fa - 2)); metti(cerchio(x + q.via[0], y + q.via[1], caso(1, 2.2)), CROSTA[2]); }
    }
    // gli ingredienti si danno uno spicchio per volta, così nessuno finisce sotto il coltello
    let turno = 0;
    const posto = m => { const q = spicchi[turno++ % tagli]; for (let i = 0; i < 200; i++) {
      const r = caso(Math.min(24, 14 + m), 81 - m), marg = r > m + 2 ? Math.asin((m + 2) / r) * 180 / Math.PI : 90;
      if (passo < 359 && passo <= 2 * marg) continue;
      const [x, y] = punto(r, passo > 359 ? caso(0, 360) : caso(q.da + marg, q.fa - marg));
      if (q.posti.every(([u, v, n]) => Math.hypot(x - u, y - v) > m + n + 1.5)) { q.posti.push([x, y, m]); return [x + q.via[0], y + q.via[1]]; }
    } return null; };
    const spargi = (quanti, m, fai) => { turno = 0; for (let i = 0; i < quanti; i++) { const p = posto(m); if (p) fai(...p); } };
    const grande = largo > 60, k = largo / 360;
    if (id === 'netto') {
      spargi(Math.max(1, Math.round(17 * k)), grande ? 11 : 7, (x, y) => {
        const m = grande ? 11 : 7, pp = Array.from({ length: 9 }, (_, j) => { const r = m * caso(0.84, 1.06), t = j * 2 * Math.PI / 9; return [x + r * Math.cos(t), y + r * Math.sin(t)]; });
        const blob = dy => { let d = ''; pp.forEach((q, j) => { const s = pp[(j + 1) % 9], t = pp[(j + 2) % 9]; if (!j) d = `M${n1((q[0] + s[0]) / 2)} ${n1((q[1] + s[1]) / 2 + dy)}`; d += `Q${n1(s[0])} ${n1(s[1] + dy)} ${n1((s[0] + t[0]) / 2)} ${n1((s[1] + t[1]) / 2 + dy)}`; }); return d + 'Z'; };
        metti(blob(1.6), '#f0d3a4'); metti(blob(0), '#fff6e3');
      });
      spargi(Math.max(1, Math.round(9 * k)), 8, (x, y) => { const [d, s] = foglia(x, y, 9.5, caso(0, 6)); metti(d, '#2c6b38'); metti(s, '#43894c'); });
    } else if (id === 'contributi') spargi(Math.max(1, Math.round(34 * k)), 5, (x, y) => { metti(cerchio(x, y, 5), '#3b2430'); metti(cerchio(x, y, 2), '#b9543c'); });
    else if (id === 'irpef') spargi(Math.max(1, Math.round(26 * k)), 8, (x, y) => { for (const f of ananas(x, y, caso(0, 6.28))) metti(...f); });
    else spargi(Math.max(1, Math.round(40 * k)), 2.4, (x, y) => metti(cerchio(x, y, 2.4), id === 'ignote' ? '#4f4137' : '#fff0c2'));
    return { id, su100, medio: (da + fa) / 2, largo, forme };
  });
}
// Di quanto si stacca una fetta, verso fuori. Quella tua resta al suo posto.
export const stacca = (f, quanto = 15) => (f.id === 'netto' || f.largo > 359 ? [0, 0] : punto(quanto, f.medio).map(n1));
export const versoFuori = (f, r) => punto(r, f.medio);

export function pizzaSuTela(g, parti, x, y, raggio) {
  const k = raggio / 100; g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = 'rgba(60,12,4,.42)'; g.fill(new Path2D(cerchio(1.5, 5, 104)));
  for (const f of fette(parti)) { const [u, v] = stacca(f); g.save(); g.translate(u, v); for (const s of f.forme) { g.fillStyle = s.c; g.fill(new Path2D(s.d)); } g.restore(); }
  g.restore();
}

// La pizza del mese: dipende da cosa c'è nella busta. Con malattia, congedi o pignoramenti non si scherza: niente nome.
const SERIE = ['malattia', 'congedo', 'permessi104', 'pignoramento'];
const TIPI = [
  [['tredicesima', 'quattordicesima'], 'Con il bordo ripieno', 'C\'è una mensilità in più.'],
  [['premio'], 'Con il tartufo', 'C\'è un premio, e non capita tutti i mesi.'],
  [['smart'], 'Da asporto', 'Hai lavorato anche da casa.'],
  [['straordinario', 'maggiorazioni'], 'Doppia mozzarella', 'Ci sono ore in più, o più pesanti.'],
  [['ferie'], 'Marinara', 'Ci sono dentro le ferie, anche se il mare non l\'hai visto.'],
];
export const serio = voci => voci.some(v => SERIE.includes(v.id));
export function pizzaDelMese(voci) {
  const ha = ids => voci.some(v => ids.includes(v.id));
  if (!voci.length || serio(voci)) return null;
  const t = TIPI.find(([ids]) => ha(ids));
  if (t) return { nome: t[1], perche: t[2] };
  return voci.length >= 12 ? { nome: 'Capricciosa', perche: 'Ha tante voci diverse: le trovi una per una in «La busta».' } : { nome: 'Margherita', perche: 'Semplice: paga e trattenute, niente di strano.' };
}
