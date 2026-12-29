// Molte buste scrivono il contratto per nome e non con il codice CNEL. Da qui esce solo un codice che conosciamo.
// Più contratti si somigliano nel nome: per questo quello trovato così va sempre confermato dalla persona.
const NOMI = [
  ['V212', /somministrazione|agenzie (?:per il|di) lavoro/], ['I192', /autostrad/], ['T151', /coop\w* social/], ['K511', /pulizi|multiserviz/], ['H501', /domestic/], ['HV17', /vigilanza/], ['H121', /farmaci\w* privat/],
  ['H442', /studi professional/], ['H008', /distribuzione moderna|grande distribuzione|federdistribuzione/], ['H05Y', /pubblici esercizi|\bfipe\b|ristorazione/], ['H052', /turismo|albergh/], ['H515', /acconciatura|estetica/],
  ['C030', /metalmecc\w*.*artigian|artigian\w*.*metalmecc/], ['C018', /metalmecc\w*.*(?:piccol|confapi|p ?m ?i\b)/], ['C011', /metalmecc/], ['I100', /logistica|trasporto merci|spedizion/],
  ['F015', /edil\w*.*artigian/], ['F012', /edil/], ['B371', /gomma/], ['B011', /chimic/], ['D014', /tessil/], ['E012', /alimentar\w*.*industria|industria.*alimentar/], ['H011', /terziario|commercio/],
];
// Artigiani, Confesercenti e altri: contratti diversi con un nome simile, che non abbiamo.
const ALTRI = /confesercenti|cooperativ\w* (?:di consumo|agricol)|credito cooperativo/;
export function daNome(testo) {
  if (ALTRI.test(testo)) return null;
  const artigiano = /artigian/.test(testo), x = NOMI.find(([k, re]) => re.test(testo) && (!artigiano || ['C030', 'F015', 'H515'].includes(k)));
  return x ? x[0] : null;
}
