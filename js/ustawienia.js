/*
  USTAWIENIA STRONY HIGHLINE
  ============================================================
  Ten plik to "panel" strony. Zmiany tutaj pojawiają się na
  WSZYSTKICH podstronach (menu, stopka, partnerzy, opinie, formularz).

  Zasady edycji:
  - tekst zawsze w cudzysłowie "..."
  - po każdej pozycji na liście przecinek
  - pusty cudzysłów "" = element się nie wyświetla
*/
window.HIGHLINE = {

  /* --- Dane firmy (stopka i Kontakt) --- */
  firma: {
    logo: "img/logo.png",              // pusty = logo tekstowe
    email: "office@highline.com.pl",
    telefon: "+48 733 135 033",        // pusty = nie pokazuj
    nip: "6772448092",
    nazwaPelna: "",                    // pełna nazwa z rejestru, np. "Highline sp. z o.o." – pusty = nie pokazuj
    adres: "ul. Wadowicka 8A, Kraków", // adres siedziby
    krs: "",                           // numer KRS (jeśli jest)
    regon: "",
    obszar: "Działamy na terenie całej Polski",
    haslo: "ADAPT LEARN GROW",
    opis: "Dofinansowania na szkolenia dla firm na terenie całej Polski.",
    politykaPrywatnosci: "polityka-prywatnosci.html",
  },

  /* --- Dokumenty w stopce (kolumna „DOKUMENTY”). Link może prowadzić do pliku w repo
     (np. "dokumenty/regulamin.pdf") albo na zewnątrz (Dropbox, Dysk Google). --- */
  dokumenty: [
    { nazwa: "Polityka Prywatności", link: "polityka-prywatnosci.html" },
    { nazwa: "Standardy Ochrony Małoletnich", link: "https://www.dropbox.com/scl/fi/makwpax2uttlofsvilpvp/STANDARDY-OCHRONY-MA-OLETNICH-SZKO-Y-J-ZYKOWEJ-HIGHLINE.docx?rlkey=qojn9vtlxkroo9k95orud64yv&st=h0q4myvn&dl=0" },
    { nazwa: "Regulamin Świadczenia Usług Edukacyjnych", link: "https://www.dropbox.com/scl/fi/fe718pac3i04lqdxhl31c/Regulamin-wiadczenia-us-ug-edukacyjnych-Highline-1.24.pdf?rlkey=pbn5yhun6cy2k9pv1b3m8crlr&st=6fz9x3r0&dl=0" },
    { nazwa: "Regulamin Usług Zdalnych", link: "https://www.dropbox.com/scl/fi/rl6bce7aqtckip81frf2j/Regulamin-us-ug-zdalnych-Highline.pdf?rlkey=tbyr0i8acs4l1dsyfxp9ogjx5&st=3lcgsrf9&dl=0" },
    { nazwa: "Kodeks Etyki Highline", link: "https://www.dropbox.com/scl/fi/l3kg504m6k6xxxxxur4vs/Kodeks-etyki-Highline.pdf?rlkey=0w3qrvurpj28bhzokaxtped7b&st=ruwtawgg&dl=0" },
  ],

  /* --- Social media (pusty adres = ikona się nie pokaże) --- */
  social: {
    Facebook: "",
    Instagram: "",
    LinkedIn: "",
  },

  /* --- Analityka: gdzie i na czym zatrzymują się klienci ---
     Microsoft Clarity (darmowe mapy cieplne i nagrania sesji).
     Wpisz identyfikator projektu z clarity.microsoft.com (np. "abc123xyz").
     To NIE jest hasło. Pusty = analityka wyłączona (baner cookies i tak się pokazuje,
     a kategoria „Statystyka” włączy Clarity dopiero, gdy wpiszesz tu ID). */
  analityka: {
    clarity: "",
  },

  /* --- Osoby pokazane przy formularzu kontaktowym ---
     zdjecie: plik w img/, pusty = inicjały */
  kontaktOsoby: [
    { imie: "Aleksandra Bacańska", rola: "Prezes", zdjecie: "img/zespol-aleksandra-bacanska.jpg" },
    { imie: "Weronika Białek", rola: "Dyrektor Operacyjna", zdjecie: "img/zespol-weronika-bialek.jpg" },
  ],

  /* --- Zespół (strona "O nas") ---
     email: własny adres osoby. Puste "" = przycisk "Napisz" wyśle wiadomość na adres firmy z imieniem osoby w temacie.
     zdjecie: plik w img/ (kwadrat, np. 640×640). Bez zdjęcia wpisz "img/zespol-avatar.svg".
     prezes: true = duża karta na górze, opis = opcjonalne zdanie pod imieniem (tylko w dużej karcie). */
  zespol: [
    { imie: "Aleksandra Bacańska", rola: "Prezes", zdjecie: "img/zespol-aleksandra-bacanska.jpg", email: "a.bacanska@highline.com.pl", prezes: true, opis: "" },
    { imie: "Weronika Białek", rola: "Dyrektor Operacyjna", zdjecie: "img/zespol-weronika-bialek.jpg", email: "w.bialek@highline.com.pl" },
    { imie: "Patrycja Nowak", rola: "Rozliczanie wniosków i szkoleń", zdjecie: "img/zespol-patrycja-nowak.jpg", email: "p.nowak@highline.com.pl" },
    { imie: "Jakub Adam", rola: "Koordynacja szkoleń i uzgadnianie harmonogramów", zdjecie: "img/zespol-jakub-adam.jpg", email: "j.adam@highline.com.pl" },
    { imie: "Weronika Pazera", rola: "Koordynacja dofinansowań oraz obsługa BUR", zdjecie: "img/zespol-weronika-pazera.jpg", email: "w.pazera@highline.com.pl" },
    { imie: "Patrycja Barwiołek", rola: "Przygotowywanie wniosków i wsparcie dokumentacyjne", zdjecie: "img/zespol-avatar.svg", email: "p.barwiolek@highline.com.pl" },
  ],

  /* --- Formularz kontaktowy ---
     Adres z Formspree (lub podobnej usługi), np. "https://formspree.io/f/abcdwxyz".
     To NIE jest hasło – można go trzymać w publicznym repo.
     Pusty = formularz otworzy program pocztowy z gotową wiadomością. */
  formularzAdres: "",

  /* --- Menu --- */
  menu: [
    { nazwa: "Home", plik: "index.html" },
    { nazwa: "O nas", plik: "o-nas.html" },
    { nazwa: "Dotacje na szkolenia", plik: "dotacje-na-szkolenia.html" },
    { nazwa: "Szkolenia", plik: "szkolenia.html" },
    { nazwa: "Dotacje inwestycyjne", plik: "dotacje-inwestycyjne.html" },
    { nazwa: "FAQ", plik: "faq.html" },
    { nazwa: "Kontakt", plik: "kontakt.html" },
  ],

  /* --- Partnerzy (logo: plik w folderze img/, pusty = sama nazwa)
     ciemneTlo: true = ciemnozielony kafelek (dla białych logotypów) --- */
  partnerzy: [
    { nazwa: "Altkom Akademia", logo: "img/partner-altkom-akademia.png" },
    { nazwa: "SellWise", logo: "img/partner-sellwise.png" },
    { nazwa: "HelloAutomate", logo: "img/partner-helloautomate.png" },
    { nazwa: "CampusAI", logo: "img/partner-campusai.png" },
    { nazwa: "Vesti", logo: "img/partner-vesti.png" },
    { nazwa: "Akademia ESG", logo: "img/partner-akademia-esg.png", ciemneTlo: true },   // białe logo → ciemny kafelek
    { nazwa: "Chandon Waller", logo: "img/partner-chandon-waller.png", ciemneTlo: true },
    { nazwa: "Komputronik", logo: "img/partner-komputronik.png" },
  ],

  /* --- Certyfikaty / wiarygodność --- */
  certyfikaty: [
    { nazwa: "Baza Usług Rozwojowych", opis: "Zweryfikuj nas w rejestrze PARP", logo: "img/cert-bur.png",
      link: "https://uslugirozwojowe.parp.gov.pl/wyszukiwarka/dostawca-uslug/podglad?id=159818" },
    { nazwa: "ISO 9001", opis: "System zarządzania jakością", logo: "img/cert-iso-9001.png", link: "" },
    { nazwa: "LanguageCert", opis: "Certyfikacja językowa", logo: "img/cert-languagecert.png", link: "" },
    { nazwa: "Orły Edukacji", opis: "Wyróżnienie", logo: "img/cert-orly-edukacji.png", link: "" },
  ],

  /* --- Opinie klientów ---
     pokaz: false = opinia ukryta (np. czekamy na zgodę autora).
     Długie opinie są automatycznie skracane z przyciskiem "Czytaj całą opinię". */
  opinie: [
    {
      tekst: "Bardzo udana współpraca. Olbrzymia wiedza, świetny kontakt i szybkie reagowanie. Dzięki paniom z HL cały proces dofinansowania przebiegł bezproblemowo, byliśmy prowadzeni za rękę przez cały proces. Polecam!",
      osoba: "Marek Szymański", firma: "Firma Top Team TT", pokaz: true,
    },
    {
      tekst: "Z pełnym przekonaniem polecam firmę Highline w zakresie pozyskiwania funduszy unijnych oraz kompleksowego wsparcia przy realizacji projektów szkoleniowych. Firma jest bardzo dobrze przygotowana merytorycznie, a cały proces współpracy przebiega sprawnie, profesjonalnie i w przyjaznej atmosferze. Na każdym etapie można liczyć na szybki kontakt, fachowe doradztwo oraz realną pomoc w doborze najlepszych rozwiązań. Szczególnie doceniam zaangażowanie zespołu, indywidualne podejście do klienta oraz skuteczność w pozyskiwaniu środków na szkolenia. Zdecydowanie polecam współpracę, zwłaszcza w zakresie szkoleń językowych i wsparcia w uzyskaniu dofinansowania unijnego. Profesjonalizm, doświadczenie i wysoki poziom obsługi sprawiają, że jest to firma godna zaufania. 5/5 :)!",
      osoba: "Justyna Karamon", firma: "Firma Plastex", pokaz: true,
    },
    {
      tekst: "Skorzystaliśmy z dotacji na szkolenia dla pracowników i cały proces został przeprowadzony bardzo sprawnie oraz profesjonalnie. Kontakt z zespołem był szybki i konkretny, a same szkolenia stały na wysokim poziomie merytorycznym. Pracownicy byli bardzo zadowoleni zarówno z organizacji, jak i jakości przekazanej wiedzy. Zdecydowanie polecam współpracę z Highline!",
      osoba: "Tomasz Kruk", firma: "Firma Icar", pokaz: false,   // czekamy na zgodę mailową
    },
  ],

  /* --- Kategorie i tematy szkoleń ---
     id: krótka nazwa do linków (bez polskich znaków)
     ikona: jezykowe | sprzedazowe | ai | komunikacja | excel | zarzadzanie | marketing | hr
     tematy: lista tematów pokazana po kliknięciu "Zobacz szkolenia"
     flagi (tylko języki): pl, gb, de, es, it, fr, ua */
  szkolenia: [
    { id: "jezykowe", nazwa: "Językowe", ikona: "jezykowe",
      tematy: [
        "Kursy grupowe w firmie – cele kursu ustalone indywidualnie",
        "Programy premium – szybka nauka",
      ],
      flagi: ["gb", "de", "es", "it", "fr", "ua", "pl"] },
    { id: "sprzedazowe", nazwa: "Sprzedażowe", ikona: "sprzedazowe",
      tematy: [
        "Mistrz sprzedaży i autoprezentacji",
        "Komunikacja w sprzedaży B2B i B2C",
        "Negocjacje",
        "Obsługa Klienta (telefon, mail, spotkanie)",
        "Szkolenia premium z SellWise",
      ] },
    { id: "ai", nazwa: "AI i automatyzacje", ikona: "ai",
      tematy: [
        "Narzędzia do automatyzacji z AI – automatyzacja powtarzalnych procesów pracy",
        "Analiza, projektowanie i architektura IT",
        "Cyberbezpieczeństwo",
      ] },
    { id: "komunikacja", nazwa: "Komunikacja", ikona: "komunikacja",
      tematy: [
        "Komunikacja, która działa",
        "Od komunikacji do współpracy",
        "Zarządzanie czasem – odzyskaj swój czas",
        "Stres pod kontrolą",
        "Jedna firma vs indywidualne działy",
        "Wystąpienia publiczne",
        "Negocjacje",
      ] },
    { id: "excel", nazwa: "Excel", ikona: "excel", tematy: [] },
    { id: "zarzadzanie", nazwa: "Zarządzanie", ikona: "zarzadzanie",
      tematy: [
        "Zarządzanie zespołem",
        "Budowanie autorytetu i przywództwa w zespole",
        "Przywództwo w zmianie – wzmacnianie zwinności i odporności w obliczu zmian",
        "Zarządzanie zmianą",
        "Rozmowy, które działają – pewność siebie, decyzje i komunikacja pod presją",
        "Egzekwowanie",
        "Przeciwdziałanie mobbingowi i dyskryminacji – jak się przygotować na zmiany w prawie",
      ] },
    { id: "marketing", nazwa: "Marketing", ikona: "marketing",
      tematy: [
        "Social Media",
        "Strategie rozwoju e-sklepu",
      ] },
    { id: "hr", nazwa: "HR", ikona: "hr", tematy: [] },
  ],
};
