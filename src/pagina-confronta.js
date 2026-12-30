import { euro } from './controlli.js';
import { blocco, campoBlu, colonne, el, foglio, perc, riga } from './pezzi.js';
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

// Una cascata: ogni barra comincia dove finisce quella prima, e l'ultima è la differenza.
function cascata(cause, totale) {
  let ora = 0; const pezzi = cause.map(c => { const da = ora; ora += c.effetto; return [Math.min(da, ora), Math.max(da, ora)]; });
  const giu = Math.min(0, ...pezzi.map(p => p[0])), su = Math.max(0, ...pezzi.map(p => p[1])), w = (su - giu) || 1, pos = (a, b) => `margin-left:${(a - giu) / w * 100}%;width:${Math.max(0.8, (b - a) / w * 100)}%`;
  return { righe: pezzi.map(p => pos(...p)), fine: pos(Math.min(0, totale), Math.max(0, totale)) };
}

export function paginaConfronta(barra, piede, r, mesi, dettaglio) {
  const nome = s => `${MESI[s.mese - 1]}${r.a.anno === r.b.anno && s.anno === r.b.anno ? '' : ` ${s.anno}`}`, A = nome(r.a), B = nome(r.b), su = t => t[0].toUpperCase() + t.slice(1);
  const barre = cascata(r.cause, r.totale), uguale = Math.abs(r.totale) < 0.005;
  const causa = (c, i) => { const [t, ...righe] = testo(c), d = riga(t, el('b', { className: c.effetto > 0 ? 'piu' : '' }, segno(c.effetto)), righe.map(x => el('p', {}, x))); d.className = 'causa'; d.firstChild.append(el('i', { className: c.effetto > 0 ? 'sale' : 'scende', ariaHidden: 'true', style: barre.righe[i] })); return d; };
  return [campoBlu(barra(), el('div', { className: 'intro' },
      el('h1', {}, el('span', { className: 'prima' }, uguale ? `${su(B)} e ${A}` : `${/^[ao]/.test(B) ? 'Ad' : 'A'} ${B}, rispetto a ${A}`), el('span', { className: 'importo' }, uguale ? 'Stesso netto' : segno(r.totale))),
      el('p', { className: 'frase' }, `Da ${euro(netto(r.a))} a ${euro(netto(r.b))} netti${uguale ? '' : `: ${r.totale > 0 ? '+' : '−'}${perc(Math.abs(r.totale) / netto(r.a) * 100)}`}.`))),
    foglio('affianca',
      blocco('Perché è cambiato', el('p', {}, 'Ogni barra parte da dove finisce quella sopra: l\'ultima è la differenza. Tocca per capire.'), el('div', { className: 'righe' }, r.cause.map(causa), !uguale && el('div', { className: 'causa fine' }, el('b', {}, 'Differenza'), el('b', {}, segno(r.totale)), el('i', { ariaHidden: 'true', style: barre.fine }))), el('p', { className: 'tenue' }, `Sommate fanno ${segno(r.totale)}, al centesimo.`)),
      el('div', { style: 'display:grid;gap:2.7rem;align-content:start' },
        mesi.length > 2 && blocco('Mese per mese', el('p', { className: 'tenue' }, 'Il netto di ogni cedolino che hai aperto.'), colonne(mesi.slice(-12).map(s => ({ nome: MESI[s.mese - 1].slice(0, 3), valore: Math.max(0, netto(s)), testo: Math.round(netto(s)).toLocaleString('it-IT', { useGrouping: 'always' }) })), 'Netto mese per mese')),
        r.ratei.length > 0 && blocco('Ferie e permessi, intanto', el('div', { className: 'righe' }, r.ratei.map(x => { const k = RATEI.find(t => t.id === x.id); return riga(k.nome, el('b', {}, `da ${n1(x.prima)} a ${n1(x.dopo)}${r.b.ore ? ' ore' : ''}`), el('p', {}, k.spiega), el('p', {}, x.dopo < x.prima ? 'Ne hai usate più di quante ne hai maturate: è normale dopo le vacanze.' : 'Ne hai maturate più di quante ne hai usate.')); }))),
        blocco(mesi.length > 2 ? 'Guarda un mese' : 'Guarda i due mesi', el('div', { className: 'coppia' }, mesi.slice(-12).map(s => el('button', { onclick: () => dettaglio(s) }, su(nome(s))))))),
      piede())];
}
