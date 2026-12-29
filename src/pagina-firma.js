// Prima di firmare: si spunta quello che c'è sulla lettera, il resto diventa una domanda gentile da mandare.
import { ARCHIVIO_CNEL } from './contratti.js';
import { chiudi } from './facile.js';
import { LETTERA, letteraFirma, provaMassima } from './firma.js';
import { blocco, campoBlu, el, foglio } from './pezzi.js';
import { parla } from './pizzeria.js';

const visti = new Set(); let mesi = 0;
export function paginaFirma({ barra, piede, copia, simula, livelli }) {
  const h = el('h1', {}), lui = parla('Tocca le cose che trovi scritte sulla lettera. Al resto penso io.'), pronta = el('div', {}), prova = el('div', { className: 'nota' });
  const righe = LETTERA.map(x => { const b = el('button', { type: 'button', className: 'spuntone', onclick: () => { visti.has(x.id) ? visti.delete(x.id) : visti.add(x.id); lui.di(el('b', {}, `${x.nome}. `), x.perche); disegna(); } }, el('i', { ariaHidden: 'true' }), el('span', {}, el('b', {}, x.nome), el('small', {}, x.breve))); b.dataset.id = x.id; return b; });
  const dimmiProva = () => { const r = provaMassima(mesi); prova.replaceChildren(el('p', {}, 'Al massimo ', el('b', {}, r.testo), '.'), el('small', {}, r.nota)); };
  function disegna() {
    const mancano = LETTERA.filter(x => !visti.has(x.id)), q = LETTERA.length - mancano.length;
    h.replaceChildren(el('span', { className: 'prima' }, 'Prima di firmare'), q ? (mancano.length ? `${q} cose su ${LETTERA.length}`.replace(/^1 cose/, '1 cosa') : 'C\'è tutto') : 'Cosa c\'è scritto?');
    for (const b of righe) b.ariaPressed = String(visti.has(b.dataset.id));
    pronta.replaceChildren(q > 0 && mancano.length ? el('div', { className: 'nota pronta' }, el('p', {}, mancano.length === 1 ? 'Manca una cosa. Chiedila così:' : `Mancano ${mancano.length} cose. Chiedile così:`), el('blockquote', {}, letteraFirma(mancano)), el('button', { onclick: e => copia(letteraFirma(mancano), e.currentTarget) }, 'Copia la domanda')) : q ? el('div', { className: 'nota' }, el('p', {}, 'Bene. Leggi con calma, tieni una copia firmata da tutti e due e conservala insieme alle buste.')) : '');
  }
  disegna(); dimmiProva();
  const resto = el('div', { className: 'esito' }); resto.replaceChildren(...chiudi([
    blocco('Quanto può durare la prova?', el('label', { className: 'campo' }, 'Il contratto dura', el('select', { ariaLabel: 'Quanto dura il contratto', onchange: e => { mesi = +e.target.value; dimmiProva(); } }, [[0, 'È fisso, senza scadenza'], ...Array.from({ length: 24 }, (_, i) => [i + 1, i ? `${i + 1} mesi` : '1 mese'])].map(([v, t]) => el('option', { value: v, selected: v === mesi }, t)))), prova),
    blocco('Quando fermarsi un attimo', el('p', {}, el('b', {}, '«Fai qualche giorno di prova, poi vediamo.» '), 'Anche la prova è lavoro: l\'assunzione va comunicata allo Stato entro il giorno prima che inizi. Chiedi la ricevuta, si chiama UNILAV.'), el('p', {}, el('b', {}, '«Apri la partita IVA, è uguale.» '), 'Non è uguale: niente ferie, malattia o tredicesima. Se avrai orari e capo come gli altri, chiedi perché.'), el('p', {}, el('b', {}, '«Firma, il foglio te lo mando dopo.» '), 'Portalo a casa e leggilo. Chiedere un giorno per leggere è normale.')),
    blocco('Entro quando devono dirti tutto', el('p', {}, 'Quasi tutto prima che inizi: livello, paga, durata, prova e orario. Entro 7 giorni chi ti assume e dove lavori. Entro un mese ferie, preavviso e contratto collettivo.'), el('p', {}, 'Per alcune cose possono rimandare al contratto collettivo. Il testo si legge gratis nell\'', el('a', { href: ARCHIVIO_CNEL, target: '_blank', rel: 'noopener noreferrer' }, 'archivio del CNEL'), '.'), el('p', { className: 'tenue' }, 'Regola: decreto legislativo 152 del 1997, articolo 1.')),
  ]));
  return [campoBlu(barra(), el('div', { className: 'intro' }, h, lui.nodo)), foglio('stretto', el('div', { className: 'spuntoni' }, righe), pronta,
    blocco('Che busta arriverà?', el('div', { className: 'azioni' }, el('button', { className: 'vai', onclick: simula }, 'Dalla paga promessa al netto'), el('button', { className: 'vai', onclick: livelli }, 'Il livello è giusto?'))), resto, piede())];
}
