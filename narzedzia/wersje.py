"""
NUMERY WERSJI PLIKÓW CSS/JS
---------------------------
Dopisuje do odnośników w plikach .html końcówkę ?v=<skrót zawartości>, np. js/nabory.js?v=3fa2c1.
Dzięki temu po aktualizacji strony przeglądarki od razu pobierają nowe pliki,
zamiast przez kilka minut używać starych z pamięci podręcznej.

Uruchom po każdej zmianie w css/ albo js/:   python3 narzedzia/wersje.py
"""
import hashlib, pathlib, re

KORZEN = pathlib.Path(__file__).resolve().parent.parent
WZOR = re.compile(r'((?:src|href)=")((?:\.\./)?(?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=[0-9a-f]+)?(")')

def skrot(sciezka):
    return hashlib.md5(sciezka.read_bytes()).hexdigest()[:8]

zmienione = 0
for html in sorted(KORZEN.rglob("*.html")):
    if ".git" in html.parts:
        continue
    tekst = html.read_text(encoding="utf-8")
    def podmien(m):
        plik = (html.parent / m.group(2)).resolve()
        return f"{m.group(1)}{m.group(2)}?v={skrot(plik)}{m.group(3)}" if plik.exists() else m.group(0)
    nowy = WZOR.sub(podmien, tekst)
    if nowy != tekst:
        html.write_text(nowy, encoding="utf-8")
        zmienione += 1
        print("zaktualizowano:", html.relative_to(KORZEN))
print(f"gotowe – zmienione pliki HTML: {zmienione}")
