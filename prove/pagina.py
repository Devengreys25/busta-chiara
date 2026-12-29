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
        pg.goto("file://" + os.path.join(RAD, "docs", "index.html")); pg.screenshot(path=f"{SCH}/inizio-{tema}.png")
        for nome, a in attesi.items():
            pg.set_input_files("input[type=file]", os.path.join(CED, nome + ".pdf"))
            pg.wait_for_selector("text=I conti tornano?")
            esige(pg.locator(".chiedi").count() == len(a["chiedi"]), f"{tema} {nome}: cose da chiedere")
            # il nostro testo contiene parole come «netto» e «ferie»: qui si cercano i dati che non possono essere nostri
            t = pg.content().split("<script")[0].upper()
            esige(not [x for x in a["segreti"] if x.upper() not in ("NETTO", "FERIE") and x.upper() in t], f"{tema} {nome}: nessun dato personale")
            esige(pg.locator("h2:has-text('Riga per riga') ~ details").count() >= a["righe"] and "[object" not in pg.inner_text("main"), f"{tema} {nome}: ogni riga si apre")
            esige(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"{tema} {nome}: entra nello schermo")
            pg.click("text=Ricomincia")
        pg.click("text=Guarda un esempio"); pg.wait_for_selector("text=I conti tornano?")
        pg.screenshot(path=f"{SCH}/esempio-{tema}.png", full_page=True)
        due = [os.path.join(CED, x) for x in ("agenzia-giusto.pdf", "agenzia-luglio.pdf")]
        pg.click("text=Ricomincia"); pg.set_input_files("input[type=file]", due); pg.wait_for_selector("text=Perché è cambiato")
        t = pg.inner_text("main"); esige("Ad ottobre prendi" in t and "Ogni ora vale di più" in t and "8 ore pagate in meno" in t and "al centesimo" in t, "confronto: due file insieme")
        esige(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), "confronto: entra nello schermo"); pg.screenshot(path=f"{SCH}/confronto-{tema}.png", full_page=True)
        pg.click("button:has-text('Luglio')"); pg.wait_for_selector("text=A luglio ti arrivano"); pg.set_input_files("input[type=file]", due[0]); pg.wait_for_selector("text=Perché è cambiato"); esige(True, "confronto: dal singolo mese")
        pg.click("button:has-text('Luglio')"); pg.set_input_files("input[type=file]", due[1]); pg.wait_for_selector("[role=alert]"); esige("altro mese" in pg.inner_text("[role=alert]"), "confronto: stesso mese, lo dice")
        pg.click("text=Ricomincia"); pg.set_input_files("input[type=file]", os.path.join(CED, "agenzia-giusto.pdf")); pg.wait_for_selector("text=Cosa hai da parte")
        t = pg.inner_text("main"); esige("Autostrade" in t and "tramite agenzia" in t and "21 ore" in t, "agenzia: contratto dell'azienda, situazione e ferie")
        pg.screenshot(path=f"{SCH}/agenzia-{tema}.png", full_page=True)
        pg.click("text=Simula scatti e livelli"); esige("Livello B1" in pg.inner_text("main") and "premio annuo" in pg.inner_text("main"), "agenzia: dal cedolino al simulatore del suo contratto")
        pg.click("text=Ricomincia"); pg.click("text=Guarda un esempio"); pg.wait_for_selector("text=I conti tornano?")
        pg.click("summary:has-text('Straordinario')"); esige("148 e 149" in pg.inner_text("details[open]"), "la riga rimanda agli articoli del CCNL")
        pg.get_by_label("La tua situazione").select_option("apprendista"); esige("5,84%" in pg.inner_text(".nota") and pg.locator("details[open]").count() == 1, "situazione: spiega e non richiude le righe")
        pg.screenshot(path=f"{SCH}/spiegazioni-{tema}.png", full_page=True)
        with pg.expect_download() as d: pg.click("text=Salva l'immagine")
        d.value.save_as(f"{SCH}/copia.png"); esige(os.path.getsize(f"{SCH}/copia.png") > 5000, "copia salvata")
        pg.click("text=Ricomincia"); pg.click("text=Simula che busta aspettarti"); pg.get_by_label("Contratto").select_option("H011"); pg.get_by_label("Livello").select_option("4")
        prima = pg.inner_text("main"); pg.get_by_label("Livello").select_option("3"); esige("2.022,31" in pg.inner_text("main") and pg.inner_text("main") != prima, "simula: cambia con il livello")
        pg.get_by_label("Anni compiuti").select_option("7"); esige("2 scatti" in pg.inner_text("main") and "numero 3 su 10" in pg.text_content("main"), "simula: scatti dagli anni")
        pg.screenshot(path=f"{SCH}/simula-{tema}.png", full_page=True); esige(pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), "simula: entra nello schermo")
        pg.click("text=So la RAL"); pg.get_by_role("textbox", name="RAL").fill("24.000"); esige("24.000 €" in pg.inner_text("main") and "tredicesima" in pg.inner_text("main"), "simula: dalla RAL")
        pg.click("text=Ricomincia"); pg.click("text=Scrivo i numeri a mano")
        for et, v in (("Totale guadagnato", "2.000,00"), ("Totale tolto", "500"), ("Netto in busta", "1500")): pg.get_by_label(et).fill(v)
        pg.click("text=Aggiorna i conti"); esige("1.500,00" in pg.inner_text("h1"), "a mano: netto nel titolo")
        pg.click("text=Ricomincia"); pg.set_input_files("input[type=file]", {"name": "x.pdf", "mimeType": "application/pdf", "buffer": b"non un pdf"})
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
