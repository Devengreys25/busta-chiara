// La copia da condividere: nasce da pochi numeri interi e da scritte fisse. Non riceve il cedolino.
export const GRUPPI = {
  netto: { nome: 'A te', spiega: 'È quello che arriva sul tuo conto.', col: '#ffffff' },
  contributi: { nome: 'Pensione', spiega: 'La tua parte di contributi INPS: pensione, malattia, disoccupazione. L\'azienda ne versa altri, che qui non vedi.', col: '#93a8ff' },
  irpef: { nome: 'Tasse', spiega: 'L\'IRPEF, la tassa sul reddito. Va allo Stato, già con gli sconti che ti spettano.', col: '#ff8b4d' },
  addizionali: { nome: 'Regione e Comune', spiega: 'Le tasse di dove abiti. Quasi sempre a rate, sul reddito dell\'anno prima.', col: '#ffd257' },
  altre: { nome: 'Altro', spiega: 'Quote, rate, mensa e altre voci. Le trovi una per una in «Righe».', col: '#86dccb' },
  ignote: { nome: 'Non capite', spiega: 'Trattenute di cui non conosco il dettaglio. Non vuol dire che siano sbagliate.', col: null },
};
const solo = cento => cento.map(p => ({ id: p.id, q: Math.round(p.su100) })).filter(p => GRUPPI[p.id] && p.q > 0);

export function testoCopia(cento) {
  return ['Ogni 100 € che guadagno:', ...solo(cento).map(p => `${p.q} € ${GRUPPI[p.id].nome}`)].join('\n');
}
export function disegnaCopia(cento) {
  const dati = solo(cento), t = document.createElement('canvas');
  t.width = 1080; t.height = 1160;
  t.setAttribute('role', 'img'); t.setAttribute('aria-label', testoCopia(cento));
  const g = t.getContext('2d'), f = (peso, px) => { g.font = `${peso} ${px}px Gabarito,"Segoe UI",system-ui,sans-serif`; };
  const quadro = (id, x, y, l) => { const c = GRUPPI[id].col; g.beginPath(); g.roundRect(x, y, l, l, l * .16); if (c) { g.fillStyle = c; g.fill(); } else { g.strokeStyle = '#d5dcff'; g.lineWidth = 4; g.stroke(); } };
  g.fillStyle = '#2234a4'; g.fillRect(0, 0, 1080, 1160);
  g.fillStyle = '#fff'; f(800, 104); g.fillText('Ogni 100 €', 72, 160); g.fillText('che guadagno', 72, 262);
  let i = 0;
  for (const p of dati) for (let k = 0; k < p.q; k++, i++) quadro(p.id, 72 + (i % 10) * 60, 350 + Math.floor(i / 10) * 60, 52);
  let y = 352;
  for (const p of dati) {
    quadro(p.id, 696, y + 8, 38);
    g.fillStyle = '#fff'; f(800, 68); g.fillText(`${p.q} €`, 750, y + 50);
    g.fillStyle = '#d5dcff'; f(500, 34); g.fillText(GRUPPI[p.id].nome, 750, y + 90); y += 118;
  }
  g.fillStyle = '#d5dcff'; f(500, 38); g.fillText('Fatto con Busta Chiara', 72, 1080);
  return t;
}
