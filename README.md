# Strona Highline (highline.com.pl)

Strona firmowa Highline – zwykłe pliki HTML, CSS i JavaScript, bez kreatora i bez abonamentu.
Publikowana przez **GitHub Pages**: każda zapisana zmiana w tym repozytorium po ok. 1 minucie jest na stronie.

## Jak zmienić treść (bez programowania)

1. Otwórz odpowiedni plik w repozytorium na github.com.
2. Kliknij ikonę ołówka (**Edit this file**).
3. Zmień tekst – **tylko to, co jest między znacznikami**, np. `<p>`tu zmieniasz`</p>`.
4. Kliknij **Commit changes…** → **Commit changes**.
5. Po minucie odśwież stronę (czasem trzeba Ctrl+F5 / Cmd+Shift+R).

Jeśli coś się zepsuje: w zakładce **History** pliku można zobaczyć i przywrócić poprzednią wersję.

## Gdzie co jest

| Co chcesz zmienić | Plik |
|---|---|
| E-mail, telefon, NIP, social media, logo, adres formularza | `js/ustawienia.js` |
| Menu, partnerzy, certyfikaty, opinie klientów | `js/ustawienia.js` |
| Kategorie i tematy szkoleń (rozwijane listy) | `js/ustawienia.js` → `szkolenia` |
| Osoby i zdjęcia przy formularzu | `js/ustawienia.js` → `kontaktOsoby` |
| Zespół na stronie „O nas” (zdjęcia, role, e-maile) | `js/ustawienia.js` → `zespol` |
| Analityka (Microsoft Clarity) | `js/ustawienia.js` → `analityka` |
| Nabory: województwa, ogólnopolskie, sektorowe (slider) – z nich korzysta też **mapa i kalkulator** | `js/nabory.js` |
| Nadchodzące nabory (żółte karty z odliczaniem, żółte województwo na mapie) | `js/nabory.js` → `start: "DD.MM.RRRR"` albo np. `start: "luty 2027"` |
| Dotacje inwestycyjne (slider) | `js/nabory.js` → `DOTACJE_INWESTYCYJNE` |
| Strona główna | `index.html` |
| O nas, zespół | `o-nas.html` |
| Szkolenia | `szkolenia.html` |
| Dotacje inwestycyjne | `dotacje-inwestycyjne.html` |
| FAQ (pytania i odpowiedzi) | `faq.html` |
| Kontakt | `kontakt.html` |
| Kolory, fonty, odstępy | `css/style.css` (zmienne na samej górze pliku) |
| Zdjęcia, logotypy | folder `img/` |

## Mapa, kalkulator i efekty

- **Mapa naborów** i **kalkulator** same czytają dane z `js/nabory.js` – wystarczy zaktualizować tam teksty
  (np. „Do 100 000 PLN”, „Od 50% do 80%”, „MŚP i duże przedsiębiorstwa”). Liczby są odczytywane z tekstu.
- Kalkulator liczy: budżet × najwyższy % dofinansowania, ale nie więcej niż limit kwoty. Firma od 250 osób
  traktowana jest jako duża – widzi tylko nabory, w których „Dla kogo” zawiera „duże”.
- Nabór z datą `start` w przyszłości sam trafia do sekcji **Nadchodzące nabory**, a w dniu startu przechodzi do zwykłych naborów.
  Pozycje z `przyklad: true` to tylko przykłady (czerwona etykieta „Przykład”) – podmień je albo usuń przed publikacją.
- Kalkulator ma suwaki i pola do wpisania (liczba pracowników, budżet) – można wpisać też wartości większe niż zakres suwaka.
- Wyróżnione słowo w tytule (elegancka kursywa) to `<em>słowo</em>`, a z przechodzącym co kilka sekund złotym błyskiem: `<em class="blysk">słowo</em>`.
  Błysku używamy oszczędnie – najwyżej przy jednym, dwóch tytułach na stronie.
- Tło nagłówka strony głównej (zmierzch, faktura papieru, płatki złota, które da się zdmuchnąć) jest w `js/tlo.js`.
- Efekty (poświata pod kursorem, linia procesu, liczniki, pasek partnerów) są w `js/efekty.js`.
  Wszystkie ruchome efekty wyłączają się automatycznie u osób z włączonym „ograniczeniem ruchu” w systemie.

## Wyszukiwarki i udostępnianie

- Każda podstrona ma tytuł i opis (`<title>` i `<meta name="description">` na górze pliku) – to one pokazują się w Google.
- Obrazek przy udostępnianiu linku (Facebook, LinkedIn, Messenger): `img/og.jpg` (1200×630).
- `sitemap.xml` i `robots.txt` pomagają Google znaleźć wszystkie podstrony – przy nowej podstronie dopisz ją do `sitemap.xml`.
- `404.html` – strona „nie ma takiej strony”, GitHub Pages pokazuje ją sam.
- Dane firmy w stopce (pełna nazwa, adres, KRS, REGON) uzupełnisz w `js/ustawienia.js` → `firma` – puste pola się nie pokazują.

## Zdjęcia i logotypy

1. W folderze `img/` kliknij **Add file → Upload files** i wgraj plik.
   Nazwy plików: małe litery, bez polskich znaków i spacji, np. `logo.png`, `partner-komputronik.png`, `zespol-aleksandra.jpg`.
2. Wpisz ścieżkę tam, gdzie ma się pokazać, np. w `js/ustawienia.js`: `logo: "img/logo.png"`.
3. Zespół (strona „O nas”) edytujesz w `js/ustawienia.js` → `zespol`: imię, rola, zdjęcie i e-mail każdej osoby.
   Gdy `email` jest pusty, przycisk „Napisz wiadomość” wysyła maila na adres firmy z imieniem osoby w temacie.
   Osoba bez zdjęcia: wpisz `zdjecie: "img/zespol-avatar.svg"` (neutralny awatar, jak u Patrycji Barwiołek).

Zdjęcia najlepiej zmniejszyć przed wgraniem (do ok. 1600 px szerokości, do 300 KB).

## Formularz kontaktowy

GitHub Pages nie wysyła e-maili sam. Są dwie opcje:

- **Bez konfiguracji** (domyślnie): po kliknięciu „Wyślij” otwiera się program pocztowy z gotową wiadomością do `office@highline.com.pl`.
- **Formspree** (zalecane): załóż darmowe konto na formspree.io, utwórz formularz, skopiuj jego adres
  (np. `https://formspree.io/f/abcdwxyz`) i wklej w `js/ustawienia.js` → `formularzAdres`.
  Ten adres nie jest hasłem – może być w publicznym repozytorium.

## Analityka – gdzie zatrzymują się klienci

Strona ma przygotowane Microsoft Clarity (darmowe mapy cieplne, nagrania sesji, statystyki).
1. Załóż projekt na clarity.microsoft.com (adres strony: highline.com.pl).
2. Skopiuj identyfikator projektu (Settings → Overview → Project ID).
3. Wklej go w `js/ustawienia.js` → `analityka.clarity`.

Od tej chwili odwiedzający zobaczą baner cookies, a Clarity włączy się tylko po kliknięciu „Akceptuję”.
Wysłane formularze są widoczne w Clarity jako zdarzenie `formularz_wyslany`.
Warto dopisać Microsoft Clarity do polityki prywatności.

## Bezpieczeństwo

Repozytorium jest **publiczne**. Nigdy nie wpisuj tu haseł, kluczy API, tokenów ani danych osobowych klientów.

## Domena highline.com.pl (jednorazowo)

1. Repozytorium → **Settings → Pages**: Source = *Deploy from a branch*, gałąź `main`, folder `/ (root)`.
2. W **Custom domain** wpisz `www.highline.com.pl` i zapisz (GitHub sam doda plik `CNAME`).
3. W panelu DNS domeny ustaw **tylko**:
   - `www` → CNAME → `<nazwa-organizacji>.github.io`
   - `@` → A → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `@` → AAAA → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
4. **Nie ruszaj** rekordów MX, TXT (SPF), DKIM ani DMARC – od nich zależy poczta w Google Workspace.
5. Po kilku godzinach zaznacz **Enforce HTTPS**.

Zanim domena zostanie podpięta, strona działa pod adresem `https://<nazwa-organizacji>.github.io/<nazwa-repozytorium>/`.
Wszystkie linki w plikach są względne, więc przeniesienie repozytorium do innego konta lub organizacji niczego nie psuje.

## Zdjęcia – źródła

Wszystkie zdjęcia `img/foto-*.jpg` pochodzą z Unsplash (licencja Unsplash – darmowe użycie komercyjne, bez obowiązku podpisu).
Nie używamy zdjęć z banku Wix – ich licencja obejmuje tylko strony stawiane w Wixie.

## Nabory – cotygodniowa aktualizacja z arkusza

1. Zapisz arkusz jako `.xlsx` (zakładka „Leady” i kolumny „MAIL DO KLIENTA”, „ANKIETA” są pomijane automatycznie).
2. `python3 narzedzia/aktualizuj_nabory.py Nabory_szkoleniowe_regionalne.xlsx` – nadpisze `js/nabory-dane.js` i wypisze raport.
3. Przed publikacją: `python3 narzedzia/test_nachodzenie.py` – sprawdza, czy sylwetki województw nie nachodzą
   na napisy, napisy na mapie na siebie, a dymek mapy mieści się na ekranie (na 9 szerokościach ekranu).

## Pliki cookie i dokumenty

- Baner zgody pokazuje się przy pierwszej wizycie (Odmowa / Spersonalizuj / Zezwól na wszystkie).
  Kategorie: Niezbędne (zawsze) i Statystyka – ta włącza Microsoft Clarity, gdy w `js/ustawienia.js → analityka.clarity` jest ID.
  „Ustawienia cookies” w stopce otwiera baner ponownie.
- Linki w kolumnie „DOKUMENTY” w stopce zmieniasz w `js/ustawienia.js → dokumenty`.
- `polityka-prywatnosci.html` to PROJEKT – do sprawdzenia przed publikacją. Stary adres `/polityka-prywatnosci/` przekierowuje na nową stronę.

## Domena j6m.pl → strona Kursy językowe (jezyki.html)

Strona ma krótki adres `/j6m/` (plik `j6m/index.html`), który od razu przenosi do części „Program J6M” na stronie `jezyki.html`.
Domenę j6m.pl przekierowujemy tam **dopiero po przepięciu highline.com.pl na nową stronę**:

- w panelu kru.pl (tam są DNS-y j6m.pl) ustaw **przekierowanie WWW 301** dla `j6m.pl` i `www.j6m.pl` na `https://highline.com.pl/j6m/`,
- **nie ruszaj rekordu MX ani TXT/SPF** – j6m.pl ma własną pocztę (`mail.j6m.pl`),
- obecna strona j6m.pl (Landingi) przestanie wtedy działać – formularz z Landingi też, zgłoszenia trafiają już przez formularz na stronie Kursy językowe.

## Menu i dział językowy

- Pozycje menu są w `js/ustawienia.js` (`menu`). Pozycja z `wyroznij: true` („Kursy językowe”) nie stoi w rzędzie z resztą, tylko jako osobny zielony przycisk na samym końcu, po „Wypełnij formularz” – bo to osobna działalność, a „Wypełnij formularz” dotyczy dotacji.
- Na stronie Kursy językowe po przewinięciu nagłówka po prawej pojawiają się paski z częściami strony (na telefonie przycisk na dole ekranu). Listę części zmieniasz w `js/jezyki-sekcje.js` (tablica `CZESCI`).
- Scenę z autkiem (miasta, zdania, tłumaczenia) zmieniasz w `js/jezyki-scena.js` (tablica `MIASTA`).

## Formularze – jak podpiąć (np. do arkusza Google)

Oba formularze (dotacje i kursy językowe) wysyłają zgłoszenia pod jeden adres ustawiony w `js/ustawienia.js` → `formularzAdres`. Dopóki jest pusty, formularz otwiera program pocztowy z gotową wiadomością.

Arkusz Google + powiadomienie mailem (bez kosztów, ok. 5 minut):
1. Na firmowym koncie Google utwórz nowy Arkusz, np. „Zgłoszenia ze strony”.
2. W arkuszu: **Rozszerzenia → Apps Script**. Usuń przykładowy kod i wklej całą zawartość `narzedzia/formularz-google.gs`. Zapisz.
3. **Wdróż → Nowe wdrożenie → Aplikacja internetowa**. „Wykonaj jako”: Ja, „Kto ma dostęp”: Każdy. Wdróż i zaakceptuj uprawnienia (arkusz + wysyłanie maili).
4. Skopiuj adres aplikacji (kończy się na `/exec`) i wklej go do `formularzAdres` w `js/ustawienia.js`. Wgraj ten plik na GitHuba.
5. Wyślij próbne zgłoszenie z obu formularzy – w arkuszu pojawią się zakładki „Dotacje” i „Kursy językowe”, a na office@highline.com.pl przyjdzie mail.

Adres powiadomień zmienisz na górze skryptu (`POWIADOMIENIA`). Po każdej zmianie skryptu: **Wdróż → Zarządzaj wdrożeniami → Edytuj → Nowa wersja**.

## Numery wersji plików (żeby odwiedzający od razu widzieli zmiany)

Odnośniki do `css/` i `js/` w plikach .html mają końcówkę `?v=…`. Po zmianie dowolnego pliku CSS/JS uruchom `python3 narzedzia/wersje.py` i wgraj też zmienione pliki .html. Jeśli edytujesz tylko `js/ustawienia.js` przez stronę GitHuba i nie uruchomisz skryptu, nic się nie zepsuje – odwiedzający zobaczą zmianę najpóźniej po ok. 10 minutach.
