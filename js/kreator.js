/*
  KREATOR "SPRAWDŹ W 20 SEKUND"
  3 kroki kafelkami → wynik z danych w js/nabory.js i tematów szkoleń z js/ustawienia.js.
  Na stronie wstaw: <div data-blok="kreator"></div>. Tu zwykle nic nie trzeba zmieniać.
*/
{
  const el = document.querySelector('[data-blok="kreator"]');
  const N = window.HL_NABORY, U = window.HIGHLINE, M = window.HL_MAPA;
  if (el && N && U) {
    const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
    const ruch = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ikona = (k) => (window.HL_IKONA ? window.HL_IKONA(k) : "");
    const stan = { prac: null, woj: null, tematy: [] };
    const PRAC = [
      { id: "1-9", nazwa: "mniej niż 10", min: 1 },
      { id: "10-49", nazwa: "10–49", min: 10 },
      { id: "50-249", nazwa: "50–249", min: 50 },
      { id: "250+", nazwa: "250 i więcej", min: 250 },
    ];

    el.innerHTML = `
      <div class="kreator">
        <div class="kreator__postep" aria-hidden="true"><span></span></div>
        <div class="kreator__obrot">
          <div class="kreator__przod">
            <p class="kreator__licznik">Krok <b>1</b> z 3</p>
            <div class="kreator__kroki"></div>
          </div>
          <div class="kreator__tyl" aria-live="polite"></div>
        </div>
      </div>`;
    const krokiEl = el.querySelector(".kreator__kroki"), licznik = el.querySelector(".kreator__licznik b");
    const pasek = el.querySelector(".kreator__postep span"), obrot = el.querySelector(".kreator__obrot"), tyl = el.querySelector(".kreator__tyl");
    let krok = 1;

    const miniMapa = () => M ? `
      <svg class="kreator__mapa" viewBox="0 0 ${M.w} ${M.h}" role="group" aria-label="Wybierz województwo na mapie">
        ${Object.entries(M.woj).map(([w, k]) => `<path d="${k.d}" data-woj="${esc(w)}" class="${stan.woj === w ? "wybrane" : ""}" tabindex="0" role="button" aria-label="${esc(w)}"><title>${esc(w)}</title></path>`).join("")}
      </svg>` : "";

    const rysujKrok = () => {
      licznik.textContent = krok;
      pasek.style.width = `${(krok - 1) / 3 * 100 + 8}%`;
      let html = "";
      if (krok === 1) html = `
        <h3 class="kreator__pytanie">Ilu pracowników zatrudniasz na umowę o pracę?</h3>
        <div class="kreator__kafle kreator__kafle--4">${PRAC.map((p) => `<button type="button" class="kafel${stan.prac === p.id ? " wybrany" : ""}" data-prac="${p.id}"><strong>${p.nazwa}</strong><span>osób</span></button>`).join("")}</div>`;
      if (krok === 2) html = `
        <h3 class="kreator__pytanie">Gdzie działa Twoja firma?</h3>
        <div class="kreator__woj">
          ${miniMapa()}
          <div>
            <p class="kreator__wybrane">${stan.woj ? `Wybrane: <strong>${esc(stan.woj)}</strong>` : "Kliknij województwo na mapie albo wybierz z listy."}</p>
            <label class="ukryte" for="kr-woj">Województwo</label>
            <select id="kr-woj"><option value="">Wybierz z listy</option>${Object.keys(N.poWoj).map((w) => `<option${stan.woj === w ? " selected" : ""}>${esc(w)}</option>`).join("")}</select>
            <div class="kreator__nawig"><button type="button" class="przycisk przycisk--obrys" data-wstecz>← Wstecz</button><button type="button" class="przycisk" data-dalej${stan.woj ? "" : " disabled"}>Dalej →</button></div>
          </div>
        </div>`;
      if (krok === 3) html = `
        <h3 class="kreator__pytanie">Czego chcesz nauczyć zespół? <small>Możesz wybrać kilka.</small></h3>
        <div class="kreator__kafle kreator__kafle--tematy">${U.szkolenia.map((s) => `<button type="button" class="kafel kafel--temat${stan.tematy.includes(s.id) ? " wybrany" : ""}" data-temat-id="${esc(s.id)}" aria-pressed="${stan.tematy.includes(s.id)}">${ikona(s.ikona)}<strong>${esc(s.nazwa)}</strong></button>`).join("")}</div>
        <div class="kreator__nawig"><button type="button" class="przycisk przycisk--obrys" data-wstecz>← Wstecz</button><button type="button" class="przycisk" data-wynik>${stan.tematy.length ? "Pokaż wynik →" : "Pomiń i pokaż wynik →"}</button></div>`;
      krokiEl.innerHTML = `<div class="kreator__krok">${html}</div>`;
    };

    const wynik = () => {
      pasek.style.width = "100%";
      const p = PRAC.find((x) => x.id === stan.prac), duza = p.min >= 250;
      /* kwota orientacyjna dla firmy: limit na firmę albo limit na pracownika × dolna granica przedziału zatrudnienia */
      const wlk = p.min < 10 ? "mikro" : p.min < 50 ? "male" : p.min < 250 ? "srednie" : "duze";
      const programy = [...N.regionalne(stan.woj), ...N.krajDla(stan.woj)].filter((x) => x && x.status !== "brak"
          && (x.poziomy || x.limity ? !!((x.poziomy && x.poziomy[wlk]) || (x.limity && x.limity[wlk])) : (!duza || x.duze)))
        .map((x) => { const lw = x.limity && x.limity[wlk];
          const naFirme = lw ? Number(lw) : x.limitFirma || (x.kwotaNa === "pracownik" ? Infinity : x.kwotaMax);
          return { ...x, kwotaFirma: x.limitPracownik ? Math.min(x.limitPracownik * p.min, naFirme) : naFirme }; })
        .sort((a, b) => (a.status === "trwa" ? 0 : 1) - (b.status === "trwa" ? 0 : 1) || b.kwotaFirma - a.kwotaFirma);
      const naj = programy.reduce((a, b) => (b.kwotaFirma > (a?.kwotaFirma || 0) ? b : a), null);
      const br = N.branzowe().length;
      const wybraneSz = U.szkolenia.filter((s) => stan.tematy.includes(s.id));
      const przyklady = wybraneSz.flatMap((s) => s.tematy.slice(0, 2)).slice(0, 3);
      let tresc;
      if (p.min < 10) {
        tresc = `<p class="kreator__wynik-tytul">Prawie!</p>
          <p>Nasza oferta jest dla firm zatrudniających minimum 10 osób na umowie o pracę. Napisz do nas – sprawdzimy, czy jest inna droga.</p>`;
      } else if (!naj) {
        tresc = `<p class="kreator__wynik-tytul">Porozmawiajmy</p>
          <p>W ${esc(stan.woj)} nie ma teraz otwartego naboru dla firmy tej wielkości. Zostaw kontakt – damy znać, gdy ruszy, i sprawdzimy inne programy.</p>`;
      } else {
        tresc = `<p class="kreator__etykieta">Twoja firma może uzyskać</p>
          <p class="kreator__kwota">do ${esc(N.zl(naj.kwotaFirma))}</p>
          <p class="kreator__podpis">na szkolenia pracowników${wybraneSz.length ? `: ${wybraneSz.map((s) => esc(s.nazwa)).join(", ")}` : ""}.</p>
          <ul class="kreator__programy">${programy.slice(0, 5).map((x) => `<li><span>${esc(x.nazwa)}${x.status === "wkrotce" ? ` <em>(start ${esc(x.start)})</em>` : ""}</span><small>${esc(x.poziom)} · ${esc(x.kwota)}</small></li>`).join("")}${programy.length > 5 ? `<li class="kreator__wiecej"><span>+ ${programy.length - 5} kolejnych w województwie</span></li>` : ""}${br ? `<li class="kreator__wiecej"><span>+ ${br} programów branżowych i HR – zależą od branży</span></li>` : ""}</ul>
          ${przyklady.length ? `<p class="kreator__tematy">Przykładowe szkolenia: ${przyklady.map(esc).join(" · ")}</p>` : ""}`;
      }
      const temat = `Kreator: ${p.nazwa} pracowników, ${stan.woj}${wybraneSz.length ? `, szkolenia: ${wybraneSz.map((s) => s.nazwa).join(", ")}` : ""}${naj ? `, szacunek do ${N.zl(naj.kwotaFirma)}` : ""}`;
      tyl.innerHTML = `
        ${tresc}
        <div class="kreator__nawig">
          <a class="przycisk" href="kontakt.html#formularz" data-temat="${esc(temat)}" data-woj="${esc(stan.woj)}" data-prac="${esc(p.id === "1-9" ? "Mniej niż 10" : p.nazwa)}" data-szukam="Dotacje na szkolenia${wybraneSz.length ? "|Szkolenia" : ""}">Wyślij mi analizę</a>
          <button type="button" class="przycisk przycisk--obrys przycisk--jasny" data-od-nowa>Zacznij od nowa</button>
        </div>
        <p class="kreator__uwaga">Wynik orientacyjny na podstawie aktualnych naborów. Ostateczne warunki zależą od regulaminu naboru.</p>`;
      obrot.classList.add("odwrocony");
      tyl.querySelector(".przycisk")?.focus({ preventScroll: true });
    };

    const dalej = () => { krok++; rysujKrok(); krokiEl.querySelector("button, select")?.focus({ preventScroll: true }); };
    el.addEventListener("click", (e) => {
      const b = e.target;
      const prac = b.closest("[data-prac]");
      if (prac) { stan.prac = prac.dataset.prac; rysujKrok(); setTimeout(dalej, ruch ? 280 : 0); return; }
      const woj = b.closest(".kreator__mapa [data-woj]");
      if (woj) { stan.woj = woj.dataset.woj; N.wybierz(stan.woj, "kreator"); rysujKrok(); return; }
      const tem = b.closest("[data-temat-id]");
      if (tem) { const id = tem.dataset.tematId; stan.tematy = stan.tematy.includes(id) ? stan.tematy.filter((x) => x !== id) : [...stan.tematy, id]; rysujKrok(); return; }
      if (b.closest("[data-dalej]") && stan.woj) return dalej();
      if (b.closest("[data-wstecz]")) { krok--; rysujKrok(); return; }
      if (b.closest("[data-wynik]")) return wynik();
      if (b.closest("[data-od-nowa]")) { stan.prac = null; stan.tematy = []; krok = 1; obrot.classList.remove("odwrocony"); rysujKrok(); }
    });
    el.addEventListener("keydown", (e) => {
      const w = e.target.closest(".kreator__mapa [data-woj]");
      if (w && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); w.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
    });
    el.addEventListener("change", (e) => { if (e.target.id === "kr-woj" && e.target.value) { stan.woj = e.target.value; N.wybierz(stan.woj, "kreator"); rysujKrok(); } });
    document.addEventListener("hl-woj", (e) => {
      if (e.detail.zrodlo === "kreator" || !N.poWoj[e.detail.woj]) return;
      stan.woj = e.detail.woj;
      if (e.detail.zrodlo === "przycisk") { obrot.classList.remove("odwrocony"); krok = stan.prac ? 3 : 1; }
      rysujKrok();
    });
    rysujKrok();
  }
}
