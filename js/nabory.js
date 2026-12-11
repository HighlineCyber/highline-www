/*
  NABORY I DOTACJE
  ============================================================
  NABORY REGIONALNE I OGÓLNOPOLSKIE/BRANŻOWE są w pliku js/nabory-dane.js.
  Ten plik powstaje automatycznie z arkusza „Nabory_szkoleniowe_regionalne.xlsx”:

      python3 narzedzia/aktualizuj_nabory.py Nabory_szkoleniowe_regionalne.xlsx

  (zakładka „Leady” i kolumny wewnętrzne – MAIL DO KLIENTA, ANKIETA, linki SharePoint –
  są zawsze pomijane i nigdy nie trafiają na stronę).

  Jak strona czyta arkusz:
  - TERMIN NABORU z datą w przyszłości → „Nadchodzące nabory” (żółte karty, odliczanie),
    w dniu startu karta sama przechodzi do „Nabór trwa”; po dacie końca – „Brak naboru”.
  - „brak naboru”, „wstrzymany” → karta „Brak naboru”; „zakończony” – nabór znika ze strony.
  - Poziomy i limity wg wielkości firmy (mikro/małe/średnie/duże) i limit na pracownika
    przelicznik wyciąga z tekstu – kalkulator i kreator liczą z nich kwotę dla firmy.

  Ręcznie (tutaj) zmieniasz tylko: KFS poniżej, slider sektorowy i dotacje inwestycyjne.
*/
const NABORY_KRAJOWE = [
  { kategoria: "KFS", nazwa: "Krajowy Fundusz Szkoleniowy (KFS)", poziom: "Od 70% do 90%", kwota: "Do 130 000 PLN", dla: "MŚP i duże przedsiębiorstwa",
    operator: "Powiatowe urzędy pracy", termin: "nabory ogłaszają urzędy pracy – zwykle na początku roku",
    info: "Środki na kursy, studia podyplomowe, egzaminy i badania lekarskie związane ze szkoleniem. Priorytety wydatkowania ogłasza co roku minister pracy." },
  ...(typeof NABORY_KRAJOWE_ARKUSZ !== "undefined" ? NABORY_KRAJOWE_ARKUSZ : []),
];
if (typeof NABORY_REGIONALNE === "undefined") window.NABORY_REGIONALNE = [];

/* Najpopularniejsze nabory sektorowe (slider na górze "Dotacji na szkolenia").
   Pusta lista = sekcja się nie wyświetla. Przykład pozycji:
   { nazwa: "Nazwa naboru", sektor: "np. ochrona zdrowia", poziom: "Do 80%", kwota: "Do 100 000 PLN", dla: "MŚP", termin: "Do 31.01.2027" }, */
const NABORY_SEKTOROWE = [
];

/* Dotacje inwestycyjne (slider na podstronie "Dotacje inwestycyjne").
   Kolejną pozycję dodaj, kopiując cały blok { ... }, z przecinkiem na końcu.
   szczegoly: dowolne pary "nazwa pola": "wartość" */
const DOTACJE_INWESTYCYJNE = [
  {
    nazwa: "Pożyczka Rozwojowa",
    etykieta: "Nabory ciągłe",
    opis: "Preferencyjna pożyczka dla przedsiębiorców na inwestycje, udzielana regionalnie, więc parametry różnią się w zależności od województwa i instytucji. Na przykład w Małopolsce: wysokość wsparcia do 1,2 mln PLN, oprocentowanie od 1,25 proc., a okres spłaty do 8 lat.",
    szczegoly: {
      "Instytucja": "Bank Gospodarstwa Krajowego (BGK) i regionalni pośrednicy",
      "Przeznaczenie": "Zakup maszyn i urządzeń, rozwój produktów i usług, wdrażanie technologii cyfrowych",
      "Dla kogo": "MŚP",
      "Termin naboru": "Nabory ciągłe",
    },
  },
  {
    // WERSJA ROBOCZA – do sprawdzenia przez Highline przed publikacją
    nazwa: "Ulga w Polskiej Strefie Inwestycji (PSI)",
    etykieta: "Ulga podatkowa",
    opis: "Zwolnienie z podatku dochodowego (CIT lub PIT) od dochodu z nowej inwestycji realizowanej w Polsce. Podstawą jest decyzja o wsparciu, a zwolnienie przysługuje przez 10–15 lat, w zależności od lokalizacji inwestycji.",
    szczegoly: {
      "Instytucja": "Zarządzający specjalnymi strefami ekonomicznymi, w imieniu ministra właściwego ds. gospodarki",
      "Forma wsparcia": "Zwolnienie z CIT lub PIT na 10–15 lat",
      "Dla kogo": "Firmy z sektora przemysłowego i wybranych sektorów nowoczesnych usług",
      "Rodzaj inwestycji": "Nowe inwestycje: greenfield i brownfield, w dowolnym miejscu w Polsce",
    },
  },
];

/* ---------- poniżej nic nie trzeba zmieniać ---------- */
{
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  const pole = (nazwa, wartosc) => wartosc ? `<div><dt>${esc(nazwa)}</dt><dd>${esc(wartosc)}</dd></div>` : "";
  const liczby = (t) => (String(t || "").replace(/(\d)[\s\u00a0](?=\d{3})/g, "$1").match(/\d+/g) || []).map(Number);
  const procenty = (t) => [...String(t || "").matchAll(/(\d+(?:[.,]\d+)?)\s*%/g)].map((m) => parseFloat(m[1].replace(",", ".")));
  const progi = [60000, 100000, 150000, 200000];
  const KOLORY = ["#DCE5D2", "#B9CBA9", "#8EA67B", "#5E7A4D", "#2D3F25"];
  /* Sylwetka województwa (lub całej Polski) z kształtów mapy */
  const sylwetka = (woj, kolor) => {
    const M = window.HL_MAPA; if (!M) return "";
    const d = woj ? M.woj[woj]?.d : (M.atlas && M.atlas.polska);
    if (!d) return "";
    const n = d.match(/-?\d+(\.\d+)?/g).map(Number), xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, m = Math.max(w, h) * 0.08;
    return `<svg class="nabor__sylwetka" viewBox="${x0 - m} ${y0 - m} ${w + 2 * m} ${h + 2 * m}" aria-hidden="true"><path d="${d}" fill="${kolor}"/></svg>`;
  };
  const pasekPoziomu = (t) => {
    const p = procenty(t); if (!p.length) return "";
    const od = p.length > 1 ? Math.min(...p) : 0, doo = Math.max(...p);
    return `<div class="nabor__poziom"><div class="nabor__skala" aria-hidden="true"><span style="left:${od}%;width:${Math.max(2, doo - od)}%"></span></div>
      <p><strong>${esc(t)}</strong> kosztów szkoleń</p></div>`;
  };
  const etykietyDla = (t) => {
    const e = []; if (/mśp|msp/i.test(t || "")) e.push("MŚP"); if (/duż/i.test(t || "")) e.push("Duże firmy");
    return e.length ? `<div class="nabor__dla">${e.map((x) => `<span>${x}</span>`).join("")}</div>` : `<p class="nabor__dla-tekst">${esc(t)}</p>`;
  };
  /* Rozwijane „Szczegóły naboru” – tabela wg wielkości firmy i opis z arkusza */
  const WIELKOSCI = [["mikro", "Mikro", "do 9 os."], ["male", "Małe", "10–49 os."], ["srednie", "Średnie", "50–249 os."], ["duze", "Duże", "250+ os."]];
  const AKT = typeof NABORY_AKTUALIZACJA !== "undefined" ? NABORY_AKTUALIZACJA : "";
  /* teksty z arkusza: pomijamy „brak informacji”, wiersze zaczynające się od „-” zamieniamy na listę */
  const istotne = (v) => v && !/^\s*(brak( informacji| danych)?|nd\.?|n\/d|-|–)\s*\.?\s*$/i.test(String(v));
  const linki = (h) => h.replace(/https?:\/\/[^\s<]+[^\s<.,;:)]/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</a>`);
  const tekstHtml = (v) => linki(tekstHtmlBez(v));
  const tekstHtmlBez = (v) => {
    const wiersze = String(v).split(/\n+/).map((x) => x.trim()).filter(Boolean);
    if (wiersze.length < 2) return esc(wiersze[0] || "");
    const lista = wiersze.filter((w) => /^[-–•*]/.test(w)), wstep = wiersze.filter((w) => !/^[-–•*]/.test(w));
    /* łamania wierszy z komórek arkusza: sklejamy zdania, nowy akapit tylko po kropce/dwukropku/średniku */
    if (!lista.length) return wiersze.reduce((a, w) => (a.length && !/[.;:!?)]$/.test(a[a.length - 1]) ? (a[a.length - 1] += " " + w) : a.push(w), a), []).map(esc).join("<br>");
    return `${wstep.map((w) => `<span class="nabor__wstep">${esc(w)}</span>`).join("")}<ul>${lista.map((w) => `<li>${esc(w.replace(/^[-–•*]\s*/, ""))}</li>`).join("")}</ul>`;
  };
  const trescSzczegolow = (n) => {
    const tabela = (n.poziomy || n.limity) ? `
      <div class="wielkosci" role="table" aria-label="Dofinansowanie według wielkości firmy">
        <div class="wielkosci__wiersz wielkosci__naglowek" role="row"><span role="columnheader">Firma</span><span role="columnheader">Poziom</span><span role="columnheader">Limit na firmę</span></div>
        ${WIELKOSCI.filter(([k]) => (n.poziomy && n.poziomy[k]) || (n.limity && n.limity[k])).map(([k, nazwa, opis]) => {
          const p = procenty(n.poziomy && n.poziomy[k]); const od = p.length > 1 ? Math.min(...p) : 0, doo = p.length ? Math.max(...p) : 0;
          return `<div class="wielkosci__wiersz" role="row"><span role="cell"><b>${nazwa}</b><small>${opis}</small></span>
            <span role="cell" class="wielkosci__poziom"><i aria-hidden="true"><em style="left:${od}%;width:${Math.max(3, doo - od)}%"></em></i>${esc((n.poziomy && n.poziomy[k]) || "–")}</span>
            <span role="cell"><strong>${n.limity && n.limity[k] ? esc(Number(n.limity[k]).toLocaleString("pl-PL")) + " zł" : "–"}</strong></span></div>`; }).join("")}
      </div>` : "";
    const info = [["Program", n.nazwa && n.nazwa.length > 70 ? n.nazwa : ""], ["Termin naboru", n.termin], ["Poziom dofinansowania", n.poziomTekst],
      ["Limity", n.limitTekst], ["Limit na usługę", n.limitUsluga], ["Tematyka szkoleń", n.tematyka], ["Dla kogo", n.dlaKogo], ["Obszar", n.region],
      ["Operator", n.operator], ["Punkty premiujące", n.punkty], ["Forma wsparcia", n.forma], ["Dodatkowe informacje", n.info]].filter(([, v]) => istotne(v));
    if (!tabela && !info.length && !n.link) return "";
    return `
          ${tabela}
          ${info.length ? `<dl class="nabor__info">${info.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${tekstHtml(v)}</dd></div>`).join("")}</dl>` : ""}
          <p class="nabor__stopka-info">${n.link ? `<a href="${esc(n.link)}" target="_blank" rel="noopener">Strona operatora ↗</a>` : ""}${n.aktualizacja || AKT ? `<span>Stan na ${esc(n.aktualizacja || AKT)}</span>` : ""}</p>`;
  };
  const szczegolyNaboru = (n) => {
    const t = trescSzczegolow(n);
    return t ? `
      <details class="nabor__wiecej"><summary>Szczegóły naboru <span aria-hidden="true">+</span></summary>
        <div class="nabor__wiecej-tresc">${t}</div>
      </details>` : "";
  };
  const DZIS = new Date(); DZIS.setHours(0, 0, 0, 0);
  /* identyfikator naboru do linków z mapy (ten sam co w mapa.js) */
  /* id do linków; programy krajowe są też na liście kategorii, więc ich zapowiedź dostaje końcówkę „-zapowiedz” (id muszą być unikalne) */
  const idNaboru = (n) => "nabor-" + (String(n.woj || n.kategoria || "") + "-" + String(n.nazwa || "")).toLowerCase().replace(/ł/g, "l")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
  const zakonczony = (n) => !!n.zakonczony;
  const dataKonca = (t) => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t || ""); return m ? new Date(+m[3], m[2] - 1, +m[1]) : null; };
  const brakNaboru = (n) => n.aktywny === false || (dataKonca(n.koniec) && dataKonca(n.koniec) < DZIS);
  const dataStartu = (t) => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(t || ""); return m ? new Date(+m[3], m[2] - 1, +m[1]) : null; };
  const nadchodzacy = (n) => !n.zakonczony && !brakNaboru(n) && !!n.start && (!dataStartu(n.start) || dataStartu(n.start) > DZIS);
  const przyklad = (n) => n.przyklad ? '<span class="nabor__przyklad">Przykład</span>' : "";
  /* „grudzień 2026 (termin do ogłoszenia)” → krótko „grudzień 2026” + dopisek osobno */
  const krotkiStart = (t) => String(t || "").replace(/\s*\([^)]*\)\s*/g, " ").trim();
  const uwagaStartu = (t) => (/\(([^)]*)\)/.exec(t || "") || [])[1] || "";
  const kartaNadchodzaca = (tytul, n, woj) => {
    const kw = Math.max(0, ...liczby(n.kwota)), d = dataStartu(n.start), naOs = n.kwotaNa === "pracownik";
    const dni = d ? Math.round((d - DZIS) / 864e5) : null;
    const odl = dni === null ? `<strong class="nabor__odl-tekst">${esc(krotkiStart(n.start))}</strong><span>planowany start${uwagaStartu(n.start) ? ` · ${esc(uwagaStartu(n.start))}` : ""}</span>`
      : `<strong>${dni === 1 ? "jutro" : dni}</strong><span>${dni === 1 ? "startuje" : "dni do startu"}</span>`;
    return `
      <article class="karta nabor nabor--nadchodzacy" id="${idNaboru(n)}${n.woj ? "" : "-zapowiedz"}">${przyklad(n)}
        <header class="nabor__gora"><div><span class="znacznik znacznik--wkrotce">${d ? "Start " + esc(n.start) : "Wkrótce"}</span><h3>${esc(tytul)}</h3>${n.nazwa && n.nazwa !== tytul ? `<p class="nabor__nazwa" title="${esc(n.nazwa)}">${esc(n.nazwa)}</p>` : ""}</div>${sylwetka(woj, "#E2C472")}</header>
        <div class="nabor__odliczanie">${odl}</div>
        <p class="nabor__kwota"><small>maksymalnie</small>${kw ? esc(kw.toLocaleString("pl-PL")) + " zł" : esc(n.kwota)}${naOs ? "<small class=\"nabor__na\">na pracownika</small>" : ""}</p>
        ${pasekPoziomu(n.poziom)}
        ${etykietyDla(n.dla)}
        ${szczegolyNaboru(n)}
        <a class="nabor__cta" href="kontakt.html#formularz" data-temat="Powiadom mnie o starcie naboru: ${esc(tytul)}${n.nazwa ? ` – ${esc(n.nazwa)}` : ""}" data-woj="${esc(woj || "")}">Powiadom mnie o starcie <span aria-hidden="true">→</span></a>
      </article>`;
  };
  const karta = (tytul, n, woj, klasa = "") => {
    const kw = Math.max(0, ...liczby(n.kwota)), naOs = n.kwotaNa === "pracownik";
    const kolor = brakNaboru(n) ? "#D9DDD3" : KOLORY[progi.filter((p) => kw > p).length];
    const sylw = sylwetka(woj, kolor);
    if (brakNaboru(n)) return `
      <article class="karta nabor nabor--brak ${klasa}">
        <header class="nabor__gora"><div><span class="znacznik znacznik--brak">Brak naboru</span><h3>${esc(tytul)}</h3></div>${sylw}</header>
        ${(() => { const z = woj && NABORY_REGIONALNE.find((x) => x.woj === woj && nadchodzacy(x));
          return z ? `<a class="nabor__zapowiedz" href="#sekcja-nadchodzace"><strong>Nabór już zapowiedziany</strong>${dataStartu(z.start) ? "start " : ""}${esc(z.start)} – zobacz w „Nadchodzących” ↓</a>`
                   : `<p class="nabor__brak-tekst">Teraz nie ma otwartego naboru. Zostaw kontakt – damy znać, gdy ruszy.</p>`; })()}
        <a class="nabor__cta" href="kontakt.html#formularz" data-temat="Powiadom mnie o naborze: ${esc(tytul)}" data-woj="${esc(woj || "")}">Daj znać, gdy ruszy nabór <span aria-hidden="true">→</span></a>
      </article>`;
    const start = `<span class="znacznik znacznik--trwa">Nabór trwa</span>`;
    return `
      <article class="karta nabor ${klasa}"${n.nazwa ? ` id="${idNaboru(n)}"` : ""}>
        <header class="nabor__gora"><div>${n.sektor ? `<span class="etykieta">${esc(n.sektor)}</span>` : start}<h3>${esc(tytul)}</h3>${n.nazwa && n.nazwa !== tytul ? `<p class="nabor__nazwa" title="${esc(n.nazwa)}">${esc(n.nazwa)}</p>` : ""}${n.koniec ? `<p class="nabor__do">Wnioski do ${esc(n.koniec)}</p>` : ""}</div>${sylw}</header>
        <p class="nabor__kwota"><small>maksymalnie</small>${kw ? esc(kw.toLocaleString("pl-PL")) + " zł" : esc(n.kwota)}${naOs ? "<small class=\"nabor__na\">na pracownika</small>" : ""}</p>
        ${pasekPoziomu(n.poziom)}
        ${etykietyDla(n.dla)}
        ${n.termin && !szczegolyNaboru(n) ? `<p class="nabor__termin">Termin: ${esc(n.termin)}</p>` : ""}
        ${szczegolyNaboru(n)}
        <a class="nabor__cta" href="kontakt.html#formularz" data-temat="Weryfikacja naboru: ${esc(tytul)}${n.nazwa && woj ? ` – ${esc(n.nazwa)}` : ""}" data-woj="${esc(woj || "")}">Sprawdźmy, czy Twoja firma się kwalifikuje <span aria-hidden="true">→</span></a>
      </article>`;
  };

  /* Wiersz programu (lista rozwijana): status, nazwa, kwota, poziom → szczegóły */
  const znacznikStanu = (n) => brakNaboru(n) ? '<span class="znacznik znacznik--brak">Brak naboru</span>'
    : nadchodzacy(n) ? `<span class="znacznik znacznik--wkrotce">${dataStartu(n.start) ? "Start " : ""}${esc(krotkiStart(n.start))}</span>`
    : `<span class="znacznik znacznik--trwa">Nabór trwa</span>`;
  const wierszProgramu = (n, gora) => {
    const kw = Math.max(0, ...liczby(n.kwota)), naOs = n.kwotaNa === "pracownik";
    const tresc = trescSzczegolow(n);
    return `
      <details class="program${brakNaboru(n) ? " program--brak" : ""}" id="${idNaboru(n)}">
        <summary>
          ${znacznikStanu(n)}
          <span class="program__nazwa">${gora ? `<small>${esc(gora)}</small>` : ""}<strong>${esc(n.nazwa || n.woj)}</strong></span>
          <span class="program__liczby program__liczby--kwota"><b>${kw ? esc(kw.toLocaleString("pl-PL")) + " zł" : "—"}</b><small>${naOs ? "na pracownika" : kw ? "maks. na firmę" : ""}</small></span>
          <span class="program__liczby program__liczby--poziom"><b>${esc(n.poziom || "—")}</b><small>dofinansowania</small></span>
          <span class="program__plus" aria-hidden="true"></span>
        </summary>
        <div class="program__tresc">
          ${tresc || `<p class="drobny">Szczegóły podamy w rozmowie.</p>`}
          <a class="nabor__cta" href="kontakt.html#formularz" data-temat="${brakNaboru(n) ? "Powiadom mnie o naborze" : "Weryfikacja naboru"}: ${esc(n.nazwa || n.woj)}" data-woj="${esc(n.woj || "")}">${brakNaboru(n) ? "Daj znać, gdy ruszy" : "Sprawdźmy, czy Twoja firma się kwalifikuje"} <span aria-hidden="true">→</span></a>
        </div>
      </details>`;
  };
  const kolejnosc = (n) => brakNaboru(n) ? 2 : nadchodzacy(n) ? 1 : 0;
  const sortuj = (a, b) => kolejnosc(a) - kolejnosc(b) || (dataStartu(a.start) || 9e15) - (dataStartu(b.start) || 9e15);

  document.querySelectorAll("[data-stan-danych]").forEach((el) => { if (AKT) el.innerHTML = `<span class="kropka" aria-hidden="true"></span>Stan na ${esc(AKT)} · aktualizujemy co tydzień`; });

  /* ---------- WYSZUKIWARKA NABORÓW (lupka nad listą, przyklejona pod menu) ----------
     Wpisane województwo (także początek nazwy, z polskimi znakami lub bez) zawęża wszystkie listy
     do tego regionu i programów ogólnopolskich, które w nim obowiązują. Inny tekst (np. „KFS”, „IT”,
     „turystyka”, nazwa operatora) przeszukuje nazwy, operatorów, kategorie i regiony. */
  const bezPl = (t) => String(t || "").toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const WOJEWODZTWA = ["dolnośląskie", "kujawsko-pomorskie", "lubelskie", "lubuskie", "łódzkie", "małopolskie", "mazowieckie", "opolskie",
    "podkarpackie", "podlaskie", "pomorskie", "śląskie", "świętokrzyskie", "warmińsko-mazurskie", "wielkopolskie", "zachodniopomorskie"];
  const filtr = { woj: "", tekst: "" };
  const pasuje = (n) => !filtr.tekst || bezPl([n.nazwa, n.operator, n.kategoria, n.region, n.dla, n.dlaKogo, n.woj, n.info].join(" ")).includes(bezPl(filtr.tekst));
  /* program ogólnopolski w danym województwie: wszystkie, poza kompetencjami cyfrowymi w innym makroregionie */
  const dlaWoj = (n) => !filtr.woj || n.kategoria !== "Kompetencje cyfrowe" || bezPl(n.region).includes(bezPl(filtr.woj));
  const rysowanie = [];                                     /* listy przerysowywane po zmianie filtra */

  /* Dotacje na szkolenia: województwa */
  const reg = document.getElementById("nabory-regionalne");
  const pozostale = document.getElementById("nabory-regionalne-pozostale");
  const wszystkieReg = NABORY_REGIONALNE.filter((n) => !zakonczony(n));
  const woje = [...new Set([...WOJEWODZTWA, ...wszystkieReg.map((n) => n.woj).filter(Boolean)])].sort((a, b) => a.localeCompare(b, "pl"));
  const licznik = {};
  if (reg) {
    rysowanie.push(() => {
      const w = filtr.woj;
      const zWoj = wszystkieReg.filter((n) => (!w || n.woj === w) && pasuje(n));
      const trwa = zWoj.filter((n) => !brakNaboru(n) && !nadchodzacy(n));
      licznik.trwa = trwa.length;
      /* przy wyszukiwaniu tekstu bez otwartych naborów regionalnych chowamy całą sekcję (zostają wyniki niżej) */
      reg.closest("section").hidden = !trwa.length && !!filtr.tekst;
      reg.innerHTML = trwa.length ? trwa.map((n) => karta(n.woj, n, n.woj)).join("")
        : karta(w || "Wszystkie województwa", { aktywny: false }, w);
      if (pozostale) {
        const reszta = zWoj.filter((n) => n.nazwa && brakNaboru(n)).sort(sortuj);
        licznik.pozostale = reszta.length;
        const bezProgramu = woje.filter((x) => (!w || x === w) && !wszystkieReg.some((n) => n.woj === x && n.nazwa));
        const sekcja = pozostale.closest("section"); if (sekcja) sekcja.hidden = !reszta.length;
        pozostale.innerHTML = reszta.length ? `
          <div class="naglowek-sekcji"><h2>Pozostałe programy <em>w regionach</em> <small class="programy__ile">${reszta.length}</small></h2>
          <p class="lead">${w ? `Programy w województwie ${esc(w)}, w których` : "Programy, w których"} teraz nie ma naboru. Kliknij, żeby zobaczyć szczegóły – damy znać, gdy ruszą.</p></div>
          <div class="programy">${reszta.map((n) => wierszProgramu(n, w ? "" : n.woj)).join("")}</div>
          ${!w && !filtr.tekst && bezProgramu.length ? `<p class="drobny">Obecnie bez programów szkoleniowych: ${bezProgramu.map(esc).join(", ")}.</p>` : ""}` : "";
      }
    });
  }

  /* Dotacje na szkolenia: ogólnopolskie i branżowe – zakładki wg kategorii */
  const OPISY_KATEGORII = {
    "KFS": "Krajowy Fundusz Szkoleniowy – środki z powiatowych urzędów pracy na kształcenie pracowników i pracodawców.",
    "Kompetencje cyfrowe": "Szkolenia z automatyzacji i cyfryzacji procesów dla MŚP, realizowane w makroregionach (po 3 województwa).",
    "Sektorowe": "Programy dla konkretnych branż – od IT i turystyki po beauty, OZE i opiekę. Zwykle wysoki poziom dofinansowania.",
    "Zielone kompetencje": "Szkolenia wspierające zieloną transformację firm.",
    "Akademia HR": "Wsparcie dla działów HR i kadry zarządzającej – szkolenia i doradztwo.",
  };
  const kraj = document.getElementById("nabory-krajowe");
  if (kraj) {
    const pelna = NABORY_KRAJOWE.filter((n) => !zakonczony(n));
    let lista = pelna, wybranaKat = "Wszystkie";
    const kat = [...new Set(pelna.map((n) => n.kategoria || "Inne"))];
    const rysujKraj = () => {
    lista = pelna.filter((n) => dlaWoj(n) && pasuje(n));
    licznik.kraj = lista.length;
    const otwarte = (n) => !brakNaboru(n);
    kraj.innerHTML = `
      <div class="zakladki-kat" role="tablist" aria-label="Kategorie naborów">
        ${["Wszystkie", ...kat].map((k, i) => { const l = k === "Wszystkie" ? lista : lista.filter((n) => (n.kategoria || "Inne") === k);
          return `<button type="button" class="kat${i ? "" : " kat--wl"}" role="tab" aria-selected="${!i}" data-kat="${esc(k)}">${esc(k)} <small>${l.filter(otwarte).length}/${l.length}</small></button>`; }).join("")}
      </div>
      <p class="programy__opis" id="kat-opis"></p>
      <div class="programy" id="kat-lista"></div>
      <p class="drobny">Liczby przy kategoriach: nabory otwarte lub zapowiedziane / wszystkie programy.${filtr.woj ? ` Pokazujemy programy dostępne w województwie ${esc(filtr.woj)}.` : ""}</p>`;
      if (!lista.some((n) => wybranaKat === "Wszystkie" || (n.kategoria || "Inne") === wybranaKat)) wybranaKat = "Wszystkie";
      pokazKat(wybranaKat);
    };
    const pokazKat = (k) => {
      wybranaKat = k;
      kraj.querySelectorAll("[data-kat]").forEach((b) => { const on = b.dataset.kat === k; b.classList.toggle("kat--wl", on); b.setAttribute("aria-selected", on); });
      kraj.querySelector("#kat-opis").textContent = OPISY_KATEGORII[k] || "Wszystkie programy ogólnopolskie i branżowe – najpierw otwarte, potem zapowiedziane.";
      const wiersze = lista.filter((n) => k === "Wszystkie" || (n.kategoria || "Inne") === k).sort(sortuj);
      kraj.querySelector("#kat-lista").innerHTML = wiersze.length ? wiersze.map((n) => wierszProgramu(n, k === "Wszystkie" ? n.kategoria : "")).join("")
        : `<p class="programy__brak">Brak programów ogólnopolskich pasujących do wyszukiwania.</p>`;
    };
    kraj.addEventListener("click", (e) => { const b = e.target.closest("[data-kat]"); if (b) pokazKat(b.dataset.kat); });
    rysowanie.push(rysujKraj);
  }

  /* Dotacje na szkolenia: nadchodzące nabory (żółte karty, od najbliższego startu).
     Regionalne – wszystkie zapowiedziane; ogólnopolskie – te z konkretną datą startu (reszta jest w zakładkach). */
  const nad = document.getElementById("nabory-nadchodzace");
  if (nad) {
    const sekcjaNad = document.getElementById("sekcja-nadchodzace");
    const NA_START = innerWidth < 700 ? 4 : 8;
    rysowanie.push(() => {
      const lista = [
        ...NABORY_REGIONALNE.filter((n) => nadchodzacy(n) && (!filtr.woj || n.woj === filtr.woj) && pasuje(n)).map((n) => ({ n, tytul: n.woj, woj: n.woj })),
        ...NABORY_KRAJOWE.filter((n) => nadchodzacy(n) && dataStartu(n.start) && dlaWoj(n) && pasuje(n)).map((n) => ({ n, tytul: n.kategoria || n.nazwa, woj: "" }))
      ].sort((a, b) => (dataStartu(a.n.start) || 9e15) - (dataStartu(b.n.start) || 9e15));
      licznik.nad = lista.length;
      nad.nextElementSibling?.classList.contains("wiecej-nadchodzacych") && nad.nextElementSibling.remove();
      sekcjaNad.hidden = !lista.length;
      if (!lista.length) { nad.innerHTML = ""; return; }
      nad.innerHTML = lista.map((x) => kartaNadchodzaca(x.tytul, x.n, x.woj)).join("");
      const karty = [...nad.children];
      /* po zmianie filtra karty pokazujemy od razu (animacja przewijania już nie zadziała) */
      if (filtr.woj || filtr.tekst) karty.forEach((k) => k.classList.add("widoczny"));
      if (karty.length > NA_START) {
        nad.insertAdjacentHTML("afterend", `<p class="wiecej-nadchodzacych"><button type="button" class="przycisk przycisk--obrys" aria-controls="nabory-nadchodzace"></button></p>`);
        const btn = nad.nextElementSibling.querySelector("button");
        const zwin = (tak) => { karty.forEach((k, i) => { k.hidden = tak && i >= NA_START;
          if (!k.hidden && i >= NA_START) { k.style.setProperty("--opoz", `${Math.min(i - NA_START, 6) * 60}ms`); k.classList.add("widoczny"); } });
          btn.textContent = tak ? `Pokaż wszystkie zapowiedziane (${karty.length})` : "Zwiń listę"; btn.setAttribute("aria-expanded", !tak); };
        let zwiniete = true; zwin(true);
        btn.addEventListener("click", () => { zwiniete = !zwiniete; zwin(zwiniete);
          if (zwiniete) sekcjaNad.scrollIntoView({ behavior: "smooth", block: "start" }); });
      }
    });
  }

  /* pole wyszukiwania: podpowiedzi województw, podsumowanie wyników, czyszczenie */
  const szukajPole = document.getElementById("szukaj-nabor");
  const odswiez = () => {
    rysowanie.forEach((f) => f());
    if (!szukajPole) return;
    const wynik = document.querySelector(".szukaj-naborow__wynik"), czysc = document.querySelector(".szukaj-naborow__czysc");
    czysc.hidden = !szukajPole.value;
    const aktywny = filtr.woj || filtr.tekst;
    document.querySelector(".szukaj-naborow")?.classList.toggle("aktywny", !!aktywny);
    if (!aktywny) { wynik.innerHTML = `<span>Wpisz województwo albo nazwę programu, żeby zawęzić listę.</span>`; return; }
    const cz = (n, a, b, c) => n === 1 ? a : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? b : c;
    const czesci = [
      [licznik.trwa, "#nabory-regionalne", cz(licznik.trwa, "otwarty nabór", "otwarte nabory", "otwartych naborów")],
      [licznik.nad, "#sekcja-nadchodzace", cz(licznik.nad, "zapowiedziany", "zapowiedziane", "zapowiedzianych")],
      [licznik.pozostale, "#sekcja-pozostale", cz(licznik.pozostale, "program bez naboru", "programy bez naboru", "programów bez naboru")],
      [licznik.kraj, "#nabory-krajowe", cz(licznik.kraj, "program ogólnopolski", "programy ogólnopolskie", "programów ogólnopolskich")],
    ].filter(([n]) => n);
    wynik.innerHTML = `<b>${filtr.woj ? esc(filtr.woj) : `„${esc(filtr.tekst)}”`}:</b>&nbsp; ` + (czesci.length
      ? czesci.map(([n, h, t]) => `<a href="${h}">${n} ${t}</a>`).join(" · ")
      : "nic nie znaleźliśmy – spróbuj innej nazwy albo zostaw kontakt, sprawdzimy dla Ciebie.");
  };
  const ustawFiltr = (woj, tekst = "") => { filtr.woj = woj || ""; filtr.tekst = woj ? "" : tekst; odswiez(); };
  if (szukajPole) {
    const lista = document.getElementById("szukaj-podpowiedzi");
    const ileW = (w) => wszystkieReg.filter((n) => n.woj === w && n.nazwa && !brakNaboru(n)).length;
    let aktywna = -1, czekaj = 0;
    const podpowiedzi = () => {
      const q = bezPl(szukajPole.value);
      const pasujace = woje.filter((w) => !q || bezPl(w).startsWith(q) || bezPl(w).includes(" " + q) || bezPl(w).includes("-" + q));
      aktywna = -1;
      if (!pasujace.length || (pasujace.length === 1 && bezPl(pasujace[0]) === q)) { lista.hidden = true; szukajPole.setAttribute("aria-expanded", "false"); return; }
      lista.innerHTML = pasujace.map((w, i) => { const ile = ileW(w);
        return `<li role="option" id="podp-${i}" data-woj="${esc(w)}"><span>${esc(w)}</span><small>${ile ? `${ile} ${cz2(ile)}` : "brak otwartych"}</small></li>`; }).join("");
      lista.hidden = false; szukajPole.setAttribute("aria-expanded", "true");
    };
    const cz2 = (n) => n === 1 ? "otwarty / zapowiedziany" : "otwarte / zapowiedziane";
    const zamknij = () => { lista.hidden = true; szukajPole.setAttribute("aria-expanded", "false"); szukajPole.removeAttribute("aria-activedescendant"); };
    const wybierzWoj = (w) => { szukajPole.value = w; zamknij(); ustawFiltr(w); };
    const zTekstu = () => {
      const q = bezPl(szukajPole.value);
      if (!q) return ustawFiltr("");
      const pasujace = woje.filter((w) => bezPl(w).startsWith(q.replace(/^wojewodztwo\s+/, "")));
      if (q.length >= 3 && pasujace.length === 1) return ustawFiltr(pasujace[0]);
      ustawFiltr("", szukajPole.value.trim());
    };
    szukajPole.addEventListener("input", () => { podpowiedzi(); clearTimeout(czekaj); czekaj = setTimeout(zTekstu, 220); });
    szukajPole.addEventListener("focus", podpowiedzi);
    szukajPole.addEventListener("keydown", (e) => {
      const opcje = [...lista.querySelectorAll("li")];
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (lista.hidden) podpowiedzi();
        e.preventDefault(); aktywna = (aktywna + (e.key === "ArrowDown" ? 1 : -1) + opcje.length) % opcje.length;
        opcje.forEach((o, i) => o.classList.toggle("jest", i === aktywna)); if (opcje[aktywna]) szukajPole.setAttribute("aria-activedescendant", opcje[aktywna].id);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (!lista.hidden && opcje[aktywna]) wybierzWoj(opcje[aktywna].dataset.woj);
        else { clearTimeout(czekaj); zTekstu(); zamknij(); if (filtr.woj) szukajPole.value = filtr.woj; }
        document.getElementById("nabory-regionalne")?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (e.key === "Escape") { if (!lista.hidden) zamknij(); else { szukajPole.value = ""; ustawFiltr(""); } }
    });
    lista.addEventListener("mousedown", (e) => { const li = e.target.closest("li"); if (li) { e.preventDefault(); wybierzWoj(li.dataset.woj); } });
    document.addEventListener("click", (e) => { if (!e.target.closest(".szukaj-naborow")) zamknij(); });
    document.querySelector(".szukaj-naborow__czysc")?.addEventListener("click", () => { szukajPole.value = ""; ustawFiltr(""); szukajPole.focus(); });
  }
  odswiez();

  /* Przejście do naboru: ustawia filtr województwa, otwiera szczegóły i przewija do karty */
  const pokazNabor = (woj, id) => {
    if (woj && woje.includes(woj) && filtr.woj !== woj) { if (szukajPole) szukajPole.value = woj; ustawFiltr(woj); }
    const el = (id && document.getElementById(id)) || document.getElementById("nabory-regionalne");
    if (!el) return false;
    if (el.hidden) el.hidden = false;
    el.classList.add("widoczny");
    const det = el.matches("details") ? el : el.querySelector("details.nabor__wiecej");
    if (det && id) det.open = true;
    el.closest("section[hidden]")?.removeAttribute("hidden");
    requestAnimationFrame(() => el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }));
    if (id) { el.classList.remove("nabor--wskazany"); void el.offsetWidth; el.classList.add("nabor--wskazany"); }
    return true;
  };
  if (reg) {
    const q = new URLSearchParams(location.search), h = decodeURIComponent(location.hash.slice(1));
    if (q.get("woj") || h.startsWith("nabor-")) pokazNabor(q.get("woj"), h.startsWith("nabor-") ? h : "");
    document.addEventListener("click", (e) => {
      const a = e.target.closest("[data-pokaz-woj]"); if (!a || e.metaKey || e.ctrlKey) return;
      if (pokazNabor(a.dataset.pokazWoj, a.dataset.pokazNabor || "")) { e.preventDefault(); try { history.replaceState(null, "", a.getAttribute("href").replace(/^[^?#]*/, "")); } catch (_) {} }
    });
  }

  /* Dotacje na szkolenia: slider sektorowy */
  const sekt = document.querySelector("#nabory-sektorowe .slider__tor");
  if (sekt && NABORY_SEKTOROWE.length) {
    sekt.innerHTML = NABORY_SEKTOROWE.map((n) => karta(n.nazwa, n, "", "slajd slajd--polowa")).join("");
    document.getElementById("sekcja-sektorowe").hidden = false;
  }

  /* Dotacje inwestycyjne: slider */
  const inw = document.querySelector("#dotacje-inwestycyjne .slider__tor");
  if (inw) inw.innerHTML = DOTACJE_INWESTYCYJNE.map((d) => `
    <article class="karta slajd slajd-dotacja">
      <div>
        ${d.etykieta ? `<span class="etykieta">${esc(d.etykieta)}</span>` : ""}
        <h2>${esc(d.nazwa)}</h2>
        <p class="lead">${esc(d.opis)}</p>
        <a class="przycisk" href="kontakt.html#formularz" data-temat="Dotacje inwestycyjne: ${esc(d.nazwa)}">Skontaktuj się z nami</a>
      </div>
      <dl class="nabor">${Object.entries(d.szczegoly || {}).map(([k, v]) => pole(k, v)).join("")}</dl>
    </article>`).join("");
}
