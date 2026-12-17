/*
  MOTYW ŚWIĄTECZNY (nakładka) – włączany w js/ustawienia.js → motyw: { nazwa: "swieta", … }
  ------------------------------------------------------------
  1. Cienki pasek z życzeniami nad menu (wszystkie podstrony).
  2. Komunikat o przerwie w pracy biura pod menu (tylko strona główna i Kontakt, lista KOMUNIKAT_STRONY) – sam znika po dniu KOMUNIKAT_DO.
  3. Kilka złotych śnieżynek wolno opadających w nagłówku strony (tylko tam, gdzie jest sekcja .hero).
     Nie przechwytują kliknięć, wyłączają się przy „ograniczeniu ruchu” w systemie.
  Pusty tekst "" = dany element się nie pokazuje.
*/
{
  const ZYCZENIA = "Spokojnych, radosnych Świąt i pomyślnego 2027 roku życzy zespół Highline";
  const KOMUNIKAT = "Pragniemy poinformować, że w dniach od 24 grudnia 2026 do 3 stycznia 2027 r. nasze biuro będzie nieczynne. Wrócimy do pracy i udzielimy wszelkich odpowiedzi na Państwa pytania oraz sprawy w dniu 4 stycznia 2027. Dziękujemy za zrozumienie.";
  const KOMUNIKAT_DO = "2027-01-03";   // ostatni dzień wyświetlania komunikatu (RRRR-MM-DD)
  const KOMUNIKAT_STRONY = ["", "kontakt"];   // podstrony z komunikatem: "" = strona główna

  const esc = window.HL_ESC || ((s) => String(s));
  const d = new Date();
  const dzis = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const naglowek = document.querySelector(".naglowek");
  const gw = '<svg class="swieta-gw" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 13.6 9l6.4 1.6-6.4 1.6L12 18.7l-1.6-6.5L4 10.6 10.4 9z"/></svg>';

  if (ZYCZENIA && naglowek) naglowek.insertAdjacentHTML("beforebegin",
    `<div class="swieta-pasek"><div class="kontener">${gw}<p>${esc(ZYCZENIA)}</p>${gw}</div></div>`);

  const tresc = document.querySelector("main");
  const strona = location.pathname.split("/").pop().replace(/\.html$/, "").replace(/^index$/, "");
  if (KOMUNIKAT && dzis <= KOMUNIKAT_DO && KOMUNIKAT_STRONY.includes(strona) && tresc) tresc.insertAdjacentHTML("afterbegin",
    `<div class="swieta-komunikat kontener" role="note"><div class="swieta-komunikat__karta">${gw}<p>${esc(KOMUNIKAT)}</p></div></div>`);

  /* Śnieżynki w nagłówku strony */
  const hero = document.querySelector(".hero");
  if (hero && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ILE = innerWidth < 700 ? 10 : 18;
    const warstwa = document.createElement("div");
    warstwa.className = "swieta-snieg"; warstwa.setAttribute("aria-hidden", "true");
    const platek = '<svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none">' +
      [0, 60, 120].map((k) => `<g transform="rotate(${k} 12 12)"><path d="M12 2v20M12 6l-2.5-2.5M12 6l2.5-2.5M12 18l-2.5 2.5M12 18l2.5 2.5"/></g>`).join("") + "</g></svg>";
    warstwa.innerHTML = Array.from({ length: ILE }, () => {
      const r = 8 + Math.random() * 10, czas = 14 + Math.random() * 14;
      return `<span style="left:${(Math.random() * 98).toFixed(1)}%;width:${r.toFixed(1)}px;height:${r.toFixed(1)}px;` +
        `animation-duration:${czas.toFixed(1)}s,${(czas / 3).toFixed(1)}s;animation-delay:-${(Math.random() * czas).toFixed(1)}s,0s;` +
        `opacity:${(.35 + Math.random() * .4).toFixed(2)}">${platek}</span>`;
    }).join("");
    hero.appendChild(warstwa);
  }
}
