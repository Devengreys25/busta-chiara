import { pizzaSuTela } from './pizza.js';
// La copia da condividere: nasce da pochi numeri interi e da scritte fisse. Non riceve il cedolino.
export const GRUPPI = {
  netto: { nome: 'A te', ruolo: 'La tua pizza', spiega: 'Questa è tua: arriva sul conto, bella calda.', col: '#d9412a' },
  contributi: { nome: 'Pensione', ruolo: 'Le pizze per dopo', spiega: 'Questa la metto da parte per dopo. Va all\'INPS, per la pensione. L\'azienda ne aggiunge altra, che qui non vedi.', col: '#f4dfb0' },
  irpef: { nome: 'Tasse', ruolo: 'La legna del forno', spiega: 'Quella con l\'ananas: non l\'hai ordinata tu, ma c\'è. È l\'IRPEF, la tassa sul reddito, e va allo Stato, già con gli sconti che ti spettano.', col: '#f28a2e' },
  addizionali: { nome: 'Regione e Comune', ruolo: 'I lampioni in strada', spiega: 'Questa accende i lampioni di dove abiti. Quasi sempre a rate, sul reddito dell\'anno prima.', col: '#f2c14b' },
  altre: { nome: 'Altro', ruolo: 'Le monete nel barattolo', spiega: 'Monete nel barattolo. Quote, rate, mensa e altre voci. Le trovi una per una in «La busta».', col: '#4d8a4b' },
  ignote: { nome: 'Non capite', ruolo: 'L\'ingrediente misterioso', spiega: 'Trattenute di cui non conosco il dettaglio. Non vuol dire che siano sbagliate.', col: '#9a8674' },
};
const solo = cento => cento.map(p => ({ id: p.id, q: Math.round(p.su100) })).filter(p => GRUPPI[p.id] && p.q > 0);

export function testoCopia(cento) {
  return ['Chi si è mangiato la mia paga:', ...solo(cento).map(p => `${p.q}% ${GRUPPI[p.id].nome}`)].join('\n');
}
export function disegnaCopia(cento) {
  const dati = solo(cento), t = document.createElement('canvas'), righe = Math.ceil(dati.length / 2);
  t.width = 1080; t.height = 1130 + righe * 146;
  t.setAttribute('role', 'img'); t.setAttribute('aria-label', testoCopia(cento));
  const g = t.getContext('2d'), f = (peso, px) => { g.font = `${peso} ${px}px Gabarito,"Segoe UI",system-ui,sans-serif`; };
  g.fillStyle = '#bd2f18'; g.fillRect(0, 0, t.width, t.height);
  g.fillStyle = '#fff6e3'; f(800, 104); g.fillText('Chi si è mangiato', 72, 160); g.fillText('la mia paga?', 72, 262);
  pizzaSuTela(g, dati.map(p => ({ id: p.id, su100: p.q })), 540, 680, 330);
  dati.forEach((p, i) => {
    const x = 72 + (i % 2) * 490, y = 1140 + Math.floor(i / 2) * 146;
    g.beginPath(); g.arc(x + 20, y - 18, 20, 0, 7); g.fillStyle = '#e2a257'; g.fill(); g.beginPath(); g.arc(x + 20, y - 18, 14, 0, 7); g.fillStyle = GRUPPI[p.id].col; g.fill();
    g.fillStyle = '#fff6e3'; f(800, 62); g.fillText(`${p.q}%`, x + 60, y); f(600, 32); g.fillText(GRUPPI[p.id].nome, x + 60, y + 40); f(400, 26); g.fillText(GRUPPI[p.id].ruolo, x + 60, y + 72);
  });
  f(500, 34); g.textAlign = 'right'; g.fillText('Pizza Spiegata', 1008, t.height - 40);
  return t;
}
