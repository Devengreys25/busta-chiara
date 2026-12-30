#!/usr/bin/env python3
"""Fa i cedolini INVENTATI delle prove, in tre impaginazioni, con trappole per la censura ed errori messi apposta.
Persone, aziende, IBAN e codici fiscali non esistono. Uso: python3 scripts/cedolini_finti.py"""
import json, os
from calendar import monthrange
from reportlab.pdfgen import canvas

QUI = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "prove", "cedolini")
MESI = "Gennaio Febbraio Marzo Aprile Maggio Giugno Luglio Agosto Settembre Ottobre Novembre Dicembre".split()
fmt = lambda n: f"{n:,.2f}".replace(",", "_").replace(".", ",").replace("_", ".")
r2 = lambda n: round(n + 1e-9, 2)

def codice(cf15):
    disp = [1,0,5,7,9,13,15,17,19,21,2,4,18,20,11,3,6,8,12,14,16,10,22,25,24,23]
    v = lambda ch: int(ch) if ch.isdigit() else ord(ch) - 65
    return cf15 + chr(65 + sum(disp[v(c)] if i % 2 == 0 else v(c) for i, c in enumerate(cf15)) % 26)

def iban(bban):
    n = int("".join(str(int(c, 36)) for c in bban + "IT00"))
    return f"IT{98 - n % 97:02d}{bban}"

def lorda(i):
    a, b = 28000 / 12, 50000 / 12
    return r2(min(i, a) * .23 + max(0, min(i, b) - a) * .33 + max(0, i - b) * .43)
def detr(r):
    return 1955 if r <= 15000 else 1910 + 1190 * (28000 - r) / 13000 if r <= 28000 else 1910 * (50000 - r) / 22000 if r <= 50000 else 0
def ult(r):
    return 0 if r <= 20000 or r > 40000 else 1000 if r <= 32000 else 1000 * (40000 - r) / 8000
def esente(r):
    return 0 if r > 20000 else .071 if r <= 8500 else .053 if r <= 15000 else .048

def conti(comp, altre, mese, anno=2026, mensilita=14, aliq=.0919, errore=None, esenti=(), giro=0, tondo=False, bilaterale=0, finora=None):
    lordo = r2(sum(x[1] for x in comp) - giro); prev = float(round(lordo))
    ivs = r2(prev * aliq); agg = r2(max(0, prev - 4685) * .01)
    if errore == "ivs": ivs = r2(ivs + 21.4)
    bil = r2(prev * bilaterale / 100)
    fisc = r2(lordo - ivs - agg - bil); anno_r = fisc * mensilita; gg = monthrange(anno, mese)[1]
    d, u = r2(detr(anno_r) * gg / 365), r2(ult(anno_r) * gg / 365)
    if errore == "ultDetr": u = 0
    l = lorda(fisc)
    if errore == "irpefLorda": l = r2(fisc * .27)
    netta = r2(max(0, l - d - u))
    s = r2(fisc * esente(anno_r))
    comp = [*comp, *esenti]
    comp = [*comp, ("Somma esente L.207/24", s)] if s and errore != "sommaesente" else comp
    tratt = [("Contributi IVS", ivs, prev, aliq * 100)]
    if agg: tratt.append(("Contributo aggiuntivo 1%", agg, prev - 4685, 1.0))
    if bil: tratt.append(("FSBS-Somministr. TI-c/DIP", bil, prev, bilaterale))
    if giro: tratt.insert(0, ("Assenze Retribuite", giro))
    tratt += [("Ritenute IRPEF", netta), *altre]
    tc, tt = r2(sum(x[1] for x in comp)), r2(sum(x[1] for x in tratt))
    if errore == "sommaTratt": tt = r2(tt + 35)
    n = r2(tc - tt); arr = r2(round(n) - n) if tondo else 0; n = r2(n + arr)
    if errore == "netto": n = r2(n - 50)
    return dict(finora=r2(fisc * (finora or 0)), arr=arr, comp=comp, tratt=tratt, totComp=tc, totTratt=tt, netto=n, impPrev=prev, impFisc=fisc, irpefLorda=l, detrLav=d, ultDetr=u, irpefNetta=netta, mese=mese, anno=anno)

def riga(c, y, celle):
    for x, t, destra in celle:
        (c.drawRightString if destra else c.drawString)(x, y, t)

def testata(c, d, chi, y=800):
    riga(c, y, [(40, "Ragione sociale", 0), (430, "Periodo di retribuzione", 0)])
    riga(c, y - 10, [(40, chi["azienda"], 0), (430, f"{MESI[d['mese']-1]} {d['anno']}", 0)])
    riga(c, y - 22, [(40, chi["via"], 0), (300, "CEDOLINO INVENTATO PER LE PROVE", 0)])
    riga(c, y - 36, [(40, "Codice dipendente", 0), (140, "COGNOME E NOME", 0), (400, "Codice Fiscale", 0)])
    riga(c, y - 46, [(40, chi["matricola"], 0), (140, chi["cognome"] + " " + chi["nome"], 0), (400, chi["cf"], 0)])
    riga(c, y - 58, [(40, "01-01-1980", 0), (140, "Livello 4 - Cod. CNEL C011", 0), (300, "Tel. 333 0000000", 0)])

def pagina_z(c, d, chi):
    """Imita la disposizione dei moduli Zucchetti: tutto nel corpo, tasse comprese; importi figurativi fra parentesi; totali dell'anno in fondo."""
    testata(c, d, chi); y = 722
    riga(c, y, [(100, "MINIMO", 0), (190, "S.MINIMO", 0), (520, "TOTALE", 0)]); riga(c, y - 9, [(160, fmt(d["comp"][0][1]) + "000", 1), (560, fmt(d["comp"][0][1]) + "000", 1)]); y -= 26
    riga(c, y, [(70, "VOCI VARIABILI DEL MESE", 0), (330, "IMPORTO BASE", 1), (420, "RIFERIMENTO", 1), (490, "TRATTENUTE", 1), (560, "COMPETENZE", 1)]); y -= 14
    def corpo(cod, testo, base=None, rif=None, t=None, k=None, fig=None):
        nonlocal y
        celle = [(30, "*  *" if k else "", 0), (52, f"{cod} {testo}", 0)]
        if base is not None: celle.append((330, base, 1))
        if rif: celle.append((400, rif[0], 1)); celle.append((404, rif[1], 0))
        if t: celle.append((485, fmt(t), 1))
        if k: celle.append((555, fmt(k), 1))
        if fig: celle += [(505, "(", 0), (555, fmt(fig), 1), (558, ")", 0)]
        riga(c, y, [x for x in celle if x[1]]); y -= 11
    for i, (t, k) in enumerate(d["comp"]): corpo(f"Z{i*50+1:05d}", t, "17,25538", ("8,00000", "ORE"), k=k)
    corpo("F00001", "Fringe benefit auto", fig=213.25)
    irp = [x for x in d["tratt"] if x[0] == "Ritenute IRPEF"][0]
    for i, x in enumerate(x for x in d["tratt"] if x is not irp):
        corpo("ZPS000" if "sindac" in x[0] else f"Z{i+700:05d}", x[0], fmt(x[2]) if len(x) > 2 else None, (f"{x[3]:.5f}".replace(".", ","), "%") if len(x) > 2 else None, t=x[1])
    y -= 8
    for cod, t, k in (("F02000", "Imponibile IRPEF", "impFisc"), ("F02010", "IRPEF lorda", "irpefLorda"), ("F02500", "Detrazioni lav.dip.", "detrLav"), ("F02703", "Ulteriore detrazione L.207/24", "ultDetr")):
        if d[k]: corpo(cod, t, fmt(d[k]))
    corpo("F03020", "Ritenute IRPEF", t=irp[1]); y -= 8
    corpo("", "Retribuzione utile T.F.R.", fmt(d["impPrev"] + 200)); corpo("", "Imp. INAIL", fmt(d["impPrev"]), ("0723", ""))
    riga(c, 250, [(30, "PROGRESSIVI", 0)]); riga(c, 247, [(120, "Imp. INPS", 0), (210, "Imp. INAIL", 0), (300, "Imp. IRPEF", 0), (390, "IRPEF pagata", 0)])
    riga(c, 236, [(165, fmt(d["impPrev"] * 8), 1), (255, fmt(d["impPrev"] * 8), 1), (345, fmt(d["impFisc"] * 8), 1), (440, fmt(d["irpefNetta"] * 8), 1)])
    riga(c, 215, [(30, "RATEI", 0), (120, "Residuo AP", 0), (210, "Maturato", 0), (300, "Goduto", 0)]); riga(c, 204, [(40, "Ferie", 0), (240, "40,00000", 1), (330, "8,00000", 1)])
    riga(c, 190, [(450, "TOTALE COMPETENZE", 0), (575, fmt(d["totComp"]), 1)]); riga(c, 178, [(450, "TOTALE TRATTENUTE", 0), (575, fmt(d["totTratt"]), 1)])
    riga(c, 166, [(450, "ARROTONDAMENTO", 0), (575, fmt(d["arr"]), 1)]); riga(c, 152, [(480, "NETTO DEL MESE", 0)]); riga(c, 140, [(575, fmt(d["netto"]) + " €", 1)])
    riga(c, 124, [(430, "BANCA INVENTATA", 0)]); riga(c, 114, [(430, chi["iban"], 0)])

def pagina_j(c, d, chi):
    """Imita la disposizione dei moduli JOB di Sistemi: nella tabella solo le voci; contributi, IRPEF e totali in riquadri separati."""
    testata(c, d, chi); y = 700
    riga(c, y, [(30, "VOCE", 0), (60, "DESCRIZIONE", 0), (260, "Unita' di", 0), (345, "Quantita'", 1), (410, "Base", 1), (470, "TRATTENUTE", 1), (545, "COMPETENZE", 1), (552, "C", 0), (562, "I", 0)]); y -= 14
    fuori = ("Contributi IVS", "Contributo aggiuntivo 1%", "Ritenute IRPEF")
    for i, (t, k) in enumerate(d["comp"]):
        riga(c, y, [(40, str(i * 11), 1), (60, t, 0), (260, "GIORNI" if i == 0 else "ORE", 0), (345, "8,000", 1), (410, "12,42904", 1), (545, fmt(k), 1), (552, "*", 0), (562, "*", 0)]); y -= 11
    for i, x in enumerate(x for x in d["tratt"] if x[0] not in fuori): riga(c, y, [(40, str(700 + i), 1), (60, x[0], 0), (470, fmt(x[1]), 1)]); y -= 11
    riga(c, 480, [(30, "Causale presenze/assenze", 0), (560, "Totale", 0)])
    for i, t in enumerate(("Ore lavorate ordinarie", "Ferie", "Malattia")): riga(c, 466 - i * 11, [(30, t, 0), *[(180 + g * 22, "8,00", 1) for g in range(12)], (560, "96,00", 1)])
    ivs = [x for x in d["tratt"] if x[0] in fuori[:2]]
    riga(c, 420, [(30, "IMPONIBILE CONTRIBUTIVO", 0), (150, "IMPONIBILE CONTR. ARROT.", 0), (290, "RETRIBUZIONE UTILE TFR", 0)]); riga(c, 411, [(140, fmt(d["impPrev"]), 1), (280, fmt(d["impPrev"]), 1), (400, fmt(d["impPrev"] + 50), 1)])
    riga(c, 396, [(30, "DESCRIZIONE CONTRIBUTO", 0), (175, "ALIQ.", 1), (235, "IMPONIBILE", 1), (290, "IMPORTO", 1), (300, "DESCRIZIONE CONTRIBUTO", 0), (421, "ALIQ.", 1), (468, "IMPONIBILE", 1), (507, "IMPORTO", 1), (595, "TOTALE CONTRIBUTI", 1)])
    celle = []
    for x, dx in zip(ivs, ((30, 175, 235, 290), (300, 421, 468, 507))): celle += [(dx[0], "INPS" if x is ivs[0] else x[0], 0), (dx[1], f"{x[3]:.3f}".replace(".", ","), 1), (dx[2], fmt(x[2]), 1), (dx[3], fmt(x[1]), 1)]
    riga(c, 385, celle); riga(c, 370, [(590, fmt(sum(x[1] for x in ivs)), 1)])
    for y0, titolo, m in ((340, "MESE", 1), (290, "ANNO", d["mese"])):
        riga(c, y0 + 9, [(10, titolo[0], 0)])
        riga(c, y0, [(30, "IMPONIBILE FISCALE", 0), (125, "IRPEF LORDA", 0), (200, "DETR. LAV.DIPENDENTE", 0), (305, "GG", 0), (330, "DETR. CONIUGE", 0), (410, "DETR. FIGLI", 0), (480, "ULT. DETRAZIONE", 0)])
        cel = [(115, fmt(d["impFisc"] * m), 1), (190, fmt(d["irpefLorda"] * m), 1), (295, fmt(d["detrLav"] * m), 1), (312, "30", 0)]
        if d["ultDetr"]: cel.append((560, fmt(d["ultDetr"] * m), 1))
        riga(c, y0 - 9, cel); riga(c, y0 - 19, [(30, "IRPEF NETTA", 0), (125, "IMPOSTA SOSTITUTIVA", 0)]); riga(c, y0 - 28, [(115, fmt(d["irpefNetta"] * m), 1)])
    riga(c, 200, [(100, "TOTALE COMPETENZE", 0), (210, "TOTALE TRATTENUTE", 0), (320, "ARR. PRECEDENTE", 0), (410, "ARR. ATTUALE", 0), (490, "NETTO IN BUSTA", 0)])
    riga(c, 190, [(200, fmt(d["totComp"]), 1), (310, fmt(d["totTratt"]), 1), (480, fmt(d["arr"]), 1), (575, fmt(d["netto"]), 1)])
    riga(c, 170, [(30, "BONIFICO BANCARIO " + chi["iban"], 0)])

def pagina_g(c, d, chi):
    """Imita la disposizione del modulo Zucchetti a griglia usato dalle agenzie: etichette minuscole, dati a spaziatura fissa, tabella divisa in sezioni."""
    def et(y, *celle): c.setFont("Helvetica", 4.2); riga(c, y, celle)
    def da(y, *celle): c.setFont("Courier", 10.6); riga(c, y, celle)
    m = lambda n: f"{n:.2f}".replace(".", ",")
    et(752, (22, "COD.AZ", 0), (52, "DENOMINAZIONE", 0)); da(740, (56, chi["azienda"], 0)); da(722, (18, chi["via"], 0))
    et(715, (357, "PERIODO DI RETRIBUZIONE", 0)); da(708, (341, MESI[d["mese"] - 1], 0), (405, str(d["anno"]), 0))
    et(697, (22, "CODICE", 0), (175, "DIPENDENTE", 0), (318, "CODICE FISCALE", 0), (485, "LIVELLO", 0)); da(684, (18, chi["matricola"], 0), (90, f"{chi['cognome']} {chi['nome']}", 0), (316, chi["cf"], 0), (482, "B1", 0))
    et(676, (22, "MATRICOLA", 0), (66, "DATA NASCITA", 0)); da(664, (63, "01/01/1980", 0), (180, "333 0000000", 0), (341, "Impiegati", 0))
    et(653.5, (209, "ORE LAV.", 0), (498, "SET.INPS", 0)); da(641, (208, "152", 0), (234, "00", 0), (512, "5CNEL V212", 0))
    et(630.8, (226, "E L E M E N T I  D E L L A  R E T R I B U Z I O N E", 0)); da(620.8, (18, "Paga base", 0), (202, "1900,00", 1), (208, "Contingenza", 0), (367, "500,00", 1)); da(610.6, (18, "EAR", 0), (202, "40,00", 1), (208, "Integrazioni", 0), (367, "159,00", 1))
    et(592, (504, "TOTALE", 0)); da(580, (576, "2400,00", 1))
    et(572.7, (28, "CODICE", 0), (116, "DESCRIZIONE VOCE", 0), (235, "ORE/GIORNI", 0), (286, "IMPORTO UNITARIO", 0), (362, "IMPORTI FIGURATI", 0), (439, "C O M P E T E N Z E", 0), (515, "T R A T T E N U T E", 0))
    y = 559.7; da(y, (63, "GG Detr:  31", 0)); y -= 10.2; da(y, (63, "Data inizio missione 01/02/2025", 0)); y -= 10.2
    fuori = ("Contributi IVS", "FSBS-Somministr. TI-c/DIP", "Ritenute IRPEF")
    for i, (t, k, *o) in enumerate(d["comp"]):
        h, tar = o or (None, None)
        da(y, (18, f"{501 + i * 7:06d}", 0), (63, t, 0), *([(215, "H", 0), (272, f"{h:.3f}".replace(".", ","), 1), (341, f"{tar:.5f}".replace(".", ","), 1)] if h else []), (500, m(k), 1)); y -= 10.2
    altre = [x for x in d["tratt"] if x[0] not in fuori]
    for x in altre:
        if "ddiz" not in x[0]: da(y, (18, "002948", 0), (63, x[0], 0), (576, m(x[1]), 1)); y -= 10.2
    da(y, (18, "704639 WELFARE CARD ART. 51 C. 3", 0), (424, "65,00", 1)); y -= 10.2
    da(y, (18, "-" * 40 + " Imponibili", 0), (424, "Aliquote", 1), (500, "Competenze", 1), (576, "Trattenute", 1)); y -= 10.2
    for cod, nome, x in (("005", "INPS-FPLD/IVS      -c/DIP", d["tratt"][0]), ("153", "FSBS-Somministr. TI-c/DIP", d["tratt"][1])):
        da(y, (18, cod, 0), (63, nome, 0), (341, m(x[2]), 1), (424, f"{x[3]:.3f}".replace(".", ","), 1), (576, m(x[1]), 1)); y -= 10.2
    da(y, (63, "Imponibile Inail-Voce tariffa", 0), (341, m(d["impPrev"]), 1)); y -= 10.2
    da(y, (18, "Addizionali " + "-" * 23, 0), (246, "Anno Impon/Rata", 0), (424, "Figurative", 1), (500, "Competenze", 1), (576, "Trattenute", 1)); y -= 10.2
    for x in altre:
        if "ddiz" in x[0]: da(y, (18, "001", 0), (63, x[0].rsplit(" ", 1)[0], 0), (246, "2025", 0), (341, m(x[1]), 1), (576, m(x[1]), 1)); y -= 10.2
    da(y, (18, "Ratei " + "-" * 82, 0)); y -= 10.2
    for nome, a, b, r in (("FERIE  :", 133, 144, 32), ("EX FES :", 26.5, 0, 4), ("R.O.L. :", 20, 8, 0), ("Ban.Or :", 0, 0, 0)):
        k = lambda n: f"{n:.3f}".replace(".", ",") if n else ""
        da(y, (18, nome + " Matur.", 0), (196, k(a), 1), (202, "Goduto", 0), (323, k(b), 1), (329, "Res.AP", 0), (449, k(r), 1), (455, "Saldo", 0), (576, k(r + a - b), 1)); y -= 10.2
    da(y - 10, (18, "Codice contratto CNEL azienda utilizzatrice I192", 0)); da(y - 20, (63, "Aliquota INAIL   8,950", 0))
    et(225.5, (22, "NOTE", 0), (255, "DESCRIZIONE IMPONIBILE FISCALE", 0), (416, "IMPONIBILI", 0), (504, "LORDO", 0)); da(213.6, (18, "BANCA INVENTATA", 0), (253, "Emolumenti correnti", 0), (500, m(d["impFisc"]), 1), (576, m(d["irpefLorda"]), 1)); da(193, (18, "IBAN " + chi["iban"], 0))
    et(144.7, (22, "IMPOSTA LORDA", 0), (110, "DETR. LAV. DIP.", 0), (167, "DETR. CONIUGE", 0), (223, "DETR. FIGLI", 0), (280, "DETR. ALTRI FAM.", 0), (337, "ULTER. DETR.", 0), (449, "TOT. DETR.", 0), (504, "IMPOSTA NETTA", 0))
    da(132, (101, m(d["irpefLorda"]), 1), (158, m(d["detrLav"]), 1), *([(400, m(d["ultDetr"]), 1)] if d["ultDetr"] else []), (500, m(d["detrLav"] + d["ultDetr"]), 1), (576, m(d["irpefNetta"]), 1))
    et(124.8, (22, "PROGR. IMPON. FISCALE", 0), (127, "PROGR. IMP. LORDA", 0), (204, "DETR. PROGRESSIVE", 0), (354, "IMPOSTA PAGATA", 0)); da(111.8, (120, m(d["finora"]), 1), (196, m(d["irpefLorda"] * 10), 1), (272, m(d["detrLav"] * 10), 1), (424, m(d["irpefNetta"] * 10), 1))
    et(105, (22, "TOT TRATTENUTE PREV./FISC.", 0), (127, "TRATTENUTE", 0), (229, "TRATTENUTE SUL NETTO", 0), (428, "TOT COMPETENZE", 0), (504, "TOT TRATTENUTE", 0)); da(91.4, (120, m(d["totTratt"] - 2.2), 1), (322, "2,20", 1), (500, m(d["totComp"]), 1), (576, m(d["totTratt"]), 1))
    et(85.2, (530, "NETTO", 0)); da(81.2, (18, "Bonifico bancario", 0)); da(71, (576, "****" + m(d["netto"]), 1))

def conti_s(comp, fuori, rimborsi, altre, mese, aparte, fondo, finora, errore=None):
    """Conti del modulo JOB con asterischi: una parte di paga tassata a parte al 5%, fondo pensione, voci che non entrano nel netto."""
    lordo = r2(sum(x[1] for x in comp)); tondo = float(int(lordo)); ivs = r2(tondo * .0919); fis = r2(tondo * .00167)
    f1, f2 = r2(fondo * .0055), r2(fondo * .0145); fisc = r2(lordo - ivs - fis - 2 - f1 - f2 - aparte)
    anno_r = fisc * finora + fisc * (12 - mese) + fisc / 2; gg = monthrange(2026, mese)[1]
    det, u = r2(detr(anno_r) * gg / 365), r2(ult(anno_r) * gg / 365); l = lorda(fisc); netta = r2(l - det - u); sost = r2(aparte * .05)
    if errore == "irpefNetta": netta = r2(netta + 30)
    contr = [("INPS", ivs, tondo, 9.19), ("EST: CONTRIBUTO", 2.0), ("FONDO INTEGR. SALARIALE - FIS", fis, tondo, .167), ("CONTRIBUTO FON.TE", f1, fondo, .55), ("CONTRIBUTO FON.TE", f2, fondo, 1.45)]
    tratt = [*contr, ("IRPEF", netta), ("SOST", sost), *altre]; tutte = [*comp, *rimborsi]
    tc, tt = r2(sum(x[1] for x in tutte)), r2(sum(x[1] for x in tratt)); n = r2(tc - tt)
    return dict(paga=comp, fuori=fuori, rimborsi=rimborsi, altre=altre, contr=contr, sost=sost, aparte=aparte, comp=tutte, tratt=tratt, totComp=tc, totTratt=tt, netto=float(round(n)), arr=r2(round(n) - n),
        impPrev=lordo, impFisc=fisc, irpefLorda=l, detrLav=det, ultDetr=u, irpefNetta=netta, finora=r2(fisc * finora), mese=mese, anno=2026)

def pagina_s(c, d, chi):
    """Imita il modulo JOB di Sistemi più recente: tre colonne di asterischi (C I N), «U.D.» nella casella dello sconto, imposta sostitutiva, ratei in griglia."""
    def et(y, *celle): c.setFont("Helvetica", 4); riga(c, y, celle)
    def da(y, *celle): c.setFont("Helvetica", 6.3); riga(c, y, celle)
    n5 = lambda n: f"{n:,.5f}".replace(",", "_").replace(".", ",").replace("_", ".")
    et(785, (32, "CODICE DITTA", 0), (285, "MESE DI RETRIBUZIONE", 0)); da(774, (32, chi["azienda"], 0), (440, f"{MESI[d['mese']-1].upper()} {d['anno']}", 1)); da(752, (32, chi["via"], 0))
    et(743, (32, "COD.DIP.", 0), (57, "COGNOME E NOME", 0), (262, "CODICE FISCALE", 0)); da(730, (55, chi["matricola"], 1), (62, chi["cognome"] + " " + chi["nome"], 0), (262, chi["cf"], 0), (480, "1/01/1980", 0))
    et(696, (32, "ASSUNZIONE", 0), (262, "CONTRATTO DI LAVORO - CNEL  C011", 0), (405, "DESCRIZIONE QUALIFICA", 0), (500, "LIVELLO", 0)); da(684, (38, "1/03/2025", 0), (262, "INVENTATO E PROVE", 0), (405, "OPERAI", 0), (500, "C3", 0))
    et(672, (38, "RETR.BASE", 0), (101, "IND.CONTING.", 0), (166, "SUPERM.ASSOR", 0)); da(663, (92, n5(1500), 1), (155, n5(520), 1), (220, n5(60), 1))
    et(632, (99, "FERIE (ORE)", 0), (242, "PERMESSI RIDUZIONE ORARIO (ORE)", 0), (438, "PERMESSI EX FESTIVITA' (ORE)", 0))
    for x in (0, 178, 357): et(623, (30 + x, "RES. ANNI PREC.", 0), (77 + x, "MATURATI", 0), (114 + x, "GODUTI", 0), (153 + x, "RESIDUI TOTALI", 0))
    da(616, (108, "120,00", 1), (148, "125,50", 1), (198, "5,50-", 1), (247, "4,00", 1), (286, "20,00", 1), (325, "16,00", 1), (379, "8,00", 1))
    et(579, (32, "SETT. RETR.", 0), (319, "RETRIBUZIONE ORARIA", 0), (388, "RETRIBUZIONE GIORNALIERA", 0), (473, "RETRIBUZIONE MENSILE", 0)); da(567, (383, n5(2080 / 168), 1), (468, n5(80), 1), (560, fmt(2080), 1))
    et(562, (267, "Unita' di", 0), (535, "C", 0), (547, "I", 0), (557, "N", 0)); et(561, (32, "VOCE", 0), (54, "DESCRIZIONE", 0), (305, "Quantita'", 0), (356, "Base", 0), (403, "TRATTENUTE", 0), (473, "COMPETENZE", 0)); et(556, (271, "misura", 0))
    y = 543
    def voce(cod, testo, k=None, t=None, q=None, b=None, um="", stelle="", anno=""):
        nonlocal y
        da(y, *[x for x in ((46, str(cod), 1), (52, testo, 0), (257, anno, 1), (260, um, 0), (336, f"{q:.3f}".replace(".", ",") if q else "", 1), (388, n5(b) if b else "", 1), (456, fmt(t) if t else "", 1), (526, fmt(k) if k else "", 1)) if x[1]])
        c.setFont("Helvetica", 7); riga(c, y - 1.6, [(x, "*", 0) for x, s in ((534, "C"), (545, "I"), (557, "N")) if s in stelle]); y -= 11
    voce(0, d["paga"][0][0], d["paga"][0][1], q=d["paga"][0][1] / 80, b=80, um="GIORNI", stelle="CIN")
    for t, k in d["fuori"]: voce(81, t, k, **(dict(q=k / 8, b=8, um="GIORNI") if "Ticket" in t else {}))
    for t, k in d["rimborsi"]: voce(129, t, k, stelle="N")
    for t, k in d["paga"][1:]: voce(230, t, k, q=1, b=k, stelle="CIN")
    voce(200, "Ferie godute", q=40, um="ORE")
    for t, k in d["altre"]: voce(819, t[:-5], t=k, stelle="N", anno=t[-4:])
    voce("", f"Detass. aumenti: importo {fmt(d['aparte'])} E")
    et(253, (32, "IMPONIBILE CONTRIBUTIVO", 0), (92, "IMPONIBILE CONTR. ARROT.", 0), (155, "RETRIBUZIONE UTILE TFR", 0), (220, "CONTRIB. AGG. TFR", 0), (480, "TOTALE SPETTANTE", 0)); da(242, (85, fmt(d["impPrev"]), 1), (147, fmt(int(d["impPrev"])), 1), (213, fmt(d["contr"][3][2]), 1), (275, "9,90", 1), (558, fmt(d["totComp"] - 20.93), 1))
    et(230, (32, "DESCRIZIONE CONTRIBUTO", 0), (146, "ALIQ.", 0), (162, "IMPONIBILE", 0), (215, "IMPORTO", 0), (270, "DESCRIZIONE CONTRIBUTO", 0), (373, "ALIQ.", 0), (400, "IMPONIBILE", 0), (453, "IMPORTO", 0), (507, "TOTALE CONTRIBUTI", 0))
    for i, x in enumerate(d["contr"]):
        da(218 - i * 11, (31, x[0], 0), *([(158, f"{x[3]:.3f}".replace(".", ","), 1), (208, fmt(x[2]), 1)] if len(x) > 2 else []), (262, fmt(x[1]), 1), *([(558, fmt(sum(z[1] for z in d["contr"])), 1)] if i == 2 else []), *([(270, "INAIL: VOCI DI TARIFFA", 0)] if i == 3 else []))
    for y0, f, l, u, dt, g in ((163, d["impFisc"], d["irpefLorda"], d["ultDetr"], d["detrLav"], 30), (119, d["finora"], None, d["ultDetr"] * 7, d["detrLav"] * 7, 210)):
        et(y0, (40, "IMPONIBILE FISCALE", 0), (101, "IRPEF LORDA", 0), (162, "DETR. LAV.DIPENDENTE", 0), (242, "GG", 0), (260, "DETR. CONIUGE", 0), (323, "DETR. FIGLI", 0)); da(y0 - 9, (94, fmt(f), 1), *([(155, fmt(l), 1)] if l else []), (197, fmt(u), 1), (232, fmt(dt), 1), (253, str(g), 1)); et(y0 - 10, (162, "U.D.", 0))
    et(143, (138, "IMPOSTA SOSTITUTIVA", 0)); et(142, (40, "IRPEF NETTA", 0), (506, "IRPEF + IMP. SOST.", 0)); et(137, (101, "IMPONIBILE", 0), (162, "IMPOSTA", 0)); da(131, (94, fmt(d["irpefNetta"]), 1), (156, fmt(d["aparte"]), 1), (218, fmt(d["sost"]), 1), (558, fmt(d["irpefNetta"] + d["sost"]), 1))
    et(98, (40, "IRPEF NETTA", 0), (102, "IRPEF TRATTENUTA", 0), (506, "CONG.IRPEF+IMP.SOST.", 0))
    et(53, (201, "TOTALE COMPETENZE", 0), (271, "TOTALE TRATTENUTE", 0), (343, "ARR. PRECEDENTE", 0), (403, "ARR. ATTUALE", 0), (471, "NETTO IN BUSTA", 0)); da(44, (264, fmt(d["totComp"]), 1), (336, fmt(d["totTratt"]), 1), (464, fmt(abs(d["arr"])), 1), (558, fmt(d["netto"]), 1))
    da(30, (32, "BONIFICO " + chi["iban"], 0))

def pagina(nome, d, chi, forma):
    c = canvas.Canvas(os.path.join(QUI, nome + ".pdf"), pagesize=(595, 842), invariant=1)
    c.setTitle(chi["nome"]); c.setAuthor(chi["azienda"])
    c.setFont("Helvetica", 8); y = 800
    if forma == "W":  # come le guide: il modulo al centro, spiegazioni ai lati con righe sfasate di poco
        c.setPageSize((1191, 842)); c.setFont("Helvetica", 7)
        for x in (30, 940):
            for i in range(78): c.drawString(x, 806 - i * 9.7, ("che retribuzione e ferie si tro-", "vano nella sezione delle voci", "Premio e contributi IVS, come", "(ossia le imposte dovute).")[i % 4])
        c.translate(320, 0); pagina_z(c, d, chi); c.showPage(); c.save(); return
    if forma == "G": pagina_g(c, d, chi); c.showPage(); c.save(); return
    if forma == "S": pagina_s(c, d, chi); c.showPage(); c.save(); return
    if forma in "ZJ":
        c.setFont("Helvetica", 7); (pagina_z if forma == "Z" else pagina_j)(c, d, chi); c.showPage(); c.save(); return
    B = chi["iban"]
    riga(c, y, [(40, chi["azienda"], 0), (300, "CEDOLINO INVENTATO PER LE PROVE", 0)]); y -= 14
    riga(c, y, [(40, chi["via"], 0), (300, f"Matricola {chi['matricola']}", 0), (430, f"{MESI[d['mese']-1]} {d['anno']}", 0)]); y -= 14
    # trappola: il cognome sta da solo, proprio dove potrebbe sembrare un'etichetta, con un numero accanto
    riga(c, y, [(40, chi["cognome"], 0), (140, chi["nome"], 0), (300, chi["cf"], 0), (430, "Nato il 01/01/1980", 0)]); y -= 14
    riga(c, y, [(40, "Tel. 333 0000000", 0), (300, "Livello 4 - CCNL H011", 0)]); y -= 26
    # A: colonne larghe; B: competenze prima delle trattenute e codici voce; C: senza colonna base
    X = {"A": dict(desc=40, qta=280, base=340, aliq=400, tratt=480, comp=555),
         "B": dict(desc=80, qta=300, base=360, aliq=410, comp=480, tratt=555),
         "C": dict(desc=40, tratt=440, comp=540)}[forma]
    tit = dict(desc="Descrizione", qta="Ore/GG", base="Base", aliq="Aliquota", tratt="Trattenute", comp="Competenze")
    if forma == "B": tit |= dict(comp="Spettanze", tratt="Ritenute", desc="Voce", qta="Quantità", aliq="%")
    if forma == "B": tit["aliq"] = "Aliq."
    c.setFont("Helvetica-Bold", 8); riga(c, y, [(X[k], t, k != "desc") for k, t in tit.items() if k in X]); c.setFont("Helvetica", 8); y -= 15
    for i, v in enumerate([*[("comp", *x) for x in d["comp"]], *[("tratt", *x) for x in d["tratt"]]]):
        lato, testo, imp, *extra = v
        celle = [(X["desc"], testo, 0), (X[lato], fmt(imp), 1)]
        if forma == "B": celle.append((40, f"{1000 + i * 7:06d}", 0))
        if extra and "base" in X: celle += [(X["base"], fmt(extra[0]), 1), (X["aliq"], f"{extra[1]:.2f}".replace(".", ","), 1)]
        if lato == "comp" and "qta" in X and i == 0: celle.append((X["qta"], "168,00", 1))
        riga(c, y, celle); y -= 13
    # trappola: l'IBAN spezzato su due righe, fra le voci
    riga(c, y, [(X["desc"], "Accredito su " + B[:14], 0)]); y -= 11
    riga(c, y, [(X["desc"], B[14:], 0)]); y -= 20
    cas = [("Imponibile INPS", "impPrev"), ("Imponibile fiscale", "impFisc"), ("IRPEF lorda", "irpefLorda"), ("Detrazioni lavoro dip.", "detrLav"), ("Ulteriore detrazione", "ultDetr")]
    tot = [("Totale competenze", "totComp"), ("Totale trattenute", "totTratt"), ("Netto in busta", "netto")]
    if forma == "B":
        cas = [("Imp. previdenziale", "impPrev"), ("Imp. IRPEF", "impFisc"), ("Imposta lorda", "irpefLorda"), ("Detr. lavoro dip.", "detrLav"), ("Ult. detrazione L.207/24", "ultDetr")]
        tot = [("Totale spettanze", "totComp"), ("Totale ritenute", "totTratt"), ("NETTO A PAGARE", "netto")]
        for et, k in cas + tot: riga(c, y, [(80, et, 0), (300, fmt(d[k]), 1)]); y -= 13
    else:
        for blocco, passo in ((cas, 108), (tot, 170)):
            for i, (et, k) in enumerate(blocco):
                if k == "ultDetr" and not d[k]: continue
                riga(c, y, [(40 + i * passo, et, 0)]); riga(c, y - 12, [(40 + i * passo, fmt(d[k]), 0)])
            y -= 34
    c.showPage(); c.save()

def chi(cognome, nome, azienda, cf, conto, matricola):
    return dict(cognome=cognome, nome=nome, azienda=azienda, via="Via delle Ferie 104, 00100 Roma", cf=codice(cf), iban=iban(conto), matricola=matricola)

NETTO = chi("NETTO", "MARIO", "PREMIO PRESENZA SRL", "NTTMRA80A01H501", "X0542811101000000123456", "0012345")
FERIE = chi("FERIE", "GIOIA", "STIPENDIO & FIGLI SNC", "FREGIO80A41F205", "A0100503382000000218020", "77120")
ROSSI = chi("ROSSINVENTATI", "ANNA", "OFFICINA DI FANTASIA SPA", "RSSNNA80A41L219", "K0306909606100000009999", "A-4431")

ADD = [("Addizionale regionale 2025", 24.31), ("Addizionale comunale 2025", 9.80), ("Acconto add. comunale", 4.10)]
CASI = [
    ("esempio", NETTO, "A", dict(comp=[("Retribuzione ordinaria", 1980.0), ("Scatti di anzianità", 44.0), ("Straordinario 15%", 126.5)], altre=[*ADD, ("Quota sindacale CGIL", 19.2), ("Fondo Est", 2.0)], mese=11, errore="ultDetr"), ["ultDetr"], 0),
    ("giusto-a", NETTO, "A", dict(comp=[("Retribuzione ordinaria", 1980.0), ("Superminimo", 120.0), ("Indennità di malattia", 88.4)], altre=[*ADD, ("Cessione del quinto", 150.0)], mese=10), [], 0),
    ("giusto-b", FERIE, "B", dict(comp=[("Paga base", 1250.0), ("Contingenza", 60.0)], altre=[("Addizionale regionale 2025 rata 3", 11.0)], mese=9, mensilita=13), [], 0),
    ("giusto-c", ROSSI, "C", dict(comp=[("Stipendio", 5400.0), ("Permessi L.104/92", 260.0)], altre=[*ADD, ("Pignoramento", 300.0)], mese=5, mensilita=13), [], 0),
    ("giusto-2027-a", NETTO, "A", dict(comp=[("Retribuzione ordinaria", 1980.0), ("Superminimo", 120.0)], altre=ADD, mese=2, anno=2027), [], 0),
    ("errore-irpef-2027-b", ROSSI, "B", dict(comp=[("Stipendio", 2300.0)], altre=ADD, mese=3, anno=2027, errore="irpefLorda"), ["irpefLorda"], 0),
    ("apprendista-b", ROSSI, "B", dict(comp=[("Ore ordinarie", 1420.0)], altre=[], mese=4, aliq=.0584, mensilita=13), [], 0),
    # trappola: una voce che contiene il nome della persona. Deve restare coperta, ma l'importo deve entrare nella somma
    ("voce-col-nome-a", NETTO, "A", dict(comp=[("Retribuzione ordinaria", 1900.0), ("Premio al sig. Netto Mario", 100.0)], altre=ADD, mese=3), [], 1),
    ("errore-contributi-b", FERIE, "B", dict(comp=[("Stipendio base", 2300.0)], altre=ADD, mese=6, errore="ivs"), ["ivs"], 0),
    ("errore-irpef-a", ROSSI, "A", dict(comp=[("Stipendio", 2300.0)], altre=ADD, mese=6, errore="irpefLorda"), ["irpefLorda"], 0),
    ("errore-totale-c", NETTO, "C", dict(comp=[("Stipendio", 2050.0)], altre=ADD, mese=2, errore="sommaTratt"), ["sommaTratt"], 0),
    ("errore-netto-b", ROSSI, "B", dict(comp=[("Stipendio", 2050.0)], altre=ADD, mese=2, errore="netto"), ["netto"], 0),
    ("bonus-mancante-a", FERIE, "A", dict(comp=[("Paga base", 1200.0)], altre=[], mese=7, errore="sommaesente", mensilita=13), ["sommaesente"], 0),
    ("dicembre-a", NETTO, "A", dict(comp=[("Retribuzione ordinaria", 1980.0), ("Tredicesima", 1980.0)], altre=ADD, mese=12), [], 0),
    # le due imitazioni di moduli veri: vedi vault/Come-funziona/Moduli.md
    ("zucchetti-giusto", NETTO, "Z", dict(comp=[("Retribuzione", 2140.0), ("Ferie godute", 98.4), ("Permessi P.A.R. goduti", 98.4), ("Festivita' non godute", 82.3)], altre=[("Arrotond. mese pr.", .78), ("Trattenuta sindacale", 21.4), *ADD], giro=196.8, mese=10, mensilita=13, tondo=True), [], 0),
    ("zucchetti-errore-contributi", ROSSI, "Z", dict(comp=[("Retribuzione", 2140.0), ("Ferie godute", 98.4), ("Permessi P.A.R. goduti", 98.4), ("Festivita' non godute", 82.3)], altre=[("Arrotond. mese pr.", .78), ("Trattenuta sindacale", 21.4), *ADD], giro=196.8, mese=10, mensilita=13, tondo=True, errore="ivs"), ["ivs"], 0),
    ("zucchetti-alto", ROSSI, "Z", dict(comp=[("Retribuzione", 5600.0)], altre=ADD, mese=5, mensilita=13, tondo=True), [], 0),
    ("zucchetti-con-spiegazioni", NETTO, "W", dict(comp=[("Retribuzione", 2140.0), ("Ferie godute", 98.4), ("Permessi P.A.R. goduti", 98.4), ("Festivita' non godute", 82.3)], altre=[("Arrotond. mese pr.", .78), ("Trattenuta sindacale", 21.4), *ADD], giro=196.8, mese=10, mensilita=13, tondo=True), [], 0),
    ("agenzia-giusto", NETTO, "G", dict(comp=[("RETRIBUZIONE", 1240.0, 80, 15.5), ("FERIE GODUTE", 248.0, 16, 15.5), ("FESTIVITA' NO TFR", 124.0, 8, 15.5), ("IND.SOST. MENSA NO TFR", 18.4), ("SMART WORKING", 1116.0, 72, 15.5)], altre=[("TRATTENUTA MENSA MC", 2.2), *ADD[:2]], mese=10, mensilita=13, bilaterale=.15, finora=10.3), [], 0),
    ("agenzia-luglio", NETTO, "G", dict(comp=[("Saldo cont. 730 da rimb.", 30.0), ("RETRIBUZIONE", 1500.0, 100, 15.0), ("ASSENZA RETRIBUITA", 120.0, 8, 15.0), ("IND.SOST. MENSA NO TFR", 16.0), ("SMART WORKING", 1140.0, 76, 15.0)], altre=[("TRATTENUTA MENSA MC", 2.2), *ADD[:2]], mese=7, mensilita=13, bilaterale=.15, finora=7.3), [], 0),
    ("agenzia-errore-sconto", ROSSI, "G", dict(comp=[("RETRIBUZIONE", 1310.4, 84, 15.6), ("SMART WORKING", 1080.2, 72, 15.0)], altre=[("TRATTENUTA MENSA MC", 2.2), *ADD[:2]], mese=10, mensilita=13, bilaterale=.15, finora=10.3, errore="ultDetr"), ["ultDetr"], 0),
    ("job-giusto", NETTO, "J", dict(comp=[("Retribuzione ordinaria", 1466.54), ("Lav.str.fino a 48 ore (15%)", 99.43), ("Carenza malattia", 209.51), ("Integraz.malattia c/ditta", 42.5)], altre=ADD, mese=3, tondo=True, esenti=[("Rimborso spese documentate", 355.6)]), [], 0),
    ("job-errore-netto", FERIE, "J", dict(comp=[("Retribuzione ordinaria", 1466.54), ("Lav.str.fino a 48 ore (15%)", 99.43), ("Carenza malattia", 209.51), ("Integraz.malattia c/ditta", 42.5)], altre=ADD, mese=3, tondo=True, esenti=[("Rimborso spese documentate", 355.6)], errore="netto"), ["netto"], 0),
    ("job-alto", ROSSI, "J", dict(comp=[("Retribuzione ordinaria", 5600.0)], altre=ADD, mese=5, mensilita=13, tondo=True), [], 0),
    ("job-asterischi", NETTO, "S", dict(**(S := dict(comp=[("Retribuzione ordinaria", 1920.0), ("Festivita'", 80.0), ("Contr.Ente Bilaterale Azienda", 6.06), ("Lav.str.fino a 48 ore (15%)", 14.2)], fuori=[("Quota TFR F.do Pensione", 139.9), ("Ticket restaurant", 96.0)], rimborsi=[("Rimborso KM", 188.4), ("Rimborso spese", 9.5)], altre=[("Rata acconto addiz. comunale 2026", 6.4), ("Rata addiz. Comunale aggiunt. 2025", 5.2), ("Rata Addizionale Regionale 2025", 9.3)], mese=7, aparte=118.0, fondo=2010.0, finora=7.2))), [], 0),
    ("job-asterischi-errore", ROSSI, "S", dict(**S, errore="irpefNetta"), ["irpefNetta"], 0),
    ("anno-ignoto-b", NETTO, "B", dict(comp=[("Stipendio", 1980.0)], altre=ADD, mese=3, anno=2024), [], 0),
]
if __name__ == "__main__":
    os.makedirs(QUI, exist_ok=True); attesi = {}
    for nome, p, forma, k, chiedi, ignote in CASI:
        d = (conti_s if forma == "S" else conti)(**k); pagina(nome, d, p, forma)
        attesi[nome] = dict(chiedi=chiedi, ignote=ignote, righe=len(d["comp"]) + len(d["tratt"]),
            campi={x: d[x] for x in ("totComp", "totTratt", "netto", "impPrev", "impFisc", "irpefLorda", "detrLav", "irpefNetta")},
            segreti=[p["cognome"], p["nome"], p["azienda"], p["cf"], p["iban"], p["iban"][:14], p["iban"][14:], p["matricola"], p["via"], "333 0000000"])
    json.dump(attesi, open(os.path.join(QUI, "attesi.json"), "w"), ensure_ascii=False, indent=1)
    print(len(CASI), "cedolini")
