import { euro } from './controlli.js';
import { netto } from './confronta.js';
import { MESI, PER_ID, RATEI } from './voci.js';

const segno = n => (n >= 0 ? '+' : '−') + euro(Math.abs(n));
const n1 = n => n.toLocaleString('it-IT', { maximumFractionDigits: 1 });
const T = {
  tariffa: c => [c.effetto > 0 ? 'Ogni ora vale di più' : 'Ogni ora vale di meno', `In media sei passato da ${euro(c.prima)} a ${euro(c.dopo)} lordi all'ora.`,
    c.aumento ? `Nel frattempo è scattato l'aumento del tuo contratto, dal 1° ${MESI[+c.aumento.split('-')[1] - 1]}. Non l'hai dovuto chiedere: vale per tutti.` : c.effetto > 0 ? 'Di solito vuol dire un aumento del contratto, uno scatto di anzianità o un cambio di livello.' : 'Può dipendere da come sono divise le ore fra lavoro, ferie e permessi. Se non ti torna, chiedi.'],
  ore: c => [`${n1(Math.abs(c.dopo - c.prima))} ore pagate in ${c.effetto > 0 ? 'più' : 'meno'}`, `Erano ${n1(c.prima)}, ora sono ${n1(c.dopo)}.`, 'Se sei pagato a ore conta il calendario: un mese può avere 20 giorni lavorativi e un altro 23. Non è un errore, a fine anno si compensa.'],
  sconosciute: () => ['Voci che non conosco', 'Una parte della differenza sta in righe che non so leggere. Le trovi nel dettaglio di ogni mese.'],
  altro: () => ['Arrotondamenti e resto', 'Quello che manca per arrivare alla differenza esatta.'],
  irpef: c => ['IRPEF', `Da ${euro(c.prima)} a ${euro(c.dopo)}.`, c.effetto < 0 ? 'Hai guadagnato di più, quindi paghi un po\' più tasse. Ma solo sulla parte in più: un aumento non ti fa mai prendere meno di prima solo per l\'IRPEF.' : 'Hai pagato meno tasse, di solito perché la paga del mese era più bassa o avevi più sconti.'],
  contributi: c => [PER_ID[c.id].nome, `Da ${euro(c.prima)} a ${euro(c.dopo)}.`, 'È una percentuale della paga: sale e scende con lei. Quella per la pensione resta a tuo nome.'],
};
function testo(c) {
  if (T[c.id]) return T[c.id](c);
  if (c.gruppo === 'contributi') return T.contributi(c);
  const v = PER_ID[c.id];
  return [v.nome, !c.prima ? `Prima non c'era, ora vale ${euro(c.dopo)}.` : !c.dopo ? `Prima valeva ${euro(c.prima)}, ora non c'è più.` : `Da ${euro(c.prima)} a ${euro(c.dopo)}.`, v.spiega];
}

export function paginaConfronta(el, testata, piede, r, dettaglio) {
  const nome = s => `${MESI[s.mese - 1]}${r.a.anno === r.b.anno ? '' : ` ${s.anno}`}`, A = nome(r.a), B = nome(r.b), ad = m => `${/^[ao]/.test(m) ? 'ad' : 'a'} ${m}`;
  const su = r.cause.filter(c => c.effetto > 0), giu = r.cause.filter(c => c.effetto < 0), tot = x => x.reduce((t, c) => t + c.effetto, 0);
  const max = Math.max(...r.cause.map(c => Math.abs(c.effetto)), 0.01);
  return [testata(),
    el('h1', {}, Math.abs(r.totale) < 0.005 ? `${B[0].toUpperCase() + B.slice(1)} e ${A}: stesso netto` : `${ad(B)[0].toUpperCase() + ad(B).slice(1)} prendi ${euro(Math.abs(r.totale))} in ${r.totale > 0 ? 'più' : 'meno'}`),
    el('p', { className: 'frase' }, `Da ${euro(netto(r.a))} di ${A} a ${euro(netto(r.b))} di ${B}.`),
    el('h2', {}, 'Perché è cambiato'),
    el('p', {}, su.length && giu.length ? `Da una parte ${segno(tot(su))}, dall'altra ${segno(tot(giu))}. Si parte da quello che pesa di più: tocca per capire.` : 'Si parte da quello che pesa di più: tocca per capire.'),
    r.cause.map(c => { const [t, ...righe] = testo(c); return el('details', { className: 'causa' }, el('summary', {}, el('span', {}, t), el('b', { className: c.effetto > 0 ? 'piu' : '' }, segno(c.effetto)), el('i', { className: c.effetto > 0 ? 'netto' : 'irpef', ariaHidden: 'true', style: `width:${Math.max(2, Math.abs(c.effetto) / max * 100)}%` })), righe.map(x => el('p', {}, x))); }),
    el('p', { className: 'tenue' }, `Sommate fanno ${segno(r.totale)}, al centesimo.`),
    r.ratei.length ? [el('h2', {}, 'Ferie e permessi, nel frattempo'), r.ratei.map(x => { const k = RATEI.find(t => t.id === x.id), d = x.dopo - x.prima; return el('details', {}, el('summary', {}, el('span', {}, k.nome), el('b', {}, `${n1(x.prima)} → ${n1(x.dopo)}${r.b.ore ? ' ore' : ''}`)), el('p', {}, k.spiega), el('p', {}, d < 0 ? 'Ne hai usate più di quante ne hai maturate: è normale dopo le vacanze.' : 'Ne hai maturate più di quante ne hai usate.')); })] : null,
    el('h2', {}, 'Guarda i due mesi'),
    el('div', { className: 'coppia' }, [r.a, r.b].map(s => el('button', { onclick: () => dettaglio(s) }, nome(s)[0].toUpperCase() + nome(s).slice(1)))),
    piede()];
}
