// I controlli. Ognuno dice: torna, da chiedere, oppure non lo so controllare (e perché).
// Mai «l'azienda ha sbagliato»: una differenza spesso ha una ragione che dal cedolino non si vede.
import { FONTI, REGOLE, irpefLordaMese } from './regole.js';
import { eIdr } from './origine.js';
import { CONTRATTI } from './contratti.js';
import { tabella, vecchia } from './simula.js';
import { ralDaBusta } from './stipendio.js';
import { sommaScritto } from './strumenti.js';
import { MESI, PER_ID, RATEI } from './voci.js';

export const euro = n => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
const somma = (a, f) => a.reduce((s, x) => s + f(x), 0);
const c2 = n => Math.round(n * 100) / 100;
const vicino = (a, b, t) => Math.abs(a - b) <= t + 1e-9;
const gruppo = (s, g) => somma(s.voci.filter(v => PER_ID[v.id]?.gruppo === g), v => v.tratt);

// La paga minima: si confronta la paga fissa con la tabella del contratto. Se è più bassa non è un allarme: può essere part-time
function pagaMinima(s, di) {
  const scritto = sommaScritto(s.scritto), p = CONTRATTI[s.ccnl]?.paghe, quando = s.mese && s.anno ? `${s.anno}-${String(s.mese).padStart(2, '0')}-01` : '', t = p && quando && s.livello ? tabella(s.ccnl, quando) : null, minimo = t?.livelli[s.livello], stima = ralDaBusta(s), fissa = stima && stima.modo !== 'lordo' ? stima.mese : 0;
  if (minimo && fissa && s.qualifica !== 'apprendista') {
    const [a, m, g] = t.dal.split('-'), dal = `${+g === 1 ? '1°' : +g} ${MESI[m - 1]} ${a}`, chi = p.etichetta(s.livello).replace(/^L/, 'l');
    if (fissa >= minimo - 1) di('minimi', 'La paga minima del tuo livello', 'ok', `Per il ${chi} il contratto prevede almeno ${euro(minimo)} al mese, dal ${dal}. La tua paga fissa è circa ${euro(c2(fissa))}: ci sei.${vecchia(p, quando) ? ' Il minimo però potrebbe essere salito: la mia tabella è di prima.' : ''}`);
    else di('minimi', 'La paga minima del tuo livello', 'boh', `Per il ${chi} il minimo a tempo pieno è ${euro(minimo)}, la tua paga fissa è circa ${euro(c2(fissa))}. Se sei part-time è normale. Se no, apri «Mi pagano il giusto?» in Contratto.`);
  } else di('minimi', 'La paga minima del tuo livello', 'boh', scritto ? `Sulla busta c'è scritto ${euro(scritto)} al mese, fra paga base e contingenza. Per sapere se è quella giusta apri «Mi pagano il giusto?» in Contratto.` : 'Dipende dal contratto e dal livello. Si controlla in Contratto, con «Mi pagano il giusto?».');
}

export function controlla(s) {
  const { campi: c, voci } = s, out = [];
  const ha = (...k) => k.every(x => Number.isFinite(c[x]));
  const di = (id, titolo, stato, testo, extra = {}) => out.push({ id, titolo, stato, testo, ...extra });
  const manca = (id, titolo, cosa) => di(id, titolo, 'boh', `Non ho trovato ${cosa}. Puoi aggiungerlo a mano in «Correggi i numeri».`);

  // --- i conti del foglio
  const conti = (id, titolo, campo, lato, nome) => {
    if (!ha(campo) || !voci.length) return manca(id, titolo, `il ${nome} o l'elenco delle voci`);
    if (s.dedotti?.includes(campo)) return di(id, titolo, 'boh', `Il ${nome} non è scritto dove lo cerco: l'ho ricavato dalle righe, quindi qui non c'è niente da confrontare.`);
    const t = c2(somma(voci, v => v[lato]));
    if (!t && c[campo] > 1) return di(id, titolo, 'boh', `Il ${nome} è ${euro(c[campo])}, ma le singole righe non le ho lette: non posso risommarle.`);
    if (vicino(t, c[campo], 0.05)) di(id, titolo, 'ok', `Sommando le righe una per una viene ${euro(t)}, come scritto sul cedolino.`);
    else di(id, titolo, 'chiedi', `Le righe sommate danno ${euro(t)}, ma il cedolino scrive ${euro(c[campo])}. Prima controlla che io abbia letto tutte le righe.`,
      { domanda: `Il ${nome} del mio cedolino è ${euro(c[campo])}, ma sommando le singole voci ottengo ${euro(t)}. Da cosa dipende la differenza?` });
  };
  conti('sommaComp', 'La somma di quello che hai guadagnato', 'totComp', 'comp', 'totale delle competenze');
  conti('sommaTratt', 'La somma di quello che ti hanno tolto', 'totTratt', 'tratt', 'totale delle trattenute');
  if (!ha('totComp', 'totTratt', 'netto')) manca('netto', 'Il netto', 'i tre totali');
  else {
    const n = c2(c.totComp - c.totTratt);
    if (s.dedotti?.length) di('netto', 'Il netto', 'boh', 'Uno dei tre totali l\'ho ricavato dagli altri due: guarda che il netto sia uguale a quello del tuo foglio.');
    else if (vicino(n, c.netto, 1)) di('netto', 'Il netto', 'ok', `${euro(c.totComp)} meno ${euro(c.totTratt)} fa ${euro(n)}${vicino(n, c.netto, .005) ? '' : ': la differenza di pochi centesimi è l\'arrotondamento'}.`);
    else di('netto', 'Il netto', 'chiedi', `Guadagnato meno tolto fa ${euro(n)}, ma il netto scritto è ${euro(c.netto)}.`,
      { domanda: `Competenze meno trattenute fa ${euro(n)}, ma il netto in busta è ${euro(c.netto)}. Mi spiegate la differenza?` });
  }

  for (const x of s.ratei || []) {
    if (x.aMano) continue; // scritto dalla persona: non c'è niente da confrontare
    const nome = RATEI.find(r => r.id === x.id).nome, n = Math.round((x.residuo + x.maturato - x.goduto) * 1000) / 1000, f = v => v.toLocaleString('it-IT', { maximumFractionDigits: 3 });
    if (vicino(n, x.saldo, 0.02)) di('rateo-' + x.id, `Il saldo di ${nome}`, 'ok', `${f(x.residuo)} dell'anno scorso, più ${f(x.maturato)} maturate, meno ${f(x.goduto)} usate, fa ${f(n)}: come scritto.`);
    else di('rateo-' + x.id, `Il saldo di ${nome}`, 'chiedi', `A me viene ${f(n)}, il cedolino scrive ${f(x.saldo)}.`, { domanda: `Per ${nome} leggo ${f(x.residuo)} residue, ${f(x.maturato)} maturate e ${f(x.goduto)} godute: il saldo dovrebbe essere ${f(n)}, ma trovo ${f(x.saldo)}. Da cosa dipende?` });
  }

  pagaMinima(s, di);

  // Tredicesima e quattordicesima a ore: se l'ora vale meno di quella normale, qualche pezzo fisso è rimasto fuori. Se possibile si dice quale.
  const normale = voci.find(v => v.id === 'paga' && v.ore > 0 && v.base > 0)?.base, extra = voci.find(v => ['tredicesima', 'quattordicesima'].includes(v.id) && v.ore > 0 && v.base > 0);
  if (normale && extra) {
    const nome = extra.id, quota = extra.base / normale, w = s.scritto, fissa = s.mensile, fuori = fissa ? c2(fissa * (1 - quota)) : 0;
    const resto = fissa && w ? c2(fissa - somma(Object.values(w), x => x)) : 0, pezzi = w ? [['Integrazioni', w.integrazioni], ['Superminimo', c2(w.superAss + w.superNo + w.super)], ['Scatti di anzianità', w.scatti], [eIdr(s, resto) ? 'IDR' : 'altre voci fisse', resto]].filter(x => x[1] > 0.05) : [];
    const modi = []; for (let k = 1; k < 2 ** pezzi.length; k++) { const a = pezzi.filter((_, i) => k & (2 ** i)); if (Math.abs(somma(a, x => x[1]) - fuori) <= 0.3) modi.push(a); }
    // due pezzi quasi uguali (per esempio IDR e uno scatto) non si distinguono: si nominano tutti e due
    const certi = modi.length ? modi[0].filter(x => modi.every(m => m.includes(x))) : [], incerti = [...new Set(modi.flat())].filter(x => !certi.includes(x)), chiaro = modi.length === 1 || (modi.length > 1 && modi.every(m => m.length === certi.length + 1));
    const chi = chiaro ? [...certi, ...incerti] : null, scrivi = x => `${x[0]} (${euro(x[1])})`, elenco = chi && [...certi.map(scrivi), incerti.length > 0 && incerti.map(scrivi).join(' oppure ')].filter(Boolean).join(' e ');
    if (quota < 0.995 && quota > 0.4) di('mensilita', `La ${nome} e la tua paga`, 'chiedi', `Ogni ora di ${nome} vale ${euro(extra.base)}, un'ora normale ${euro(normale)}.${fuori ? ` Su un mese sono ${euro(fuori)} in meno${chi ? `: proprio ${elenco}` : ''}.` : ''} Può essere giusto: quali pezzi della paga ci entrano lo dicono il contratto e gli accordi.${chi?.some(x => x[0] === 'IDR') ? ` ${incerti.length ? 'Se è l\'IDR, nel' : 'Però nel'} contratto Autostrade l'IDR è previsto per 14 mensilità: qui non lo vedo.` : ''}`,
      { domanda: `La ${nome} è calcolata su ${euro(extra.base)} l'ora, mentre la mia paga normale è ${euro(normale)}.${chi ? ` Mi sembra che restino fuori ${elenco}.` : ''} Mi dite quali voci entrano nella ${nome} e in base a quale accordo?${chi?.some(x => x[0] === 'IDR') ? ' L\'articolo 75 del CCNL prevede l\'IDR per 14 mensilità: dove lo trovo?' : ''}` });
    else if (quota >= 0.995) di('mensilita', `La ${nome} e la tua paga`, 'ok', `Un'ora di ${nome} vale come un'ora normale: non manca nessun pezzo della paga.`);
  }

  const R = REGOLE[s.anno];
  if (!R) {
    di('anno', 'Contributi e tasse', 'boh', s.anno ? `Conosco le regole del ${Object.keys(REGOLE).join(', ')}, non quelle del ${s.anno}. Con regole sbagliate ti darei risposte sbagliate.` : 'Non so di che mese è il cedolino. Scrivilo in «Correggi i numeri» e controllo anche contributi e tasse.');
    return out;
  }

  // --- contributi
  const ivs = voci.find(v => v.id === 'ivs'), base = ivs?.base ?? c.impPrev;
  if (!ivs || !(base > 0)) manca('ivs', 'I contributi per la pensione', 'la riga dei contributi o il loro imponibile');
  else {
    const tol = 0.06, trovata = R.aliquoteIvs.find(([a]) => vicino(base * a, ivs.tratt, tol));
    const scritta = ivs.aliq && vicino(base * ivs.aliq / 100, ivs.tratt, tol);
    const perc = (ivs.tratt / base * 100).toLocaleString('it-IT', { maximumFractionDigits: 2 });
    if (trovata) di('ivs', 'I contributi per la pensione', 'ok', `Sono il ${perc}% di ${euro(base)}: è ${trovata[1]}.`, { fonte: FONTI.inps });
    else if (scritta) di('ivs', 'I contributi per la pensione', 'boh', `Il conto torna con l'aliquota scritta sul cedolino (${perc}%), ma non è una di quelle che conosco. Succede nel pubblico impiego e in alcuni settori.`);
    else {
      const att = R.aliquoteIvs.map(([a]) => a).sort((x, y) => Math.abs(base * x - ivs.tratt) - Math.abs(base * y - ivs.tratt))[0];
      di('ivs', 'I contributi per la pensione', 'chiedi', `Ti hanno tolto ${euro(ivs.tratt)}, cioè il ${perc}% di ${euro(base)}. Con l'aliquota più vicina (${(att * 100).toLocaleString('it-IT', { minimumFractionDigits: 2 })}%) sarebbero ${euro(c2(base * att))}.`,
        { domanda: `Sui contributi INPS: con un imponibile di ${euro(base)} risultano trattenuti ${euro(ivs.tratt)}, cioè il ${perc}%. Quale aliquota avete applicato e perché?`, fonte: FONTI.inps });
    }
    const agg = voci.find(v => v.id === 'ivs1'), att = R.inpsProvvisorio && base < R.sogliaAggiuntivoMese * 1.06 ? 0 : Math.max(0, base - R.sogliaAggiuntivoMese) * 0.01;
    if (att > 0.5 && !agg) di('ivs1', 'Il contributo aggiuntivo dell\'1%', 'chiedi', `La paga del mese supera ${euro(R.sogliaAggiuntivoMese)}: di solito c'è un 1% in più sulla parte sopra, circa ${euro(att)}. Non lo vedo. Potrebbero sistemarlo a fine anno.`,
      { domanda: `Il mio imponibile INPS del mese supera ${euro(R.sogliaAggiuntivoMese)}, ma non vedo il contributo aggiuntivo dell'1%. Verrà conguagliato a fine anno?`, fonte: FONTI.inps });
  }

  // --- tasse
  const contributi = c2(gruppo(s, 'contributi'));
  // Sconto under 30: se la cifra tassata è il 70% della paga, sconti e bonus si contano comunque sulla paga intera.
  const intero = ha('impPrev') ? c2(c.impPrev - contributi) : 0, scontato = !!R.under30 && ha('impPrev', 'impFisc') && contributi > 0 && vicino(intero - Math.min(intero, R.under30.tetto / 12) * R.under30.quota, c.impFisc, 1), pieno = scontato ? intero : c.impFisc;
  if (ha('impPrev', 'impFisc') && contributi) {
    // fondo pensione e sanità si tolgono prima delle tasse; ciò che è tassato a parte esce da questa cifra
    const att = c2(c.impPrev - contributi), fondi = c2(somma(voci.filter(v => ['fondopensione', 'sanitaria'].includes(v.id)), v => v.tratt)), parte = s.aParte || 0;
    if (!vicino(att, c.impFisc, 1) && vicino(att - fondi - parte, c.impFisc, 0.05)) di('impFisc', 'La cifra su cui paghi le tasse', 'ok', `Paga meno contributi fa ${euro(att)}.${fondi ? ` Tolti ${euro(fondi)} per fondo pensione e sanità` : ' Tolti'}${parte ? `${fondi ? ' e' : ''} ${euro(parte)} tassati a parte` : ''}, fa ${euro(c.impFisc)}: come scritto.`);
    else if (vicino(att, c.impFisc, 1)) di('impFisc', 'La cifra su cui paghi le tasse', 'ok', `Paghi le tasse su ${euro(c.impFisc)}: la paga meno i contributi, come deve essere.`);
    else if (scontato) di('impFisc', 'La cifra su cui paghi le tasse', 'ok', `Paga meno contributi fa ${euro(att)}, ma le tasse si contano solo sul 70%: è lo sconto ${s.anno} per chi ha firmato il primo contratto fisso prima dei 30 anni.`, { fonte: FONTI.under30 });
    else di('impFisc', 'La cifra su cui paghi le tasse', 'boh', `Paga meno contributi fa ${euro(att)}, il cedolino usa ${euro(c.impFisc)}. Può essere giusto: fondo pensione, premi, mensilità aggiuntive e rimborsi cambiano questa cifra.`);
  }
  // l'imposta ridotta da sola non disturba, se sappiamo su quale cifra è stata calcolata: quella è già fuori dall'imponibile
  const speciale = voci.some(v => !(v.id === 'sostitutiva' && s.aParte) && ['tredicesima', 'quattordicesima', 'premio', 'conguagliocredito', 'conguagliodebito', 'sostitutiva', 'irpefaltre'].includes(v.id));
  if (s.mese === 12 || speciale) {
    di('irpefLorda', 'La tassa piena e gli sconti', 'boh', s.mese === 12 ? 'A dicembre si rifanno i conti delle tasse di tutto l\'anno (il conguaglio). Da un solo cedolino non si possono verificare.' : 'In questo mese ci sono premi, mensilità in più o conguagli, che hanno regole di tassazione loro. Da qui non posso verificarle.');
  } else if (!ha('impFisc')) manca('irpefLorda', 'La tassa piena', 'l\'imponibile fiscale');
  else {
    if (ha('irpefLorda')) {
      const att = c2(irpefLordaMese(R, c.impFisc));
      if (vicino(att, c.irpefLorda, 1)) di('irpefLorda', 'La tassa piena, prima degli sconti', 'ok', `Su ${euro(c.impFisc)} l'IRPEF piena è ${euro(att)}, come sul cedolino.`, { fonte: R.fonteIrpef });
      else if (R.under30 && vicino(irpefLordaMese(R, c2(c.impFisc - Math.min(c.impFisc, R.under30.tetto / 12) * R.under30.quota)), c.irpefLorda, 1)) di('irpefLorda', 'La tassa piena, prima degli sconti', 'ok', `Torna contando solo il 70% di ${euro(c.impFisc)}: è lo sconto ${s.anno} per chi ha firmato il primo contratto fisso prima dei 30 anni.`, { fonte: FONTI.under30 });
      else di('irpefLorda', 'La tassa piena, prima degli sconti', 'chiedi', `Con le aliquote del ${s.anno} verrebbe ${euro(att)}, il cedolino scrive ${euro(c.irpefLorda)}. Alcune aziende applicano da subito un'aliquota diversa, se lo hai chiesto tu.`,
        { domanda: `Su un imponibile fiscale di ${euro(c.impFisc)} calcolo un'IRPEF lorda di ${euro(att)}, ma nel cedolino leggo ${euro(c.irpefLorda)}. Quali scaglioni avete usato?`, fonte: R.fonteIrpef });
      if (ha('irpefNetta')) {
        const n = c2(Math.max(0, c.irpefLorda - (c.detrLav || 0) - (c.ultDetr || 0) - (c.detrFam || 0)));
        if (vicino(n, c.irpefNetta, 0.1)) di('irpefNetta', 'La tassa che paghi davvero', 'ok', `Tassa piena meno sconti fa ${euro(n)}: è quello che ti hanno tolto.`);
        else di('irpefNetta', 'La tassa che paghi davvero', 'chiedi', `Tassa piena meno gli sconti che vedo fa ${euro(n)}, ma ti hanno tolto ${euro(c.irpefNetta)}. Potrebbe esserci uno sconto che non ho letto.`,
          { domanda: `IRPEF lorda meno detrazioni fa ${euro(n)}, ma la trattenuta IRPEF è ${euro(c.irpefNetta)}. Da cosa dipende?` });
      }
    } else manca('irpefLorda', 'La tassa piena', 'l\'IRPEF lorda');

    // Il reddito dell'anno non è scritto: lo stimo fra 12 e 14 mensilità come questa.
    const giorni = new Date(s.anno, s.mese, 0).getDate();
    // Se il cedolino dice quanto hai guadagnato finora, la stima è molto più stretta: mancano questi mesi, più una o due mensilità in più.
    const resto = pieno * (12 - s.mese), preciso = !scontato && s.finora >= pieno;
    const da = preciso ? s.finora + resto : pieno * 12, a = preciso ? da + pieno * (s.mese < 6 ? 2 : 1) : pieno * 14;
    const redditi = Array.from({ length: 21 }, (_, i) => da + (a - da) * i / 20);
    const fra = f => { const x = redditi.map(f); return [Math.min(...x), Math.max(...x)]; };
    const stima = `fra ${euro(redditi[0]).replace(/,\d\d/, '')} e ${euro(redditi.at(-1)).replace(/,\d\d/, '')} l'anno`;
    // Sconto più piccolo del previsto: di solito l'azienda conta un reddito più alto (mensilità in più, premi, straordinari). Da qui si ricava quale.
    const tetto = redditi.at(-1), letto = c.detrLav > 0 && Array.from({ length: 400 }, (_, i) => tetto + i * 50).find(r => R.detrazioneLavoro(r) * giorni / 365 <= c.detrLav + 0.5), previsto = letto && letto > tetto && letto <= tetto * 1.15 ? Math.round(letto / 100) * 100 : null;
    const prudente = (id, titolo, val, fonte) => di(id, titolo, 'boh', `${val ? `${euro(val)} è un po' meno di quello che mi aspetterei` : 'Non lo vedo'}. È come se l'azienda contasse circa ${euro(previsto).replace(/,\d\d/, '')} per tutto l'anno, più dei miei ${euro(tetto).replace(/,\d\d/, '')}. Se poi guadagni meno, la differenza torna a dicembre con il conguaglio.`, { fonte });
    const sconto = (id, titolo, campo, f, margine, seManca, fonte, nome) => {
      const [giu, su] = fra(r => f(r) * giorni / 365);
      const val = c[campo] || 0;
      if (su < 0.01 && !val) return;
      if (val >= giu - 3 && val <= su + 3 + margine && (val || giu < 0.01)) {
        if (val) di(id, titolo, 'ok', `${euro(val)} è in linea con un reddito ${stima}.`, { fonte });
        else di(id, titolo, 'boh', `Sei vicino alla soglia: con un reddito ${stima} potrebbe spettarti oppure no.`, { fonte });
      } else if (previsto && val < giu && f(previsto) * giorni / 365 <= val + 3) prudente(id, titolo, val, fonte);
      else di(id, titolo, 'chiedi', `${val ? `Vedo ${euro(val)}` : 'Non lo vedo sul cedolino'}, mentre con un reddito ${stima} mi aspetterei ${vicino(giu, su, 1) ? 'circa ' + euro(su) : `fra ${euro(giu)} e ${euro(su)}`}. ${seManca}`,
        { fonte, domanda: `Nel cedolino ${val ? `la voce «${nome}» è ${euro(val)}` : `non trovo la voce «${nome}»`}. Con il mio reddito dovrebbe spettarmi? Quale reddito annuo avete considerato?` });
    };
    // margine: i 65 € l'anno in più fra 25.000 e 35.000 €, che non tutti i programmi mettono nella stessa casella
    sconto('detrLav', 'Lo sconto per chi lavora', 'detrLav', R.detrazioneLavoro, 6, 'Può dipendere da altri redditi, da un lavoro iniziato durante l\'anno o da una tua richiesta.', FONTI.tuir, 'detrazione per lavoro dipendente');
    sconto('ultDetr', 'Lo sconto in più per redditi medi', 'ultDetr', R.ulterioreDetrazione, 0, 'Potresti averci rinunciato, o recuperarlo a fine anno.', FONTI.cuneo, 'ulteriore detrazione, legge 207/2024');

    const [qMin, qMax] = fra(R.quotaSommaEsente), bonus = voci.find(v => v.id === 'sommaesente');
    if (qMin > 0 || bonus) {
      const a = c2(pieno * qMin), b = c2(pieno * qMax);
      if (bonus && bonus.comp >= a - 1 && bonus.comp <= b + 1) di('sommaesente', 'Il bonus per redditi fino a 20.000 €', 'ok', `${euro(bonus.comp)} è in linea con un reddito ${stima}.`, { fonte: FONTI.cuneo });
      else di('sommaesente', 'Il bonus per redditi fino a 20.000 €', 'chiedi', `${bonus ? `Vedo ${euro(bonus.comp)}` : 'Non lo vedo'}, mentre con un reddito ${stima} mi aspetterei ${a === b ? 'circa ' + euro(a) : `fra ${euro(a)} e ${euro(b)}`}. Potresti averci rinunciato, o recuperarlo a fine anno.`,
        { fonte: FONTI.cuneo, domanda: `Con il mio reddito dovrebbe spettarmi la somma esente della legge 207/2024 (redditi fino a 20.000 €)? ${bonus ? `Nel cedolino vedo ${euro(bonus.comp)}.` : 'Nel cedolino non la trovo.'}` });
    }
  }
  if (gruppo(s, 'addizionali')) di('addizionali', 'Le tasse di Regione e Comune', 'boh', 'Si calcolano sul reddito dell\'anno scorso e cambiano da un Comune all\'altro: da questo foglio non si possono verificare.');
  return out;
}

// Alcuni programmi scrivono la paga intera, tolgono le assenze pagate e le riscrivono sotto: non sono soldi veri.
export const giroContabile = s => gruppo(s, 'assenze');

// Su 100 euro guadagnati, dove vanno. Interi che fanno sempre 100.
export function ogniCento(s) {
  const giro = giroContabile(s);
  const tot = (s.campi.totComp ?? somma(s.voci, v => v.comp)) - giro;
  const tratt = (s.campi.totTratt ?? somma(s.voci, v => v.tratt)) - giro;
  if (!(tot > 0)) return null;
  const parti = { netto: tot - tratt, contributi: gruppo(s, 'contributi'), irpef: gruppo(s, 'irpef'), addizionali: gruppo(s, 'addizionali') };
  parti.altre = gruppo(s, 'altre');
  // quello che non abbiamo riconosciuto si dice, non si mescola alle «altre trattenute»
  parti.ignote = tratt - parti.contributi - parti.irpef - parti.addizionali - parti.altre;
  if (parti.ignote < 0.05) parti.ignote = 0;
  const x = Object.entries(parti).map(([id, n]) => ({ id, euro: Math.max(0, c2(n)) }));
  const t = somma(x, p => p.euro) || 1;
  x.forEach(p => { p.esatto = p.euro / t * 100; p.su100 = Math.floor(p.esatto); });
  let resto = 100 - somma(x, p => p.su100);
  for (const p of [...x].sort((a, b) => (b.esatto - b.su100) - (a.esatto - a.su100))) if (resto-- > 0) p.su100++;
  return x;
}
