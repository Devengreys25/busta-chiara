// Da dove viene la tua paga: ogni pezzo fisso, e chi l'ha deciso. Regole e fonti in vault/Regole/Scelta-del-contratto.md.
import { CONTRATTI } from './contratti.js';
const c2 = n => Math.round(n * 100) / 100, uno = n => n.toLocaleString('it-IT', { minimumFractionDigits: 2 });
export const GRUPPI_PAGA = { contratto: ['Dal contratto nazionale', '#ffb547'], tempo: ['Dal tempo che passi lì', '#8fcf6e'], accordo: ['Da un accordo in più', '#ef5a3c'], boh: ['Non so dirtelo', '#c9b09b'] };
// Articoli solo dove il testo l'abbiamo letto.
const ARTICOLI = { I192: { base: 'articoli 32 e 33', contingenza: 'articoli 32 e 33', edr: 'articolo 33', scatti: 'articolo 36', ear: 'Elemento aggiuntivo della retribuzione. Nel contratto Autostrade è l\'elemento differenziato del 1997: un importo fisso per livello, scritto nelle tabelle.', oltre: 'Il contratto Autostrade non la nomina fra i pezzi della paga (articolo 32).' } };

// Autostrade, articolo 75: I.D.R. al mese dal 1° gennaio 2024. Sulle buste può avere una sigla diversa, perciò si riconosce dall'importo.
const IDR = { I192: { A: 39.70, A1: 35.47, 'B plus': 32.43, B: 31.25, 'B1 plus': 29.73, B1: 28.55, 'C plus': 26.18, C: 25, C1: 22.80, D: 16.89 } };
export const TESTO_IDR = 'Importo distinto dalla retribuzione: nel contratto Autostrade è un importo fisso per livello (articolo 75). Lo riconosco dalla cifra, che è proprio quella del tuo livello: sul foglio la sigla può essere diversa, per esempio INDS.';
export const eIdr = (s, n) => Math.abs((IDR[s?.ccnl]?.[s?.livello] ?? NaN) - n) < 0.011;

export function pezziPaga(s) {
  const w = s?.scritto; if (!w) return [];
  const art = ARTICOLI[s.ccnl] || {}, p = CONTRATTI[s.ccnl]?.paghe, nome = CONTRATTI[s.ccnl]?.nome, livello = s.livello ? ` per il ${p.etichetta(s.livello).replace(/^L/, 'l')}` : '', cita = k => (art[k] ? ` Sta agli ${art[k]}.`.replace('agli articolo', 'all\'articolo') : ''), scatto = p?.scatti?.importo?.[s.livello], quanti = scatto > 0 ? w.scatti / scatto : 0;
  const lista = [
    ['base', 'Paga base', w.base, 'contratto', `La stabilisce il contratto ${nome || 'nazionale'}${livello}. Cambia solo quando il contratto viene rinnovato.${cita('base')}`],
    ['contingenza', 'Contingenza', w.contingenza, 'contratto', `Seguiva il costo della vita, ed è ferma dagli anni Novanta. L'importo è scritto nel contratto, livello per livello.${cita('contingenza')}`],
    ['edr', 'EDR', w.edr, 'contratto', `Elemento distinto della retribuzione: 10,33 € al mese, nati quando la contingenza si è fermata.${cita('edr')}`],
    ['ear', 'EAR', w.ear, 'contratto', art.ear || 'Elemento aggiuntivo della retribuzione: un altro importo fisso, che le tabelle del contratto danno per livello.'],
    ['scatti', 'Scatti di anzianità', w.scatti, 'tempo', `Arrivano con gli anni nella stessa azienda.${p?.scatti?.ogniAnni ? ` Nel tuo contratto uno ogni ${p.scatti.ogniAnni} anni` : ''}${quanti > 0.9 && Math.abs(quanti - Math.round(quanti)) < 0.02 ? `${p?.scatti?.ogniAnni ? ', e questo importo corrisponde a ' : ' Questo importo corrisponde a '}${Math.round(quanti) === 1 ? 'uno scatto' : `${Math.round(quanti)} scatti`} del tuo livello` : ''}${p?.scatti?.ogniAnni || quanti > 0.9 ? '.' : ''}${cita('scatti')}`],
    ['superminimo', 'Superminimo', c2(w.superAss + w.superNo + w.super), 'accordo', `L'hanno deciso l'azienda e tu, di solito alla firma o con un aumento.${w.superAss ? ' Qui c\'è scritto che è assorbibile: un aumento del contratto può mangiarselo.' : ''}`],
    ['integrazioni', 'Integrazioni', w.integrazioni, 'accordo', `Di solito sono soldi in più rispetto al contratto nazionale.${art.oltre ? ` ${art.oltre}` : ''} Può venire da un accordo dell'azienda per tutti, o da uno fatto con te. La busta non dice quale: chiedilo.`],
  ].filter(x => x[2] > 0).map(([id, nome, euro, gruppo, testo]) => ({ id, nome, euro, gruppo, testo }));
  const resto = s.mensile > 0 ? c2(s.mensile - lista.reduce((t, x) => t + x.euro, 0)) : 0;
  if (resto > 0.05 && eIdr(s, resto)) lista.splice(lista.findLastIndex(x => x.gruppo === 'contratto') + 1, 0, { id: 'idr', nome: 'IDR', euro: resto, gruppo: 'contratto', testo: TESTO_IDR });
  else if (resto > 0.05) lista.push({ id: 'altro', nome: 'Altre voci fisse', euro: resto, gruppo: 'boh', testo: `Sul foglio c'è una sigla che non conosco, per ${uno(resto)} €. Cercala nel riquadro in alto, fra i pezzi della paga, e chiedi cosa significa.` });
  return lista;
}
export const domandaOrigine = pezzi => { const x = pezzi.filter(p => ['integrazioni', 'altro', 'superminimo'].includes(p.id)); if (!x.length) return null; const nomi = x.map(p => (p.id === 'altro' ? `gli altri ${uno(p.euro)} € fissi` : `«${p.nome}» (${uno(p.euro)} €)`)); return `Buongiorno, fra i pezzi fissi della mia paga trovo ${nomi.length > 1 ? `${nomi.slice(0, -1).join(', ')} e ${nomi.at(-1)}` : nomi[0]}. Da quale accordo ${x.length > 1 ? 'vengono' : x[0].id === 'altro' ? 'vengono' : 'viene'}? E in caso di aumento del contratto ${x.length > 1 || x[0].id === 'altro' ? 'restano uguali o si riducono' : 'resta uguale o si riduce'}? Grazie.`; };

