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

def conti(comp, altre, mese, anno=2026, mensilita=14, aliq=.0919, errore=None):
    lordo = r2(sum(x[1] for x in comp)); prev = float(round(lordo))
    ivs = r2(prev * aliq); agg = r2(max(0, prev - 4685) * .01)
    if errore == "ivs": ivs = r2(ivs + 21.4)
    fisc = r2(lordo - ivs - agg); anno_r = fisc * mensilita; gg = monthrange(anno, mese)[1]
    d, u = r2(detr(anno_r) * gg / 365), r2(ult(anno_r) * gg / 365)
    if errore == "ultDetr": u = 0
    l = lorda(fisc)
    if errore == "irpefLorda": l = r2(fisc * .27)
    netta = r2(max(0, l - d - u))
    s = r2(fisc * esente(anno_r))
    comp = [*comp, ("Somma esente L.207/24", s)] if s and errore != "sommaesente" else comp
    tratt = [("Contributi IVS", ivs, prev, aliq * 100)]
    if agg: tratt.append(("Contributo aggiuntivo 1%", agg, prev - 4685, 1.0))
    tratt += [("Ritenute IRPEF", netta), *altre]
    tc, tt = r2(sum(x[1] for x in comp)), r2(sum(x[1] for x in tratt))
    if errore == "sommaTratt": tt = r2(tt + 35)
    n = r2(tc - tt)
    if errore == "netto": n = r2(n - 50)
    return dict(comp=comp, tratt=tratt, totComp=tc, totTratt=tt, netto=n, impPrev=prev, impFisc=fisc, irpefLorda=l, detrLav=d, ultDetr=u, irpefNetta=netta, mese=mese, anno=anno)

def riga(c, y, celle):
    for x, t, destra in celle:
        (c.drawRightString if destra else c.drawString)(x, y, t)

def pagina(nome, d, chi, forma):
    c = canvas.Canvas(os.path.join(QUI, nome + ".pdf"), pagesize=(595, 842), invariant=1)
    c.setTitle(chi["nome"]); c.setAuthor(chi["azienda"])
    c.setFont("Helvetica", 8); y = 800
    B = chi["iban"]
    riga(c, y, [(40, chi["azienda"], 0), (300, "CEDOLINO INVENTATO PER LE PROVE", 0)]); y -= 14
    riga(c, y, [(40, chi["via"], 0), (300, f"Matricola {chi['matricola']}", 0), (430, f"{MESI[d['mese']-1]} {d['anno']}", 0)]); y -= 14
    # trappola: il cognome sta da solo, proprio dove potrebbe sembrare un'etichetta, con un numero accanto
    riga(c, y, [(40, chi["cognome"], 0), (140, chi["nome"], 0), (300, chi["cf"], 0), (430, "Nato il 01/01/1980", 0)]); y -= 14
    riga(c, y, [(40, "Tel. 333 0000000", 0), (300, "Livello 4 - CCNL Commercio", 0)]); y -= 26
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
    ("apprendista-b", ROSSI, "B", dict(comp=[("Ore ordinarie", 1420.0)], altre=[], mese=4, aliq=.0584, mensilita=13), [], 0),
    # trappola: una voce che contiene il nome della persona. Deve restare coperta, ma l'importo deve entrare nella somma
    ("voce-col-nome-a", NETTO, "A", dict(comp=[("Retribuzione ordinaria", 1900.0), ("Premio al sig. Netto Mario", 100.0)], altre=ADD, mese=3), [], 1),
    ("errore-contributi-b", FERIE, "B", dict(comp=[("Stipendio base", 2300.0)], altre=ADD, mese=6, errore="ivs"), ["ivs"], 0),
    ("errore-irpef-a", ROSSI, "A", dict(comp=[("Stipendio", 2300.0)], altre=ADD, mese=6, errore="irpefLorda"), ["irpefLorda"], 0),
    ("errore-totale-c", NETTO, "C", dict(comp=[("Stipendio", 2050.0)], altre=ADD, mese=2, errore="sommaTratt"), ["sommaTratt"], 0),
    ("errore-netto-b", ROSSI, "B", dict(comp=[("Stipendio", 2050.0)], altre=ADD, mese=2, errore="netto"), ["netto"], 0),
    ("bonus-mancante-a", FERIE, "A", dict(comp=[("Paga base", 1200.0)], altre=[], mese=7, errore="sommaesente", mensilita=13), ["sommaesente"], 0),
    ("dicembre-a", NETTO, "A", dict(comp=[("Retribuzione ordinaria", 1980.0), ("Tredicesima", 1980.0)], altre=ADD, mese=12), [], 0),
    ("anno-ignoto-b", NETTO, "B", dict(comp=[("Stipendio", 1980.0)], altre=ADD, mese=3, anno=2024), [], 0),
]
if __name__ == "__main__":
    os.makedirs(QUI, exist_ok=True); attesi = {}
    for nome, p, forma, k, chiedi, ignote in CASI:
        d = conti(**k); pagina(nome, d, p, forma)
        attesi[nome] = dict(chiedi=chiedi, ignote=ignote, righe=len(d["comp"]) + len(d["tratt"]),
            campi={x: d[x] for x in ("totComp", "totTratt", "netto", "impPrev", "impFisc", "irpefLorda", "detrLav", "irpefNetta")},
            segreti=[p["cognome"], p["nome"], p["azienda"], p["cf"], p["iban"], p["iban"][:14], p["iban"][14:], p["matricola"], p["via"], "333 0000000"])
    json.dump(attesi, open(os.path.join(QUI, "attesi.json"), "w"), ensure_ascii=False, indent=1)
    print(len(CASI), "cedolini")
