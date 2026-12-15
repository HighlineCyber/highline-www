"""Uruchom: python3 narzedzia/test_nachodzenie.py  (wymaga: pip install playwright)
"""
"""Pilnuje, żeby nic na siebie nie nachodziło:
   1) sylwetka województwa na kartach naborów vs odznaka / tytuł / nazwa,
   2) napisy na mapach (kwoty i liczby naborów różnych województw),
   3) dymek mapy na stronie głównej mieści się w widocznej części hero,
   4) kalkulator: dla każdego województwa i różnej liczby pracowników nazwy programów i kwoty mieszczą się w karcie wyniku."""
import asyncio, sys
from playwright.async_api import async_playwright
import pathlib
U = (pathlib.Path(__file__).resolve().parent.parent).as_uri() + "/"
KARTY = """() => { const r=(e)=>e.getBoundingClientRect(), x=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
  const zle=[]; document.querySelectorAll('.nabor__gora').forEach(g=>{ const s=g.querySelector('.nabor__sylwetka'); if(!s||!s.getBoundingClientRect().width) return;
    g.querySelectorAll('.znacznik,h3,.nabor__nazwa,.nabor__do,.etykieta').forEach(t=>{ if(x(r(s),r(t))) zle.push((g.querySelector('h3')||{}).textContent+' ⟂ '+t.textContent.trim().slice(0,30)); }); });
  return zle; }"""
NAPISY = """() => { const zle=[]; document.querySelectorAll('svg').forEach(svg=>{ const t=[...svg.querySelectorAll('.woj text')].filter(e=>e.getBoundingClientRect().width);
  for(let i=0;i<t.length;i++) for(let j=i+1;j<t.length;j++){ const a=t[i].getBoundingClientRect(), b=t[j].getBoundingClientRect();
    const ten=t[i].closest('.woj')===t[j].closest('.woj'), dx=Math.min(a.right,b.right)-Math.max(a.left,b.left), dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
    /* napisy jednego województwa: ramki tekstu mają zapas na wysokość liter, więc dopuszczamy 30% */
    if(dx>1 && dy>(ten ? 0.3*Math.min(a.height,b.height) : 1)) zle.push(t[i].closest('.woj').dataset.woj+'/'+t[j].closest('.woj').dataset.woj); } }); return zle; }"""
async def main():
    bledy = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(**({"executable_path": "/usr/bin/google-chrome"} if pathlib.Path("/usr/bin/google-chrome").exists() else {}))
        for w in [int(a) for a in sys.argv[1:]] or [1440, 1280, 1100, 1024, 900, 768, 600, 390, 360]:
            mob = w < 700
            pg = await b.new_page(viewport={"width": w, "height": 900 if not mob else 800}, has_touch=mob, is_mobile=mob)
            await pg.add_init_script("try{localStorage.setItem('hl-cookies','nie')}catch(e){}")  # baner cookies nie zasłania strony w testach
            pg.on("pageerror", lambda e: print("ERR", e))
            await pg.add_style_tag if False else None
            await pg.goto(U + "dotacje-na-szkolenia.html"); await pg.wait_for_timeout(500)
            # przycisk „Pokaż wszystkie zapowiedziane” ma naprawdę pokazać karty (nie przezroczyste)
            btn = await pg.query_selector(".wiecej-nadchodzacych button")
            niewidoczne = []; widoczneUkryte = 0
            if btn:
                await pg.evaluate("document.querySelectorAll('#nabory-nadchodzace article[hidden]').forEach(a=>a.dataset.bylUkryty=1)")
                # zwinięte karty muszą być naprawdę niewidoczne (atrybut hidden nie może być nadpisany przez CSS)
                widoczneUkryte = await pg.evaluate("[...document.querySelectorAll('#nabory-nadchodzace article[hidden]')].filter(a=>getComputedStyle(a).display!=='none').length")
                await btn.scroll_into_view_if_needed(); await btn.click(); await pg.wait_for_timeout(1300)
                niewidoczne = await pg.evaluate("[...document.querySelectorAll('#nabory-nadchodzace article[data-byl-ukryty]')].filter(a=>a.hidden||getComputedStyle(a).opacity<0.95).length")
            await pg.evaluate("document.querySelectorAll('[hidden]').forEach(e=>{ if(e.closest('#sekcja-nadchodzace')||e.matches('article')) e.hidden=false })")
            await pg.add_style_tag(content="*{animation:none!important;transition:none!important} .odslon,.pojaw{opacity:1!important;transform:none!important}")
            await pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
            zle = ([f"po „Pokaż wszystkie” niewidocznych kart: {niewidoczne}"] if niewidoczne else []) + ([f"„zwinięte” karty widoczne: {widoczneUkryte}"] if widoczneUkryte else []) + await pg.evaluate(KARTY) + await pg.evaluate(NAPISY) + await pg.evaluate("""() => { const zle=[];
              document.querySelectorAll('.karta.nabor, .program').forEach(k=>{ const kr=k.getBoundingClientRect(); if(!kr.width) return;
                k.querySelectorAll('.wielkosci strong, .wielkosci span, .nabor__info dd, .nabor__cta').forEach(e=>{ const r=e.getBoundingClientRect();
                  if(r.width && (r.right > kr.right + 1 || e.scrollWidth > e.clientWidth + 2)) zle.push('wystaje: '+(k.querySelector('h3,strong')||{}).textContent?.slice(0,25)+' / '+e.textContent.trim().slice(0,20)); }); });
              return [...new Set(zle)].slice(0,6); }""")
            # 4) kalkulator – każde województwo × kilka wielkości firmy: nic nie wychodzi poza kartę wyniku
            zle += await pg.evaluate("""async () => { const k=document.querySelector('.kalk'); if(!k) return ['brak kalkulatora'];
              const s=k.querySelector('select'), r=k.querySelector('input[type=range]'), w=k.querySelector('.kalk__wynik'), zle=[];
              const ustaw=(el,v)=>{ el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); };
              for (const o of [...s.options].filter(o=>o.value)) for (const n of [5, 60, 225, 400]) {
                ustaw(s, o.value); ustaw(r, n); await new Promise(z=>requestAnimationFrame(()=>requestAnimationFrame(z)));
                const wr=w.getBoundingClientRect();
                w.querySelectorAll('.kalk__lista li, .kalk__lista li > *, .kalk__kwota').forEach(e=>{ const b=e.getBoundingClientRect();
                  if(b.width && (b.right > wr.right + 1 || b.left < wr.left - 1 || e.scrollWidth > e.clientWidth + 2)) zle.push('kalkulator '+o.value+' / '+n+' os.: wystaje „'+e.textContent.trim().slice(0,30)+'”'); }); }
              return [...new Set(zle)].slice(0,6); }""")
            await pg.goto(U + "index.html"); await pg.wait_for_timeout(700)
            zle += await pg.evaluate(NAPISY)
            # dymek dla każdego województwa
            woje = await pg.evaluate("[...document.querySelectorAll('.mapa-hero .woj')].map(g=>g.dataset.woj)")
            for woj in woje:
                await pg.evaluate("scrollTo(0,0)")
                await pg.click(f'.mapa-hero .woj[data-woj="{woj}"]', force=True); await pg.wait_for_timeout(1300)
                ok = await pg.evaluate("""() => { const d=document.querySelector('.dymek').getBoundingClientRect(), h=document.querySelector('.hero--glowna').getBoundingClientRect(),
                   n=document.querySelector('.naglowek').getBoundingClientRect().bottom;
                   const dd=document.querySelector('.dymek'), wyst=[...dd.querySelectorAll('p,strong,span,a,li')].filter(e=>{const r=e.getBoundingClientRect(); return r.width && (r.right>d.right+1 || r.left<d.left-1 || e.scrollWidth>e.clientWidth+1);});
                   if (wyst.length) return 'treść wychodzi z dymka: '+wyst[0].textContent.trim().slice(0,30);
                   return (d.top >= Math.max(h.top, n) - 2 && d.bottom <= Math.min(h.bottom, innerHeight) + 2) ? '' : `dymek ${Math.round(d.top)}-${Math.round(d.bottom)} hero ${Math.round(Math.max(h.top,n))}-${Math.round(h.bottom)}`; }""")
                if ok: zle.append(f"{woj}: {ok}")
                await pg.keyboard.press("Escape"); 
                await pg.evaluate("document.querySelector('.dymek__zamknij')?.click()")
            print(w, "OK" if not zle else zle)
            bledy += len(zle)
            await pg.close()
        await b.close()
    sys.exit(1 if bledy else 0)
asyncio.run(main())
