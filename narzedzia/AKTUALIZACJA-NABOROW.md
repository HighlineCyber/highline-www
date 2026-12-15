# Cotygodniowa aktualizacja naborów – procedura dla Claude

Cel: przenieść aktualne dane z arkusza `Nabory_szkoleniowe_regionalne.xlsx` na stronę https://highline.com.pl
(mapa, karty naborów, kalkulator, kreator), **nie psując niczego innego**. Ta procedura działa także w zadaniu
automatycznym, bez człowieka na bieżąco – dlatego przy każdej wątpliwości **zatrzymaj się i zgłoś**, zamiast zgadywać.

## Czego wolno dotknąć

- Wolno zmienić **tylko** `js/nabory-dane.js` (przez skrypt) oraz numery wersji w plikach `.html` (przez `narzedzia/wersje.py`).
- Nie zmieniaj arkusza źródłowego, innych plików strony, ustawień repozytorium, DNS ani formularzy.
- Nigdy nie wpisuj danych do `js/nabory-dane.js` ręcznie i nie odtwarzaj arkusza „z pamięci” ani z fragmentów tekstu.

## Kroki

1. **Kod:** `git clone https://github.com/HighlineCyber/highline-www.git` i wejdź do katalogu.
   Zapisz stan „przed”: `cp js/nabory-dane.js /tmp/nabory-przed.js`.
2. **Arkusz:** pobierz plik ze wskazanego miejsca jako **.xlsx** (z Dysku Google: oryginalny plik .xlsx albo eksport arkusza do .xlsx).
   Jeśli nie da się pobrać pliku (brak dostępu, brak połączenia, plik nie istnieje) → **STOP**, zgłoś, nic nie publikuj.
   Jeśli arkusz nie zmienił się od ostatniej aktualizacji, możesz tylko odświeżyć datę „stan na” (krok 3) – to też jest w porządku.
3. **Przeliczenie:** `pip install openpyxl` (jeśli brak), potem
   `python3 narzedzia/aktualizuj_nabory.py ŚCIEŻKA/arkusz.xlsx --data DD.MM.RRRR` (dzisiejsza data).
   Zachowaj raport, który wypisze skrypt.
4. **Kontrola danych** – porównaj `/tmp/nabory-przed.js` z nowym `js/nabory-dane.js`. **STOP i zgłoś** (nie publikuj), jeśli:
   - skrypt zakończył się błędem albo ostrzega o nieznanych zakładkach/kolumnach, których nie umiesz wyjaśnić;
   - brakuje któregokolwiek z 16 województw (każde musi mieć co najmniej jedną pozycję, nawet „brak naboru”);
   - liczba pozycji regionalnych albo ogólnopolskich spadła o więcej niż 30% względem stanu „przed”;
   - w pliku pojawił się adres e-mail, numer telefonu, słowo „sharepoint”, „MAIL DO KLIENTA”, „ANKIETA” albo „Leady”
     (`grep -niE "@|sharepoint|mail do klienta|ankieta|leady|\+48|[0-9]{3}[ -][0-9]{3}[ -][0-9]{3}" js/nabory-dane.js`);
   - kwoty wyglądają nierealnie (np. ponad 10 000 000 zł na firmę albo 0 zł przy naborze, który trwa).
5. **Wygląd:** `python3 narzedzia/wersje.py`, potem testy (wymagają `pip install playwright` i Chrome/Chromium):
   - `python3 narzedzia/test_nachodzenie.py` – na 9 szerokościach ekranu: napisy na obu mapach nie nachodzą na siebie,
     na każdej karcie naboru (regionalne, nadchodzące – także ukryte pod „Pokaż wszystkie”, ogólnopolskie) nic nie wystaje,
     sylwetki województw nie zasłaniają tekstu, dymek mapy mieści się na ekranie, a w kalkulatorze nazwy programów
     i kwoty mieszczą się w karcie dla każdego województwa;
   - `python3 narzedzia/test_audyt.py` – brak błędów JS i elementów wychodzących poza ekran na wszystkich stronach.
   Jeśli któryś test zgłasza problem → **STOP i zgłoś** (z wynikiem testu). Jeśli testów nie da się uruchomić
   (brak przeglądarki) → nie publikuj automatycznie; przygotuj zmianę i zgłoś, że wymaga sprawdzenia przez człowieka.
6. **Publikacja** (tylko gdy kroki 2–5 przeszły bez zastrzeżeń): zapisz w gałęzi `main` wyłącznie `js/nabory-dane.js`
   i pliki `.html` zmienione przez `wersje.py`, z opisem `Nabory: aktualizacja DD.MM.RRRR`.
   Bez połączenia z GitHubem: przygotuj paczkę tych plików i poproś o wgranie (instrukcja w `CLAUDE.md`, punkt 5).
7. **Sprawdzenie na żywo** po ~2 minutach: `https://highline.com.pl/js/nabory-dane.js` musi zawierać nową datę w `NABORY_AKTUALIZACJA`,
   a strona `https://highline.com.pl/dotacje-na-szkolenia` musi się otwierać z mapą.
   Gdyby strona po publikacji nie działała: przywróć poprzednią wersję `js/nabory-dane.js` (z historii w GitHubie) i zgłoś.

## Raport (zawsze, także gdy nic nie opublikowano)

Krótko, po polsku, bez żargonu:
- czy opublikowano (tak / nie – i dlaczego);
- data „stan na”;
- co się zmieniło: nowe nabory, nabory, które ruszyły lub się skończyły, zmiany kwot/terminów (najwyżej ~10 najważniejszych pozycji);
- ewentualne uwagi do arkusza (np. niezrozumiały termin w kolumnie „TERMIN NABORU” w województwie X) – do poprawy przez zespół.
