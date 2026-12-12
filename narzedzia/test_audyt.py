import asyncio, os, re, glob
from urllib.parse import urlparse, unquote
from playwright.async_api import async_playwright
ROOT="/home/claude/highline-www"
strony=sorted([os.path.relpath(p,ROOT) for p in glob.glob(ROOT+"/*.html")+glob.glob(ROOT+"/*/index.html")])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        problemy=[]; zewn=set()
        for s in strony:
            for w,mob in [(1440,False),(390,True)]:
                pg = await b.new_page(viewport={"width":w,"height":900}, is_mobile=mob, has_touch=mob)
                await pg.add_init_script("localStorage.setItem('hl-cookies','nie')")
                bl=[]; pg.on("pageerror", lambda e: bl.append("JS: "+str(e))); pg.on("console", lambda m: m.type=="error" and bl.append("konsola: "+m.text))
                zle=[]; pg.on("requestfailed", lambda r: r.url.startswith("file:") and zle.append(r.url))
                await pg.goto("file://"+ROOT+"/"+s); await pg.wait_for_timeout(1200)
                if s.startswith("j6m/") or s.startswith("polityka-prywatnosci/"): await pg.close(); continue
                d = await pg.evaluate("""() => ({
                  linki: [...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),
                  ids: [...document.querySelectorAll('[id]')].map(e=>e.id),
                  img: [...document.querySelectorAll('img')].filter(i=>i.complete && i.naturalWidth===0 && !i.loading!=='lazy').map(i=>i.getAttribute('src')),
                  over: document.documentElement.scrollWidth > innerWidth,
                  pusteAlt: [...document.querySelectorAll('img:not([alt])')].map(i=>i.getAttribute('src')),
                  h1: document.querySelectorAll('h1').length,
                  title: document.title })""")
                dup=[i for i in set(d["ids"]) if d["ids"].count(i)>1]
                if dup: problemy.append(f"{s} {w}: powtórzone id {dup}")
                if d["over"]: problemy.append(f"{s} {w}: poziome przewijanie")
                if d["h1"]!=1: problemy.append(f"{s} {w}: h1 = {d['h1']}")
                if d["pusteAlt"]: problemy.append(f"{s}: img bez alt {d['pusteAlt']}")
                for e in bl: problemy.append(f"{s} {w}: {e}")
                for u in zle: problemy.append(f"{s} {w}: nie wczytało się {u}")
                if w==1440:
                    for h in set(d["linki"]):
                        if h.startswith(("http","mailto:","tel:")): zewn.add(h); continue
                        if h.startswith("#"):
                            if len(h)>1 and h[1:] not in d["ids"] and not h.startswith("#nabor-"): problemy.append(f"{s}: kotwica {h} nie istnieje")
                            continue
                        plik, _, kotw = h.partition("#"); plik=plik.split("?")[0]
                        sciezka=os.path.normpath(os.path.join(ROOT, os.path.dirname(s), unquote(plik)))
                        # adresy bez .html (np. "kontakt", "./") – jak na GitHub Pages: plik, plik.html albo katalog/index.html
                        if plik and not os.path.isfile(sciezka): sciezka = sciezka+".html" if os.path.isfile(sciezka+".html") else os.path.join(sciezka,"index.html")
                        if plik and not os.path.exists(sciezka): problemy.append(f"{s}: brak pliku {h}")
                        elif kotw and sciezka.endswith(".html") and not kotw.startswith("nabor-"):
                            txt=open(sciezka).read()
                            if f'id="{kotw}"' not in txt: problemy.append(f"{s}: kotwica {h} (id ustawiane skryptem?)")
                await pg.close()
        await b.close()
        print("\n".join(sorted(set(problemy))) or "brak problemów")
        print("\nZEWNĘTRZNE:", "\n".join(sorted(zewn)))
asyncio.run(main())
