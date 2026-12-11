/*
  EFEKTY WIZUALNE (motyw "linii wzrostu")
  - złota poświata pod kursorem w nagłówku strony głównej
  - schodki procesu z rysującą się złotą linią
  - liczniki statystyk, płynący pasek partnerów, "magnetyczne" przyciski
  Wszystko wyłącza się samo, gdy ktoś ma w systemie ograniczone animacje.
  Tu zwykle nic nie trzeba zmieniać.
*/
{
  const ruch = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dokladnyKursor = matchMedia("(pointer: fine)").matches;

  /* ---------- 1. Tło nagłówka: miękka złota poświata podążająca za kursorem ---------- */
  const hero = document.querySelector(".hero--glowna");
  if (hero && ruch && dokladnyKursor) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--gx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      hero.style.setProperty("--gy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
      hero.classList.add("poswiata");
    });
    hero.addEventListener("pointerleave", () => hero.classList.remove("poswiata"));
  }

  /* ---------- 2. Schodki procesu z linią wzrostu ---------- */
  document.querySelectorAll(".kroki--schody").forEach((siatka) => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "kroki__linia"); svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = '<path class="kroki__sciezka"/><path class="kroki__strzalka"/>';
    siatka.appendChild(svg);
    const sciezka = svg.querySelector(".kroki__sciezka"), grot = svg.querySelector(".kroki__strzalka");
    let dl = 0;
    const uloz = () => {
      const r0 = siatka.getBoundingClientRect();
      const pkt = [...siatka.querySelectorAll(".krok__nr")].map((n) => { const r = n.getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]; });
      svg.setAttribute("viewBox", `0 0 ${r0.width} ${r0.height}`);
      if (pkt.length < 2 || pkt[1][1] >= pkt[0][1] + 200) { sciezka.setAttribute("d", ""); grot.setAttribute("d", ""); return; } // układ pionowy (telefon) – bez linii
      const start = [pkt[0][0] - 46, pkt[0][1] + 10];
      const koniec = [r0.width - 26, pkt[pkt.length - 1][1] - 64];
      const wszystkie = [start, ...pkt, koniec];
      let d = `M${start[0]},${start[1]}`;
      for (let i = 1; i < wszystkie.length; i++) {
        const [x0, y0] = wszystkie[i - 1], [x1, y1] = wszystkie[i], sx = (x0 + x1) / 2;
        /* ostatni odcinek kończy się lekko w górę, jak wykres wzrostu */
        d += i === wszystkie.length - 1 ? ` C${sx},${y0} ${x1 - 46},${y1 + 16} ${x1},${y1}` : ` C${sx},${y0} ${sx},${y1} ${x1},${y1}`;
      }
      sciezka.setAttribute("d", d);
      dl = sciezka.getTotalLength();
      /* grot symetryczny, ustawiony wzdłuż kierunku linii na samym końcu */
      const p1 = sciezka.getPointAtLength(Math.max(0, dl - 10)), kat = Math.atan2(koniec[1] - p1.y, koniec[0] - p1.x);
      const ramie = (o) => [koniec[0] - 13 * Math.cos(kat + o), koniec[1] - 13 * Math.sin(kat + o)].map((v) => v.toFixed(1)).join(",");
      grot.setAttribute("d", `M${ramie(0.5)} L${koniec[0].toFixed(1)},${koniec[1].toFixed(1)} L${ramie(-0.5)}`);
      sciezka.style.strokeDasharray = dl; postep();
    };
    const postep = () => {
      if (!dl) return;
      if (!ruch) { sciezka.style.strokeDashoffset = 0; grot.style.opacity = 1; return; }
      const r = siatka.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.9 - r.top) / (r.height + innerHeight * 0.35)));
      sciezka.style.strokeDashoffset = dl * (1 - p);
      grot.style.opacity = p > 0.96 ? 1 : 0;
    };
    new ResizeObserver(uloz).observe(siatka);
    addEventListener("scroll", postep, { passive: true });
    document.fonts?.ready.then(uloz);
  });

  /* ---------- 3. Liczniki statystyk ---------- */
  const liczniki = [...document.querySelectorAll(".statystyka strong")].map((s) => s.querySelector(".statystyka__liczba") || s);
  const odlicz = (el) => {
    const tekst = el.textContent, m = tekst.match(/\d(?:[\d\s ]*\d)?/);
    if (!m) return;
    const cel = parseInt(m[0].replace(/\D/g, ""), 10), przed = tekst.slice(0, m.index), po = tekst.slice(m.index + m[0].length);
    const fmt = (n) => przed + (cel >= 1000 ? Math.round(n).toLocaleString("pl-PL") : Math.round(n)) + po;
    el.style.minWidth = el.offsetWidth + "px";
    const t0 = performance.now(), czas = 1400;
    const krok = (t) => { const p = Math.min(1, (t - t0) / czas), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(cel * e); if (p < 1) requestAnimationFrame(krok); else el.textContent = tekst; };
    requestAnimationFrame(krok);
  };
  if (ruch && liczniki.length) {
    const io = new IntersectionObserver((w) => w.forEach((x) => { if (x.isIntersecting) { odlicz(x.target); io.unobserve(x.target); } }), { threshold: 0.6 });
    liczniki.forEach((l) => io.observe(l));
  }

  /* ---------- 4. Płynący pasek partnerów ---------- */
  if (ruch) document.querySelectorAll(".partnerzy").forEach((p) => {
    const kafle = [...p.children];
    kafle.forEach((k) => { k.classList.remove("anim"); k.classList.add("widoczny"); });
    const tor = document.createElement("div"); tor.className = "partnerzy__tor";
    kafle.forEach((k) => tor.appendChild(k));
    kafle.forEach((k) => { const kopia = k.cloneNode(true); kopia.setAttribute("aria-hidden", "true"); tor.appendChild(kopia); });
    p.appendChild(tor); p.classList.add("partnerzy--pasek");
  });

  /* ---------- 5. Magnetyczne przyciski ---------- */
  if (ruch && dokladnyKursor) document.addEventListener("pointermove", (e) => {
    const b = e.target.closest(".przycisk");
    document.querySelectorAll(".przycisk.magnes").forEach((x) => { if (x !== b) { x.classList.remove("magnes"); x.style.translate = ""; } });
    if (!b || b.closest("form")) return;
    const r = b.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
    b.classList.add("magnes"); b.style.translate = `${dx * 8}px ${dy * 6}px`;
  });
}
