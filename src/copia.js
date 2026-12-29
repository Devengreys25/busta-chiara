// La copia da condividere: nasce da pochi numeri interi e da scritte fisse. Non riceve il cedolino.
export const GRUPPI = {
  netto: { nome: 'Restano a te', spiega: 'È quello che arriva sul conto.', col: '#1d7f5c' },
  contributi: { nome: 'Pensione e tutele', spiega: 'La tua parte di contributi INPS.', col: '#2f43a8' },
  irpef: { nome: 'IRPEF', spiega: 'La tassa sul reddito, già con gli sconti.', col: '#c2571a' },
  addizionali: { nome: 'Regione e Comune', spiega: 'Le loro tasse, quasi sempre a rate.', col: '#a88410' },
  altre: { nome: 'Altre trattenute', spiega: 'Quote, rate e altre voci. Le trovi riga per riga.', col: '#7b7f95' },
  ignote: { nome: 'Non riconosciute', spiega: 'Trattenute di cui non conosco il dettaglio. Non vuol dire che siano sbagliate.', col: '#c9cddd' },
};
const solo = cento => cento.map(p => ({ id: p.id, q: Math.round(p.su100) })).filter(p => GRUPPI[p.id] && p.q > 0);

export function testoCopia(cento) {
  return ['Ogni 100 € che guadagno:', ...solo(cento).map(p => `${p.q} € ${GRUPPI[p.id].nome}`)].join('\n');
}
export function disegnaCopia(cento) {
  const dati = solo(cento), t = document.createElement('canvas'), L = 1080;
  t.width = L; t.height = 560 + dati.length * 74 + 70;
  t.setAttribute('role', 'img'); t.setAttribute('aria-label', testoCopia(cento));
  const g = t.getContext('2d'), f = (peso, px) => { g.font = `${peso} ${px}px "Avenir Next","Segoe UI",Roboto,system-ui,sans-serif`; };
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, t.width, t.height);
  g.fillStyle = '#1c2447'; f(700, 60); g.fillText('Ogni 100 € che guadagno', 70, 130);
  const lato = 41, passo = 47.2; let i = 0;
  for (const p of dati) for (let k = 0; k < p.q; k++, i++) {
    g.fillStyle = GRUPPI[p.id].col; g.fillRect(70 + (i % 20) * passo, 190 + Math.floor(i / 20) * passo, lato, lato);
  }
  let y = 510;
  for (const p of dati) {
    g.fillStyle = GRUPPI[p.id].col; g.fillRect(70, y - 32, 36, 36);
    g.fillStyle = '#1c2447'; f(400, 42); g.fillText(GRUPPI[p.id].nome, 130, y);
    f(700, 42); g.textAlign = 'right'; g.fillText(`${p.q} €`, L - 70, y); g.textAlign = 'left'; y += 74;
  }
  g.fillStyle = '#59617f'; f(400, 30); g.fillText('Fatto con Busta Chiara', 70, y + 20);
  return t;
}
