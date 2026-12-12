/*
  MAPA NABORÓW I KALKULATOR DOFINANSOWANIA
  Dane bierze z js/nabory.js – tutaj nic nie trzeba zmieniać.
  Na stronie wstaw: <div data-blok="mapa"></div> i/lub <div data-blok="kalkulator"></div>
*/
{
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const M = window.HL_MAPA;
  const ruch = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const zl = (n) => Math.round(n).toLocaleString("pl-PL") + " zł";
  /* Napisy na mapie (kwota + liczba naborów) muszą mieścić się w granicach województwa.
     Jeśli wychodzą poza kształt (np. wąskie śląskie), przesuwamy je w miejsce, gdzie się mieszczą,
     a gdy takiego nie ma – lekko zmniejszamy czcionkę. Działa po każdej zmianie stanu i rozmiaru. */
  const dopasujEtykiety = (svg) => {
    const pkt = (x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; return p; };
    /* każda linijka napisu: lewy i prawy koniec, środek, góra i dół (glify nie wypełniają rogów prostokąta) */
    const wSrodku = (path, linie, dx = 0, dy = 0) => linie.every((b) => {
      const cx = b.x + b.w / 2 + dx, cy = b.y + b.h / 2 + dy;
      return [[b.x + dx, cy], [b.x + b.w + dx, cy], [cx, cy], [cx, b.y + dy], [cx, b.y + b.h + dy]].every(([x, y]) => path.isPointInFill(pkt(x, y)));
    });
    svg.querySelectorAll(".woj").forEach((g) => {
      const path = g.querySelector("path"), napisy = [...g.querySelectorAll("text")];
      if (!path || !napisy.length || !path.isPointInFill) return;
      const klucz = g.getAttribute("class") + "|" + innerWidth;          /* wielkość napisu zależy tylko od klasy i szerokości ekranu */
      if (g.dataset.etykiety === klucz) return;
      g.dataset.etykiety = klucz;
      napisy.forEach((t) => {
        if (t.dataset.ox === undefined) { t.dataset.ox = t.getAttribute("x"); t.dataset.oy = t.getAttribute("y"); }
        t.setAttribute("x", t.dataset.ox); t.setAttribute("y", t.dataset.oy); t.style.fontSize = "";
      });
      const linie = () => napisy.map((t) => {
        const b = t.getBBox(), tr = getComputedStyle(t).transform, ty = tr === "none" ? 0 : new DOMMatrix(tr).f;
        const z = b.height * .35;                                   /* odstęp od krawędzi, ale bez pustej przestrzeni nad literami */
        return { x: b.x - z, y: b.y + b.height * .12 + ty, w: b.width + 2 * z, h: b.height * .8 };
      });
      const p = path.getBBox();
      for (let proba = 0; proba < 6; proba++) {
        const L = linie();
        if (wSrodku(path, L)) return;
        const x1 = Math.min(...L.map((b) => b.x)), x2 = Math.max(...L.map((b) => b.x + b.w)), y1 = Math.min(...L.map((b) => b.y)), y2 = Math.max(...L.map((b) => b.y + b.h));
        let naj = null;
        for (let dy = p.y - y1; dy <= p.y + p.height - y2; dy += 3) {
          for (let dx = p.x - x1; dx <= p.x + p.width - x2; dx += 3) {
            const d = dx * dx + dy * dy;
            if (naj && d >= naj.d) continue;
            if (wSrodku(path, L, dx, dy)) naj = { dx, dy, d };
          }
        }
        if (naj) {
          napisy.forEach((t) => { t.setAttribute("x", (+t.getAttribute("x") + naj.dx).toFixed(1)); t.setAttribute("y", (+t.getAttribute("y") + naj.dy).toFixed(1)); });
          return;
        }
        napisy.forEach((t) => { t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * .9).toFixed(1) + "px"; });
      }
    });
  };
  /* uruchamia dopasowanie teraz, po zmianie klas (zaznaczenie, zachęta) i po zmianie rozmiaru okna */
  /* „Wycinanka z papieru” (wybrana 12.12.2026): województwo pod kursorem, wybrane albo pokazywane w nagłówku
     unosi się nad mapą z cieniem, a w jego miejscu zostaje ciemne zagłębienie.
     Uniesione województwo to kopia (<use>) rysowana NA SAMYM WIERZCHU – razem z napisami, więc nic go nie przykrywa
     (w SVG nie ma warstw; bez tego granice sąsiadów zasłaniały część kształtu).
     Priorytet: województwo pod kursorem, a gdy kursora nie ma – województwo wybrane / pokazywane. */
  const warstwaUniesienia = (svg) => {
    const pierwszy = svg.querySelector(".woj"); if (!pierwszy) return { staly: () => {} };
    const rodzic = pierwszy.parentNode, NS = "http://www.w3.org/2000/svg";
    const dolek = document.createElementNS(NS, "path"), kopia = document.createElementNS(NS, "use");
    dolek.setAttribute("class", "woj-dolek"); kopia.setAttribute("class", "woj-kopia");
    dolek.setAttribute("aria-hidden", "true"); kopia.setAttribute("aria-hidden", "true");
    let pod = null, staly = null, pokazane = null;
    const rysuj = () => {
      const g = pod || staly;
      rodzic.append(dolek, kopia); // zawsze na samym końcu = na wierzchu
      if (g === pokazane) return;
      pokazane = g; kopia.classList.remove("on"); dolek.classList.remove("on");
      if (!g) return;
      if (!g.id) g.id = "woj-" + Math.random().toString(36).slice(2, 9);
      kopia.setAttribute("href", "#" + g.id);
      dolek.setAttribute("d", g.querySelector("path").getAttribute("d"));
      void kopia.getBoundingClientRect();
      kopia.classList.add("on"); dolek.classList.add("on");
    };
    svg.addEventListener("pointerover", (e) => { if (e.pointerType !== "mouse") return; pod = e.target.closest(".woj"); rysuj(); });
    svg.addEventListener("pointerleave", (e) => { if (e.pointerType !== "mouse") return; pod = null; rysuj(); });
    svg.addEventListener("focusin", (e) => { pod = e.target.closest(".woj"); rysuj(); });
    svg.addEventListener("focusout", () => { pod = null; rysuj(); });
    return { staly: (g) => { staly = g || null; rysuj(); } };
  };
  const pilnujEtykiet = (svg) => {
    let czeka = false;
    const raz = () => { if (czeka) return; czeka = true; requestAnimationFrame(() => { czeka = false; dopasujEtykiety(svg); }); };
    raz(); addEventListener("resize", raz);
    document.fonts?.ready.then(raz);
    new MutationObserver(raz).observe(svg, { subtree: true, attributes: true, attributeFilter: ["class"] });
  };

  const tys = (n) => n >= 1e6 ? (n / 1e6).toLocaleString("pl-PL", { maximumFractionDigits: 1 }) + " mln" : Math.round(n / 1000) + " tys.";

  /* --- odczyt liczb z tekstów w nabory.js --- */
  const kwotaMax = (t) => Math.max(0, ...(String(t || "").replace(/(\d)[\s ](?=\d{3})/g, "$1").match(/\d+/g) || []).map(Number));
  const procenty = (t) => [...String(t || "").matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].map((m) => parseFloat(m[1].replace(",", ".")));
  const data = (t) => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t || ""); return m ? new Date(+m[3], m[2] - 1, +m[1]) : null; };
  const dzis = new Date(); dzis.setHours(0, 0, 0, 0);
  const dlaDuzych = (t) => /duż/i.test(t || "");

  const opisz = (n) => {
    const start = data(n.start), koniec = data(n.koniec);
    let status = "trwa";
    if (n.aktywny === false || (koniec && koniec < dzis)) status = "brak";
    else if ((start && start > dzis) || (n.start && !start)) status = "wkrotce";
    const p = procenty(n.poziom);
    return { ...n, status, kwotaMax: kwotaMax(n.kwota), poziomMax: p.length ? Math.max(...p) : 0, poziomMin: p.length ? Math.min(...p) : 0, duze: dlaDuzych(n.dla), startD: start };
  };
  const REG = (typeof NABORY_REGIONALNE !== "undefined" ? NABORY_REGIONALNE : []).filter((n) => !n.zakonczony).map(opisz);
  const KRAJ = (typeof NABORY_KRAJOWE !== "undefined" ? NABORY_KRAJOWE : []).filter((n) => !n.zakonczony).map(opisz);
  /* Województwo może mieć kilka naborów – zbieramy je w listę i liczymy podsumowanie */
  const naboryWoj = {};
  REG.forEach((n) => (naboryWoj[n.woj] = naboryWoj[n.woj] || []).push(n));
  const poWoj = Object.fromEntries(Object.entries(naboryWoj).map(([woj, lista]) => {
    const akt = lista.filter((n) => n.status !== "brak");
    const trwa = akt.filter((n) => n.status === "trwa");
    const wk = akt.filter((n) => n.status === "wkrotce").sort((a, b) => a.startD - b.startD);
    const s = { ...(akt.length === 1 ? akt[0] : {}), woj, lista: akt,
      status: trwa.length ? "trwa" : wk.length ? "wkrotce" : "brak", start: (trwa.length ? null : wk[0]?.start) || (akt.length === 1 ? akt[0].start : null),
      kwotaMax: 0 };
    const naFirme = akt.filter((n) => n.kwotaNa !== "pracownik"), naOsobe = akt.filter((n) => n.kwotaNa === "pracownik");
    s.naOs = !naFirme.length && naOsobe.length > 0;
    s.kwotaMax = Math.max(0, ...(s.naOs ? naOsobe : naFirme).map((n) => n.kwotaMax));
    return [woj, s];
  }));
  const regionalne = (w) => (poWoj[w]?.lista || []).map((n, i, l) => ({ ...n, nazwa: n.nazwa || `Nabór regionalny – ${w}${l.length > 1 ? ` #${i + 1}` : ""}` }));
  /* Programy ogólnopolskie liczone dla województwa: KFS i kompetencje cyfrowe z makroregionu tego województwa.
     Sektorowe / HR zależą od branży – pokazujemy je tylko jako liczbę z linkiem. */
  const krajDla = (w) => KRAJ.filter((n) => n.status !== "brak" && (!n.kategoria || n.kategoria === "KFS"
    || (n.kategoria === "Kompetencje cyfrowe" && String(n.region || "").toLowerCase().includes(String(w).toLowerCase()))));
  const branzowe = () => KRAJ.filter((n) => n.status !== "brak" && n.kategoria && !["KFS", "Kompetencje cyfrowe"].includes(n.kategoria));
  /* „do 100 tys.” lub „do 3 tys./os.” */
  const kwTys = (n) => tys(n.kwotaMax) + (n.naOs || n.kwotaNa === "pracownik" ? "/os." : "");
  const kwZl = (n) => zl(n.kwotaMax) + (n.naOs || n.kwotaNa === "pracownik" ? " na pracownika" : "");
  /* wersja do dymków: „na pracownika” w osobnej, mniejszej linii, żeby kwota mieściła się w ramce */
  const kwHtml = (n) => esc(zl(n.kwotaMax)) + (n.naOs || n.kwotaNa === "pracownik" ? "<small>na pracownika</small>" : "");
  const idNaboru = (n) => "nabor-" + (String(n.woj || n.kategoria || "") + "-" + String(n.nazwa || "")).toLowerCase().replace(/ł/g, "l")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  const linkNaboru = (n) => `dotacje-na-szkolenia?woj=${encodeURIComponent(n.woj || "")}#${idNaboru(n)}`;
  const naborItem = (n, i, l) => `
      <li class="lista-naborow__el">
        <a class="lista-naborow__link" href="${linkNaboru(n)}" data-pokaz-nabor="${esc(idNaboru(n))}" data-pokaz-woj="${esc(n.woj || "")}">
        <p class="lista-naborow__nazwa">${esc(n.nazwa || (l.length > 1 ? `Nabór ${i + 1}` : ""))}${n.status === "wkrotce" ? ` <span class="znacznik znacznik--wkrotce">Start ${esc(n.start)}</span>` : ""}</p>
        <p class="lista-naborow__kwota">${esc(n.kwota)}</p>
        <p class="lista-naborow__opis">${esc(n.poziom)} · ${esc(n.dla)}${n.koniec ? ` · do ${esc(n.koniec)}` : ""}</p>
        <span class="lista-naborow__wiecej">Szczegóły naboru <span aria-hidden="true">→</span></span></a>
      </li>`;

  const ileNab = (k) => `${k} ${k === 1 ? "nabór" : k % 10 >= 2 && k % 10 <= 4 && (k % 100 < 12 || k % 100 > 14) ? "nabory" : "naborów"}`;
  const progi = [60000, 100000, 150000, 200000];
  const poziomKoloru = (k) => progi.filter((p) => k > p).length + 1; // 1..5

  /* Zdarzenie: wybrano województwo (mapa ↔ kalkulator) */
  const wybierz = (woj, zrodlo) => document.dispatchEvent(new CustomEvent("hl-woj", { detail: { woj, zrodlo } }));

  /* ================= MAPA ================= */
  const kartaWoj = (n) => {
    if (!n) return "";
    const badge = n.status === "brak" ? '<span class="znacznik znacznik--brak">Brak naboru</span>'
      : n.status === "wkrotce" ? `<span class="znacznik znacznik--wkrotce">Startuje ${esc(n.start)}</span>`
      : '<span class="znacznik znacznik--trwa">Nabór trwa</span>';
    const pola = n.status === "brak"
      ? `<p>W tym województwie nie ma teraz otwartego naboru. Zostaw kontakt – damy znać, gdy ruszy.</p>`
      : n.lista.length > 1
      ? `<p class="lista-naborow__ile">${ileNab(n.lista.length)} w tym województwie</p><ul class="lista-naborow">${n.lista.map(naborItem).join("")}</ul>`
      : `<dl class="mapa__dl">
          <div><dt>Poziom dofinansowania</dt><dd>${esc(n.poziom)}</dd></div>
          <div><dt>Kwota dofinansowania</dt><dd>${esc(n.kwota)}</dd></div>
          <div><dt>Dla kogo</dt><dd>${esc(n.dla)}</dd></div>
          ${n.start ? `<div><dt>Start naboru</dt><dd>${esc(n.start)}</dd></div>` : ""}
          ${n.koniec ? `<div><dt>Koniec naboru</dt><dd>${esc(n.koniec)}</dd></div>` : ""}
        </dl>`;
    return `
      <div class="mapa__karta">
        ${badge}
        <h3>${esc(n.woj)}</h3>
        ${pola}
        <div class="mapa__akcje">
          ${n.status !== "brak" ? `<a class="przycisk" href="#kalkulator" data-licz="${esc(n.woj)}">Oblicz dofinansowanie</a>` : ""}
          <a class="przycisk przycisk--obrys" href="kontakt#formularz" data-temat="${n.status === "brak" ? "Powiadom mnie o naborze" : "Weryfikacja naboru"}: ${esc(n.woj)}" data-woj="${esc(n.woj)}">${n.status === "brak" ? "Daj znać o naborze" : "Sprawdźmy Twoją firmę"}</a>
        </div>
      </div>`;
  };

  const podsumowanie = () => {
    const akt = Object.values(poWoj).filter((n) => n.status === "trwa");
    const naj = akt.filter((n) => !n.naOs).reduce((a, b) => (b.kwotaMax > (a?.kwotaMax || 0) ? b : a), null);
    /* zapowiedziane: jedno województwo = najbliższy start */
    const wk = Object.values(REG.filter((n) => n.status === "wkrotce").sort((a, b) => (a.startD || 9e15) - (b.startD || 9e15))
      .reduce((o, n) => (o[n.woj] = o[n.woj] || n, o), {})).filter((n) => poWoj[n.woj].status !== "trwa");
    const br = branzowe().length, ogp = KRAJ.filter((n) => n.status !== "brak").length;
    return `
      <div class="mapa__karta mapa__karta--start">
        <p class="mapa__wskazowka">Kliknij województwo na mapie</p>
        <div class="mapa__liczby">
          <div><strong>${akt.length}<small>/16</small></strong><span>województw z otwartym naborem</span></div>
          ${naj ? `<div><strong>${tys(naj.kwotaMax)}</strong><span>najwyższa kwota – ${esc(naj.woj)}</span></div>` : ""}
        </div>
        ${wk.length ? `<p class="mapa__wkrotce"><span class="puls" aria-hidden="true"></span>Wkrótce startują: ${wk.map((n) => `<button type="button" class="link-woj" data-woj-wybierz="${esc(n.woj)}">${esc(n.woj)} (${esc(String(n.start).replace(/\s*\(.*\)\s*$/, ""))})</button>`).join(", ")}</p>` : ""}
        ${ogp ? `<p class="drobny">Niezależnie od województwa: programy ogólnopolskie i branżowe (${ogp}) – KFS, kompetencje cyfrowe${br ? ", sektorowe, Akademia HR" : ""}. <a href="dotacje-na-szkolenia#nabory-krajowe">Zobacz listę →</a></p>` : ""}
      </div>`;
  };

  const rysujMape = (el) => {
    if (!M) return;
    const ksztalty = Object.entries(M.woj).map(([woj, k]) => {
      const n = poWoj[woj] || { woj, status: "brak", kwotaMax: 0 };
      const kl = n.status === "brak" ? "woj--brak" : `woj--t${poziomKoloru(n.kwotaMax)}`;
      const opis = n.status === "brak" ? "brak naboru" : `do ${kwTys(n)} zł`;
      return `<g class="woj ${kl}${n.status === "wkrotce" ? " woj--wkrotce" : ""}" data-woj="${esc(woj)}" tabindex="0" role="button" aria-label="${esc(woj)}: ${esc(opis)}">
        <path d="${k.d}"/>
        <text x="${k.x}" y="${k.y}" class="woj__kwota">${n.status === "brak" ? "–" : esc(kwTys(n))}</text>
        ${n.lista && n.lista.length > 1 ? `<text x="${k.x}" y="${k.y + 18}" class="woj__ile">${ileNab(n.lista.length)}</text>` : ""}
        ${n.status === "wkrotce" && !(n.lista && n.lista.length > 1) ? `<text x="${k.x}" y="${k.y + 18}" class="woj__ile woj__ile--wkrotce">wkrótce</text>` : ""}
      </g>`;
    }).join("");
    el.innerHTML = `
      <div class="mapa">
        <div class="mapa__plotno">
          <svg viewBox="0 0 ${M.w} ${M.h}" role="group" aria-label="Mapa Polski z naborami na szkolenia w województwach">
            <defs><filter id="cien-woj" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#2D3F25" flood-opacity=".28"/></filter></defs>
            ${ksztalty}
          </svg>
          <div class="mapa__legenda" aria-hidden="true">
            <span>Maks. kwota:</span>
            <i class="woj--t1"></i><i class="woj--t2"></i><i class="woj--t3"></i><i class="woj--t4"></i><i class="woj--t5"></i>
            <span>do 60 tys. → ponad 200 tys.</span>
            <span class="mapa__legenda-brak"><i class="woj--wkrotce"></i>nadchodzący</span>
            <span class="mapa__legenda-brak"><i class="woj--brak"></i>brak naboru</span>
          </div>
        </div>
        <aside class="mapa__panel" aria-live="polite">${podsumowanie()}</aside>
      </div>`;

    const svg = el.querySelector("svg"), panel = el.querySelector(".mapa__panel");
    pilnujEtykiet(svg); const warstwa = warstwaUniesienia(svg);
    const zaznacz = (woj) => {
      svg.querySelectorAll(".woj").forEach((g) => g.classList.toggle("woj--wybrane", g.dataset.woj === woj));
      svg.classList.toggle("ma-wybor", !!woj);
      const g = svg.querySelector(`.woj[data-woj="${CSS.escape(woj || "")}"]`);
      warstwa.staly(g); // wybrane województwo zostaje uniesione
      panel.innerHTML = woj ? kartaWoj(poWoj[woj]) : podsumowanie();
      panel.classList.remove("mapa__panel--wejscie"); void panel.offsetWidth; panel.classList.add("mapa__panel--wejscie");
    };
    svg.addEventListener("click", (e) => { const g = e.target.closest(".woj"); if (g) { zaznacz(g.dataset.woj); wybierz(g.dataset.woj, "mapa"); } });
    svg.addEventListener("keydown", (e) => {
      const g = e.target.closest(".woj");
      if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); zaznacz(g.dataset.woj); wybierz(g.dataset.woj, "mapa"); }
    });
    panel.addEventListener("click", (e) => {
      const b = e.target.closest("[data-woj-wybierz]");
      if (b) { zaznacz(b.dataset.wojWybierz); wybierz(b.dataset.wojWybierz, "mapa"); }
      const l = e.target.closest("[data-licz]");
      if (l) {
        const k = document.getElementById("kalkulator");
        if (k) { e.preventDefault(); wybierz(l.dataset.licz, "przycisk"); k.scrollIntoView({ behavior: ruch ? "smooth" : "auto", block: "start" }); }
        else { try { sessionStorage.setItem("hl-kalk-woj", l.dataset.licz); } catch (_) {} l.setAttribute("href", "dotacje-na-szkolenia#kalkulator"); }
      }
    });
    document.addEventListener("hl-woj", (e) => { if (e.detail.zrodlo === "kalkulator") zaznacz(e.detail.woj); });
  };


  /* ================= MAPA W NAGŁÓWKU (strona główna) ================= */
  const rysujMapeHero = (el) => {
    if (!M) return;
    const ksztalty = Object.entries(M.woj).map(([woj, k]) => {
      const n = poWoj[woj] || { woj, status: "brak", kwotaMax: 0 };
      const kl = n.status === "brak" ? "woj--brak" : `woj--t${poziomKoloru(n.kwotaMax)}`;
      return `<g class="woj ${kl}${n.status === "wkrotce" ? " woj--wkrotce" : ""}" data-woj="${esc(woj)}" tabindex="0" role="button" aria-label="${esc(woj)}: ${n.status === "brak" ? "brak naboru" : "do " + esc(kwTys(n)) + " zł"}">
        <path d="${k.d}"/>
        <text x="${k.x}" y="${k.y}" class="woj__kwota">${n.status === "brak" ? "–" : esc(kwTys(n))}</text>
        ${n.lista && n.lista.length > 1 ? `<text x="${k.x}" y="${k.y + 18}" class="woj__ile">${ileNab(n.lista.length)}</text>` : ""}
        ${n.status === "wkrotce" && !(n.lista && n.lista.length > 1) ? `<text x="${k.x}" y="${k.y + 18}" class="woj__ile woj__ile--wkrotce">wkrótce</text>` : ""}
      </g>`;
    }).join("");
    const vb = [0, 0, M.w, M.h];
    el.innerHTML = `
      <div class="mapa-hero">
        <div class="mapa-hero__plotno">
          <svg viewBox="${vb.join(" ")}" role="group" aria-label="Mapa Polski z naborami na szkolenia – wybierz województwo">
            <defs><filter id="cien-woj" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#2D3F25" flood-opacity=".28"/></filter>
            <filter id="cien-polski" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#2D3F25" flood-opacity=".22"/></filter></defs>
            <clipPath id="fala-klip"><path d=""/></clipPath>
            <clipPath id="klip-polska"><path d="${M.atlas ? M.atlas.polska : ""}"/></clipPath>
            <linearGradient id="grad-polysk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#FFF6D8" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
            <g class="mapa-hero__polska" filter="url(#cien-polski)"><g class="mapa-hero__obrys" aria-hidden="true">${Object.values(M.woj).map((k) => `<path d="${k.d}"/>`).join("")}</g>${ksztalty}</g>
            <g class="polysk" clip-path="url(#klip-polska)" aria-hidden="true"><rect x="-260" y="-40" width="200" height="${M.h + 80}" fill="url(#grad-polysk)" transform="skewX(-18)"/></g>
          </svg>
          <button type="button" class="teraz" tabindex="-1" aria-hidden="true" hidden><span class="teraz__tresc"></span><span class="teraz__pasek" aria-hidden="true"><span></span></span></button>
          <div class="dymek" role="dialog" aria-live="polite" hidden></div>
        </div>
        <div class="mapa-hero__stopka">
          <p class="mapa-hero__zacheta"><span class="mapa-hero__raczka" aria-hidden="true">☝</span>Kliknij swoje województwo</p>
        </div>
      </div>`;
    const box = el.querySelector(".mapa-hero"), svg = box.querySelector(".mapa-hero__plotno svg"), dymek = box.querySelector(".dymek"), polska = svg.querySelector(".mapa-hero__polska");
    pilnujEtykiet(svg); const warstwa = warstwaUniesienia(svg);
    let interakcja = false;
    /* Dymek nie może wyjść poza widoczną część hero (hero ucina nadmiar, a u góry jest przyklejony nagłówek).
       Wybieramy stronę (nad / pod województwem) z większą ilością miejsca i w razie potrzeby skracamy przewijaną listę. */
    const ustawDymek = (x, y) => {
      const lista = dymek.querySelector(".lista-naborow--dymek");
      if (lista) lista.style.maxHeight = "none";
      const rodzic = dymek.offsetParent.getBoundingClientRect();
      const klip = (dymek.closest(".hero--glowna, .sekcja, section") || document.documentElement).getBoundingClientRect();
      const nag = document.querySelector(".naglowek")?.getBoundingClientRect().height || 0;
      const py = rodzic.top + y / 100 * rodzic.height, odstep = 34;
      /* miejsce w sekcji nad i pod województwem (nagłówek jest przyklejony, więc na górze odejmujemy jego wysokość) */
      /* górna granica w dokumencie: początek sekcji, ale nie wyżej niż pod nagłówkiem przy stronie przewiniętej na samą górę */
      const gornaGranica = Math.max(klip.top + scrollY, nag) - scrollY;
      const gora = py - gornaGranica - odstep, dol = klip.bottom - py - odstep;
      const h = dymek.offsetHeight, wGore = h <= gora || (h > dol && gora >= dol);
      const miejsce = Math.min(wGore ? gora : dol, innerHeight - nag - 40); // dymek nigdy wyższy niż ekran
      if (lista && h > miejsce) lista.style.maxHeight = Math.max(96, lista.offsetHeight - (h - miejsce)) + "px";
      dymek.dataset.poz = (wGore ? "gora" : "dol") + (x < 28 ? "-lewo" : x > 70 ? "-prawo" : "");
      /* jeśli dymek wystaje poza ekran (pod nagłówek albo pod dół) – przewijamy stronę tak, żeby był cały widoczny */
      const hh = dymek.offsetHeight, top = wGore ? py - hh - 22 : py + 26, bottom = top + hh;
      let dy = 0;
      if (top < nag + 10) dy = top - nag - 10;
      else if (bottom > innerHeight - 10) dy = Math.min(bottom - innerHeight + 10, top - nag - 10);
      if (Math.abs(dy) > 2) scrollBy({ top: dy, behavior: ruch ? "smooth" : "auto" });
    };
    const pokaz = (woj) => {
      interakcja = true; box.classList.add("aktywna");
      svg.querySelectorAll(".woj").forEach((g) => g.classList.toggle("woj--wybrane", g.dataset.woj === woj));
      svg.classList.add("ma-wybor");
      warstwa.staly(polska.querySelector(`.woj[data-woj="${CSS.escape(woj)}"]`));
      const n = poWoj[woj], k = M.woj[woj], x = (k.x - vb[0]) / vb[2] * 100, y = (k.y - vb[1]) / vb[3] * 100;
      const badge = n.status === "brak" ? '<span class="znacznik znacznik--brak">Brak naboru</span>'
        : n.status === "wkrotce" ? `<span class="znacznik znacznik--wkrotce">Startuje ${esc(n.start)}</span>` : '<span class="znacznik znacznik--trwa">Nabór trwa</span>';
      dymek.innerHTML = `
        <button type="button" class="dymek__zamknij" aria-label="Zamknij">×</button>
        ${badge}
        <p class="dymek__woj">${esc(woj)}</p>
        ${n.status === "brak"
          ? `<p class="dymek__opis">Teraz bez naboru – możemy dać znać, gdy ruszy.</p>
             <a class="przycisk" href="kontakt#formularz" data-temat="Powiadom mnie o naborze: ${esc(woj)}" data-woj="${esc(woj)}">Daj mi znać</a>
             <a class="dymek__link" href="dotacje-na-szkolenia?woj=${encodeURIComponent(woj)}#nabory-regionalne" data-pokaz-woj="${esc(woj)}">Programy w województwie →</a>`
          : n.lista.length > 1
          ? `<p class="dymek__kwota">do ${kwHtml(n)}</p>
             <p class="lista-naborow__ile">${ileNab(n.lista.length)} w województwie:</p>
             <ul class="lista-naborow lista-naborow--dymek">${n.lista.map(naborItem).join("")}</ul>
             <a class="przycisk" href="#kreator" data-kreator="${esc(woj)}">Sprawdź dla mojej firmy →</a>`
          : `<p class="dymek__kwota">do ${kwHtml(n)}</p>
             <p class="dymek__opis">${esc(n.poziom)} kosztów szkoleń · ${esc(n.dla)}</p>
             ${n.lista[0]?.nazwa ? `<p class="dymek__program">${esc(n.lista[0].nazwa)}</p>` : ""}
             <a class="przycisk" href="#kreator" data-kreator="${esc(woj)}">Sprawdź dla mojej firmy →</a>
             <a class="dymek__link" href="${linkNaboru(n.lista[0] || n)}" data-pokaz-nabor="${esc(idNaboru(n.lista[0] || n))}" data-pokaz-woj="${esc(woj)}">Szczegóły naboru →</a>`}`;
      dymek.hidden = false;
      dymek.style.left = x + "%"; dymek.style.top = y + "%";
      ustawDymek(x, y);
      dymek.classList.remove("wejscie"); void dymek.offsetWidth; dymek.classList.add("wejscie");
      wybierz(woj, "mapa");
    };
    const zamknij = () => { dymek.hidden = true; svg.classList.remove("ma-wybor"); svg.querySelectorAll(".woj--wybrane").forEach((g) => g.classList.remove("woj--wybrane")); warstwa.staly(null); box.classList.remove("aktywna"); wznow(); };
    svg.addEventListener("click", (e) => { const g = e.target.closest(".woj"); if (g) pokaz(g.dataset.woj); });
    svg.addEventListener("keydown", (e) => { const g = e.target.closest(".woj"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pokaz(g.dataset.woj); } });
    dymek.addEventListener("click", (e) => {
      if (e.target.closest(".dymek__zamknij")) zamknij();
      const k = e.target.closest("[data-kreator]");
      if (k) { e.preventDefault(); wybierz(k.dataset.kreator, "przycisk"); document.getElementById("kreator")?.scrollIntoView({ behavior: ruch ? "smooth" : "auto", block: "start" }); }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !dymek.hidden) zamknij(); });
    document.addEventListener("click", (e) => { if (!dymek.hidden && !e.target.closest(".mapa-hero")) zamknij(); });
    /* Co kilka sekund "zapala się" kolejne województwo z naborem: złota fala w jego granicach,
       odliczanie kwoty i karta "Teraz na mapie" tuż przy nim. Gdy tylko ktoś zacznie sam korzystać z mapy
       (najedzie myszką, dotknie ekranu, klawiszem Tab), pokaz zatrzymuje się na stałe – nic już nie wyskakuje
       przy innym województwie niż to, które ktoś chce kliknąć. */
    const teraz = box.querySelector(".teraz"), terazTresc = teraz.querySelector(".teraz__tresc");
    const klip = svg.querySelector("#fala-klip path");
    const fala = document.createElementNS("http://www.w3.org/2000/svg", "g");
    fala.setAttribute("class", "fala-woj"); fala.setAttribute("clip-path", "url(#fala-klip)"); fala.setAttribute("aria-hidden", "true");
    const aktywne = [...polska.querySelectorAll(".woj:not(.woj--brak)")].sort(() => Math.random() - 0.5);
    const CZAS = 4600;
    let i = 0, licznik = null, biezacy = null, wznowTimer = null, recznie = false;
    const odlicz = (el, cel, dop = "") => {
      const t0 = performance.now();
      const krok = (t) => { const p = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(cel / 1000 * e) + " tys." + dop; if (p < 1) requestAnimationFrame(krok); else el.textContent = tys(cel) + dop; };
      requestAnimationFrame(krok);
    };
    const wyczysc = () => {
      const byla = polska.querySelectorAll(".woj--zacheta");
      byla.forEach((g) => g.classList.remove("woj--zacheta"));
      if (byla.length && !polska.querySelector(".woj--wybrane")) warstwa.staly(null);
      fala.remove(); teraz.hidden = true; biezacy = null;
    };
    const pokazNastepne = () => {
      wyczysc();
      if (recznie || !aktywne.length || !dymek.hidden) return;
      const g = aktywne[i++ % aktywne.length], woj = g.dataset.woj, k = M.woj[woj], n = poWoj[woj];
      biezacy = woj;
      g.classList.add("woj--zacheta"); warstwa.staly(g);
      klip.setAttribute("d", k.d);
      fala.innerHTML = [0, 1, 2].map((j) => `<circle cx="${k.x}" cy="${k.y}" r="160" style="animation-delay:${j * 0.55}s"/>`).join("");
      polska.appendChild(fala);
      odlicz(g.querySelector(".woj__kwota"), n.kwotaMax, n.naOs ? "/os." : "");
      terazTresc.innerHTML = `<span class="teraz__status${n.status === "wkrotce" ? " teraz__status--wkrotce" : ""}">${n.status === "wkrotce" ? "Start " + esc(n.start) : "Nabór trwa"}${n.lista.length > 1 ? ` · ${ileNab(n.lista.length)}` : ""}</span>
        <strong>${esc(woj)}</strong><em>do ${kwHtml(n)}</em>`;
      const x = (k.x - vb[0]) / vb[2] * 100, y = (k.y - vb[1]) / vb[3] * 100;
      teraz.style.left = x + "%"; teraz.style.top = y + "%";
      teraz.dataset.poz = (y < 38 ? "dol" : "gora") + (x < 30 ? "-lewo" : x > 70 ? "-prawo" : "");
      teraz.hidden = false;
      teraz.style.setProperty("--czas", CZAS + "ms");
      teraz.classList.remove("gra"); void teraz.offsetWidth; teraz.classList.add("gra");
    };
    const zatrzymaj = () => { clearInterval(licznik); clearTimeout(wznowTimer); licznik = null; wyczysc(); };
    const wznow = () => {
      if (!ruch || recznie) return;
      clearTimeout(wznowTimer);
      wznowTimer = setTimeout(() => { if (!dymek.hidden) return; pokazNastepne(); clearInterval(licznik); licznik = setInterval(pokazNastepne, CZAS); }, 2200);
    };
    /* użytkownik przejmuje mapę: pokaz znika i już nie wraca */
    const przejmij = () => { if (recznie) return; recznie = true; zatrzymaj(); };
    const plotno = box.querySelector(".mapa-hero__plotno");
    plotno.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") przejmij(); });
    /* dotyk/klik na mapie: zatrzymaj pokaz, zanim kliknięcie trafi do województwa.
       Karta „Teraz na mapie” to tylko informacja – nie przechwytuje kliknięć (pointer-events: none w CSS),
       więc dotknięcie zawsze otwiera to województwo, które jest pod palcem. */
    plotno.addEventListener("pointerdown", przejmij, true);
    svg.addEventListener("focusin", przejmij);
    svg.addEventListener("click", (e) => { if (e.target.closest(".woj")) przejmij(); });
    if (ruch) { setTimeout(() => { if (recznie) return; pokazNastepne(); licznik = setInterval(pokazNastepne, CZAS); }, 1400); }
  };

  /* ================= KALKULATOR ================= */
  const rysujKalkulator = (el) => {
    const opcje = Object.keys(poWoj).map((w) => `<option value="${esc(w)}">${esc(w)}</option>`).join("");
    el.innerHTML = `
      <div class="kalk">
        <form class="kalk__wejscie" onsubmit="return false">
          <div class="pole"><label for="k-woj">Województwo siedziby lub oddziału</label>
            <select id="k-woj"><option value="">Wybierz województwo</option>${opcje}</select></div>
          <div class="pole"><div class="kalk__naglowek"><label for="k-prac-n">Pracownicy na umowie o pracę</label>
              <span class="kalk__wpisz"><input id="k-prac-n" type="text" inputmode="numeric" autocomplete="off" value="25" aria-label="Liczba pracowników – wpisz"><span>os.</span></span></div>
            <input id="k-prac" type="range" min="1" max="500" step="1" value="25" aria-label="Liczba pracowników – suwak"></div>
          <div class="pole"><div class="kalk__naglowek"><label for="k-bud-n">Planowany budżet na szkolenia</label>
              <span class="kalk__wpisz kalk__wpisz--szeroki"><input id="k-bud-n" type="text" inputmode="numeric" autocomplete="off" value="60 000" aria-label="Budżet w złotych – wpisz"><span>zł</span></span></div>
            <input id="k-bud" type="range" min="5000" max="300000" step="5000" value="60000" aria-label="Budżet – suwak"></div>
          <p class="kalk__uwaga">Wynik jest orientacyjny – liczymy go z aktualnych naborów na tej stronie. Ostateczne warunki zależą od regulaminu konkretnego naboru.</p>
        </form>
        <div class="kalk__wynik" aria-live="polite">
          <p class="kalk__etykieta">Szacowane dofinansowanie</p>
          <p class="kalk__kwota"><span id="k-kwota">–</span></p>
          <div class="kalk__pasek" aria-hidden="true"><span class="kalk__pasek-dof"></span></div>
          <p class="kalk__podpis" id="k-podpis">Wybierz województwo, żeby zobaczyć wynik.</p>
          <ul class="kalk__lista" id="k-lista"></ul>
          <a class="przycisk" id="k-cta" href="kontakt#formularz" data-temat="Kalkulator dofinansowania">Sprawdźmy to razem</a>
        </div>
      </div>`;

    const $ = (s) => el.querySelector(s);
    const woj = $("#k-woj"), prac = $("#k-prac"), bud = $("#k-bud"), pracN = $("#k-prac-n"), budN = $("#k-bud-n");
    /* Wartości liczymy z pól tekstowych – suwak to tylko wygodny skrót (można wpisać np. 1200 osób albo 450 000 zł) */
    let ileWart = 25, budzetWart = 60000;
    const cyfry = (t) => parseInt(String(t).replace(/\D/g, ""), 10) || 0;
    const fmtLiczba = (n) => n.toLocaleString("pl-PL");
    let poprzednia = 0, anim;
    const pokazKwote = (cel) => {
      const k = $("#k-kwota"); cancelAnimationFrame(anim);
      if (!ruch) { k.textContent = zl(cel); poprzednia = cel; return; }
      const od = poprzednia, t0 = performance.now();
      const krok = (t) => { const p = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - p, 3); k.textContent = zl(od + (cel - od) * e); if (p < 1) anim = requestAnimationFrame(krok); else poprzednia = cel; };
      anim = requestAnimationFrame(krok);
    };

    const licz = () => {
      const w = woj.value, ile = ileWart, budzet = budzetWart;
      const duza = ile >= 250;
      const lista = $("#k-lista"), cta = $("#k-cta");
      if (!w) { $("#k-kwota").textContent = "–"; poprzednia = 0; $("#k-podpis").textContent = "Wybierz województwo, żeby zobaczyć wynik."; lista.innerHTML = ""; el.style.setProperty("--dof", "0%"); return; }
      if (ile < 10) {
        $("#k-kwota").textContent = "–"; poprzednia = 0; el.style.setProperty("--dof", "0%");
        $("#k-podpis").textContent = "Nasza oferta jest dla firm zatrudniających minimum 10 osób na umowie o pracę. Napisz do nas – sprawdzimy, czy jest inna droga.";
        lista.innerHTML = ""; return;
      }
      const programy = [...regionalne(w), ...krajDla(w)]
        .filter((n) => n && n.status !== "brak")
        .map((n) => {
          /* gdy nabór ma poziomy i limity wg wielkości firmy – liczymy dla wielkości wynikającej z liczby pracowników */
          const wlk = ile < 10 ? "mikro" : ile < 50 ? "male" : ile < 250 ? "srednie" : "duze";
          const pw = n.poziomy && procenty(n.poziomy[wlk]), lw = n.limity && n.limity[wlk];
          const poziomMax = pw && pw.length ? Math.max(...pw) : n.poziomMax;
          /* limit: na firmę wg wielkości, a przy limicie na pracownika – limit × liczba pracowników (nie więcej niż limit na firmę) */
          const naFirme = lw ? Number(lw) : n.limitFirma || (n.kwotaNa === "pracownik" ? Infinity : n.kwotaMax);
          const limit = n.limitPracownik ? Math.min(n.limitPracownik * ile, naFirme) : naFirme;
          const pasuje = n.poziomy || n.limity ? !!((n.poziomy && n.poziomy[wlk]) || lw) : (!duza || n.duze);
          const szac = Math.min(budzet * poziomMax / 100, limit);
          const opisWlk = n.poziomy || n.limity || n.limitPracownik ? [
            `${{ mikro: "mikro", male: "mała firma", srednie: "średnia firma", duze: "duża firma" }[wlk]}: ${n.poziomy?.[wlk] || n.poziom}`,
            n.limitPracownik ? `${zl(n.limitPracownik)}/os. × ${ile}` : "", `limit ${zl(limit)}`].filter(Boolean).join(" · ") : "";
          return { ...n, pasuje, szac, opisWlk };
        });
      const ok = programy.filter((p) => p.pasuje).sort((a, b) => b.szac - a.szac);
      const naj = ok[0];
      pokazKwote(naj ? naj.szac : 0);
      el.style.setProperty("--dof", naj ? `${Math.round(naj.szac / (budzet || 1) * 100)}%` : "0%");
      $("#k-podpis").innerHTML = naj
        ? `przy budżecie ${zl(budzet)} – wkład własny ok. <strong>${zl(budzet - naj.szac)}</strong>. Najkorzystniejszy: ${esc(naj.nazwa)}${naj.status === "wkrotce" ? ` (startuje ${esc(naj.start)})` : ""}.`
        : `Przy ${ile} pracownikach (duża firma) obecne nabory w tym województwie są tylko dla MŚP. Porozmawiajmy o innych możliwościach.`;
      const br = branzowe().length;
      lista.innerHTML = (programy.length ? "" : `<li class="kalk__nie"><span>W tym województwie nie ma teraz otwartego naboru<small>zapowiedzi znajdziesz w „Nadchodzących naborach”</small></span><strong>–</strong></li>`) + programy.map((p) => `
        <li class="${p.pasuje ? "" : "kalk__nie"}">
          <span>${esc(p.nazwa)}<small>${p.pasuje ? (p.opisWlk ? esc(p.opisWlk) : `${esc(p.poziom)} · ${esc(p.kwota)}`) : "nie dla firmy tej wielkości"}</small></span>
          <strong>${p.pasuje ? zl(p.szac) : "–"}</strong>
        </li>`).join("") + (br ? `<li class="kalk__branza"><span>+ ${br} programów branżowych i HR<small>zależą od branży firmy – sprawdzimy je w rozmowie</small></span><a href="dotacje-na-szkolenia#nabory-krajowe">lista →</a></li>` : "");
      cta.dataset.temat = `Kalkulator: ${w}, ${ile} pracowników, budżet ${zl(budzet)}${naj ? `, szacunek ${zl(naj.szac)}` : ""}`;
      cta.dataset.woj = w;
      cta.dataset.prac = ile < 10 ? "Mniej niż 10" : ile < 50 ? "10–49" : ile < 250 ? "50–249" : "250 i więcej";
      cta.dataset.szukam = "Dotacje na szkolenia";
      el.querySelectorAll("input[type=range]").forEach((r) => r.style.setProperty("--wyp", `${(r.value - r.min) / (r.max - r.min) * 100}%`));
    };
    woj.addEventListener("input", () => { licz(); wybierz(woj.value, "kalkulator"); });
    prac.addEventListener("input", () => { ileWart = +prac.value; pracN.value = fmtLiczba(ileWart); licz(); });
    bud.addEventListener("input", () => { budzetWart = +bud.value; budN.value = fmtLiczba(budzetWart); licz(); });
    pracN.addEventListener("input", () => {
      ileWart = Math.min(100000, cyfry(pracN.value));
      prac.value = Math.max(1, Math.min(500, ileWart || 1)); licz();
    });
    budN.addEventListener("input", () => {
      budzetWart = Math.min(50000000, cyfry(budN.value));
      bud.value = Math.max(5000, Math.min(300000, budzetWart || 5000)); licz();
    });
    pracN.addEventListener("blur", () => { if (!ileWart) { ileWart = 1; prac.value = 1; licz(); } pracN.value = fmtLiczba(ileWart); });
    budN.addEventListener("blur", () => { if (!budzetWart) { budzetWart = 5000; bud.value = 5000; licz(); } budN.value = fmtLiczba(budzetWart); });
    [pracN, budN].forEach((i) => i.addEventListener("focus", () => i.select()));
    document.addEventListener("hl-woj", (e) => { if (e.detail.zrodlo !== "kalkulator" && poWoj[e.detail.woj]) { woj.value = e.detail.woj; licz(); } });
    try { const w = sessionStorage.getItem("hl-kalk-woj"); if (w && poWoj[w]) { woj.value = w; sessionStorage.removeItem("hl-kalk-woj"); } } catch (_) {}
    licz();
  };

  document.querySelectorAll('[data-blok="mapa"]').forEach(rysujMape);
  document.querySelectorAll('[data-blok="mapa-hero"]').forEach(rysujMapeHero);
  window.HL_NABORY = { REG, KRAJ, poWoj, regionalne, krajDla, branzowe, zl, tys, wybierz };
  document.querySelectorAll('[data-blok="kalkulator"]').forEach(rysujKalkulator);
}
