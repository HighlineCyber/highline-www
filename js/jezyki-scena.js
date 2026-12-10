/*
  SCENA W NAGŁÓWKU STRONY „KURSY JĘZYKOWE”: AUTKO PRZEZ MIASTA EUROPY
  ---------------------------------------------------------------------
  Autko z dwiema osobami wjeżdża do miasta, zatrzymuje się przy zabytku i pasażerowie
  zamieniają kilka słów w miejscowym języku (pod spodem tłumaczenie na polski).
  Potem odjeżdża, a całe tło – niebo, zabudowa, drzewa, zabytek – zmienia się na kolejne miasto.

  Miasta, zdania i tłumaczenia zmieniasz w tablicy MIASTA poniżej.
  Wygląd miast to proste sylwetki SVG (funkcje w obiekcie TLA).
*/
{
  const MIASTA = [
    { kod: "en", miasto: "London", tlo: "londyn", niebo: "#DDE5E4",
      pytanie: ["Is it far to the London Eye?", "Daleko do London Eye?"],
      odpowiedz: ["Five minutes – look, there it is!", "Pięć minut – patrz, już widać!"] },
    { kod: "fr", miasto: "Paris", tlo: "paryz", niebo: "#F2E2DC",
      pytanie: ["On prend un café ?", "Skoczymy na kawę?"],
      odpowiedz: ["Avec plaisir ! Je connais un endroit génial.", "Chętnie! Znam świetne miejsce."] },
    { kod: "de", miasto: "Berlin", tlo: "berlin", niebo: "#E3E8E1",
      pytanie: ["Wann beginnt das Meeting?", "Kiedy zaczyna się spotkanie?"],
      odpowiedz: ["Um zehn – wir sind pünktlich!", "O dziesiątej – zdążymy!"] },
    { kod: "it", miasto: "Roma", tlo: "rzym", niebo: "#F5E2C2",
      pytanie: ["Dove mangiamo stasera?", "Gdzie jemy dziś wieczorem?"],
      odpowiedz: ["In una pizzeria vicino al Colosseo!", "W pizzerii przy Koloseum!"] },
    { kod: "es", miasto: "Barcelona", tlo: "barcelona", niebo: "#F6E7C4", slonce: true,
      pytanie: ["¿Vamos a la playa después?", "Idziemy potem na plażę?"],
      odpowiedz: ["¡Claro que sí! Hace un día precioso.", "Jasne! Piękny dzień."] },
  ];

  const ruch = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const W = 1600, H = 320, Z = 262;                          /* współrzędne sceny (viewBox), Z = poziom chodnika */

  const FLAGI = {
    en: '<rect width="60" height="40" fill="#012169"/><path d="M0 0 60 40M60 0 0 40" stroke="#fff" stroke-width="8"/><path d="M0 0 60 40M60 0 0 40" stroke="#C8102E" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="12"/><path d="M30 0v40M0 20h60" stroke="#C8102E" stroke-width="7"/>',
    de: '<rect width="60" height="14" fill="#000"/><rect y="13.3" width="60" height="13.4" fill="#DD0000"/><rect y="26.7" width="60" height="13.3" fill="#FFCE00"/>',
    fr: '<rect width="20" height="40" fill="#0055A4"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#EF4135"/>',
    es: '<rect width="60" height="40" fill="#AA151B"/><rect y="10" width="60" height="20" fill="#F1BF00"/>',
    it: '<rect width="20" height="40" fill="#009246"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#CE2B37"/>',
  };
  const flaga = (kod) => `<svg class="jflaga" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${FLAGI[kod]}</svg>`;

  /* ---------- pomocnicze: powtarzalne „losowe” kształty ---------- */
  const losowy = (z) => () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  const rzad = (los, szer, wys, rysuj) => { let x = -30, s = ""; while (x < W + 30) { const w = szer[0] + los() * (szer[1] - szer[0]), h = wys[0] + los() * (wys[1] - wys[0]); s += rysuj(x, w, h, los); x += w + 3 + los() * 8; } return s; };
  const okienka = (x, w, h, krokX, krokY, ow, oh, od = 14) => { let s = ""; for (let y = Z - h + od; y < Z - 22; y += krokY) for (let xx = x + 8; xx < x + w - ow - 6; xx += krokX) s += `<rect class="o" x="${xx.toFixed(0)}" y="${y.toFixed(0)}" width="${ow}" height="${oh}" rx="1"/>`; return s; };
  const drzewo = (x, r) => `<g class="d" transform="translate(${x} ${Z})"><rect x="-2.5" y="-${r + 14}" width="5" height="${r + 14}" class="pien"/><circle cy="-${r + 18}" r="${r}"/></g>`;
  const latarnia = (x) => `<g class="lat" transform="translate(${x} ${Z})"><rect x="-1.5" y="-62" width="3" height="62"/><path d="M-7-62h14l-3-8h-8z"/></g>`;
  const cyprys = (x, h) => `<g class="d" transform="translate(${x} ${Z})"><path d="M0-${h}c8 14 10 ${h * .55} 7 ${h - 6}H-7c-3-${h * .45}-1-${h * .7} 7-${h - 6}z"/></g>`;
  const pinia = (x, h, r) => `<g class="d" transform="translate(${x} ${Z})"><path d="M-2 0l1-${h}h3l1 ${h}z" class="pien"/><path d="M-${r} -${h - 2}c6-18 ${r - 6}-24 ${r}-16 ${r - 6}-8 ${r * 2 - 6} 0 ${r} 16-${r * .6} 8-${r * 1.4} 8-${r * 2} 0z"/></g>`;
  const palma = (x, h) => `<g class="d" transform="translate(${x} ${Z})"><path d="M0 0c2-${h * .4} 6-${h * .75} 14-${h}" class="pien-palmy"/><g transform="translate(14 -${h})"><path d="M0 0c-20-14-44-10-56 4 18-6 36-2 56-4zm0 0c18-16 44-14 56 0-18-6-38-4-56 0zm0 0c-6-20-26-30-40-28 16 6 30 16 40 28zm0 0c8-18 28-26 42-22-16 4-30 12-42 22zm0 0c-14 4-26 18-28 30 8-12 18-20 28-30z"/></g></g>`;

  /* ---------- tła miast: dalsza zabudowa (.dal), bliższa (.bl), zabytek (.zab), roślinność ---------- */
  const TLA = {
    londyn: () => {
      const los = losowy(5);
      const domy = rzad(los, [52, 72], [72, 104], (x, w, h) =>
        `<rect class="bl" x="${x}" y="${Z - h}" width="${w}" height="${h}"/><path class="bl" d="M${x - 2} ${Z - h}l${w / 2 + 2} -20l${w / 2 + 2} 20z"/><rect class="bl" x="${x + w * .7}" y="${Z - h - 22}" width="8" height="16"/>${okienka(x, w, h, 18, 24, 8, 12)}`);
      const dal = rzad(losowy(9), [70, 140], [120, 190], (x, w, h) => `<rect class="dal" x="${x}" y="${Z - h}" width="${w}" height="${h}" rx="2"/>`);
      return `<g>${dal}</g>
        <g>${domy}</g>
        <g class="zab"><circle cx="330" cy="140" r="98" class="kolo"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, x = 330 + 98 * Math.cos(a), y = 140 + 98 * Math.sin(a); return `<path class="szprycha" d="M330 140L${x.toFixed(1)} ${y.toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"/>`; }).join("")}<circle cx="330" cy="140" r="9"/><path d="M330 140l-40 ${Z - 140}h10l30-96 30 96h10z"/></g>
        <g class="zab"><rect x="1040" y="70" width="46" height="${Z - 70}"/><rect x="1034" y="130" width="58" height="10"/><path d="M1036 70h54l-27-40z"/><rect x="1060" y="4" width="6" height="30"/><circle cx="1063" cy="98" r="15" class="tarcza"/><path class="wskazowki" d="M1063 98v-9M1063 98l7 3"/></g>
        <g class="bl2"><rect x="560" y="${Z - 54}" width="26" height="54" rx="3" class="budka"/><rect x="564" y="${Z - 46}" width="18" height="26" class="o"/></g>
        ${[150, 470, 760, 1220, 1420].map((x, i) => drzewo(x, 20 + (i % 2) * 6)).join("")}`;
    },
    paryz: () => {
      const los = losowy(21);
      const kam = rzad(los, [96, 130], [118, 150], (x, w, h) =>
        `<rect class="bl" x="${x}" y="${Z - h}" width="${w}" height="${h}"/><path class="bl" d="M${x - 3} ${Z - h}l10 -24h${w - 14}l10 24z"/>${[.25, .55].map((f) => `<rect class="o" x="${(x + w * f).toFixed(0)}" y="${Z - h - 18}" width="10" height="12" rx="5"/>`).join("")}${okienka(x, w, h, 20, 28, 9, 16, 16)}<rect class="balk" x="${x + 4}" y="${Z - h + 46}" width="${w - 8}" height="3"/>`);
      const dal = rzad(losowy(3), [80, 120], [140, 175], (x, w, h) => `<rect class="dal" x="${x}" y="${Z - h}" width="${w}" height="${h}"/>`);
      return `<g>${dal}</g>
        <g>${kam}</g>
        <g class="zab"><path d="M1012 ${Z}c22-40 38-86 46-140l4-62 3-46 3 46 4 62c8 54 24 100 46 140h-26c-8-18-18-30-27-30s-19 12-27 30z"/><rect x="1036" y="182" width="64" height="9" rx="2"/><rect x="1049" y="118" width="38" height="7" rx="2"/><rect x="1060" y="60" width="16" height="6" rx="2"/></g>
        ${[180, 420, 700, 1260, 1460].map((x) => latarnia(x)).join("")}
        ${[300, 560, 1340].map((x) => drzewo(x, 18)).join("")}`;
    },
    berlin: () => {
      const los = losowy(33);
      const bloki = rzad(los, [70, 150], [70, 150], (x, w, h) =>
        `<rect class="bl" x="${x}" y="${Z - h}" width="${w}" height="${h}"/>${Array.from({ length: Math.floor((h - 20) / 16) }, (_, i) => `<rect class="o" x="${x + 6}" y="${Z - h + 12 + i * 16}" width="${w - 12}" height="6" rx="1"/>`).join("")}`);
      const dal = rzad(losowy(8), [60, 110], [150, 200], (x, w, h) => `<rect class="dal" x="${x}" y="${Z - h}" width="${w}" height="${h}"/>`);
      return `<g>${dal}</g>
        <g>${bloki}</g>
        <g class="zab"><rect x="356" y="76" width="10" height="${Z - 76}"/><circle cx="361" cy="72" r="22"/><rect x="359" y="0" width="5" height="52"/><rect x="351" y="94" width="20" height="7"/></g>
        <g class="zab"><rect x="960" y="150" width="210" height="16"/><rect x="952" y="166" width="226" height="8"/><path d="M998 150h134l-14-16h-106z"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${966 + i * 37}" y="174" width="12" height="${Z - 174}"/>`).join("")}<path d="M1049 134v-14h8l8-12 8 12h8v14z"/></g>
        ${[200, 520, 820, 1300, 1480].map((x, i) => drzewo(x, 18 + (i % 3) * 4)).join("")}`;
    },
    rzym: () => {
      const los = losowy(44);
      const domy = rzad(los, [60, 110], [56, 96], (x, w, h) =>
        `<rect class="bl" x="${x}" y="${Z - h}" width="${w}" height="${h}"/><path class="dach" d="M${x - 4} ${Z - h}l${w / 2 + 4} -12l${w / 2 + 4} 12z"/>${okienka(x, w, h, 22, 26, 9, 14)}`);
      const wzgorza = `<path class="dal" d="M0 ${Z - 60}c140-60 260-70 400-30s240 10 380-20 300-30 420 10 260 20 400-10V${Z}H0z"/>`;
      return wzgorza + `
        <g>${domy}</g>
        <g class="zab"><path d="M920 ${Z}V156c60-14 200-14 260 0v52c-16-2-22-14-34-20-10 18-18 6-26 22v52z"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${936 + i * 26}" y="226" width="14" height="${Z - 226}" rx="7" class="luk"/><rect x="${936 + i * 26}" y="186" width="14" height="28" rx="7" class="luk"/>`).join("")}${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${936 + i * 26}" y="162" width="12" height="16" rx="6" class="luk"/>`).join("")}</g>
        ${pinia(260, 120, 64)}${pinia(700, 104, 52)}${pinia(1330, 126, 70)}
        ${[120, 470, 560, 1220, 1470].map((x, i) => cyprys(x, 70 + (i % 2) * 22)).join("")}`;
    },
    barcelona: () => {
      const los = losowy(55);
      const fale = Array.from({ length: 9 }, (_, i) => `<path class="fala" d="M${i * 190 - 40} ${206 + (i % 3) * 12}q14-6 28 0t28 0"/>`).join("");
      const miasteczko = rzad(los, [30, 60], [14, 34], (x, w, h) => `<rect class="dal" x="${x}" y="${190 - h}" width="${w}" height="${h}"/>`);
      return `<path class="dal wzg" d="M0 172c120-30 220-46 340-30s200 18 320 0 260-30 420-8 300 20 520-6V196H0z"/>
        <g>${miasteczko}</g>
        <g class="zab" transform="translate(1000 190) scale(.55) translate(-900 -262)">${[[836, 120], [862, 70], [890, 40], [918, 76], [944, 118], [970, 150]].map(([x, y]) => `<path d="M${x - 11} 262V${y + 30}C${x - 11} ${y} ${x - 4} ${y - 8} ${x} ${y - 14}C${x + 4} ${y - 8} ${x + 11} ${y} ${x + 11} ${y + 30}V262z"/><circle cx="${x}" cy="${y - 20}" r="5"/>`).join("")}<rect x="820" y="200" width="168" height="62"/></g>
        <rect class="morze" x="0" y="190" width="${W}" height="${Z - 190 - 14}"/>${fale}
        <g class="zaglowka"><path d="M0 0h46l-8 10H6z"/><path d="M22-4V-46L44-6z" class="zagiel"/><path d="M20-4V-34L4-6z" class="zagiel"/></g>
        <rect class="piasek" x="0" y="${Z - 14}" width="${W}" height="14"/>
        ${[140, 380, 620, 1180, 1400].map((x, i) => palma(x, 100 + (i % 2) * 24)).join("")}
        <g class="parasol" transform="translate(860 ${Z - 2})"><path d="M0 0V-42"/><path d="M-30-40q30-24 60 0z" class="czasza"/></g>`;
    },
  };

  /* ---------- autko (widok z boku, jedzie w prawo: długa maska z przodu, reflektor, czerwone światło z tyłu) ---------- */
  const AUTO = `
    <svg class="jauto__svg" viewBox="0 0 240 112" aria-hidden="true">
      <g class="jauto__spaliny"><circle cx="-4" cy="88" r="5"/><circle cx="-16" cy="84" r="7"/><circle cx="-31" cy="80" r="9"/></g>
      <g class="jauto__nadwozie">
        <path class="jauto__karoseria" d="M8 86V66c0-6 4-10 10-10h20l18-32c2-4 6-6 10-6h62c5 0 9 2 12 5l28 32 46 6c10 1 18 8 18 18v7c0 5-4 8-8 8H16c-5 0-8-3-8-8z"/>
        <path class="jauto__szyba" d="M48 56l16-29c1-2 3-3 5-3h27v32z"/>
        <path class="jauto__szyba" d="M102 24h24c3 0 6 1 8 3l25 29h-57z"/>
        <path class="jauto__slupek" d="M96 22h6v35h-6z"/>
        <circle class="jauto__wlosy jauto__wlosy--ona" cx="73.6" cy="30.4" r="4.3"/><path class="jauto__wlosy jauto__wlosy--ona" d="M74 33c-1.6 3.6-1.4 7.6.6 10.8l3.2-.6c-1.4-2.6-1.6-5.6-.8-8.6z"/>
        <circle class="jauto__twarz" cx="81" cy="37.6" r="6.6"/><path class="jauto__wlosy jauto__wlosy--ona" d="M74.3 37.4c-.3-5.6 2.9-8.9 6.9-8.9 3.7 0 6.5 2.6 6.9 6.3-2.7-.3-5.5-1.3-7.5-3.1-1.2 2.6-3.4 4.6-6.3 5.7z"/>
        <path class="jauto__ubranie" d="M69 56c0-8 5-12 12-12s11 4 11 12z"/>
        <circle class="jauto__twarz" cx="124" cy="37.4" r="7"/><path class="jauto__wlosy" d="M116.9 36.6c-.4-5.4 3-8.8 7.4-8.8 4.2 0 7.2 2.8 7.4 6.8-3.4-1.8-8-2-12-.4-.8.6-1.8 1.6-2.8 2.4z"/>
        <path class="jauto__ubranie jauto__ubranie--kierowca" d="M112 56c0-8 5-12 12-12s12 4 12 12z"/>
        <path class="jauto__kierownica" d="M138 50l8-9" />
        <rect class="jauto__listwa" x="12" y="70" width="216" height="4" rx="2"/>
        <rect class="jauto__klamka" x="104" y="62" width="11" height="3" rx="1.5"/>
        <path class="jauto__lusterko" d="M160 52h9l-2 6h-7z"/>
        <path class="jauto__lampa" d="M222 64c6 1 9 4 10 9h-10z"/>
        <path class="jauto__kierunek" d="M228 76h5v5h-5z"/>
        <path class="jauto__tyl" d="M8 62h6v10H8z"/>
        <path class="jauto__zderzak" d="M4 84h12v6H4zM224 84h14v6h-14z"/>
      </g>
      <g class="jauto__kolo" style="transform-origin:54px 92px"><circle cx="54" cy="92" r="18"/><circle class="jauto__felga" cx="54" cy="92" r="8.5"/><path class="jauto__szprychy" d="M54 83.5v17M45.5 92h17"/></g>
      <g class="jauto__kolo" style="transform-origin:190px 92px"><circle cx="190" cy="92" r="18"/><circle class="jauto__felga" cx="190" cy="92" r="8.5"/><path class="jauto__szprychy" d="M190 83.5v17M181.5 92h17"/></g>
    </svg>
    <span class="jauto__dymek jauto__dymek--a" aria-hidden="true"></span>
    <span class="jauto__dymek jauto__dymek--b" aria-hidden="true"></span>`;

  const scena = (el) => {
    el.innerHTML = `
      <div class="jmiasto" role="img" aria-label="Animacja: autko z pasażerami jedzie przez miasta Europy, a oni rozmawiają w języku danego kraju">
        <span class="jmiasto__niebo"></span><span class="jmiasto__slonce"></span>
        <span class="jmiasto__chmura jmiasto__chmura--a"></span><span class="jmiasto__chmura jmiasto__chmura--b"></span><span class="jmiasto__chmura jmiasto__chmura--c"></span>
        <svg class="jmiasto__tlo" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <g class="jmiasto__warstwy"></g>
          <rect class="jmiasto__chodnik" x="0" y="${Z}" width="${W}" height="8"/>
          <rect class="jmiasto__jezdnia" x="0" y="${Z + 8}" width="${W}" height="${H - Z - 8}"/>
          <path class="jmiasto__pasy" d="M0 ${Z + 32}H${W}"/>
        </svg>
        <div class="jmiasto__znak" aria-hidden="true"><span class="jmiasto__tablica"></span></div>
        <div class="jauto">${AUTO}</div>
        <p class="ukryte jmiasto__opis" aria-live="polite"></p>
      </div>`;

    const box = el.querySelector(".jmiasto"), auto = el.querySelector(".jauto"), warstwy = el.querySelector(".jmiasto__warstwy");
    const tablica = el.querySelector(".jmiasto__tablica"), opis = el.querySelector(".jmiasto__opis");
    const [dA, dB] = el.querySelectorAll(".jauto__dymek");
    /* skala tła (viewBox przycięty do szerokości) – żeby autko i tabliczka stały na jezdni */
    const skaluj = () => box.style.setProperty("--s", Math.max(box.clientWidth / W, box.clientHeight / H).toFixed(3));
    skaluj(); addEventListener("resize", skaluj);

    let i = 0, widac = true, stop = false;
    const czekaj = (ms) => new Promise((ok) => { let uplyw = 0, ost = null; const krok = (t) => { if (stop) return; if (ost !== null && widac && !document.hidden) uplyw += t - ost; ost = t; uplyw >= ms ? ok() : requestAnimationFrame(krok); }; requestAnimationFrame(krok); });
    const jedz = (z, doX, ms, ease) => new Promise((ok) => {
      auto.classList.add("jedzie"); let uplyw = 0, ost = null;
      const krok = (t) => {
        if (stop) return;
        if (ost !== null && widac && !document.hidden) uplyw += t - ost;
        ost = t;
        const k = Math.min(1, uplyw / ms);
        auto.style.setProperty("--x", (z + (doX - z) * ease(k)).toFixed(1) + "px");
        k < 1 ? requestAnimationFrame(krok) : (auto.classList.remove("jedzie"), ok());
      };
      requestAnimationFrame(krok);
    });
    const dymek = (d, [tekst, pl], kod) => {
      d.innerHTML = `${kod ? flaga(kod) : ""}<span><b>${esc(tekst)}</b><small>${esc(pl)}</small></span>`;
      /* dymek nie może wyjść poza ekran (wąskie telefony): mierzymy go w docelowym rozmiarze */
      d.classList.add("mierz"); d.style.setProperty("--dx", "0px");
      const r = d.getBoundingClientRect(), rb = box.getBoundingClientRect();
      const dx = Math.min(0, rb.right - 12 - r.right) || Math.max(0, rb.left + 12 - r.left);
      d.style.setProperty("--dx", dx.toFixed(0) + "px");
      d.classList.remove("mierz"); void d.offsetWidth;
      d.classList.add("widac");
    };
    /* nowe miasto: nowa warstwa wjeżdża przez przenikanie, stara znika */
    const ustawMiasto = (m, odRazu) => {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", `jmiasto__scenka jmiasto__scenka--${m.tlo}${odRazu ? " jest" : ""}`);
      g.innerHTML = TLA[m.tlo]();
      warstwy.append(g);
      requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add("jest")));
      [...warstwy.children].slice(0, -1).forEach((s) => { s.classList.remove("jest"); setTimeout(() => s.remove(), 900); });
      box.style.setProperty("--niebo", m.niebo);
      box.classList.toggle("slonecznie", !!m.slonce);
      tablica.innerHTML = `${flaga(m.kod)}<b>${esc(m.miasto)}</b>`;
      document.dispatchEvent(new CustomEvent("hl:jezyk", { detail: m.kod }));   /* kod w przycisku „Kursy językowe” = język miasta */
      opis.textContent = `${m.miasto}: „${m.pytanie[0]}” – „${m.odpowiedz[0]}”`;
    };

    const petla = async () => {
      while (!stop) {
        const m = MIASTA[i % MIASTA.length], szer = box.clientWidth, a = auto.offsetWidth;
        ustawMiasto(m, i === 0); box.classList.remove("zmiana");
        const start = -a - 50, cel = Math.max(szer * .5 - a * .62, 8), koniec = szer + 60;
        auto.style.setProperty("--x", start + "px");
        await czekaj(500);
        await jedz(start, cel, 2600, (k) => 1 - (1 - k) ** 3);
        await czekaj(250); dymek(dA, m.pytanie, m.kod);
        await czekaj(1900); dymek(dB, m.odpowiedz);
        await czekaj(2900);
        dA.classList.remove("widac"); dB.classList.remove("widac");
        await czekaj(300);
        await jedz(cel, koniec, 2000, (k) => k * k * k);
        box.classList.add("zmiana");
        i++;
      }
    };

    if (!ruch) {                                    /* bez animacji: autko stoi, widać jedną rozmowę */
      const m = MIASTA[0]; ustawMiasto(m, true);
      requestAnimationFrame(() => { auto.style.setProperty("--x", Math.max(box.clientWidth * .5 - auto.offsetWidth * .62, 8) + "px"); dymek(dA, m.pytanie, m.kod); dymek(dB, m.odpowiedz); });
      return;
    }
    if ("IntersectionObserver" in window) new IntersectionObserver((w) => { widac = w[0].isIntersecting; }).observe(box);
    petla();
  };

  const el = document.querySelector('[data-blok="jezyki-scena"]');
  if (el) scena(el);
}
