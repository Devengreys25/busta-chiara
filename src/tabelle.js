// I minimi dei contratti più diffusi: lordo al mese, tempo pieno. Fonti, date e dubbi in vault/Regole/Contratti.md.
// Un importo che manca resta fuori: l'app dice che non lo sa. `incerto` è il giorno da cui la tabella potrebbe essere vecchia.
const crea = (livelli, tabelle, resto) => {
  const ordine = livelli.split(' '), riga = v => Object.fromEntries(v.map((n, i) => [ordine[i], n]).filter(([, n]) => n));
  const { scatti: [ogniAnni, massimo, importi = []], ...x } = resto;
  return { ordine, mese14: 7, nome14: 'quattordicesima', etichetta: l => (l === 'Q' ? 'Quadro' : `Livello ${l}`), avviso: 'senza indennità e voci locali', ...x,
    tabelle: tabelle.map(([dal, ...v]) => ({ dal, livelli: riga(v) })), scatti: { dove: 'Nel contratto cerca «scatti di anzianità».', ogniAnni, massimo, importo: riga(importi) } };
};
const TURISMO = [40.80, 39.25, 37.70, 36.15, 34.86, 33.05, 32.54, 31.25, 30.99, 30.47];

export const TABELLE = {
  C011: crea('A1 B3 B2 B1 C3 C2 C1 D2 D1', [
    ['2025-06-01', 2837.12, 2770.74, 2481.84, 2313.34, 2158.26, 2015.24, 1973.51, 1931.78, 1742.03],
    ['2026-06-01', 2907.01, 2838.99, 2542.98, 2370.33, 2211.43, 2064.88, 2022.12, 1979.37, 1784.94],
    ['2027-06-01', 2985.33, 2915.48, 2611.49, 2434.19, 2271.01, 2120.52, 2076.59, 2032.70, 1833.02],
    ['2028-06-01', 3070.61, 2998.76, 2686.08, 2503.72, 2335.88, 2181.09, 2135.89, 2090.76, 1885.37],
  ], { mensilita: 13, divisore: 173, solito: 'D2', scatti: [2, 5, [40.96, 40.96, 36.41, 32.43, 29.64, 26.75, 25.05, 25.05, 21.59]] }),
  C018: crea('9 8 7 6 5 4 3 2 1', [
    ['2026-06-01', 3124.30, 2809.37, 2583.36, 2407.97, 2245.87, 2096.58, 2009.48, 1811.11, 1639.96],
    ['2027-06-01', 3186.90, 2865.66, 2635.12, 2456.22, 2290.87, 2138.59, 2049.75, 1847.40, 1672.82],
  ], { mensilita: 13, divisore: 173, solito: '3', etichetta: l => `${l}ª categoria`, avviso: 'senza l\'indennità dei quadri', scatti: [2, 5, [0, 0, 0, 0, 0, 26.75, 25.05, 21.59, 18.49]] }),
  C030: crea('1 2 2bis 3 4 5 6', [
    ['2025-07-01', 2049.51, 1906.99, 1800.66, 1731.48, 1631.98],
    ['2026-03-01', 2080.91, 1936.20, 1828.24, 1758.00, 1656.98, 0, 1521.84],
    ['2026-11-01', 2106.03, 1959.57, 1850.31, 1779.22, 1676.98, 1615.17, 1540.21],
  ], { mensilita: 13, divisore: 173, solito: '4', avviso: 'solo per metalmeccanica e impianti: orafi, odontotecnici e restauro hanno tabelle diverse', incerto: '2027-01-01', scatti: [2, 5, [32.94, 29.08, 26.13, 24.29, 21.72, 20.24, 18.40]] }),
  H05Y: crea('A B 1 2 3 4 5 6S 6 7', [
    ['2026-06-01', 2462.96, 2271.61, 2107.68, 1916.35, 1800.73, 1692.69, 1580.09, 1514.82, 1491.57, 1390.20],
    ['2027-06-01', 2512.29, 2316.17, 2148.02, 1951.89, 1833.43, 1722.69, 1607.25, 1540.36, 1516.53, 1412.60],
    ['2027-12-01', 2578.07, 2375.57, 2201.83, 1999.32, 1877.02, 1762.69, 1643.48, 1574.41, 1549.79, 1442.46],
  ], { mensilita: 14, divisore: 172, solito: '5', etichetta: l => ({ A: 'Quadro A', B: 'Quadro B', '6S': '6° livello super' }[l] || `${l}° livello`), avviso: 'per bar e ristoranti. Nelle mense gli stessi importi sono partiti a settembre 2026; le aziende più piccole hanno minimi poco più bassi', scatti: [4, 6, TURISMO] }),
  H052: crea('A B 1 2 3 4 5 6S 6 7', [
    ['2025-06-01', 2366.94, 2191.35, 2041.68, 1866.07, 1759.94, 1660.69, 1557.44, 1497.57, 1476.34, 1383.45],
    ['2026-05-01', 2416.82, 2237.53, 2084.71, 1905.40, 1797.04, 1695.69, 1590.27, 1529.13, 1507.45, 1412.60],
    ['2027-04-01', 2466.71, 2283.72, 2127.73, 1944.73, 1834.13, 1730.69, 1623.09, 1560.69, 1538.57, 1441.76],
    ['2027-11-01', 2495.22, 2310.11, 2152.32, 1967.20, 1855.32, 1750.69, 1641.85, 1578.72, 1556.35, 1458.42],
  ], { mensilita: 14, divisore: 172, solito: '5', etichetta: l => ({ A: 'Quadro A', B: 'Quadro B', '6S': '6° livello super' }[l] || `${l}° livello`), avviso: 'per gli alberghi, senza l\'indennità dei quadri', scatti: [3, 6, TURISMO] }),
  I100: crea('Q 1 2 3S 3 4 4J 5 6 C3 B3 A3 F2 E2 D2 H1 G1', [
    ['2026-01-01', 2574.98, 2411.46, 2218.22, 2000.37, 1946.84, 1850.23, 1802.92, 1761.64, 1648.74, 2021.61, 2010.37, 2002.47, 1948.09, 1946.91, 1945.68, 1885.20, 1876.08],
  ], { mensilita: 14, divisore: 168, ore: 39, solito: '5', etichetta: l => (l === 'Q' ? 'Quadro' : /^\d/.test(l) ? `${l.replace('S', '° super').replace('J', '° junior')}${/\d$/.test(l) ? '°' : ''} livello` : `Viaggiante ${l}`), avviso: 'con l\'elemento professionale d\'area, senza l\'E.D.R. e le trasferte', incerto: '2027-01-01', scatti: [2, 5, [0, 0, 0, 24.79, 24.27, 23.24, 22.34, 22.21, 20.66]] }),
  T151: crea('F2 F1 E2 E1 D3 D2 D1 C3 C2 C1 B1 A2 A1', [
    ['2025-10-01', 2504.09, 2192.54, 1985.42, 1839.15, 1839.15, 1727.83, 1637.57, 1637.57, 1591.06, 1545.21, 1436.79, 1372.53, 1359.85],
  ], { mensilita: 13.5, divisore: 165, ore: 38, solito: 'C1', nome14: 'mezza quattordicesima', avviso: 'senza indennità di turno. Il contratto è scaduto a fine 2025: questi minimi restano finché non arriva quello nuovo', scatti: [2, 5] }),
  K511: crea('Q 7 6 5 4 3 2 1', [
    ['2026-10-01', 2326.78, 2171.78, 1944.23, 1660.61, 1561.70, 1478.05, 1403.17, 1328.50],
    ['2027-05-01', 2387.33, 2227.10, 1992.12, 1699.14, 1596.93, 1510.53, 1433.17, 1356.02],
  ], { mensilita: 14, divisore: 173, solito: '2', avviso: 'senza i 10,33 € di E.D.R., che di solito sono una riga a parte', scatti: [2, 0] }),
  H442: crea('Q 1 2 3S 3 4S 4 5', [
    ['2026-12-01', 2436.76, 2156.38, 1878.26, 1742.20, 1726.37, 1674.10, 1614.12, 1502.19],
  ], { mensilita: 14, mese14: 6, divisore: 170, solito: '4', etichetta: l => (l === 'Q' ? 'Quadro' : `${l.replace('S', '')}° livello${l.includes('S') ? ' super' : ''}`), avviso: 'per gli studi di Confprofessioni', scatti: [3, 8, [30, 26, 23, 22, 22, 20, 20, 20]] }),
  E012: crea('1S 1 2 3A 3 4 5 6', [
    ['2026-01-01', 3326.90, 2958.43, 2528.64, 2283.00, 2098.81, 1975.97, 1853.19, 1730.38],
  ], { mensilita: 14, divisore: 173, solito: '4', avviso: 'con contingenza ed E.D.R., senza lo I.A.R.', incerto: '2027-01-01', scatti: [2, 5, [51.42, 44.71, 36.89, 32.42, 29.06, 26.83]] }),
  H008: crea('Q 1 2 3 4 5 6 7 OV1 OV2', [
    ['2026-11-01', 3047.05, 2560.87, 2283.00, 2024.38, 1818.75, 1691.70, 1570.16, 1422.27, 1750.08, 1548.81],
    ['2027-02-01', 3116.49, 2623.43, 2337.11, 2070.63, 1858.75, 1727.84, 1602.60, 1450.05, 1787.84, 1580.51],
  ], { mensilita: 14, divisore: 168, solito: '4', etichetta: l => (l === 'Q' ? 'Quadro' : /^O/.test(l) ? `Operatore di vendita ${l.at(-1)}` : `${l}° livello`), avviso: 'compresi 2,07 € di terzo elemento', scatti: [3, 0] }),
};

// Il contratto che non c'è: la persona scrive i numeri della sua tabella e tutto il resto funziona uguale. Resta solo in memoria.
export const MIO = { mensilita: 13, divisore: 173, mese14: 7, nome14: 'quattordicesima', ordine: ['mio'], solito: 'mio', etichetta: () => 'Il mio livello', avviso: 'scritti da te',
  tabelle: [{ dal: '2000-01-01', livelli: { mio: 0 } }], scatti: { dove: 'Nel contratto cerca «scatti di anzianità».', ogniAnni: 2, massimo: 0, importo: { mio: 0 } } };
