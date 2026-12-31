// Scrive nel quaderno le pagine che vengono dal codice: una per voce di paga e una per contratto.
// Uso: npm run vault. Con --controlla non scrive: dice solo se le pagine sono rimaste indietro.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { CLAUSOLE } from '../src/clausole.js';
import { ARCHIVIO_CNEL, A_MANO, CONTRATTI, diArticoli } from '../src/contratti.js';
import { CHI, PERCHE } from '../src/perche.js';
import { VOCI } from '../src/voci.js';

const V = new URL('../vault/', import.meta.url), euro = n => n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
const file = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
const data = d => d.split('-').reverse().join('/'), AVVISO = '> Pagina scritta da `npm run vault`. Per cambiarla si cambia il codice';
const LATI = { comp: 'quello che guadagni', tratt: 'quello che ti tolgono' }, GRUPPI = { lordo: 'La paga', aiuti: 'Bonus e aiuti', contributi: 'Contributi', irpef: 'Tasse sul reddito', addizionali: 'Tasse di Regione e Comune', altre: 'Altre trattenute', assenze: 'Giri contabili' };
const contratti = Object.entries(CONTRATTI).filter(([k]) => k !== A_MANO), nomi = {}; for (const v of VOCI) { const b = file(v.nome); nomi[v.id] = Object.values(nomi).includes(b) ? `${b}-${v.lato === 'comp' ? 'ricevuti' : 'trattenuti'}` : b; }
const nomeC = Object.fromEntries(contratti.map(([k, x]) => [k, `${k}-${file(x.nome.replace(/ \(.*/, ''))}`])), out = {};

for (const v of VOCI) {
  const p = PERCHE[v.id], dove = contratti.filter(([, x]) => x.articoli?.[v.id]);
  out[`Voci/${nomi[v.id]}.md`] = [`---\ntags: [voce, ${v.gruppo}]\n---`, `# ${v.nome}`, `Sta fra ${LATI[v.lato]}: [${GRUPPI[v.gruppo]}](README.md).`, `**Cos'è.** ${v.spiega}`, p.perche && `**Perché c'è.** ${p.perche}`, `**Chi l'ha deciso.** ${CHI[p.chi]}.`, p.controlla && `**Cosa puoi controllare.** ${p.controlla}`,
    (dove.length || p.cerca) && `## Dove sta scritto\n${[...dove.map(([k, x]) => `- [${x.nome}](../Contratti/${nomeC[k]}.md): ${diArticoli(x.articoli[v.id])}`), p.cerca && `- Negli altri CCNL: cerca il capitolo «${p.cerca}».`].filter(Boolean).join('\n')}`, `${AVVISO}: \`src/voci.js\` e \`src/perche.js\`.`].filter(Boolean).join('\n\n') + '\n';
}
out['Voci/README.md'] = ['# Le voci della busta', `Le ${VOCI.length} voci che Pizza Spiegata riconosce. Per aggiungerne una: [la guida](../Guide/Aggiungere-una-voce.md).`, ...Object.entries(GRUPPI).map(([g, t]) => `## ${t}\n${VOCI.filter(v => v.gruppo === g).map(v => `- [${v.nome}](${nomi[v.id]}.md): ${v.lato === 'comp' ? 'guadagnato' : 'tolto'}`).join('\n')}`), `${AVVISO}: \`src/voci.js\`.`].join('\n\n') + '\n';

for (const [k, x] of contratti) {
  const p = x.paghe, t = p?.tabelle.slice(-4), carta = CLAUSOLE[k]?.(p?.solito);
  out[`Contratti/${nomeC[k]}.md`] = [`---\ntags: [contratto${p ? ', minimi' : ''}]\ncodice: ${k}\n---`, `# ${x.nome}`, `Codice CNEL **${k}**. Il testo intero è nell'[archivio del CNEL](${ARCHIVIO_CNEL}).`,
    p ? `## Minimi lordi al mese\n${['', ...t.map(y => `dal ${data(y.dal)}`)].reduce((s, y) => `${s} ${y} |`, '|')}\n|${'---|'.repeat(t.length + 1)}\n${p.ordine.map(l => `| ${p.etichetta(l)} | ${t.map(y => (y.livelli[l] ? euro(y.livelli[l]) : '')).join(' | ')} |`).join('\n')}\n\nA tempo pieno${p.avviso ? `, ${p.avviso}` : ''}.` : 'Di questo contratto conosciamo solo il codice: i minimi si scrivono a mano.',
    p && `## Mensilità e scatti\n- Mensilità: ${p.mensilita.toLocaleString('it-IT')}\n- Scatti di anzianità: ${p.scatti.massimo ? `uno ogni ${p.scatti.ogniAnni} anni, al massimo ${p.scatti.massimo}` : 'non li conosciamo'}`,
    carta && `## Cosa ti spetta\nEsempio per: ${p.etichetta(p.solito)}.\n\n${carta.map(c => `- **${c.titolo}: ${c.grande}** ${c.sotto}. ${c.testo.join(' ')}`).join('\n')}`,
    x.articoli && `## Gli articoli, voce per voce\n${Object.entries(x.articoli).map(([id, a]) => `- [${VOCI.find(v => v.id === id).nome}](../Voci/${nomi[id]}.md): ${diArticoli(a)}`).join('\n')}`, `Fonti e punti aperti: [i contratti](../Regole/Contratti.md).`, `${AVVISO}: \`src/contratti.js\`, \`src/tabelle.js\`, \`src/clausole.js\`.`].filter(Boolean).join('\n\n') + '\n';
}
const riga = ([k, x]) => `- [${x.nome}](${nomeC[k]}.md)`;
out['Contratti/README.md'] = ['# I contratti collettivi', `## Con i minimi\n${contratti.filter(c => c[1].paghe).map(riga).join('\n')}`, `## Riconosciuti solo dal codice\n${contratti.filter(c => !c[1].paghe).map(riga).join('\n')}`, 'Per aggiungere i minimi: [la guida](../Guide/Aggiungere-un-contratto.md).', `${AVVISO}: \`src/contratti.js\`.`].join('\n\n') + '\n';

const ci = d => (existsSync(new URL(d, V)) ? readdirSync(new URL(d, V)).map(f => d + f) : []), troppe = [...ci('Voci/'), ...ci('Contratti/')].filter(f => !out[f]);
if (process.argv.includes('--controlla')) {
  const vecchie = [...Object.keys(out).filter(f => !existsSync(new URL(f, V)) || readFileSync(new URL(f, V), 'utf8') !== out[f]), ...troppe];
  console.log(vecchie.length ? `Da rifare con «npm run vault»: ${vecchie.join(', ')}` : `Pagine dal codice: ${Object.keys(out).length}, tutte aggiornate`); process.exit(vecchie.length ? 1 : 0);
}
for (const d of ['Voci/', 'Contratti/']) mkdirSync(new URL(d, V), { recursive: true });
for (const f of troppe) rmSync(new URL(f, V)); for (const [f, t] of Object.entries(out)) writeFileSync(new URL(f, V), t);
console.log(`Scritte ${Object.keys(out).length} pagine`);
