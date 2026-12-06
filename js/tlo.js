/*
  TŁO NAGŁÓWKA STRONY GŁÓWNEJ: „Zmierzch” na papierze + płatki złota
  -----------------------------------------------------------------
  Płatki złota leżą na papierze i łapią światło. Kursorem (albo palcem)
  można je spychać, a kliknięcie / dotknięcie zdmuchuje je jak podmuch.
  Po chwili spokoju same wolno wracają na swoje miejsca.
  Nic tu nie trzeba zmieniać. Liczbę płatków ustawisz w ILE_PLATKOW.
*/
{
  const hero = document.querySelector(".hero--glowna");
  if (hero) {
    const ILE_PLATKOW = innerWidth < 700 ? 30 : 48;
    const ruch = !matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tlo = document.createElement("div");
    tlo.className = "hero-tlo";
    tlo.setAttribute("aria-hidden", "true");
    tlo.innerHTML =
      '<span class="tlo-plama tlo-plama--a"></span><span class="tlo-plama tlo-plama--b"></span>' +
      '<span class="tlo-plama tlo-plama--c"></span><span class="tlo-plama tlo-plama--d"></span>' +
      '<span class="tlo-papier"></span><canvas class="tlo-platki"></canvas>';
    hero.prepend(tlo);

    const plotno = tlo.querySelector("canvas"), ctx = plotno.getContext("2d");
    let W = 0, H = 0, widoczny = true, petla = 0, ostatni = 0;

    /* Płatek: nieregularny wielokąt, własne miejsce „domowe”, prędkość i obrót */
    const platki = Array.from({ length: ILE_PLATKOW }, () => {
      const n = 5 + Math.floor(Math.random() * 3), r = 3 + Math.random() * Math.random() * 10;
      const pkt = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + (Math.random() - .5) * .7, rr = r * (.55 + Math.random() * .55);
        return [Math.cos(a) * rr, Math.sin(a) * rr];
      });
      /* na komputerze płatki leżą głównie po prawej (ciemna część), na telefonie – na dole */
      const pion = innerWidth < 900;
      return { dx: pion ? .03 + Math.random() * .94 : 1 - Math.pow(Math.random(), 1.5) * .97,
        dy: pion ? 1 - Math.pow(Math.random(), 1.6) * .55 : .04 + Math.random() * .92, pkt, r,
        x: 0, y: 0, vx: 0, vy: 0, kat: Math.random() * Math.PI * 2, vk: 0, faza: Math.random() * Math.PI * 2,
        obrot: Math.random() * Math.PI * 2, v: .5 + Math.random(), ruszony: -1e9 };
    });

    const dopasuj = () => {
      const staryW = W, staryH = H;
      W = hero.clientWidth; H = hero.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      plotno.width = Math.round(W * dpr); plotno.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      platki.forEach((p) => {
        if (!staryW) { p.x = p.dx * W; p.y = p.dy * H; }
        else { p.x *= W / staryW; p.y *= H / staryH; }
      });
      if (!ruch) rysuj(0);
    };

    /* Wskaźnik: pozycja i prędkość (do „wiatru”) */
    const wsk = { x: -999, y: -999, vx: 0, vy: 0, t: 0, jest: false };
    const ustawWsk = (cx, cy) => {
      const r = hero.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, t = performance.now();
      if (wsk.jest) {
        const dt = Math.max(8, t - wsk.t);
        wsk.vx = wsk.vx * .4 + (x - wsk.x) / dt * 16 * .6;
        wsk.vy = wsk.vy * .4 + (y - wsk.y) / dt * 16 * .6;
      }
      wsk.x = x; wsk.y = y; wsk.t = t; wsk.jest = true;
    };
    const podmuch = (cx, cy) => {
      const r = hero.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, t = performance.now();
      platki.forEach((p) => {
        const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1, R = 320;
        if (d > R) return;
        const s = Math.pow(1 - d / R, 1.4) * 15;
        p.vx += dx / d * s + (Math.random() - .5) * 2; p.vy += dy / d * s - 2 * (1 - d / R) + (Math.random() - .5) * 2;
        p.vk += (Math.random() - .5) * .5 * (1 - d / R); p.ruszony = t;
      });
    };

    const mieszaj = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const krok = (t, k) => {
      const R = 150;
      for (const p of platki) {
        if (wsk.jest) {
          const dx = p.x - wsk.x, dy = p.y - wsk.y, d = Math.hypot(dx, dy) || 1;
          if (d < R) {
            const f = Math.pow(1 - d / R, 2), sp = Math.hypot(wsk.vx, wsk.vy);
            p.vx += (wsk.vx * .09 + dx / d * (.5 + sp * .04)) * f * k;
            p.vy += (wsk.vy * .09 + dy / d * (.5 + sp * .04)) * f * k;
            p.vk += (wsk.vx * dy - wsk.vy * dx) / d * .0016 * f * k;
            if (sp > 1) p.ruszony = t;
          }
        }
        /* delikatny powiew + powolny powrót po chwili spokoju */
        p.vx += Math.sin(t * .0004 + p.faza) * .006 * k;
        p.vy += Math.cos(t * .0003 + p.faza) * .006 * k;
        if (t - p.ruszony > 3500) { p.vx += (p.dx * W - p.x) * .0009 * k; p.vy += (p.dy * H - p.y) * .0009 * k; }
        const tarcie = Math.pow(.955, k);
        p.vx *= tarcie; p.vy *= tarcie; p.vk *= Math.pow(.96, k);
        p.x += p.vx * k; p.y += p.vy * k; p.kat += p.vk * k;
        p.obrot += (.012 + Math.hypot(p.vx, p.vy) * .06) * k;
      }
      wsk.vx *= Math.pow(.85, k); wsk.vy *= Math.pow(.85, k);
    };
    const rysuj = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (const p of platki) {
        const tilt = Math.sin(t * .0006 * p.v + p.faza) + p.obrot * .35;
        const blask = Math.min(1, (Math.cos(tilt * 1.4) + 1) / 2 * .9);
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.kat);
        ctx.scale(.25 + .75 * Math.abs(Math.cos(p.obrot)), 1);
        const [r, g, b] = mieszaj([142, 106, 40], [255, 238, 186], blask);
        ctx.fillStyle = `rgba(${r},${g},${b},.92)`;
        ctx.beginPath(); p.pkt.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (blask > .86) {
          const s = (blask - .86) / .14, R = p.r * 3.2 * s;
          const g2 = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
          g2.addColorStop(0, `rgba(255,248,222,${.75 * s})`); g2.addColorStop(1, "rgba(255,248,222,0)");
          ctx.fillStyle = g2;
          ctx.beginPath(); ctx.ellipse(p.x, p.y, R, R * .16, -.6, 0, Math.PI * 2); ctx.ellipse(p.x, p.y, R * .16, R, -.6, 0, Math.PI * 2); ctx.fill();
        }
      }
    };
    const klatka = (t) => {
      petla = 0;
      const k = ostatni ? Math.min(3, (t - ostatni) / 16.67) : 1;
      ostatni = t;
      krok(t, k); rysuj(t);
      start();
    };
    const start = () => { if (!petla && widoczny && ruch) petla = requestAnimationFrame(klatka); else if (!widoczny) ostatni = 0; };

    new ResizeObserver(dopasuj).observe(hero);
    new IntersectionObserver(([w]) => { widoczny = w.isIntersecting; start(); }).observe(hero);
    dopasuj();

    if (ruch) {
      hero.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") ustawWsk(e.clientX, e.clientY); });
      hero.addEventListener("pointerleave", () => { wsk.jest = false; });
      hero.addEventListener("pointerdown", (e) => podmuch(e.clientX, e.clientY));
      hero.addEventListener("touchmove", (e) => ustawWsk(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
      hero.addEventListener("touchend", () => { wsk.jest = false; }, { passive: true });
      start();
    }
  }
}
