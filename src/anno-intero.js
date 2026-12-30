// Tante buste insieme: quanto è arrivato, dove è finito il resto, e le domande di tutti i mesi in una lettera sola.
// Solo conti; la pagina sta in pagina-anno.js.
import { netto } from './confronta.js';
import { controlla, euro, ogniCento } from './controlli.js';
import { MESI } from './voci.js';

const c2 = n => Math.round(n * 100) / 100, somma = (a, f) => a.reduce((t, x) => t + f(x), 0), conta = s => s.anno * 12 + s.mese - 1;
const tolto = s => s.campi.totTratt ?? somma(s.voci, v => v.tratt);
const elenco = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a.at(-1)}`);

export function annoIntero(tutti) {
  const mesi = [...tutti].sort((a, b) => conta(a) - conta(b)).slice(-12), primo = mesi[0], ultimo = mesi.at(-1), dueAnni = primo.anno !== ultimo.anno;
  const nome = s => `${MESI[s.mese - 1]}${dueAnni ? ` ${s.anno}` : ''}`;
  // una busta sola con dentro tutte le righe: la pizza si taglia come quella di un mese
  const insieme = { voci: mesi.flatMap(s => s.voci), campi: { totComp: c2(somma(mesi, s => s.campi.totComp ?? netto(s) + tolto(s))), totTratt: c2(somma(mesi, tolto)) } };
  const parti = ogniCento(insieme), mancano = []; for (let k = conta(primo) + 1; k < conta(ultimo); k++) if (!mesi.some(s => conta(s) === k)) mancano.push(nome({ mese: k % 12 + 1, anno: Math.floor(k / 12) }));

  // la stessa domanda in più mesi si fa una volta sola, con i numeri dell'ultimo
  const domande = new Map(); let tornano = 0;
  const metti = (chiave, titolo, s, domanda, testo) => { const d = domande.get(chiave) || { titolo, mesi: [] }; d.mesi.push(nome(s)); Object.assign(d, { domanda, testo }); domande.set(chiave, d); };
  for (const s of mesi) for (const x of controlla(s)) { if (x.stato === 'ok') tornano++; else if (x.stato === 'chiedi' && x.domanda) metti(`${x.id} ${x.titolo}`, x.titolo, s, x.domanda, x.testo); }
  // la paga fissa che scende: si vede solo mettendo i mesi in fila, e non fra due contratti diversi
  mesi.forEach((s, i) => { const p = mesi[i - 1]; if (p && s.mensile > 0 && p.mensile > 0 && p.ccnl === s.ccnl && p.mensile - s.mensile > 1) metti('paga', 'La paga fissa è scesa', s, `A ${nome(s)} la mia paga fissa passa da ${euro(p.mensile)} a ${euro(s.mensile)} al mese. Da cosa dipende?`, `Da ${euro(p.mensile)} a ${euro(s.mensile)} al mese. Può dipendere da un cambio di orario o di livello.`); });

  const inOrdine = [...mesi].sort((a, b) => netto(b) - netto(a));
  return { mesi, nome, periodo: mesi.length > 1 ? `da ${nome(primo)} a ${nome(ultimo)}` : nome(primo), netto: c2(somma(mesi, netto)), lordo: c2(somma(parti || [], p => p.euro)), parti, mancano, tornano, domande: [...domande.values()].sort((a, b) => b.mesi.length - a.mesi.length), alto: inOrdine[0], basso: inOrdine.at(-1) };
}

export function letteraAnno({ domande, periodo }) {
  if (!domande.length) return null;
  const punti = domande.map((d, i) => `${domande.length > 1 ? `${i + 1}. ` : ''}${d.mesi.length > 1 ? `${elenco(d.mesi).replace(/^./, x => x.toUpperCase())}. Prendo come esempio ${d.mesi.at(-1)}: ` : `${d.mesi[0].replace(/^./, x => x.toUpperCase())}: `}${d.domanda}`);
  return `Buongiorno,\nho riguardato le mie buste paga ${periodo} e vorrei capire meglio ${domande.length > 1 ? 'alcune cose' : 'una cosa'}. Può essere tutto corretto: mi aiutate a leggere questi numeri?\n\n${punti.join('\n\n')}\n\nGrazie, buona giornata.`;
}
export { elenco };
