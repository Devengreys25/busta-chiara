import { blocco, campoBlu, el, foglio, peso, perc, riga } from './pezzi.js';
import { allineaPaga, altro, chiediPaga, chiudi } from './facile.js';
import { parla } from './pizzeria.js';
import { PIVA, daPartitaIva, differenza, pareggio } from './partita-iva.js';
import { ANNO_REGOLE } from './simula.js';

const st = { ral: '', locali: '', spese: '1500', giorni: '210', offerta: '', nuova: false, ordinario: false, apprendista: false };
const num = t => { const p = String(t).trim().replace(/[€\s]/g, ''); return p ? Number(p.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(p) ? p.replace(/\./g, '').replace(',', '.') : p) : 0; };
const tondo = (n, a = 1) => (Math.round(n / a) * a).toLocaleString('it-IT', { useGrouping: 'always' }) + ' €';
const su = n => Math.ceil(n / 100) * 100;

export function paginaPartitaIva(barra, piede, dato) {
  if (dato?.ral) { st.ral = String(Math.round(dato.ral)); st.apprendista = !!dato.apprendista; }
  const h = el('h1', {}), lui = parla(''), risposta = el('div', { className: 'intro', ariaLive: 'polite' }, h, lui.nodo), esito = el('div', { style: 'display:grid;gap:2.7rem' });
  const campo = (nome, k, aiuto, prop = {}) => el('label', { className: 'campo' }, nome, el('input', { type: 'text', inputMode: 'decimal', value: st[k], oninput: e => { st[k] = e.target.value; conta(); }, ...prop }), aiuto && el('small', {}, aiuto));
  const spunta = (nome, k, aiuto) => el('div', {}, el('label', { className: 'spunta' }, el('input', { type: 'checkbox', checked: st[k], onchange: e => { st[k] = e.target.checked; conta(); } }), nome), aiuto && el('small', { className: 'tenue' }, aiuto));
  const titolo = (prima, grande, frase) => { h.replaceChildren(...[el('span', { className: grande ? 'prima' : '' }, prima), grande && el('span', { className: 'importo' }, grande)].filter(Boolean)); lui.di(frase); };

  function conta() {
    allineaPaga(st);
    const ral = num(st.ral), locali = num(st.locali), spese = num(st.spese), giorni = num(st.giorni), offerta = num(st.offerta);
    if (!(ral >= 5000 && ral <= 300000 && locali >= 0 && locali < ral / 5 && spese >= 0 && spese <= 100000 && giorni >= 20 && giorni <= 330 && offerta >= 0 && offerta <= 2000000)) {
      titolo('Conviene la partita IVA?', '', st.ral ? 'Scrivi il lordo di tutto l\'anno, almeno 5.000 €, e controlla gli altri numeri: i giorni vanno da 20 a 330.' : 'Dimmi quanto prendi: ti dico quanto fatturare per stare uguale.');
      esito.replaceChildren(); return;
    }
    const opz = { spese, nuova: st.nuova, ordinario: st.ordinario, locali }, p = pareggio({ ral, apprendista: st.apprendista, ...opz }), d = p.dip;
    titolo('Per avere gli stessi soldi in tasca devi fatturare circa', tondo(su(p.tasca)), `In un anno. Se vuoi anche ${p.tutto > p.conTfr ? 'TFR e stessa pensione' : 'il TFR'}, servono circa ${tondo(su(p.tutto))}.`);
    const conto = f => { const x = daPartitaIva({ ...opz, fatturato: f }); return { ...x, ...differenza(d, x) }; };
    esito.replaceChildren(...chiudi([
      offerta > 0 && verdetto(conto(offerta), giorni),
      blocco('Tre modi di dire «uguale»', el('p', { className: 'tenue' }, 'Quanto devi fatturare in un anno. Ogni riga comprende quella sopra.'),
        el('div', { className: 'righe' },
          riga('Stessi soldi in tasca', el('b', {}, tondo(su(p.tasca))), el('p', {}, `Da dipendente ti restano circa ${tondo(d.netto)} netti in un anno, tutte le mensilità comprese.`)),
          riga('Più il TFR', el('b', {}, tondo(su(p.conTfr))), el('p', {}, `Il TFR è la liquidazione: ogni anno l'azienda mette da parte per te circa ${tondo(d.tfr)}, tolte le tasse. Con la partita IVA non c'è, quindi devi metterli via tu.`)),
          riga('Più la stessa pensione', el('b', {}, tondo(su(p.tutto))), el('p', {}, `Da dipendente vanno alla tua pensione circa ${tondo(d.pensione)} l'anno, quasi tutti pagati dall'azienda. Fatturando ${tondo(su(p.tasca))} ne andrebbero circa ${tondo(conto(p.tasca).pensione)}.`)))),
      quando(p, conto, offerta), dove(conto(p.tasca)),
      blocco('Quello che i soldi non dicono',
        el('p', {}, el('b', {}, 'Da dipendente: '), 'ferie e festività pagate, stipendio anche in malattia, disoccupazione se perdi il lavoro, più facilità con un mutuo.'),
        el('p', {}, el('b', {}, 'Con la partita IVA: '), 'se non lavori non incassi. In cambio scegli clienti, orari e prezzi, e puoi alzarli senza aspettare un contratto.'),
        el('p', {}, `Per questo il conto usa ${giorni} giorni pagati, non tutti quelli lavorativi: gli altri sono ferie, malattia e giorni senza clienti.`)),
      blocco('Prima di decidere', el('div', { className: 'righe' },
        riga('Se il cliente è il tuo capo di adesso', null, el('p', {}, 'Se più di metà di quello che incassi viene da chi è stato il tuo datore di lavoro negli ultimi due anni, il forfettario non si può usare. Spunta «Non posso avere il forfettario» e guarda come cambia.')),
        riga('Se tieni anche il lavoro da dipendente', null, el('p', {}, 'Con più di 35.000 € l\'anno di reddito da dipendente il forfettario è escluso. Il limite non conta se quel lavoro è finito. In questa pagina confronto le due strade separate, non insieme.')),
        riga('Il primo anno inganna', null, el('p', {}, 'Incassi tutto e quasi non paghi: tasse e contributi arrivano l\'anno dopo, insieme agli acconti. Metti da parte la loro quota ogni volta che incassi.')),
        riga('Se fatturi tanto', null, el('p', {}, ANNO_REGOLE >= 2027 ? 'Nel 2027 il forfettario arriva a 100.000 €. Ma sopra 85.000 € devi mettere l\'IVA in fattura: a un\'azienda di solito non cambia niente, a un cliente privato sì. Contributi INPS con i numeri del 2026: quelli nuovi escono a gennaio.' : 'Con le regole 2026 il forfettario arriva a 85.000 €. Dal 2027 sale a 100.000 € per le tasse, ma per l\'IVA resta 85.000.')))),
      blocco('È una stima', el('p', {}, 'Vale per chi vende servizi, come consulenti, tecnici, informatici e creativi, e versa alla Gestione separata INPS. Non vale per artigiani, commercianti e professioni con una cassa propria, come avvocati o infermieri.'),
        el('p', {}, locali ? 'Le tasse di Regione e Comune sono quelle che hai scritto: con il forfettario non si pagano.' : 'Se ti tolgono anche le tasse di Regione e Comune, scrivile: con il forfettario non si pagano, quindi ti basta fatturare un po\' meno.'),
        el('p', {}, 'Prima di aprirla fatti fare il conto preciso da un commercialista.')),
    ], esito));
  }

  function verdetto(x, giorni) {
    const quanto = n => tondo(Math.abs(n), 10);
    const [t, testo] = x.tasca < 0 ? ['Ci rimetti', `Ti restano in tasca circa ${quanto(x.tasca)} in meno in un anno, e in più non hai il TFR.`]
      : x.tutto < 0 ? ['Dipende', `In tasca hai circa ${quanto(x.tasca)} in più in un anno, ma non bastano a coprire TFR e pensione: mancano circa ${quanto(x.tutto)}.`]
      : ['Sui soldi conviene', `Circa ${quanto(x.tutto)} in più in un anno, anche dopo aver messo da parte TFR e pensione. Ora guarda se valgono ferie, malattia e sicurezza.`];
    return el('section', { className: 'blocco verdetto' }, el('h2', {}, t), el('p', {}, testo), el('p', { className: 'tenue' }, `${tondo(x.fatturato)} sono ${tondo(x.fatturato / giorni)} al giorno. Netto circa ${tondo(x.netto)}, regime ${x.regime}.`));
  }

  // Dal «ci rimetti» al «conviene», a passi da 5.000 €.
  function quando(p, conto, offerta) {
    const P = p.tutto > 150000 ? 20000 : p.tutto > 80000 ? 10000 : 5000, primo = Math.max(P, Math.floor(p.tasca / P) * P - P), ultimo = Math.ceil(p.tutto / P) * P + 2 * P, righe = [];
    for (let f = primo; f <= ultimo; f += P) righe.push(conto(f));
    const max = Math.max(...righe.map(x => x.netto)), segno = n => (n < 0 ? '−' : '+') + tondo(Math.abs(n), 100);
    return blocco('Quando conviene', el('p', { className: 'tenue' }, 'Per ogni fatturato, quanto ti resta in più o in meno in un anno rispetto a oggi, contando TFR e pensione. La barra è il netto.'),
      el('div', { className: 'gradini-paga' }, righe.map(x => el('div', { className: x.tutto >= 0 ? 'tu' : '' }, el('span', {}, tondo(x.fatturato), el('small', {}, x.tutto >= 0 ? 'conviene' : x.tasca >= 0 ? 'dipende' : 'ci rimetti', x.regime === 'ordinario' && !st.ordinario ? ', senza forfettario' : '')), el('b', {}, segno(x.tutto)), peso(x.netto / max)))));
  }

  function dove(x) {
    const righe = [['A te', x.netto, 'tu'], ['Pensione e INPS', x.inps], ['Tasse', x.tasse], ['Spese', x.spese]].filter(r => r[1] > 0);
    return blocco(`Dove vanno ${tondo(su(x.fatturato))} fatturati`, el('div', { className: 'gradini-paga' }, righe.map(([n, v, c]) => el('div', { className: c || '' }, el('span', {}, n, el('small', {}, perc(v / x.fatturato * 100, 0))), el('b', {}, tondo(v)), peso(v / x.fatturato)))),
      el('p', { className: 'tenue' }, x.regime === 'forfettario' ? `Forfettario: paghi su ${PIVA.coefficiente * 100} € ogni 100 incassati, qualunque siano le spese vere. INPS ${perc(PIVA.inps * 100, 2)}, poi una tassa unica del ${st.nuova ? 5 : 15}%.` : `Regime ordinario: paghi l'IRPEF normale su quello che resta tolte le spese, dopo l'INPS al ${perc(PIVA.inps * 100, 2)}. L'IVA la incassi e la giri allo Stato: qui non conta.`));
  }

  const modulo = el('div', { className: 'blocco' },
    chiediPaga(st, () => conta(), dato),
    altro('Quanto fattureresti, spese, tipo di regime.', campo('Quanto fattureresti in un anno, se lo sai', 'offerta', 'Ti pagano a giornata? Moltiplica per i giorni che pensi di farti pagare.', { placeholder: 'Per esempio 45000' }),
    campo('Giorni pagati in un anno', 'giorni', '210 è una nostra ipotesi: 250 lavorativi, meno ferie, malattia e giorni vuoti.'),
    campo('Spese in un anno', 'spese', '1.500 € è una nostra ipotesi: commercialista, programmi, assicurazione. Metti le tue.'),
    campo('Tasse di Regione e Comune in un anno', 'locali', 'Sul cedolino: le addizionali di un mese, per il numero di mesi in cui le tolgono.', { placeholder: '0' }),
    spunta('È un\'attività nuova: tassa al 5%', 'nuova', 'Solo i primi cinque anni, e non se continui da autonomo lo stesso lavoro che facevi da dipendente.'),
    spunta('Non posso avere il forfettario', 'ordinario'), spunta('Adesso sono apprendista', 'apprendista')));
  conta();
  return [campoBlu(barra(), risposta), foglio('affianca', modulo, esito, piede())];
}
