// Due domande sulla paga che arriva: che rata reggo, e come la divido. I conti stanno in src/soldi.js.
import { mensilitaScelte } from './facile.js';
import { blocco, el, peso, riga } from './pezzi.js';
import { anno } from './simula.js';
import { MEDIE, casa, dividi, macchina, perEuro, provaCasa, provaMacchina, rataMassima } from './soldi.js';
import { fra, num, strumento, tondo } from './strumento.js';

const p = (...x) => el('p', {}, x), tenue = (...x) => el('p', { className: 'tenue' }, x);
const giu = (n, a) => Math.floor(n / a + 1e-9) * a, pc = n => n.toLocaleString('it-IT', { maximumFractionDigits: 2 }) + '%';
const barre = righe => { const max = Math.max(...righe.map(r => r[1]), 1); return el('div', { className: 'gradini-paga' }, righe.map(([n, v, c = '', nota]) => el('div', { className: c }, el('span', {}, n, nota && el('small', {}, nota)), el('b', {}, tondo(v)), peso(v / max)))); };
const conto = righe => el('ol', { className: 'tappe' }, righe.filter(Boolean).map(([n, v, nota]) => el('li', {}, el('span', {}, n, nota && el('small', {}, nota)), el('b', {}, v))));
const scritto = t => String(t).trim() !== '';

// Il contratto conta quanto la paga: chi presta guarda se dura quanto le rate.
const CONTRATTO = [['fisso', 'Fisso, a tempo indeterminato'], ['termine', 'A termine'], ['apprendista', 'Apprendistato'], ['agenzia', 'Tramite agenzia']];
const DETTO = {
  fisso: ['È il contratto che chi presta preferisce. Di solito controllano anche che la prova sia finita e che tu non abbia rate saltate.', 'È il contratto che le banche preferiscono. Di solito vogliono che la prova sia finita.'],
  termine: ['Di solito le rate devono finire prima del contratto, oppure serve un garante: una persona che paga se non paghi tu.', 'Con un contratto a termine molte banche dicono di no. Spesso chiedono un garante, o di comprare con qualcuno che ha un contratto fisso.'],
  apprendista: ['Si può avere, ma spesso chiedono un garante. Aiuta una lettera dell\'azienda che dice che vuole tenerti.', 'Non tutte le banche accettano l\'apprendistato, e spesso chiedono un garante. Aiuta una lettera dell\'azienda che dice che vuole tenerti.'],
  agenzia: ['Conta se l\'agenzia ti ha assunto fisso o a termine. Se è a termine, le rate di solito devono finire prima del contratto, o serve un garante.', 'Conta se l\'agenzia ti ha assunto fisso o a termine. Se è a termine, molte banche chiedono un garante o dicono di no.'],
};

const S = { ral: '', cosa: 'macchina', contratto: 'fisso', altre: '', spese: '', restano: '', mesi: '60', budget: '', costoMacchina: '', costoCasa: '', taeg: '', uso: String(MEDIE.macchina), anni: '30', tasso: '', di: null, get apprendista() { return this.contratto === 'apprendista'; } };
const LIBERA = { ral: '', necessarie: '', apprendista: false };
// Dalla busta arrivano la paga, il tipo di contratto e la rata già trattenuta. Si rifà solo se cambia busta.
function dalla(s, dato) {
  if (dato?.ral) { S.ral = LIBERA.ral = String(Math.round(dato.ral)); LIBERA.apprendista = !!dato.apprendista; }
  if (!s || S.di === s) return;
  const quinto = s.voci?.filter(v => v.id === 'quinto').reduce((t, v) => t + (v.tratt || 0), 0);
  Object.assign(S, { di: s, contratto: s.qualifica === 'apprendista' ? 'apprendista' : s.agenzia ? 'agenzia' : 'fisso', altre: quinto > 0 ? String(Math.round(quinto)) : '' });
}
const paga = st => { const a = anno({ ral: num(st.ral), mensilita: mensilitaScelte(st), apprendista: st.apprendista }); return { mese: a.mese, medio: a.netto / 12, extra: a.extra }; };
const buona = st => fra(num(st.ral), 3000, 300000);

const inAnni = m => m % 12 ? `${m} mesi` : m === 12 ? 'un anno' : `${m / 12} anni`;
const su = (n, a) => Math.ceil(n / a - 1e-9) * a;

export function paginaRata({ barra, piede, s, dato }) {
  dalla(s, dato);
  return strumento(barra, piede, S, c => { const auto = S.cosa === 'macchina'; return [
    c.tasti('Per cosa?', 'cosa', [['macchina', 'La macchina'], ['casa', 'La casa']]),
    c.testo(auto ? 'Quanto costa la macchina?' : 'Quanto costa la casa?', auto ? 'costoMacchina' : 'costoCasa', 'Se ne hai già in mente una. Se lasci vuoto, ti dico io fin dove arrivi.', auto ? 'Per esempio 15000' : 'Per esempio 150000'),
    c.testo('Budget iniziale', 'budget', auto ? 'I soldi che puoi mettere subito, come anticipo.' : 'I soldi che hai da parte: servono per l\'anticipo e per le spese. Non mettere tutto, lasciati qualcosa per gli imprevisti.', auto ? 'Per esempio 3000' : 'Per esempio 40000'),
    c.paga(),
    c.scelta('Che contratto hai?', 'contratto', CONTRATTO, null, true),
    S.contratto === 'termine' && auto && c.testo('Quanti mesi mancano alla fine?', 'restano', 'Le rate di solito non possono durare di più.', 'Per esempio 18'),
    c.altro(auto ? 'Spese di ogni mese, altre rate, durata, costi.' : 'Spese di ogni mese, altre rate, durata, tasso.',
      c.testo('Quanto spendi ogni mese?', 'spese', auto ? 'Affitto, spesa, bollette, uscite. Senza la macchina e senza le rate.' : 'Spesa, bollette, condominio, uscite. Senza l\'affitto, se poi smetti di pagarlo.', 'Per esempio 700'),
      c.testo('Rate che paghi già, ogni mese', 'altre', s && S.di === s && s.voci?.some(v => v.id === 'quinto') ? 'Quella della busta l\'ho già messa.' : 'Telefono, prestiti, altri acquisti a rate.', '0'),
      auto ? [c.scelta('In quanti anni la paghi?', 'mesi', [[24, '2'], [36, '3'], [48, '4'], [60, '5'], [72, '6'], [84, '7']]), c.testo('Costo del prestito (TAEG), in %', 'taeg', `${pc(MEDIE.prestito)} è la media dei prestiti a ${MEDIE.quando}. Se hai un preventivo, scrivi il suo.`, pc(MEDIE.prestito)), c.testo('Usarla costa, ogni mese', 'uso', 'Benzina, assicurazione, bollo e tagliandi per 15.000 km l\'anno. È una media: chi guida da poco spende di più di assicurazione.')]
        : [c.scelta('In quanti anni lo paghi?', 'anni', [[15, '15'], [20, '20'], [25, '25'], [30, '30']]), c.testo('Tasso, in %', 'tasso', `${pc(MEDIE.mutuo)} è la media dei mutui a tasso fisso a ${MEDIE.quando}.`, pc(MEDIE.mutuo))])]; }, () => {
    const auto = S.cosa === 'macchina', titolo = auto ? 'Che macchina mi posso permettere?' : 'Che casa mi posso permettere?';
    if (!buona(S)) return { prima: titolo, frase: S.ral ? 'Controlla quanto prendi: così non riesco a fare i conti.' : 'Dimmi quanto prendi: ti dico che rata reggi.' };
    const altre = num(S.altre), spese = scritto(S.spese) ? num(S.spese) : null, uso = auto ? num(S.uso) : 0, taeg = scritto(S.taeg) ? num(S.taeg) : MEDIE.prestito, tasso = scritto(S.tasso) ? num(S.tasso) : MEDIE.mutuo, restano = Math.floor(num(S.restano));
    const costoScritto = auto ? S.costoMacchina : S.costoCasa, costo = num(costoScritto), budget = num(S.budget), haBudget = scritto(S.budget);
    if (![altre, spese ?? 0, uso, budget].every(x => fra(x, 0, 5000000)) || !fra(auto ? taeg : tasso, 0, 30) || (scritto(costoScritto) && !fra(costo, auto ? 300 : 10000, 5000000))) return { prima: titolo, frase: 'Controlla i numeri: uno non mi torna.' };
    const g = paga(S), r = rataMassima({ ...g, altre, spese, uso }), rata = r.rata = giu(r.rata, 10), // una cifra sola, tonda, in tutta la pagina
      corto = auto && S.contratto === 'termine' && restano > 0 && restano < +S.mesi, mesi = corto ? restano : +S.mesi, fisso = S.contratto === 'fisso';
    const come = blocco('Come arrivo alla rata che reggi', conto(r.frena === 'terzo'
      ? [['Quanto prendi in media al mese', tondo(g.medio), 'netto dell\'anno diviso 12'], ['Un terzo', tondo(g.medio / 3), 'di solito non si va oltre, con tutte le rate insieme'], altre > 0 && ['Rate che paghi già', '− ' + tondo(altre)], auto && ['Usare la macchina', '− ' + tondo(uso)], ['Rata che reggi', tondo(rata), 'arrotondata in basso']]
      : [['Quanto ti arriva in un mese normale', tondo(g.mese)], ['Le tue spese', '− ' + tondo(spese)], altre > 0 && ['Rate che paghi già', '− ' + tondo(altre)], auto && ['Usare la macchina', '− ' + tondo(uso)], ['Da mettere via', '− ' + tondo(g.mese * MEDIE.scorta), 'un decimo, per gli imprevisti'], ['Rata che reggi', tondo(rata), 'arrotondata in basso']]),
      auto && tenue('Dentro il terzo metto anche il costo di usarla: è una scelta prudente nostra. Chi presta guarda solo la rata e potrebbe dirti di sì per di più.'),
      spese === null && tenue('Non conto le tue spese di ogni mese. Scrivile in «Rendilo più preciso»: la risposta diventa più vera.'));
    const contratto = blocco('Il tuo contratto', p(DETTO[S.contratto][auto ? 0 : 1]));
    const nota = tenue(`È una stima, non un consiglio né una promessa: decide chi presta. Tassi medi di ${MEDIE.quando}.`);
    const maxirata = auto && blocco('Occhio alla maxirata', p('Certe offerte hanno rate basse e un conto grosso alla fine. Chiedi sempre quanto paghi in tutto, dalla prima all\'ultima rata.'));
    const zone = !auto && blocco('Vuoi vedere zone e metri?', p('Con ', el('a', { href: 'https://devengreys25.github.io/casa-futura/', target: '_blank', rel: 'noopener noreferrer' }, 'Casa Futura'), ' vedi che casa ci compri, Comune per Comune. È un altro sito: i tuoi numeri li riscrivi lì, da qui non parte niente.'));
    const stato = !auto && blocco('Se hai meno di 36 anni', p('Lo Stato può fare da garante per la prima casa, con un ISEE fino a 40.000 €: così alcune banche prestano di più dell\'80%, e serve meno budget. Decide la banca.'));
    const garante = fisso ? '' : auto ? ' Con il tuo contratto però possono chiedere un garante.' : ' Con il tuo contratto però spesso serve un garante.';
    const fare = (...x) => { const b = blocco('Cosa puoi fare', el('div', { className: 'righe' }, x)); b.classList.add('verdetto'); return b; };
    const questa = `Una ${auto ? 'macchina' : 'casa'} da ${tondo(costo)}`;
    const confronto = x => blocco('La rata, e quanto reggi', barre([[auto ? 'Questa macchina' : 'Questa casa', x], ['Quello che reggi', r.rata, 'tu']]));

    // C'è un prezzo: si risponde sì, al limite o per ora no.
    if (scritto(costoScritto) && auto) {
      const x = provaMacchina({ prezzo: costo, budget, reggi: r.rata, tasso: taeg, mesi, massimo: corto || (S.contratto === 'termine' && restano > 0) ? restano : 84 });
      if (!x.prestito) return { prima: questa, grande: r.rata > 0 ? 'Sì, senza rate' : 'Al limite', frase: r.rata > 0 ? `Il budget basta. Poi usarla costa circa ${tondo(uso)} al mese.` : `Il budget basta per comprarla, ma i circa ${tondo(uso)} al mese per usarla sono troppi per la tua paga.`, esito: [come, blocco('Prima di svuotare il conto', p(`Dopo l'acquisto ti restano ${tondo(budget - costo)}. Se sono meno di tre mesi di spese, valuta una macchina che costa meno.`)), nota] };
      const quanto = blocco('Quanto la paghi davvero', barre([...(budget ? [['Budget iniziale', budget]] : []), ['Soldi che ti prestano', x.prestito, 'tu'], ['Interessi e costi', x.interessi, '', `con TAEG al ${pc(taeg)}`]]), p(`In tutto ${tondo(costo + x.interessi)}, per una macchina da ${tondo(costo)}. Guarda il TAEG, non il TAN: dentro ci sono tutti i costi.`));
      if (x.esito !== 'no') return { prima: questa, grande: x.esito === 'si' ? 'Sì, ci stai' : 'Al limite', frase: `La rata sarebbe ${tondo(x.rata)} per ${inAnni(mesi)}, e tu reggi fino a ${tondo(rata)}. In più metti ${tondo(uso)} al mese per usarla.${garante}`, esito: [confronto(x.rata), quanto, x.esito === 'limite' && blocco('Perché al limite', p('Basta un imprevisto, o un mese con meno ore, e la rata pesa. Un budget più alto o una macchina che costa un po\' meno ti lasciano respirare.')), come, contratto, maxirata, nota] };
      const arrivi = giu(macchina({ rata: r.rata, tasso: taeg, mesi, budget }).prezzo, 100);
      return { prima: questa, grande: 'Per ora no', frase: r.rata < 30 ? 'Tra paga, altre rate e costo di usarla, adesso non c\'è spazio per una rata.' : `La rata sarebbe ${tondo(x.rata)}, tu reggi fino a ${tondo(rata)}. Ti mancano circa ${tondo(su(x.manca, 100))} di budget iniziale.`, esito: [fare(r.rata >= 30 && riga('Mettere più budget', null, p(`Con circa ${tondo(su(budget + x.manca, 100))} subito, invece di ${tondo(budget)}, la rata scende a quella che reggi.`)), arrivi >= 500 && riga('Una macchina che costa meno', null, p(`Con i tuoi numeri arrivi a circa ${tondo(arrivi)}.`)), x.piu && riga('Pagarla in più tempo', null, p(`In ${inAnni(x.piu.mesi)} la rata scende a circa ${tondo(x.piu.rata)}, ma paghi ${tondo(x.piu.interessi - x.interessi)} di interessi in più.`)), altre > 0 && riga('Finire prima le altre rate', null, p(`Quando chiudi quelle che paghi già, hai ${tondo(altre)} in più al mese.`))),
        confronto(x.rata), come, quanto, contratto, nota] };
    }
    if (scritto(costoScritto)) {
      const x = provaCasa({ prezzo: costo, budget, reggi: r.rata, tasso, anni: +S.anni }), h = casa({ rata: r.rata, tasso, anni: +S.anni, budget });
      const servono = blocco('Dove va il budget', barre([['Anticipo', costo - x.mutuo, 'tu'], ['Agenzia, notaio, tasse e banca', x.costi]]), p(`In tutto servono circa ${tondo(su(costo - x.mutuo + x.costi, 500))}. Tu ne hai ${tondo(budget)}.`));
      const interessi = x.mutuo > 0 && blocco('Gli interessi', p(`Su un mutuo di circa ${tondo(giu(x.mutuo, 1000))} in ${S.anni} anni ne paghi circa ${tondo(x.interessi)}.`));
      if (x.esito !== 'no') return x.mutuo < 1 ? { prima: questa, grande: 'Sì, senza mutuo', frase: 'Il budget copre anche agenzia, notaio e tasse. Restano le spese di ogni mese.', esito: [servono, zone, nota] }
        : { prima: questa, grande: x.esito === 'si' ? 'Sì, ci stai' : 'Al limite', frase: `La rata sarebbe ${tondo(x.rata)} per ${S.anni} anni, e tu reggi fino a ${tondo(rata)}.${garante}`, esito: [confronto(x.rata), servono, come, contratto, interessi, zone, nota] };
      return { prima: questa, grande: 'Per ora no', frase: x.troppa ? `La rata sarebbe ${tondo(x.rata)}, tu reggi fino a ${tondo(rata)}. Ti mancano circa ${tondo(su(x.manca, 500))} di budget iniziale.` : `La rata la reggi: ${tondo(x.rata)}. Ti mancano circa ${tondo(su(x.manca, 500))} di budget: la banca di solito presta solo l'80% del prezzo.`, esito: [fare(h.prezzo >= 10000 && riga('Una casa che costa meno', null, p(`Con i tuoi numeri arrivi a circa ${tondo(giu(h.prezzo, 1000))}.`)), riga('Mettere via la differenza', null, p(`Un decimo della paga, circa ${tondo(g.mese * MEDIE.scorta)} al mese, la copre in ${Math.max(1, Math.round(x.manca / (g.mese * MEDIE.scorta) / 12)).toLocaleString('it-IT')} ann${Math.round(x.manca / (g.mese * MEDIE.scorta) / 12) <= 1 ? 'o' : 'i'} circa. La tredicesima accorcia la strada.`)), +S.anni < 30 && x.troppa && riga('Un mutuo più lungo', null, p('Con più anni la rata scende, ma paghi più interessi.')), riga('Comprare in due', null, p('Due paghe e due budget cambiano molto il conto: la banca li guarda insieme.'))),
        confronto(x.rata), servono, come, contratto, stato, zone, nota] };
    }

    // Nessun prezzo: si dice fin dove si arriva.
    if (rata < 30) return { prima: auto ? 'Per ora una macchina a rate è troppo' : 'Per ora un mutuo è troppo', frase: r.frena === 'spese' ? 'Con le spese che hai non resta spazio per una rata.' : auto ? 'Tra le rate che hai e il costo di usarla, un terzo della paga è già occupato.' : 'Le rate che hai occupano già un terzo della paga.', esito: [come, contratto, nota] };
    if (auto) {
      const m = macchina({ rata, tasso: taeg, mesi, budget }), meno = rata * perEuro(MEDIE.mutuo, 360);
      return { prima: 'Per la macchina reggi una rata di circa', grande: tondo(rata), frase: `In ${inAnni(mesi)} è una macchina da circa ${tondo(giu(m.prezzo, 100))}${budget ? ', con il tuo budget iniziale' : ''}. ${corto ? 'Mi fermo alla fine del tuo contratto.' : `In più metti ${tondo(uso)} al mese per usarla.`}`, esito: [
        blocco('Quanto la paghi davvero', barre([...(budget ? [['Budget iniziale', budget]] : []), ['Soldi che ti prestano', m.prestito, 'tu'], ['Interessi e costi', m.interessi, '', `con TAEG al ${pc(taeg)}`]]), p('Un tasso più basso o un budget più grande tagliano gli interessi. Guarda il TAEG, non il TAN: dentro ci sono tutti i costi.')),
        come, contratto,
        blocco('E se poi vuoi una casa?', p(`Finché paghi questa rata, il mutuo che puoi chiedere scende di circa ${tondo(giu(meno, 1000))}. Se la casa è vicina, conviene una macchina più piccola o già pagata.`)), maxirata, nota] };
    }
    const h = casa({ rata, tasso, anni: +S.anni, budget: haBudget ? budget : null }), frenaBudget = haBudget && h.frena === 'budget', vera = h.mutuo / perEuro(tasso, +S.anni * 12);
    if (frenaBudget && h.prezzo < 10000) return { prima: 'Per ora il budget non basta', frase: `Solo agenzia, notaio e tasse chiedono più di ${tondo(MEDIE.speseCasa)}, e la banca di solito vuole anche il 20% del prezzo. La rata invece la reggi: fino a ${tondo(rata)}.`, esito: [come, contratto, stato, zone, nota] };
    return { ...(frenaBudget ? { prima: 'Con il tuo budget arrivi a una casa da circa', grande: tondo(giu(h.prezzo, 1000)), frase: `La rata sarebbe ${tondo(vera)}, ma ne reggi fino a ${tondo(rata)}: ti frena il budget, non la paga.${garante}` }
      : { prima: 'Per la casa reggi una rata di circa', grande: tondo(rata), frase: fisso ? `In ${S.anni} anni è un mutuo di circa ${tondo(giu(h.mutuo, 1000))}: una casa da ${tondo(giu(h.prezzo, 1000))}${haBudget ? ', con il tuo budget' : ''}.` : `Sarebbe un mutuo di circa ${tondo(giu(h.mutuo, 1000))}. Ma con il tuo contratto spesso serve un garante.` }), esito: [
      blocco(haBudget ? 'Dove va il budget' : 'Quanto devi avere da parte', barre([['Anticipo', h.anticipo, 'tu', 'almeno il 20%, che la banca di solito non presta'], ['Agenzia', h.agenzia], ['Notaio, tasse e banca', h.spese]]), p(`In tutto circa ${tondo(su(h.servono, 500))}, per una casa da ${tondo(giu(h.prezzo, 1000))}.${haBudget ? '' : ' Scrivi il tuo budget iniziale e ti dico fin dove arrivi davvero.'}`)),
      come, contratto,
      blocco('Gli interessi', p(`In ${S.anni} anni ne paghi circa ${tondo(h.interessi)}. Con meno anni la rata sale e gli interessi scendono.`)), stato, zone, nota] };
  }, dato).pagina;
}

export function paginaDividi({ barra, piede, s, dato }) {
  dalla(s, dato);
  return strumento(barra, piede, LIBERA, c => [c.paga(), c.testo('Quanto spendi per le cose necessarie?', 'necessarie', 'Affitto o mutuo, bollette, spesa, trasporti, rate. Se non lo sai, lascia vuoto: parto da metà della paga.', 'Per esempio 700')], () => {
    if (!buona(LIBERA)) return { prima: 'Come divido la paga?', frase: LIBERA.ral ? 'Controlla quanto prendi: così non riesco a fare i conti.' : 'Dimmi quanto prendi: la taglio a fette con te.' };
    const g = paga(LIBERA), so = scritto(LIBERA.necessarie), d = dividi({ mese: g.mese, necessarie: so ? num(LIBERA.necessarie) : null });
    if (d.manca !== undefined) return { prima: 'Ogni mese ti mancano circa', grande: tondo(d.manca), frase: 'Le cose necessarie costano più di quanto ti arriva. Prima di risparmiare, si parte da lì.', esito: [blocco('Da dove cominciare', el('div', { className: 'righe' }, riga('Le spese fisse più grosse', null, p('Affitto, macchina e rate pesano più di tutto il resto. Anche una sola che scende cambia il mese.')), riga('I contratti dimenticati', null, p('Telefono, luce, abbonamenti: confrontarli una volta l\'anno costa mezz\'ora.')), riga('Prima di un prestito', null, p('Una rata nuova per coprire quelle vecchie di solito peggiora le cose. I centri di ascolto e le associazioni dei consumatori aiutano gratis o quasi.'))))] };
    const [a, b, v] = d.su100.map(Math.round), pesa = so && a > 60;
    return { prima: 'Ogni mese prova a mettere via', grande: tondo(giu(d.via, 5)), frase: pesa ? 'Le cose necessarie prendono una fetta grossa: succede, con un affitto. Anche poco, ma ogni mese, conta.' : `${tondo(d.necessarie)} vanno alle cose necessarie, ${tondo(d.piacere)} a quelle che ti piacciono.`, esito: [
      blocco('La paga a fette', barre([['Necessarie', d.necessarie, '', `${a}%`], ['Ti piacciono', d.piacere, '', `${b}%`], ['Da parte', d.via, 'tu', `${v}%`]]), p(so ? 'Tolte le cose necessarie, quello che resta è diviso 3 a 2: tre parti a te adesso, due a te domani.' : 'È la regola del 50/30/20: metà alle cose necessarie, tre decimi a quelle che ti piacciono, due da parte. Serve per partire: scrivi le tue spese e la adatto.')),
      blocco('Prima il cuscinetto', p(`I primi soldi servono per gli imprevisti: almeno tre mesi di cose necessarie, qui circa ${tondo(d.cuscinetto)}. ${d.mesi ? `Con ${tondo(giu(d.via, 5))} al mese ci arrivi in ${d.mesi < 12 ? `${d.mesi} mesi` : `circa ${(Math.round(d.mesi / 6) / 2).toLocaleString('it-IT')} ann${Math.round(d.mesi / 6) === 2 ? 'o' : 'i'}`}.` : ''}${g.extra > 0 ? ` La tredicesima, circa ${tondo(g.extra)} netti, può accorciare la strada.` : ''}`), p('Tienili su un conto a parte, da cui puoi toglierli subito.')),
      blocco('Cosa va dove', el('div', { className: 'righe' }, riga('Necessarie', null, p('Quello che paghi anche in un mese brutto: affitto o mutuo, bollette, spesa, trasporti, medicine, rate. Anche la macchina, se ti serve per lavorare.')), riga('Ti piacciono', null, p('Uscite, vacanze, abbonamenti, vestiti in più. Non sono soldi buttati: se li metti a zero, il piano dura poco.')), riga('Da parte', null, p('Prima gli imprevisti, poi quello che vuoi fare: un anticipo, un corso, la pensione. Trucco: spostali il giorno della paga, non a fine mese.')))),
      tenue('È un punto di partenza, non un consiglio finanziario. Una regola uguale per tutti non esiste: con un affitto in città, metà paga spesso non basta.')] };
  }, dato).pagina;
}
