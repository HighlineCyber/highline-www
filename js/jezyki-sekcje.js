/*
  STRONA „JĘZYKI”: drobne animacje sekcji
  - kafelki „Uczymy języka…” i tłumaczenia ruszają dopiero, gdy są widoczne na ekranie
  - dokument w sekcji tłumaczeń co kilka sekund „tłumaczy się” na kolejny język
  Języki i tytuły dokumentu zmieniasz w tablicy TLUMACZENIA.
*/
{
  const ruch = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TLUMACZENIA = [
    ["EN", "Cooperation Agreement"],
    ["DE", "Kooperationsvertrag"],
    ["FR", "Contrat de coopération"],
    ["ES", "Contrato de colaboración"],
    ["IT", "Contratto di collaborazione"],
  ];

  /* animacje działają tylko, gdy sekcja jest na ekranie */
  const sekcje = document.querySelectorAll(".j-bento, .j-tlum__wizual");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((w) => w.forEach((x) => x.target.classList.toggle("gra", x.isIntersecting)), { threshold: 0.2 });
    sekcje.forEach((s) => io.observe(s));
  } else sekcje.forEach((s) => s.classList.add("gra"));

  /* dokument tłumaczy się na kolejne języki */
  const wiz = document.querySelector(".j-tlum__wizual");
  if (wiz && ruch) {
    const cel = wiz.querySelector(".j-dok--cel"), jezyk = wiz.querySelector("[data-j-jezyk]"), tytul = wiz.querySelector("[data-j-tytul]"), para = wiz.querySelector("[data-j-para]");
    let i = 0;
    setInterval(() => {
      if (!wiz.classList.contains("gra") || document.hidden) return;
      i = (i + 1) % TLUMACZENIA.length;
      cel.classList.add("zmiana");
      setTimeout(() => {
        const [kod, t] = TLUMACZENIA[i];
        jezyk.textContent = kod; tytul.textContent = t; para.textContent = `PL ⇄ ${kod}`;
        cel.classList.remove("zmiana");
      }, 450);
    }, 3400);
  }
}

/* ETAPY PROGRAMU J6M: złota oś wypełnia się przy przewijaniu, mijane kroki się podświetlają */
{
  const lista = document.querySelector(".j-etapy");
  if (lista) {
    const kroki = [...lista.children];
    let czeka = false;
    const licz = () => {
      czeka = false;
      const r = lista.getBoundingClientRect(), linia = innerHeight * 0.6;
      /* oś kończy się na środku ostatniego kółka (6), a nie na dole ostatniej karty */
      const ost = kroki[kroki.length - 1].getBoundingClientRect();
      lista.style.setProperty("--dol", Math.max(0, r.bottom - (ost.top + parseFloat(getComputedStyle(kroki[kroki.length - 1], "::before").top) + parseFloat(getComputedStyle(kroki[kroki.length - 1], "::before").height) / 2)).toFixed(0) + "px");
      lista.style.setProperty("--postep", Math.max(0, Math.min(1, (linia - r.top) / r.height)).toFixed(3));
      kroki.forEach((k) => k.classList.toggle("jest", k.getBoundingClientRect().top + 30 < linia));
    };
    addEventListener("scroll", () => { if (!czeka) { czeka = true; requestAnimationFrame(licz); } }, { passive: true });
    addEventListener("resize", licz);
    licz();
  }
}

/* BOCZNE MENU STRONY: paski po prawej (na telefonie przycisk na dole ekranu) prowadzące do części strony.
   Pojawia się po przewinięciu nagłówka; podświetla część, którą właśnie czytasz.
   Listę części zmieniasz w tablicy CZESCI (id sekcji → nazwa). */
{
  const CZESCI = [
    ["j6m", "Program J6M"], ["szkolenia-jezykowe", "Co dostajesz"], ["etapy", "Jak to działa"], ["zespol", "Zespół"],
    ["kursy", "Kursy"], ["cennik", "Cennik"], ["opinie", "Opinie"], ["faq-j6m", "FAQ"], ["tlumaczenia", "Tłumaczenia"], ["formularz", "Kontakt"],
  ].filter(([id]) => document.getElementById(id));
  const hero = document.querySelector(".hero--jezyki");
  if (CZESCI.length && hero) {
    const nav = document.createElement("nav");
    nav.className = "j-boczne";
    nav.setAttribute("aria-label", "Części strony Kursy językowe");
    nav.innerHTML = `
      <button type="button" class="j-boczne__przycisk" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h9"/></svg><span class="j-boczne__biezaca">${CZESCI[0][1]}</span><svg class="j-boczne__strzalka" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 14 5-5 5 5"/></svg></button>
      <ol class="j-boczne__lista">${CZESCI.map(([id, n], i) => `<li><a href="#${id}" data-cel="${id}"><span class="j-boczne__nr">${String(i + 1).padStart(2, "0")}</span><span class="j-boczne__nazwa">${n}</span><i aria-hidden="true"></i></a></li>`).join("")}</ol>`;
    document.body.append(nav);
    const linki = [...nav.querySelectorAll("a")], przycisk = nav.querySelector(".j-boczne__przycisk"), biezaca = nav.querySelector(".j-boczne__biezaca");
    const zamknij = () => { nav.classList.remove("otwarte"); przycisk.setAttribute("aria-expanded", "false"); };
    przycisk.addEventListener("click", () => { const o = nav.classList.toggle("otwarte"); przycisk.setAttribute("aria-expanded", String(o)); });
    /* przewijamy tak, żeby nagłówek części (nadtytuł + tytuł) stał tuż pod paskiem menu, a nie górna krawędź sekcji */
    const doCzesci = (id) => {
      const sek = document.getElementById(id); if (!sek) return;
      const cel = sek.querySelector(".nadtytul, h2") || sek;
      /* stały odstęp: zwinięty pasek menu (ok. 76 px) + oddech – wynik zawsze w tym samym miejscu */
      /* nagłówki sekcji wjeżdżają animacją (przesunięcie w dół) – liczymy ich miejsce docelowe, bez tego przesunięcia */
      const anim = cel.closest(".naglowek-sekcji"), tr = anim ? getComputedStyle(anim).transform : "none";
      const przes = tr && tr !== "none" ? new DOMMatrix(tr).m42 : 0;
      const y = cel.getBoundingClientRect().top - przes + scrollY - (innerWidth < 760 ? 96 : 110);
      scrollTo({ top: Math.max(0, y), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      history.replaceState(null, "", "#" + id);
    };
    linki.forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); zamknij(); doCzesci(a.dataset.cel); }));
    document.addEventListener("click", (e) => { if (!nav.contains(e.target)) zamknij(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") zamknij(); });
    let czeka = false, akt = "";
    const licz = () => {
      czeka = false;
      nav.classList.toggle("widac", hero.getBoundingClientRect().bottom < innerHeight * 0.35);
      const linia = Math.min(innerHeight * 0.35, 260);
      let id = CZESCI[0][0];
      CZESCI.forEach(([s]) => { const sek = document.getElementById(s), cel = sek.querySelector(".nadtytul, h2") || sek; if (cel.getBoundingClientRect().top <= linia) id = s; });
      if (id === akt) return;
      akt = id;
      linki.forEach((a) => { const on = a.dataset.cel === id; a.classList.toggle("jest", on); on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
      biezaca.textContent = CZESCI.find(([s]) => s === id)[1];
    };
    addEventListener("scroll", () => { if (!czeka) { czeka = true; requestAnimationFrame(licz); } }, { passive: true });
    addEventListener("resize", licz);
    licz();
  }
}
