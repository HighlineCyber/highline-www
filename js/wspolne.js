/*
  Elementy wspólne dla wszystkich podstron:
  menu, stopka, certyfikaty, partnerzy, opinie, szkolenia, formularz,
  slidery, animacje przy przewijaniu, analityka (po zgodzie na cookies).
  Treści do nich są w pliku js/ustawienia.js – tu zwykle nic nie trzeba zmieniać.

  Na podstronie wystarczy wstawić np. <div data-blok="opinie"></div>
*/
{
  const U = window.HIGHLINE;
  /* Motyw sezonowy z ustawień (js/ustawienia.js → motyw): dokłada osobny plik CSS (i ewentualnie JS) tylko w podanych dniach.
     Nic w zwykłych plikach strony się nie zmienia – wyłączenie motywu = motyw: null. */
  {
    const M = U.motyw, d = new Date();
    const dzis = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (M && /^[a-z0-9-]+$/.test(M.nazwa || "") && (!M.od || dzis >= M.od) && (!M.do || dzis <= M.do)) {
      document.documentElement.dataset.motyw = M.nazwa;
      const css = document.createElement("link"); css.rel = "stylesheet"; css.href = `css/motywy/${M.nazwa}.css`; document.head.appendChild(css);
      if (M.skrypt) { const js = document.createElement("script"); js.src = `js/motywy/${M.nazwa}.js`; js.defer = true; document.head.appendChild(js); }
    }
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
  /* Adresy podstron są bez końcówki .html (highline.com.pl/kontakt). „czysta” sprowadza adres do takiej postaci. */
  const czysta = (p) => String(p || "").replace(/^\.\//, "").replace(/\.html$/, "").replace(/^index$/, "");
  const biezacy = czysta(location.pathname.split("/").pop());
  /* Podgląd z dysku (file://) albo w Claude: tam adresy bez .html nie działają, więc przy kliknięciu dopisujemy końcówkę.
     Na prawdziwej stronie (highline.com.pl, *.github.io) linki zostają bez zmian. */
  const lokalnie = location.protocol === "file:" || !/(^|\.)highline\.com\.pl$|\.github\.io$/.test(location.hostname);
  if (lokalnie) document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    const m = a && a.getAttribute("href").match(/^((?:\.\.\/)*)(\.\/)?([a-z0-9-]*)([?#].*)?$/i);
    if (!m || (!m[1] && !m[2] && !m[3])) return;
    a.setAttribute("href", m[1] + (m[3] || "index") + ".html" + (m[4] || ""));
  }, true);
  const inicjaly = (imie) => imie.split(" ").map((c) => c[0]).join("").slice(0, 2);
  const ruch = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.HL_ESC = esc;

  /* Ikony kategorii szkoleń (proste rysunki liniowe) */
  const ikony = {
    jezykowe: '<circle cx="32" cy="32" r="22"/><path d="M10 32h44M32 10c-8 7-8 37 0 44M32 10c8 7 8 37 0 44"/>',
    sprzedazowe: '<path d="M10 52h44"/><rect x="14" y="36" width="8" height="16"/><rect x="28" y="28" width="8" height="24"/><rect x="42" y="18" width="8" height="34"/><path d="M12 26 26 16l10 6 16-12M44 10h8v8"/>',
    ai: '<rect x="18" y="18" width="28" height="28" rx="4"/><rect x="26" y="26" width="12" height="12"/><path d="M24 10v8M32 10v8M40 10v8M24 46v8M32 46v8M40 46v8M10 24h8M10 32h8M10 40h8M46 24h8M46 32h8M46 40h8"/>',
    komunikacja: '<path d="M8 14h30v20H20l-8 7v-7H8z"/><path d="M26 38v6h18l8 7v-7h4V24H42"/>',
    excel: '<rect x="12" y="10" width="40" height="44" rx="3"/><path d="M12 22h40M12 34h40M12 46h40M26 10v44M39 10v44"/>',
    zarzadzanie: '<circle cx="32" cy="32" r="22"/><path d="m40 24-5 11-11 5 5-11z"/><circle cx="32" cy="32" r="2"/>',
    marketing: '<path d="M12 26v12h8l20 12V14L20 26z"/><path d="M20 38l4 14h6l-3-12M46 24c4 2 4 14 0 16M50 20c7 4 7 20 0 24"/>',
    hr: '<circle cx="22" cy="20" r="6"/><circle cx="42" cy="20" r="6"/><path d="M10 40c0-7 5-12 12-12s12 5 12 12M30 40c0-7 5-12 12-12s12 5 12 12M8 46h48"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ikony[k] || ""}</svg>`;
  window.HL_IKONA = svg;

  /* Flagi języków (rysowane, bez plików) */
  const flagi = {
    pl: ["Polski", '<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#DC143C"/>'],
    de: ["Niemiecki", '<rect width="30" height="7" fill="#000"/><rect y="6.6" width="30" height="7" fill="#DD0000"/><rect y="13.3" width="30" height="6.7" fill="#FFCE00"/>'],
    fr: ["Francuski", '<rect width="10" height="20" fill="#0055A4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#EF4135"/>'],
    it: ["Włoski", '<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#CE2B37"/>'],
    es: ["Hiszpański", '<rect width="30" height="20" fill="#AA151B"/><rect y="5" width="30" height="10" fill="#F1BF00"/>'],
    ua: ["Ukraiński", '<rect width="30" height="10" fill="#0057B7"/><rect y="10" width="30" height="10" fill="#FFD700"/>'],
    gb: ["Angielski", '<rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#C8102E" stroke-width="3.4"/>'],
  };
  const flaga = (k) => flagi[k] ? `<span class="flaga"><svg viewBox="0 0 30 20" aria-hidden="true">${flagi[k][1]}</svg>${flagi[k][0]}</span>` : "";

  const logo = () => U.firma.logo
    ? `<a class="logo" href="./" aria-label="Highline – strona główna"><img src="${esc(U.firma.logo)}" alt="Highline"></a>`
    : `<a class="logo" href="./" aria-label="Highline – strona główna"><span class="logo__nazwa">HIGHLINE</span><span class="logo__pod">DOTACJE &amp; SZKOLENIA</span></a>`;

  const strzalki = (etykieta) => `<div class="slider__nawigacja"><div class="slider__kropki" role="tablist" aria-label="${esc(etykieta)}"></div>
    <div class="strzalki"><button type="button" data-kier="-1" aria-label="Poprzedni">←</button><button type="button" data-kier="1" aria-label="Następny">→</button></div></div>`;

  const bloki = {
    /* Menu: zwykłe pozycje, potem „Wypełnij formularz” (formularz dotacji), a na samym końcu, po prawej,
       wyróżniony przycisk działu językowego (pozycje z wyroznij: true). W menu mobilnym wszystko jest na liście. */
    naglowek: () => {
      const globus = '<span class="menu__ikona" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg></span>';
      const wyr = U.menu.filter((m) => m.wyroznij);
      return `
      <div class="kontener naglowek__wnetrze">
        ${logo()}
        <button class="hamburger" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
        <nav class="menu" id="menu" aria-label="Główne menu">
          ${U.menu.map((m, i) => `<a href="${esc(m.plik)}"${czysta(m.plik) === biezacy ? ' aria-current="page"' : ""}${m.wyroznij ? ' class="menu__wyr"' : ""}><i class="menu__nr" aria-hidden="true">${String(i + 1).padStart(2, "0")}</i>${m.wyroznij ? globus : ""}<span class="menu__tekst"><span class="menu__a">${esc(m.nazwa)}</span><span class="menu__b" aria-hidden="true">${esc(m.nazwa)}</span></span></a>`).join("")}
          <a class="przycisk" href="kontakt#formularz">Wypełnij formularz</a>
        </nav>
        <a class="przycisk naglowek__cta" href="kontakt#formularz"><span class="cta__dlugi">Wypełnij formularz</span><span class="cta__krotki">Formularz</span><b aria-hidden="true">→</b></a>
        ${wyr.map((m) => `<a class="naglowek__dzial" href="${esc(m.plik)}"${czysta(m.plik) === biezacy ? ' aria-current="page"' : ""}>${globus}<span>${esc(m.nazwa)}</span><span class="menu__kod" aria-hidden="true"><span>EN</span></span></a>`).join("")}
        <span class="naglowek__postep" aria-hidden="true"></span>
      </div>`;
    },

    stopka: () => {
      const f = U.firma;
      const social = Object.entries(U.social).filter(([, url]) => url);
      return `
      <div class="kontener">
        <div class="stopka__siatka">
          <div>${f.logo ? `<img class="stopka__logo" src="${esc(f.logo)}" alt="Highline">` : ""}<p class="stopka__haslo">${esc(f.haslo)}</p><p>${esc(f.opis)}</p></div>
          <div><h4>STRONY</h4><ul>${U.menu.map((m) => `<li><a href="${esc(m.plik)}">${esc(m.nazwa)}</a></li>`).join("")}</ul></div>
          <div><h4>KONTAKT</h4><ul>
            <li><a href="mailto:${esc(f.email)}">${esc(f.email)}</a></li>
            ${f.telefon ? `<li><a href="tel:${esc(f.telefon.replace(/\s/g, ""))}">${esc(f.telefon)}</a></li>` : ""}
            <li>${esc(f.obszar)}</li></ul></div>
          <div><h4>FIRMA</h4><ul>
            ${f.nazwaPelna ? `<li>${esc(f.nazwaPelna)}</li>` : ""}
            ${f.adres ? `<li>${esc(f.adres)}</li>` : ""}
            <li>NIP: ${esc(f.nip)}</li>
            ${f.regon ? `<li>REGON: ${esc(f.regon)}</li>` : ""}
            ${f.krs ? `<li>KRS: ${esc(f.krs)}</li>` : ""}
          </ul></div>
          <div><h4>DOKUMENTY</h4><ul>
            ${(U.dokumenty || [{ nazwa: "Polityka Prywatności", link: f.politykaPrywatnosci }]).filter((d) => d.link).map((d) => {
              const zew = /^https?:/.test(d.link);
              return `<li><a href="${esc(d.link)}"${zew ? ' target="_blank" rel="noopener"' : ""}>${esc(d.nazwa)}</a></li>`; }).join("")}
            <li><button type="button" class="link-cookies" data-cookies>Ustawienia cookies</button></li></ul></div>
          ${social.length ? `<div><h4>SOCIAL MEDIA</h4><ul>${social.map(([n, url]) => `<li><a href="${esc(url)}" rel="noopener" target="_blank">${esc(n)}</a></li>`).join("")}</ul></div>` : ""}
        </div>
        <div class="stopka__dol">© ${new Date().getFullYear()} Highline. Wszelkie prawa zastrzeżone.</div>
      </div>`;
    },

    certyfikaty: () => `
      <div class="pasek-znakow">${U.certyfikaty.map((c) => {
        const wn = c.logo ? `<img src="${esc(c.logo)}" alt="${esc(c.nazwa)}">` : `<span>${esc(c.nazwa)}<small>${esc(c.opis)}</small></span>`;
        const podpis = `<span class="znak__podpis">${esc(c.opis || c.nazwa)}${c.link ? " ↗" : ""}</span>`;
        return c.link ? `<a class="znak" href="${esc(c.link)}" rel="noopener" target="_blank"><span class="znak__logo">${wn}</span>${podpis}</a>` : `<div class="znak"><span class="znak__logo">${wn}</span>${podpis}</div>`;
      }).join("")}</div>`,

    partnerzy: () => `<div class="partnerzy">${U.partnerzy.map((p) =>
      `<div class="partner${p.ciemneTlo ? " partner--ciemny" : ""}">${p.logo ? `<img src="${esc(p.logo)}" alt="${esc(p.nazwa)}">` : esc(p.nazwa)}</div>`).join("")}</div>`,

    /* data-zestaw="jezyki" = opinie kursantów szkoły językowej (U.opinieJezyki) */
    opinie: (el) => `
      <div class="slider">
        <div class="slider__tor" tabindex="0" aria-label="Opinie klientów">${((el?.dataset.zestaw === "jezyki" ? U.opinieJezyki : U.opinie) || []).filter((o) => o.pokaz !== false).map((o) => `
          <figure class="karta opinia"><blockquote>${esc(o.tekst)}</blockquote>
          <button type="button" class="opinia__wiecej" hidden aria-expanded="false">Czytaj całą opinię</button>
          <footer><strong>${esc(o.osoba)}</strong><span class="drobny">${esc(o.firma)}</span></footer></figure>`).join("")}
        </div>
        ${strzalki("Opinie")}
      </div>`,

    /* Kafelki kategorii (strona główna) – prowadzą do rozwiniętej kategorii na stronie Szkolenia */
    /* Zespół: karty ze zdjęciem w złotej ramce; po najechaniu pojawia się kontakt */
    zespol: () => {
      const mail = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>';
      const kontakt = (o) => {
        const adres = o.email || U.firma.email;
        const href = `mailto:${adres}${o.email ? "" : `?subject=${encodeURIComponent("Do: " + o.imie)}`}`;
        return `<div class="osoba__dol"><a class="osoba__kontakt" href="${esc(href)}" title="${esc(adres)}">${mail}<span>Napisz wiadomość</span></a>${o.email ? `<span class="osoba__email">${esc(o.email)}</span>` : ""}</div>`;
      };
      const foto = (o) => `<div class="osoba__ramka"><div class="osoba__foto"><img src="${esc(o.zdjecie || "img/zespol-avatar.svg")}" alt="${o.zdjecie && !/avatar/.test(o.zdjecie) ? esc(o.imie) : ""}" width="640" height="640" loading="lazy"></div></div>`;
      const prezes = U.zespol.filter((o) => o.prezes), reszta = U.zespol.filter((o) => !o.prezes);
      return `
        ${prezes.map((o) => `
        <article class="osoba-wyrozniona">
          ${foto(o)}
          <div><p class="nadtytul">${esc(o.rola)}</p><h3>${esc(o.imie)}</h3>
            ${o.opis ? `<p>${esc(o.opis)}</p>` : ""}${kontakt(o)}</div>
        </article>`).join("")}
        <div class="zespol">${reszta.map((o) => `
          <article class="osoba-karta" tabindex="-1">${foto(o)}<h3>${esc(o.imie)}</h3><p>${esc(o.rola)}</p>${kontakt(o)}</article>`).join("")}
        </div>`;
    },

    /* Strona główna: szkolenia jako elegancki spis (numer, nazwa, przykładowe tematy) */
    szkolenia: () => `<ol class="spis-szkolen">${U.szkolenia.map((k, i) => {
      const podglad = k.flagi ? `<span class="spis__flagi">${k.flagi.map(flaga).join("")}</span>`
        : k.tematy.length ? esc(k.tematy.slice(0, 2).join(" · ")) + (k.tematy.length > 2 ? ` <i>+${k.tematy.length - 2}</i>` : "")
        : "Program szyty na miarę Twojego zespołu";
      return `
      <li><a class="spis__wiersz" href="szkolenia#${esc(k.id)}">
        <span class="spis__nr">${String(i + 1).padStart(2, "0")}</span>
        <span class="spis__tresc"><strong>${esc(k.nazwa)}</strong><span>${podglad}</span></span>
        <span class="spis__strzalka" aria-hidden="true">→</span></a></li>`; }).join("")}</ol>`,

    /* Rozwijane listy tematów (strona Szkolenia) */
    "szkolenia-lista": () => `<div class="spis-szkolen spis-szkolen--rozwijany">${U.szkolenia.map((k, i) => `
      <details class="spis__pozycja" id="${esc(k.id)}">
        <summary class="spis__wiersz"><span class="spis__nr">${String(i + 1).padStart(2, "0")}</span>
          <span class="spis__tresc"><strong>${esc(k.nazwa)}</strong><span>${k.tematy.length ? `${k.tematy.length} ${k.tematy.length < 5 ? "tematy" : "tematów"}` : "Program szyty na miarę"}${k.flagi ? ` · ${k.flagi.length} języków` : ""}</span></span>
          <span class="spis__strzalka" aria-hidden="true">+</span></summary>
        <div class="szkolenie__tresc">
          ${k.flagi ? `<div class="flagi">${k.flagi.map(flaga).join("")}</div>` : ""}
          ${k.tematy.length
            ? `<ul class="tematy">${k.tematy.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
            : `<p>Program szkolenia przygotujemy pod potrzeby i poziom Twojego zespołu.</p>`}
          <a class="przycisk" href="kontakt#formularz" data-temat="Szkolenia – ${esc(k.nazwa)}">Zapytaj o szkolenia: ${esc(k.nazwa)}</a>
        </div>
      </details>`).join("")}</div>`,

    formularz: (el) => {
      const woj = ["dolnośląskie","kujawsko-pomorskie","lubelskie","lubuskie","łódzkie","małopolskie","mazowieckie","opolskie","podkarpackie","podlaskie","pomorskie","śląskie","świętokrzyskie","warmińsko-mazurskie","wielkopolskie","zachodniopomorskie"];
      const ikona = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
      const I = {
        osoba: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
        firma: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3"/>',
        mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
        tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
        pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
        jezyk: '<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3.5V15H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v2.5L16 18h-3"/>'
      };
      /* data-wariant="jezyki" (strona Języki): kursy językowe i tłumaczenia – dla osób i firm */
      const J = el?.dataset.wariant === "jezyki";
      const plywajace = (id, name, etykieta, ik, typ = "text", auto = "", wym = false) => `
          <div class="pole pole--p"><span class="pole__ikona">${ikona(I[ik])}</span>
            <input id="${id}" name="${name}" type="${typ}" placeholder=" "${auto ? ` autocomplete="${auto}"` : ""}${wym ? " required" : ""}>
            <label for="${id}">${etykieta}${wym ? " *" : ""}</label></div>`;
      return `
      <div class="kontener formularz-siatka">
        <div class="formularz-info">
          ${J ? `<p class="nadtytul">Kursy i tłumaczenia</p>
          <h2>Zgłoś się i zacznij od <em class="blysk">lekcji demo</em></h2>
          <p class="lead">Zostaw nam kontakt, a wkrótce odezwiemy się do Ciebie i przekażemy wszystkie niezbędne informacje.</p>
          <ol class="co-dalej">
            <li><b>1</b><div><strong>Wypełniasz formularz</strong><span>Zajmie Ci to około minuty.</span></div></li>
            <li><b>2</b><div><strong>Analiza potrzeb i test poziomujący</strong><span>Sprawdzimy, od czego zacząć i jaki masz cel.</span></div></li>
            <li><b>3</b><div><strong>Lekcja demo i plan zajęć</strong><span>Dobierzemy tryb nauki: Plus, Premium albo kurs wideo.</span></div></li>
          </ol>` : `<p class="nadtytul">Bezpłatna analiza</p>
          <h2>Wypełnij formularz i <em class="blysk">porozmawiajmy</em></h2>
          <p class="lead">Zostaw nam kontakt, a wkrótce odezwiemy się do Ciebie i przekażemy szczegóły dotyczące możliwych dofinansowań.</p>
          <ol class="co-dalej">
            <li><b>1</b><div><strong>Wypełniasz formularz</strong><span>Zajmie Ci to około minuty.</span></div></li>
            <li><b>2</b><div><strong>Odzywamy się do Ciebie</strong><span>Dopytamy o firmę i plany szkoleniowe.</span></div></li>
            <li><b>3</b><div><strong>Dostajesz konkretną propozycję</strong><span>Nabory, kwoty i kolejne kroki – bez zobowiązań.</span></div></li>
          </ol>`}
          <div class="osoby-kontakt">${U.kontaktOsoby.map((o) => `
            <div class="osoba-kontakt"><div class="osoba__foto">${o.zdjecie ? `<img src="${esc(o.zdjecie)}" alt="${esc(o.imie)}">` : esc(inicjaly(o.imie))}</div>
            <div><strong>${esc(o.imie)}</strong><span>${esc(o.rola)}</span></div></div>`).join("")}
          </div>
          <div class="dane-kontaktowe">
            <p>Wolisz napisać od razu? <a href="mailto:${esc(U.firma.email)}">${esc(U.firma.email)}</a></p>
            ${U.firma.telefon ? `<p>Telefon: <a href="tel:${esc(U.firma.telefon.replace(/\s/g, ""))}">${esc(U.firma.telefon)}</a></p>` : ""}
          </div>
        </div>
        <form class="formularz" id="formularz-kontakt" novalidate${J ? ' data-wariant="jezyki"' : ""}>
          <div class="formularz__postep pelna" aria-hidden="true"><span class="formularz__postep-tekst">Wypełniono <b>0</b> z ${J ? 4 : 5} wymaganych</span><i><span></span></i></div>
          <fieldset class="pelna wybor-chipy">
            <legend>Czego szukasz?</legend>
            <div class="chipy">${(J ? ["Kurs Plus", "Kurs Premium (J6M)", "Kurs wideo", "Tłumaczenia", "Jeszcze nie wiem"] : ["Dotacje na szkolenia", "Szkolenia", "Dotacje inwestycyjne", "Jeszcze nie wiem"]).map((t) => `
              <label class="chip"><input type="checkbox" name="temat" value="${t}"><span>${t}</span></label>`).join("")}
            </div>
          </fieldset>
          ${plywajace("f-imie", "imie", "Imię i nazwisko", "osoba", "text", "name", true)}
          ${plywajace("f-firma", "firma", J ? "Firma (opcjonalnie)" : "Nazwa firmy", "firma", "text", "organization", !J)}
          ${plywajace("f-email", "email", "E-mail", "mail", "email", "email", true)}
          ${plywajace("f-tel", "telefon", "Telefon", "tel", "tel", "tel")}
          ${J ? `<fieldset class="pelna wybor-chipy">
            <legend>Dla kogo? *</legend>
            <div class="chipy">${["Dla mnie", "Dla firmy / zespołu"].map((t) => `
              <label class="chip"><input type="radio" name="dla" value="${t}" required><span>${t}</span></label>`).join("")}
            </div>
          </fieldset>
          <div class="pole pole--p pole--select"><span class="pole__ikona">${ikona(I.jezyk)}</span>
            <select id="f-jezyk" name="jezyk"><option value="">Wybierz</option>${["Angielski", "Niemiecki", "Hiszpański", "Francuski", "Włoski", "Inny"].map((w) => `<option>${w}</option>`).join("")}</select>
            <label for="f-jezyk">Język</label></div>
          <div class="pole pole--p pole--select"><span class="pole__ikona">${ikona(I.tel)}</span>
            <select id="f-godzina" name="godzina"><option value="">Dowolnie</option>${["8:00–10:00", "10:00–12:00", "12:00–14:00", "14:00–16:00", "16:00–18:00"].map((w) => `<option>${w}</option>`).join("")}</select>
            <label for="f-godzina">Kiedy zadzwonić?</label></div>` : `<fieldset class="pelna wybor-chipy">
            <legend>Pracownicy na umowie o pracę *</legend>
            <div class="chipy">${["10–49", "50–249", "250 i więcej", "Mniej niż 10"].map((t) => `
              <label class="chip"><input type="radio" name="pracownicy" value="${t}" required><span>${t}</span></label>`).join("")}
            </div>
            <p class="chipy__uwaga" hidden>Nasza oferta jest dla firm od 10 osób na umowie o pracę – ale napisz, sprawdzimy, czy jest inna droga.</p>
          </fieldset>
          <div class="pole pole--p pole--select pelna"><span class="pole__ikona">${ikona(I.pin)}</span>
            <select id="f-woj" name="wojewodztwo"><option value="">Wybierz</option>${woj.map((w) => `<option>${w}</option>`).join("")}</select>
            <label for="f-woj">Województwo</label></div>`}
          <div class="pole pole--p pole--tekst pelna">
            <textarea id="f-wiad" name="wiadomosc" rows="4" placeholder=" "></textarea>
            <label for="f-wiad">${J ? "Twój cel lub poziom języka (opcjonalnie)" : "Czego dotyczy zapytanie? (opcjonalnie)"}</label></div>
          <label class="zgoda pelna"><input type="checkbox" name="zgoda" required><i aria-hidden="true"></i><span>Wyrażam zgodę na przetwarzanie moich danych w celu odpowiedzi na zapytanie, zgodnie z <a href="${esc(U.firma.politykaPrywatnosci)}">polityką prywatności</a>. *</span></label>
          <input type="text" name="_gotcha" class="ukryte" tabindex="-1" autocomplete="off" aria-hidden="true">
          <div class="pelna"><button class="przycisk formularz__wyslij" type="submit"><span>Wyślij zapytanie</span><span class="formularz__strzalka" aria-hidden="true">→</span></button></div>
          <p class="komunikat pelna" role="status" aria-live="polite"></p>
          <div class="formularz__sukces" hidden>
            <svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="m15 27 7 7 15-16"/></svg>
            <h3>Dziękujemy!</h3><p>Odezwiemy się wkrótce. Do usłyszenia!</p>
          </div>
        </form>
      </div>`;
    },
  };

  /* ---------- Wstawienie bloków na stronę ---------- */
  const naglowek = document.querySelector(".naglowek");
  if (naglowek) naglowek.innerHTML = bloki.naglowek();
  const stopka = document.querySelector(".stopka");
  if (stopka) stopka.innerHTML = bloki.stopka();
  document.querySelectorAll("[data-blok]").forEach((el) => {
    const b = bloki[el.dataset.blok];
    if (b) el.innerHTML = b(el);
  });

  /* ---------- Menu mobilne ---------- */
  const ham = document.querySelector(".hamburger");
  if (ham) ham.addEventListener("click", () => {
    const otw = naglowek.classList.toggle("otwarte");
    ham.setAttribute("aria-expanded", otw);
    document.documentElement.style.overflow = otw ? "hidden" : "";
  });
  naglowek?.querySelector(".menu")?.addEventListener("click", (e) => {
    if (e.target.closest("a") && naglowek.classList.contains("otwarte")) { naglowek.classList.remove("otwarte"); ham?.setAttribute("aria-expanded", "false"); document.documentElement.style.overflow = ""; }
  });
  /* Po przewinięciu menu zamienia się w „pływający” pasek; złota linia pokazuje, ile strony przeczytano */
  if (naglowek) {
    let ramka = 0;
    const przewin = () => {
      ramka = 0;
      naglowek.classList.toggle("przewiniety", scrollY > 24);
      const max = document.documentElement.scrollHeight - innerHeight;
      naglowek.style.setProperty("--postep-strony", max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
    };
    addEventListener("scroll", () => { if (!ramka) ramka = requestAnimationFrame(przewin); }, { passive: true });
    przewin();
  }

  /* Przycisk działu językowego w nagłówku: zmieniający się kod języka.
     Na stronie Kursy językowe kod podąża za miastem w scenie (zdarzenie hl:jezyk), na innych zmienia się sam. */
  {
    const kod = naglowek?.querySelector(".naglowek__dzial .menu__kod span");
    if (kod) {
      const pokaz = (t) => { kod.classList.add("zmiana"); setTimeout(() => { kod.textContent = t; kod.classList.remove("zmiana"); }, 260); };
      let sterowany = false;
      document.addEventListener("hl:jezyk", (e) => { sterowany = true; pokaz(String(e.detail).toUpperCase()); });
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const KODY = ["EN", "DE", "FR", "ES", "IT"]; let k = 0;
        setInterval(() => { if (document.hidden || sterowany) return; k = (k + 1) % KODY.length; pokaz(KODY[k]); }, 2200);
      }
    }
  }

  /* Menu w jednej linii albo hamburger – zależnie od tego, czy się mieści */
  const dopasujMenu = () => {
    if (!naglowek) return;
    naglowek.classList.remove("kompakt", "otwarte", "ciasny", "ciasny2");
    ham?.setAttribute("aria-expanded", "false");
    document.documentElement.style.overflow = "";
    const w = naglowek.querySelector(".naglowek__wnetrze");
    const nieMiesci = () => w.scrollWidth > w.clientWidth + 1;
    /* najpierw ściskamy menu (mniejsze odstępy, krótszy przycisk, bez „Home”), dopiero potem hamburger */
    if (innerWidth < 760) { naglowek.classList.add("kompakt"); return; }
    if (nieMiesci()) naglowek.classList.add("ciasny");
    if (nieMiesci()) naglowek.classList.add("ciasny2");
    if (nieMiesci()) naglowek.classList.remove("ciasny", "ciasny2"), naglowek.classList.add("kompakt");
  };
  dopasujMenu();
  addEventListener("resize", dopasujMenu);
  document.fonts?.ready.then(dopasujMenu);
  naglowek?.querySelector(".logo img")?.addEventListener("load", dopasujMenu);

  /* ---------- Slidery (opinie, nabory) ----------
     Każdy element .slider z .slider__tor w środku dostaje strzałki, kropki i obsługę klawiatury. */
  window.HL_SLIDER = (slider) => {
    const tor = slider.querySelector(".slider__tor");
    const kropki = slider.querySelector(".slider__kropki");
    const nav = slider.querySelector(".slider__nawigacja");
    if (!tor) return;
    const slajdy = [...tor.children];
    const krok = () => (slajdy[1] ? slajdy[1].offsetLeft - slajdy[0].offsetLeft : tor.clientWidth);
    const aktualny = () => Math.round(tor.scrollLeft / krok());
    const idz = (i) => tor.scrollTo({ left: Math.max(0, Math.min(i, slajdy.length - 1)) * krok(), behavior: ruch ? "smooth" : "auto" });
    if (kropki) {
      kropki.innerHTML = slajdy.map((_, i) => `<button type="button" role="tab" aria-label="Slajd ${i + 1}"></button>`).join("");
      kropki.querySelectorAll("button").forEach((b, i) => b.addEventListener("click", () => idz(i)));
    }
    const odswiez = () => {
      const widoczne = Math.max(1, Math.round(tor.clientWidth / krok()));
      if (nav) nav.hidden = slajdy.length <= widoczne;
      const a = aktualny();
      kropki?.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-selected", i === a));
    };
    slider.querySelectorAll(".strzalki button").forEach((b) => b.addEventListener("click", () => idz(aktualny() + Number(b.dataset.kier))));
    tor.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); idz(aktualny() + (e.key === "ArrowRight" ? 1 : -1)); }
    });
    tor.addEventListener("scroll", odswiez, { passive: true });
    const ro = new ResizeObserver(odswiez); ro.observe(tor);
  };
  document.querySelectorAll(".slider").forEach(window.HL_SLIDER);

  /* ---------- Długie opinie: skrót + "Czytaj całą opinię" ---------- */
  const sprawdzOpinie = () => document.querySelectorAll(".opinia").forEach((o) => {
    const q = o.querySelector("blockquote"), btn = o.querySelector(".opinia__wiecej");
    if (o.classList.contains("rozwinieta")) return;
    btn.hidden = q.scrollHeight <= q.clientHeight + 2;
  });
  document.querySelectorAll(".opinia__wiecej").forEach((btn) => btn.addEventListener("click", () => {
    const o = btn.closest(".opinia"); const r = o.classList.toggle("rozwinieta");
    btn.textContent = r ? "Zwiń opinię" : "Czytaj całą opinię";
    btn.setAttribute("aria-expanded", r);
  }));
  sprawdzOpinie();
  document.fonts?.ready.then(sprawdzOpinie);
  addEventListener("resize", sprawdzOpinie);

  /* ---------- FAQ: dane strukturalne dla Google (budowane z pytań na stronie, więc zawsze aktualne) ---------- */
  const pytania = [...document.querySelectorAll(".faq details")];
  if (pytania.length) {
    const ld = document.createElement("script"); ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pytania.map((d) => ({
      "@type": "Question", name: d.querySelector("summary").textContent.trim(),
      acceptedAnswer: { "@type": "Answer", text: [...d.children].filter((c) => c.tagName !== "SUMMARY").map((c) => c.textContent.trim()).join(" ") } })) });
    document.head.appendChild(ld);
  }

  /* ---------- Szkolenia: otwieranie kategorii z linku (#jezykowe itd.) ---------- */
  const otworzZLinku = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const d = id && document.getElementById(id);
    if (d && d.tagName === "DETAILS") { d.open = true; setTimeout(() => d.scrollIntoView({ behavior: ruch ? "smooth" : "auto", block: "start" }), 50); }
  };
  otworzZLinku();
  addEventListener("hashchange", otworzZLinku);

  /* ---------- Przekazanie tematu (np. województwa) do formularza ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-temat]");
    if (!a) return;
    /* czego szuka: z atrybutu data-szukam albo odgadnięte z tematu */
    const t = a.dataset.temat || "";
    const szukam = a.dataset.szukam || (/^Szkolenia/.test(t) ? "Szkolenia" : /inwestyc/i.test(t) ? "Dotacje inwestycyjne" : /nab[oó]r|Kalkulator|Kreator|Weryfikacja/i.test(t) ? "Dotacje na szkolenia" : "");
    try {
      sessionStorage.setItem("hl-temat", t);
      if (a.dataset.woj) sessionStorage.setItem("hl-woj", a.dataset.woj);
      if (a.dataset.prac) sessionStorage.setItem("hl-prac", a.dataset.prac);
      if (szukam) sessionStorage.setItem("hl-szukam", szukam);
    } catch (_) {}
    const f = document.getElementById("formularz-kontakt");
    if (f && a.getAttribute("href")?.startsWith("#")) wypelnij(f);
  });
  const wypelnij = (form) => {
    try {
      const t = sessionStorage.getItem("hl-temat"), w = sessionStorage.getItem("hl-woj");
      const p = sessionStorage.getItem("hl-prac"), sz = sessionStorage.getItem("hl-szukam");
      /* temat, który już jest zaznaczonym kafelkiem (np. „Tłumaczenia”), nie trafia do komentarza – komentarz zostaje pusty i opcjonalny */
      const kafelki = sz ? sz.split("|") : [];
      if (t && !kafelki.includes(t) && form.wiadomosc && !form.wiadomosc.value.includes(t)) form.wiadomosc.value = t + "\n";
      if (w && form.wojewodztwo) form.wojewodztwo.value = w;
      /* zaznacz od razu liczbę pracowników i „Czego szukasz?” na podstawie kreatora / kalkulatora / karty */
      if (p) form.querySelectorAll('[name="pracownicy"]').forEach((r) => { r.checked = r.value === p; });
      /* kliknięty przycisk zaznacza swój kafelek zamiast dokładać kolejne do wcześniej zaznaczonych */
      if (sz) { form.querySelectorAll('[name="temat"]').forEach((c) => { c.checked = kafelki.includes(c.value); }); }
      ["hl-temat", "hl-woj", "hl-prac", "hl-szukam"].forEach((k) => sessionStorage.removeItem(k));
      if (t || p || sz) form.dispatchEvent(new Event("change"));
    } catch (_) {}
  };

  /* ---------- Formularz ---------- */
  const form = document.getElementById("formularz-kontakt");
  if (form) {
    const kom = form.querySelector(".komunikat");
    wypelnij(form);
    /* Pasek postępu: ile wymaganych pól jest już poprawnie wypełnionych */
    const JZ = form.dataset.wariant === "jezyki";
    const WYM = JZ ? ["imie", "email"] : ["imie", "firma", "email"], RADIO = JZ ? "dla" : "pracownicy", RAZEM = WYM.length + 2;
    const postep = () => {
      const ok = WYM.filter((n) => form[n].value.trim() && form[n].checkValidity()).length
        + (form.querySelector(`[name="${RADIO}"]:checked`) ? 1 : 0) + (form.zgoda.checked ? 1 : 0);
      form.querySelector(".formularz__postep b").textContent = ok;
      form.style.setProperty("--postep", ok / RAZEM * 100 + "%");
      form.classList.toggle("gotowy", ok === RAZEM);
      if (ok === RAZEM && kom.textContent.startsWith("Uzupełnij")) kom.textContent = "";
      const uw = form.querySelector(".chipy__uwaga");
      if (uw) uw.hidden = form.querySelector('[name="pracownicy"]:checked')?.value !== "Mniej niż 10";
    };
    form.addEventListener("input", postep); form.addEventListener("change", postep);
    form.addEventListener("focusout", (e) => { if (e.target.matches("input, select, textarea")) e.target.closest(".pole")?.classList.add("dotkniete"); });
    postep();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.querySelectorAll(".pole").forEach((p) => p.classList.add("dotkniete"));
        form.classList.add("sprawdzony");
        kom.textContent = "Uzupełnij pola oznaczone gwiazdką i zaznacz zgodę.";
        form.querySelector(":invalid")?.focus();
        return;
      }
      if (form._gotcha.value) return;
      const d = Object.fromEntries(new FormData(form));
      d.temat = new FormData(form).getAll("temat").join(", ");
      delete d._gotcha;
      const btn = form.querySelector("button[type=submit]");
      /* skąd przyszło zgłoszenie – w arkuszu trafia do osobnej zakładki (Dotacje / Kursy językowe) */
      d.formularz = JZ ? "Kursy językowe" : "Dotacje";
      d.strona = biezacy || "strona główna";

      if (U.formularzAdres) {
        btn.disabled = true; kom.textContent = "Wysyłanie…";
        try {
          if (/script\.google\.com/.test(U.formularzAdres)) {
            /* Google Apps Script (arkusz Google): zwykłe żądanie bez nagłówka JSON – inaczej przeglądarka je zablokuje */
            await fetch(U.formularzAdres, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) });
          } else {
            const r = await fetch(U.formularzAdres, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(d) });
            if (!r.ok) throw new Error(r.status);
          }
          form.reset(); postep(); kom.textContent = "";
          form.classList.add("wyslany"); form.querySelector(".formularz__sukces").hidden = false;
          window.clarity?.("event", "formularz_wyslany");
        } catch (_) {
          kom.textContent = `Nie udało się wysłać formularza. Napisz do nas: ${U.firma.email}`;
        } finally { btn.disabled = false; }
        return;
      }
      /* Bez usługi formularzy: otwieramy program pocztowy z gotową wiadomością */
      const tresc = JZ
        ? `Imię i nazwisko: ${d.imie}\nFirma: ${d.firma || "-"}\nE-mail: ${d.email}\nTelefon: ${d.telefon || "-"}\nDla kogo: ${d.dla}\nJęzyk: ${d.jezyk || "-"}\nPreferowana godzina kontaktu: ${d.godzina || "dowolnie"}\nCzego szuka: ${d.temat || "-"}\n\n${d.wiadomosc || ""}`
        : `Imię i nazwisko: ${d.imie}\nFirma: ${d.firma}\nE-mail: ${d.email}\nTelefon: ${d.telefon || "-"}\nPracownicy na UoP: ${d.pracownicy}\nWojewództwo: ${d.wojewodztwo || "-"}\nCzego szuka: ${d.temat || "-"}\n\n${d.wiadomosc || ""}`;
      const temat = JZ ? "Kurs językowy / tłumaczenie – " + d.imie : "Zapytanie o dofinansowanie – " + d.firma;
      location.href = `mailto:${U.firma.email}?subject=${encodeURIComponent(temat)}&body=${encodeURIComponent(tresc)}`;
      kom.textContent = `Otwieramy Twój program pocztowy z gotową wiadomością. Jeśli się nie otworzył, napisz na ${U.firma.email}.`;
    });
  }

  /* ---------- Film YouTube: lekka okładka, film wczytuje się dopiero po kliknięciu ---------- */
  document.addEventListener("click", (e) => {
    const w = e.target.closest("[data-youtube]"); if (!w) return;
    /* w podglądzie (strona w ramce lub otwarta z dysku) YouTube blokuje osadzanie –
       wtedy link po prostu otwiera film na YouTube w nowej karcie */
    let wRamce = true; try { wRamce = window.top !== window.self; } catch (_) {}
    if (wRamce || !/^https?:$/.test(location.protocol)) return;
    e.preventDefault();
    const r = document.createElement("div");
    r.className = w.className + " wideo--gra";
    /* YouTube wymaga nagłówka Referer – bez niego pokazuje „Błąd 153”, stąd jawne referrerpolicy */
    r.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(w.dataset.youtube)}?autoplay=1&rel=0&playsinline=1" title="${esc(w.dataset.tytul || "Film")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
    w.replaceWith(r);
  });

  /* ---------- Animacje przy przewijaniu ---------- */
  const animuj = (root = document) => {
    const el = root.querySelectorAll("main .naglowek-sekcji, main .karta, main .karta-hero, main .statystyki, main .baner, main .partner, main .formularz, main .osoba, main .osoba-karta, main .osoba-wyrozniona, main .faq details, main .slider");
    if (!ruch || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((wpisy) => wpisy.forEach((w) => {
      if (w.isIntersecting) { w.target.classList.add("widoczny"); io.unobserve(w.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    el.forEach((e) => {
      if (e.closest(".slider__tor") || e.classList.contains("anim")) return;
      const rodz = e.parentElement; const i = [...rodz.children].indexOf(e);
      e.classList.add("anim"); e.style.setProperty("--opoz", `${Math.min(i, 6) * 70}ms`);
      io.observe(e);
    });
  };
  window.HL_ANIMUJ = animuj;
  document.documentElement.classList.add("js");
  animuj();

  /* ---------- Pliki cookie: baner zgody (Niezbędne / Statystyka) + Microsoft Clarity po zgodzie ----------
     Wybór zapisujemy w localStorage („hl-cookies”). „Ustawienia cookies” w stopce otwiera baner ponownie. */
  {
    const KLUCZ = "hl-cookies";
    const czytaj = () => {
      try { const v = localStorage.getItem(KLUCZ); if (!v) return null;
        if (v === "tak" || v === "nie") return { statystyka: v === "tak" };
        return JSON.parse(v); } catch (_) { return null; }
    };
    const zapisz = (z) => { try { localStorage.setItem(KLUCZ, JSON.stringify({ ...z, data: new Date().toISOString() })); } catch (_) {} };
    const wlacz = () => {
      if (!U.analityka.clarity || window.clarity) return;
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", U.analityka.clarity);
      window.clarity("consent");
    };
    const KATEGORIE = [
      { id: "niezbedne", nazwa: "Niezbędne", stala: true,
        opis: "Niezbędne pliki cookie przyczyniają się do użyteczności strony poprzez umożliwianie podstawowych funkcji takich jak nawigacja na stronie i dostęp do bezpiecznych obszarów strony internetowej. Strona internetowa nie może funkcjonować poprawnie bez tych ciasteczek." },
      { id: "statystyka", nazwa: "Statystyka",
        opis: "Statystyczne pliki cookie pomagają właścicielom stron internetowych zrozumieć, w jaki sposób różni użytkownicy zachowują się na stronie, gromadząc i zgłaszając anonimowe informacje." },
    ];
    const zamknij = () => document.querySelector(".cookies")?.remove();
    const zatwierdz = (z) => {
      const bylo = czytaj(); zapisz(z); zamknij();
      if (z.statystyka) wlacz(); else if (bylo?.statystyka && window.clarity) location.reload();
    };
    const baner = (szczegoly = false) => {
      zamknij();
      const obecne = czytaj() || {};
      document.body.insertAdjacentHTML("beforeend", `
        <div class="cookies${szczegoly ? " cookies--szczegoly" : ""}" role="dialog" aria-labelledby="cookies-tytul" aria-describedby="cookies-opis">
          <p class="cookies__tytul" id="cookies-tytul">Niniejsza strona korzysta z plików cookie</p>
          <p class="cookies__opis" id="cookies-opis">Wykorzystujemy pliki cookie, aby strona działała poprawnie, a za Twoją zgodą – aby analizować ruch w naszej witrynie i ją ulepszać. Możesz zezwolić na wszystkie, odmówić albo wybrać kategorie. Więcej w <a href="${esc(U.firma.politykaPrywatnosci)}">polityce prywatności</a>.</p>
          <div class="cookies__kategorie">
            ${KATEGORIE.map((k) => `
            <label class="cookies__kat">
              <input type="checkbox" name="${k.id}" ${k.stala || obecne[k.id] ? "checked" : ""} ${k.stala ? "disabled" : ""}>
              <span class="cookies__przelacznik" aria-hidden="true"></span>
              <span><b>${esc(k.nazwa)}${k.stala ? " <small>zawsze aktywne</small>" : ""}</b><small>${esc(k.opis)}</small></span>
            </label>`).join("")}
          </div>
          <div class="cookies__przyciski">
            <button type="button" class="przycisk przycisk--obrys" data-cookie="odmowa">Odmowa</button>
            <button type="button" class="przycisk przycisk--obrys" data-cookie="wybor">${szczegoly ? "Zezwól na wybór" : "Spersonalizuj"}</button>
            <button type="button" class="przycisk" data-cookie="wszystkie">Zezwól na wszystkie</button>
          </div>
        </div>`);
      const el = document.querySelector(".cookies");
      el.addEventListener("click", (e) => {
        const b = e.target.closest("[data-cookie]"); if (!b) return;
        if (b.dataset.cookie === "odmowa") zatwierdz({ statystyka: false });
        else if (b.dataset.cookie === "wszystkie") zatwierdz({ statystyka: true });
        else if (!el.classList.contains("cookies--szczegoly")) { el.classList.add("cookies--szczegoly"); b.textContent = "Zezwól na wybór"; el.querySelector("input:not([disabled])")?.focus(); }
        else zatwierdz({ statystyka: el.querySelector('input[name="statystyka"]').checked });
      });
    };
    const z = czytaj();
    if (z) { if (z.statystyka) wlacz(); } else baner();
    document.addEventListener("click", (e) => { if (e.target.closest("[data-cookies]")) { e.preventDefault(); baner(true); } });
  }
}
