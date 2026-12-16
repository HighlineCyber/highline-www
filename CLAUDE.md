# Strona Highline – zasady pracy dla Claude

To repozytorium to strona **https://highline.com.pl** (dotacje i szkolenia dla firm + dział „Kursy językowe”).
GitHub Pages publikuje ją automatycznie z gałęzi `main` około minutę po każdym zapisie (commit).
**Każda zmiana w `main` od razu trafia do klientów**, dlatego pracuj ostrożnie i według zasad poniżej.

Osoba, z którą rozmawiasz, zwykle nie jest programistką. Mów prostym językiem, bez żargonu, po polsku.

---

## 1. Zasady bezpieczeństwa (zawsze, bez wyjątków)

1. **Repozytorium jest publiczne.** Nigdy nie zapisuj w nim haseł, kluczy API, tokenów, danych logowania ani danych osobowych klientów.
2. **DNS i domena.** Nie zmieniaj ustawień domeny i nie proś o to. Gdyby ktoś o to prosił: w DNS highline.com.pl wolno dotykać tylko
   rekordów strony (`highline.com.pl.` A → 185.199.108–111.153 oraz `www` CNAME). **Nigdy** MX, TXT (SPF, weryfikacje), `_dmarc`,
   `google._domainkey` ani innych subdomen (portal, kursy, translate, onboardings…) – od nich zależy poczta i inne usługi firmy.
   Domena j6m.pl ma własną pocztę (MX `mail.j6m.pl`) – też jej nie ruszaj.
3. **Arkusz naborów.** Na stronę nie mogą trafić: zakładka „Leady”, kolumny „MAIL DO KLIENTA” i „ANKIETA”, linki do SharePointa.
   Skrypt `narzedzia/aktualizuj_nabory.py` pomija je sam – nie obchodź go i nie kopiuj danych z arkusza ręcznie.
4. **Plik `CNAME`** (zawiera `highline.com.pl`) – nie usuwaj i nie zmieniaj, bo strona zniknie z domeny.
5. **Formularze.** Adres w `js/ustawienia.js` → `formularzAdres` (aplikacja Google Apps Script) zmieniaj tylko na wyraźną prośbę.
   Kod skryptu jest w `narzedzia/formularz-google.gs`.
6. Nie dodawaj zewnętrznych skryptów, trackerów, czcionek ani wtyczek bez wyraźnej prośby (wpływają na prywatność i politykę cookies).

## 2. Jak pracować z osobą zlecającą zmianę

1. **Najpierw dopytaj, potem zmieniaj.** Jeśli prośba jest niejasna (która podstrona? która sekcja? jaki dokładnie tekst?), zadaj
   1–3 konkretne pytania. Lepiej zapytać raz za dużo, niż zmienić nie to, co trzeba.
2. **Nie wymyślaj treści.** Ceny, kwoty dofinansowań, terminy naborów, nazwiska, stanowiska, opinie klientów, liczby („17 lat”, „98%”),
   dane firmy – bierz tylko od osoby albo z istniejących plików. Jeśli czegoś brakuje, zapytaj. Nie dopisuj „przykładowych” opinii ani danych.
3. **Zmieniaj tylko to, o co proszono.** Edytuj wyłącznie wskazaną podstronę/sekcję. Nie poprawiaj „przy okazji” innych miejsc,
   nie przebudowuj układu, nie zmieniaj nazw klas, plików ani adresów. Jeśli zauważysz inny problem – opisz go i zapytaj, czy poprawić.
4. **Nie usuwaj sekcji, podstron ani plików** bez wyraźnej prośby i potwierdzenia.
5. **Przed publikacją zawsze pokaż podgląd** (patrz punkt 5) i krótko wypisz, co się zmieniło: plik → co. Publikuj dopiero po „tak”.
6. Po publikacji sprawdź stronę na żywo (po ~1–2 min) i potwierdź, że działa.

## 3. Gdzie co jest

| Co | Gdzie |
|---|---|
| Podstrony | `index.html` (Home), `o-nas.html`, `dotacje-na-szkolenia.html`, `szkolenia.html`, `dotacje-inwestycyjne.html`, `faq.html`, `kontakt.html`, `kursy-jezykowe.html`, `polityka-prywatnosci.html`, `404.html` |
| Menu, stopka, dane firmy, opinie klientów, social media, adres formularza | `js/ustawienia.js` (tu zmienia się większość treści wspólnych) |
| Elementy wspólne (nagłówek, stopka, formularz, opinie, cookies) | `js/wspolne.js` – wstawiane w miejsca `<div data-blok="…">` |
| Wygląd całej strony | `css/style.css` (jeden plik dla wszystkich podstron) |
| Dane naborów (mapa, karty, kalkulator) | `js/nabory-dane.js` – **generowany skryptem, nie edytuj ręcznie** |
| Mapa, kalkulator, kreator | `js/mapa.js`, `js/mapa-ksztalty.js`, `js/kreator.js`, `js/nabory.js` |
| Kursy językowe: scena z autem, boczne menu sekcji | `js/jezyki-scena.js`, `js/jezyki-sekcje.js` |
| Zdjęcia i loga | `img/` |
| Przekierowania starych adresów | `jezyki.html`, `j6m/`, `tlumaczenia/`, `jezyk-obcy-w-6miesiecy/`, `polityka_prywatnosci/`, `polityka-prywatnosci/` – nie usuwaj |
| Narzędzia i testy | `narzedzia/` |
| Szczegóły techniczne | `README.md` |

**Adresy są bez `.html`:** linkuj `kontakt`, `kursy-jezykowe#cennik`, a stronę główną jako `./`. Nową podstronę `cos.html` linkuj jako `cos`
i dopisz ją do `sitemap.xml`. Pliki CSS/JS/obrazy podawaj ścieżką względną (`css/…`, `img/…`), bez nazwy konta GitHub w adresach.

## 4. Styl – trzymaj się istniejącego

Charakter: spokojna elegancja, „zmierzch na papierze”: szałwia → głęboka zieleń, faktura papieru, złote akcenty.
- Kolory (są jako zmienne w `css/style.css`): zieleń `#2D3F25`, szałwia `#EEF2EA`, złoto `#C8A24B` (akcent, nie tło), tekst `#4A4A48`, linie `#E2E5E0`.
- Czcionki: **Poppins** (cały tekst) i **Fraunces kursywa** tylko dla jednego wyróżnionego słowa na końcu tytułu: `<h2>Nasze <em>szkolenia</em></h2>`.
- Nad tytułem sekcji mały złoty nadtytuł (`class="nadtytul"`). Karty białe, mocno zaokrąglone, cienka ramka.
- **Nową sekcję buduj z istniejących klas i wzorców** – skopiuj podobną sekcję z tej samej lub innej podstrony i zmień treść.
  Nie dodawaj nowych kolorów, czcionek, cieni ani animacji. Jeśli naprawdę potrzebny jest nowy styl, dopisz go na końcu `css/style.css`
  z komentarzem, ograniczony klasą nowej sekcji, tak żeby nie zmienił niczego innego.
- Bez neonów, kolorowych gradientów, emoji w treści, podkreśleń pędzlem, stockowych ikon w innym stylu.
- **Animacje przy najechaniu: unosi się tylko to, co da się kliknąć** (przyciski, karty-linki, kafle wyboru, znaki z linkiem). Karty z samą
  informacją stoją w miejscu. Wspólne reguły są w bloku „Jednolite reakcje na najechanie” na końcu `css/style.css` – nowe klikalne
  elementy dopisuj tam, nie twórz własnych animacji. Na telefonie nic się nie unosi po dotknięciu. Mapa ma własny efekt „wycinanki z papieru” (`warstwaUniesienia` w `js/mapa.js`, style na końcu `css/style.css`).
- Sprawdź wygląd na komputerze **i na telefonie** (390 px szerokości).

## 4a. Motywy sezonowe (święta, promocje, wydarzenia) – zawsze jako nakładka

Motyw ma się dać wyłączyć jedną linijką, bez sprzątania po stronie. Dlatego:
- **Nie zmieniaj** istniejących plików HTML, `css/style.css` ani innych skryptów strony na potrzeby motywu.
- Cały wygląd motywu wpisz do **`css/motywy/NAZWA.css`** (NAZWA małymi literami, bez polskich znaków, np. `swieta`).
  Każdą regułę zacznij od `html[data-motyw="NAZWA"]`, np. `html[data-motyw="swieta"] .hero { … }` – wtedy działa tylko przy włączonym motywie.
- Ruch (np. padający śnieg) – opcjonalnie w **`js/motywy/NAZWA.js`**. Ma być delikatny, nie zasłaniać treści ani przycisków,
  nie przechwytywać kliknięć (`pointer-events: none`), działać na telefonie i wyłączać się przy `prefers-reduced-motion`.
- Włącz motyw w `js/ustawienia.js` → `motyw: { nazwa: "NAZWA", od: "RRRR-MM-DD", do: "RRRR-MM-DD", skrypt: true/false }`.
  Zawsze ustaw datę końca (`do`) – zapytaj o nią, jeśli jej nie podano. Po tej dacie motyw sam znika.
- **Usunięcie motywu:** w `js/ustawienia.js` wpisz `motyw: null` i usuń pliki `css/motywy/NAZWA.css` oraz `js/motywy/NAZWA.js`.
  Nic więcej nie trzeba ruszać. Na raz działa jeden motyw.
- Do testów podglądu ustaw tymczasowo daty obejmujące dzisiejszy dzień, a przed publikacją wpisz właściwe.

## 5. Jak wprowadzić zmianę – krok po kroku

1. Pobierz aktualny kod: `git clone https://github.com/HighlineCyber/highline-www.git`
   (jeśli repo zostało przeniesione do organizacji firmy, GitHub przekieruje; nazwę organizacji podaje osoba zlecająca).
2. Wprowadź zmianę (tylko w potrzebnych plikach).
3. Jeśli zmieniłeś jakikolwiek plik `.css` albo `.js`: `python3 narzedzia/wersje.py` – dopisuje numery wersji do odnośników,
   żeby odwiedzający od razu dostali nową wersję (zmieni też pliki `.html` – to normalne, wgraj je razem z resztą).
4. Testy (wymagają `pip install playwright` i przeglądarki Chrome/Chromium):
   - `python3 narzedzia/test_audyt.py` – wszystkie strony: błędy JS, elementy wychodzące poza ekran, linki, obrazy.
   - przy zmianach naborów, mapy lub kart naborów także `python3 narzedzia/test_nachodzenie.py`.
   Jeśli testy nie mogą się uruchomić, powiedz o tym wprost – nie udawaj, że przeszły.
5. **Podgląd:** opublikuj całą stronę jako artefakt (wszystkie pliki: `*.html`, `css/`, `js/`, `img/`) i daj link do obejrzenia
   albo pokaż zrzuty ekranu zmienionego miejsca (komputer + telefon). W podglądzie linki same dostają końcówkę `.html` – to celowe.
6. Wypisz zmienione pliki i poczekaj na akceptację.
7. **Publikacja**, jedno z dwóch:
   - jeśli masz połączenie z GitHubem: zapisz zmianę w `main` z krótkim opisem po polsku (np. „FAQ: nowe pytanie o wkład własny”);
   - jeśli nie: przygotuj paczkę ze zmienionymi plikami (z zachowaniem folderów) i poproś o wgranie na
     `https://github.com/HighlineCyber/highline-www/upload/main` → przeciągnąć zawartość folderu → **Commit changes**.
8. Po 1–2 minutach sprawdź https://highline.com.pl (odświeżenie z pominięciem pamięci: Cmd+Shift+R / Ctrl+F5).

**Gdy coś się zepsuje po publikacji:** nie łataj w pośpiechu. Przywróć poprzednią wersję zmienionych plików
(GitHub → plik → History) albo cofnij commit, sprawdź, czy strona wróciła, i dopiero potem szukaj przyczyny.

## 6. Nabory (aktualizacja z arkusza)

Dane naborów pochodzą z arkusza Excel `Nabory_szkoleniowe_regionalne.xlsx`, aktualizowanego co tydzień przez zespół.
Procedura (też dla zadania automatycznego) jest w **`narzedzia/AKTUALIZACJA-NABOROW.md`**. Nie edytuj `js/nabory-dane.js` ręcznie.
