import { blocco, campoBlu, el, foglio } from './pezzi.js';
import { datiSemplici, disegnaFoglio, pdfDaJpeg } from './semplice.js';

const salva = (blob, nome) => { const a = el('a', { href: URL.createObjectURL(blob), download: nome }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
export function paginaSemplice(barra, piede, s, aMano, indietro) {
  let nascondi = false, tela;
  const posto = el('div', { className: 'anteprima' }), d = datiSemplici(s), nome = `cedolino-semplice-${d.quando.toLowerCase().replace(/ /g, '-')}`;
  const disegna = () => { tela = disegnaFoglio(datiSemplici(s, { nascondi }), aMano); posto.replaceChildren(tela); };
  disegna();
  return [campoBlu(barra(), el('div', { className: 'intro' }, el('h1', {}, 'Il tuo cedolino, rifatto semplice'), el('p', { className: 'frase' }, 'Un foglio solo, con parole normali. Per te, per l\'archivio o per farlo capire a casa.'))),
    foglio('affianca', posto, el('div', { style: 'display:grid;gap:2.2rem;align-content:start' },
      el('div', { className: 'azioni' },
        el('button', { className: 'primo grande', onclick: () => tela.toBlob(async b => salva(new Blob([pdfDaJpeg(new Uint8Array(await b.arrayBuffer()), tela.width, tela.height)], { type: 'application/pdf' }), nome + '.pdf'), 'image/jpeg', 0.92) }, 'Salva il PDF'),
        el('button', { onclick: () => tela.toBlob(b => salva(b, nome + '.png')) }, 'Salva come immagine'),
        el('button', { onclick: indietro }, 'Torna al riassunto')),
      d.delicate && blocco('Lo mostri a qualcuno?', el('p', {}, 'Ci sono voci personali, come salute, sindacato o prestiti.'), el('label', { className: 'spunta' }, el('input', { type: 'checkbox', onchange: e => { nascondi = e.target.checked; disegna(); } }), 'Uniscile in «Altre voci»')),
      blocco('Cosa contiene', el('p', {}, 'Ci sono i tuoi importi veri, ma non il nome, l\'azienda, il codice fiscale o l\'IBAN: l\'app non li ha tenuti.'),
        el('p', {}, 'È un riepilogo tuo, e c\'è scritto sopra. Se banca, padrone di casa o ufficio ti chiedono la busta paga, serve l\'originale.'))), piede())];
}
