#!/usr/bin/env python3
"""La pagina vera, in un browser vero, SENZA rete: legge i cedolini finti, non chiede niente a nessuno, non mostra dati personali."""
import json, os, sys
from playwright.sync_api import sync_playwright
RAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CED, SCH = os.path.join(RAD, "prove", "cedolini"), os.path.join(RAD, "prove", "schermate")
attesi = json.load(open(os.path.join(CED, "attesi.json"))); os.makedirs(SCH, exist_ok=True)
errori = []
def esige(ok, cosa):
    print(("ok  " if ok else "NO  ") + cosa); ok or errori.append(cosa)
with sync_playwright() as p:
    b = p.chromium.launch()
    for tema in ("light", "dark"):
        c = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, color_scheme=tema, offline=True)
        pg = c.new_page(); richieste, guai = [], []
        pg.on("request", lambda r: richieste.append(r.url)); pg.on("pageerror", lambda e: guai.append(str(e)))
        pg.on("console", lambda m: m.type == "error" and guai.append(m.text))
        pg.goto("file://" + os.path.join(RAD, "docs", "index.html"))
        def apri(*nomi): pg.set_input_files("input[type=file] >> nth=0", [os.path.join(CED, n + ".pdf") for n in nomi])
        def vai(v): pg.click(f".viste button:has-text('{v}')")
        def testo(): return pg.inner_text("main")
        def entra_schermo(cosa): esige(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), cosa + ": entra nello schermo")
        def foto(nome): pg.wait_for_timeout(900); pg.screenshot(path=f"{SCH}/{nome}-{tema}.png", full_page=True)
        pg.wait_for_selector("text=Scegli il PDF"); pg.wait_for_timeout(900); pg.screenshot(path=f"{SCH}/inizio-{tema}.png"); foto("inizio-intero"); entra_schermo("inizio")
        esige(pg.locator("text=Guarda un esempio").bounding_box()["y"] < 700, "inizio: le azioni si vedono senza scorrere")
        pg.click(".gruppi button:has-text('Tasse')"); esige("IRPEF" in pg.inner_text(".spiega"), "inizio: i quadratini spiegano")
        for nome, a in attesi.items():
            apri(nome); pg.wait_for_selector(".viste")
            esige(pg.locator(".chiedi").count() == len(a["chiedi"]), f"{tema} {nome}: cose da chiedere")
            t = pg.content().split("<script")[0].upper()
            esige(not [x for x in a["segreti"] if x.upper() not in ("NETTO", "FERIE") and x.upper() in t], f"{tema} {nome}: nessun dato personale")
            for v in ("Riassunto", "Righe", "Controlli", "Contratto"):
                vai(v); entra_schermo(f"{tema} {nome} {v}"); esige("[object" not in testo() and "undefined" not in testo() and "NaN" not in testo(), f"{tema} {nome} {v}: testo pulito")
                if v == "Righe": esige(pg.locator("[data-vista=righe] .blocco:not(:last-child) details").count() == a["righe"], f"{tema} {nome}: ogni riga c'è")
            pg.click("[data-vista=contratto] >> text=Ricomincia")
        apri("agenzia-giusto", "agenzia-luglio"); pg.wait_for_selector("text=Perché è cambiato")
        t = testo(); esige("Ad ottobre, rispetto a luglio" in t and "Ogni ora vale di più" in t and "8 ore pagate in meno" in t and "al centesimo" in t, "confronto: due file insieme"); entra_schermo("confronto"); foto("confronto"); esige("−1,1%" in t and "Differenza" in t, "confronto: percentuale e cascata")
        pg.click("text=Ricomincia"); apri("agenzia-giusto", "agenzia-luglio", "giusto-c"); pg.wait_for_selector("text=Mese per mese"); esige(pg.locator(".colonne > div").count() == 3, "tre mesi: colonne"); entra_schermo("tre mesi"); foto("tre-mesi")
        pg.click("button:has-text('Luglio')"); pg.wait_for_selector("text=A luglio ti arrivano"); apri("agenzia-giusto"); pg.wait_for_selector("text=Perché è cambiato >> visible=true"); esige("rispetto a luglio" in testo(), "confronto: dal singolo mese")
        pg.click("button:has-text('Luglio')"); pg.wait_for_selector(".viste"); apri("agenzia-luglio"); pg.wait_for_selector("[role=alert]"); esige("altro mese" in pg.inner_text("[role=alert]"), "confronto: stesso mese, lo dice")
        pg.go_back(); pg.wait_for_selector("text=Scegli il PDF"); esige(True, "il tasto Indietro torna all'inizio")
        apri("agenzia-giusto"); pg.wait_for_selector("text=Hai da parte"); esige("21 ore" in testo(), "agenzia: ferie"); foto("agenzia")
        vai("Contratto"); esige("Autostrade" in testo() and "Ti assume l'agenzia" in testo(), "agenzia: contratto dell'azienda e situazione"); foto("contratto")
        pg.click("text=Simula scatti e livelli"); esige("premio annuo" in testo() and "In un mese normale" in testo(), "agenzia: dal cedolino al simulatore del suo contratto")
        pg.click("text=Ricomincia"); pg.click("text=Guarda un esempio"); pg.wait_for_selector(".viste"); foto("esempio")
        with pg.expect_download() as d: pg.click("text=Salva l'immagine")
        d.value.save_as(f"{SCH}/copia.png"); esige(os.path.getsize(f"{SCH}/copia.png") > 5000, "copia salvata")
        vai("Righe"); pg.click("summary:has-text('Straordinario')"); esige("148 e 149" in pg.inner_text("details[open]"), "la riga rimanda agli articoli del CCNL"); foto("righe")
        vai("Controlli"); esige("Una cosa da chiedere" in pg.inner_text("[data-vista=controlli] h1"), "controlli: prima le cose da chiedere"); foto("controlli")
        vai("Contratto"); pg.get_by_label("La tua situazione").select_option("apprendista"); esige("5,84%" in pg.inner_text(".nota") and pg.locator("[data-vista=contratto]").is_visible(), "situazione: spiega e resta sulla stessa vista")
        pg.click("[data-vista=contratto] >> text=Ricomincia"); pg.click("text=Vedere che busta aspettarti"); pg.get_by_label("Contratto").select_option("H011"); pg.get_by_label("Livello").select_option("4")
        prima = testo(); pg.get_by_label("Livello").select_option("3"); esige("2.022,31" in testo() and testo() != prima, "simula: cambia con il livello")
        pg.get_by_label("Anni compiuti").select_option("7"); esige("2 scatti" in testo() and "numero 3 su 10" in pg.text_content("main"), "simula: scatti dagli anni"); entra_schermo("simula"); foto("simula")
        prima = pg.inner_text(".lettura"); pg.focus(".gradini"); pg.keyboard.press("ArrowLeft"); esige(pg.inner_text(".lettura") != prima and "su oggi" in pg.inner_text(".lettura"), "crescita: si legge anche da tastiera")
        esige("Sei al gradino 5 di 8" in testo(), "simula: la scala del contratto")
        pg.click("text=E gli altri quanto prendono?"); pg.get_by_label("Quanti anni hai?").fill("24"); t = testo(); esige("Sei " in t and "Tu e gli altri" in t and "15-29 anni" in t and "Istat" in t, "posizione: dal simulatore"); entra_schermo("posizione"); foto("posizione")
        pg.get_by_label("Quanti anni hai?").fill("3"); esige("Controlla" in testo(), "posizione: età impossibile")
        pg.click("text=Ricomincia"); pg.click("text=Vedere che busta aspettarti")
        pg.click("text=So la RAL"); pg.get_by_role("textbox", name="RAL").fill("24.000"); esige("24.000 €" in testo() and "tredicesima" in testo(), "simula: dalla RAL")
        pg.click("text=Ricomincia"); pg.click("text=Scrivere i numeri a mano")
        for et, v in (("Totale guadagnato", "2.000,00"), ("Totale tolto", "500"), ("Netto in busta", "1500")): pg.get_by_label(et).fill(v)
        pg.click("text=Aggiorna i conti"); esige("1.500,00" in pg.inner_text("h1 >> visible=true"), "a mano: netto nel titolo")
        pg.click("text=Ricomincia >> visible=true"); pg.set_input_files("input[type=file] >> nth=0", {"name": "x.pdf", "mimeType": "application/pdf", "buffer": b"non un pdf"})
        pg.wait_for_selector("[role=alert]"); esige("Non riesco" in pg.inner_text("[role=alert]"), "file sbagliato: lo dice")
        fuori = [u for u in richieste if not u.startswith(("file:", "blob:", "data:"))]
        esige(not fuori, f"nessuna richiesta in rete {fuori[:2]}"); esige(not guai, f"nessun errore {guai[:3]}")
        # e se qualcuno ci provasse? La pagina stessa deve impedirlo, anche con la rete accesa
        c.set_offline(False)
        esige(pg.evaluate("""async()=>{let v=0;document.addEventListener('securitypolicyviolation',()=>v++);
          try{await fetch('https://example.com/')}catch{} const i=new Image();i.src='https://example.com/x.png';navigator.sendBeacon('https://example.com/','x');
          await new Promise(r=>setTimeout(r,300));return v>=3}"""), "connessioni bloccate dalla pagina")
        c.close()
    b.close()
sys.exit(1 if errori else 0)
