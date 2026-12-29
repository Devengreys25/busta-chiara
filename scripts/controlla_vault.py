#!/usr/bin/env python3
"""Il quaderno (vault/) non deve dire bugie: ogni collegamento porta da qualche parte, ogni file nominato esiste,
ogni pagina si raggiunge da un'altra. Uso: python3 scripts/controlla_vault.py"""
import os, re, sys
RAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); VAULT = os.path.join(RAD, "vault")
guai, raggiunte = [], set()
pagine = [os.path.join(d, n) for d, _, nn in os.walk(VAULT) for n in nn if n.endswith(".md")]
for pag in sorted(pagine) + [os.path.join(RAD, x) for x in ("README.md", "CLAUDE.md")]:
    testo = re.sub(r"```.*?```", "", open(pag, encoding="utf-8").read(), flags=re.S); dove = os.path.relpath(pag, RAD)
    for link in re.findall(r"\]\(([^)\s]+)\)", testo):
        if re.match(r"https?:|#", link): continue
        f = os.path.normpath(os.path.join(os.path.dirname(pag), link.split("#")[0]))
        if f != pag: raggiunte.add(f)
        if not os.path.exists(f): guai.append(f"{dove}: {link} non porta da nessuna parte")
    for nome in re.findall(r"`((?:src|prove|scripts|docs|vault|\.github)/[^`\s*]+)`", testo):
        if not os.path.exists(os.path.join(RAD, nome)): guai.append(f"{dove}: {nome} non esiste")
guai += [f"{os.path.relpath(p, RAD)}: nessuna pagina porta qui" for p in pagine if p not in raggiunte]
print("\n".join(guai) or f"Quaderno a posto: {len(pagine)} pagine"); sys.exit(bool(guai))
