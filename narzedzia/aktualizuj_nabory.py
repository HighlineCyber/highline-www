#!/usr/bin/env python3
"""
Aktualizacja naborów na stronie z arkusza Excel (Nabory_szkoleniowe_regionalne.xlsx).

Użycie:   python3 narzedzia/aktualizuj_nabory.py ścieżka/do/arkusza.xlsx [--data DD.MM.RRRR]
Wynik:    js/nabory-dane.js  (dane dla mapy, kart, kalkulatora i kreatora)
          + raport na ekranie: co skrypt odczytał z każdego programu.

Zasady:
- Zakładki z nazwą województwa (np. "ŚLĄSKIE") → nabory regionalne.
- Zakładki "kompetencje cyfrowe", "sektorowe", "zielone kompetencje", "AKADEMIA HR" → nabory ogólnopolskie/branżowe.
- Zakładka "Leady" oraz kolumny "MAIL DO KLIENTA", "ANKIETA" i linki do SharePointa są POMIJANE
  (dane klientów i dokumenty wewnętrzne nie mogą trafić na publiczną stronę).
- Status liczy się na podstawie kolumny "TERMIN NABORU":
    "brak naboru", "wstrzymany", "zawieszony"           → brak naboru
    "projekt zamknięty/zamknął się …"                    → zakończony (nie pokazujemy na stronie)
    daty, np. "7-11.12.2026", "od 8.01.2027"            → start/koniec – strona sama przełącza status w dniu startu/końca
    "nabór otwarty", "ciągły", "trwa"                    → nabór trwa
    "styczeń 2027, planowany", "termin ogłoszą …"       → nadchodzący
"""
import json, re, sys, unicodedata
from datetime import date, datetime
from pathlib import Path

try:
    import openpyxl
except ImportError:
    sys.exit("Brak biblioteki openpyxl: pip install openpyxl")

KATALOG = Path(__file__).resolve().parent.parent
WOJEWODZTWA = ["dolnośląskie", "kujawsko-pomorskie", "lubelskie", "lubuskie", "łódzkie", "małopolskie", "mazowieckie", "opolskie",
               "podkarpackie", "podlaskie", "pomorskie", "śląskie", "świętokrzyskie", "warmińsko-mazurskie", "wielkopolskie", "zachodniopomorskie"]
KATEGORIE = {"kompetencje cyfrowe": "Kompetencje cyfrowe", "sektorowe": "Sektorowe", "zielone kompetencje": "Zielone kompetencje", "akademia hr": "Akademia HR"}
POMIJANE_ZAKLADKI = {"leady"}
POMIJANE_KOLUMNY = {"MAIL DO KLIENTA", "ANKIETA"}
MIESIACE = {"stycz": "styczeń", "lut": "luty", "mar": "marzec", "kwie": "kwiecień", "maj": "maj", "czerw": "czerwiec", "lip": "lipiec",
            "sierp": "sierpień", "wrze": "wrzesień", "paźdz": "październik", "listop": "listopad", "grud": "grudzień"}
WIELKOSCI = {"mikro": r"mikro", "male": r"mał(?:e|ych|ego|y|a)\b|małe|mały", "srednie": r"średni(?:e|ch|ego|ej|a|m|mi)?\b", "duze": r"duż\w*"}

KWOTA = r"(\d{1,3}(?:[  .]\d{3})+(?:,\d{1,2})?|\d{4,7}(?:[.,]\d{1,2})?)\s*(?:zł|PLN|pln)"


def czysc(t):
    if t is None:
        return ""
    t = unicodedata.normalize("NFC", str(t)).replace(" ", " ").replace("\r", "")
    t = "\n".join(re.sub(r"[ \t]+", " ", l).strip() for l in t.split("\n"))
    t = re.sub(r"\n{3,}", "\n\n", t).strip()
    return "" if "sharepoint.com" in t else t


def na_liczbe(s):
    s = s.replace(" ", "").replace(" ", "")
    if re.search(r",\d{1,2}$", s):
        s = s[: s.rfind(",")]
    s = s.replace(".", "") if re.search(r"\.\d{3}", s) else re.sub(r"[.,]\d{1,2}$", "", s)
    return int(re.sub(r"\D", "", s) or 0)


def daty(t):
    """Zwraca listę okresów (start, koniec) z tekstu terminu."""
    okresy = []
    for m in re.finditer(r"(?:(od)\s+)?(\d{1,2})(?:\.(\d{1,2}))?\s*[-–]\s*(\d{1,2})\.(\d{1,2})\.(\d{4})|(?:(od)\s+)?(\d{1,2})\.(\d{1,2})\.(\d{4})", t):
        if m.group(2):  # zakres
            r = int(m.group(6)); mk = int(m.group(5)); ms = int(m.group(3) or mk)
            rs = r - 1 if ms > mk else r
            try:
                okresy.append((date(rs, ms, int(m.group(2))), date(r, mk, int(m.group(4))), False))
            except ValueError:
                pass
        else:
            try:
                d = date(int(m.group(10)), int(m.group(9)), int(m.group(8)))
            except ValueError:
                continue
            otwarty = bool(m.group(7)) or "przesunię" in t[max(0, m.start() - 25):m.start()].lower()
            okresy.append((d, None if otwarty else d, otwarty))
    return okresy


def fmt(d):
    return d.strftime("%d.%m.%Y") if d else ""


def termin_przyblizony(t):
    m = re.search(r"\b(I{1,3}V?|IV)\s+kwarta\w*\s+(\d{4})", t)
    if m:
        return f"{m.group(1)} kwartał {m.group(2)}"
    for k, v in MIESIACE.items():
        m = re.search(k + r"\w*\s+(\d{4})", t, re.I)
        if m:
            return f"{v} {m.group(1)}"
    return ""


def status(t, dzis):
    """Pola statusu dla strony na podstawie tekstu z kolumny TERMIN NABORU."""
    tl = t.lower()
    if not tl:
        return {"aktywny": False}
    if "brak naboru" in tl:
        return {"aktywny": False}
    if re.search(r"projekt\w*\s+(zamkn|zakończ)", tl) or re.search(r"(zamkn\w+|zakończ\w+)\s+si[eę]?\s*\d", tl) or re.search(r"projekt zamknął", tl):
        ds = re.findall(r"\d{1,2}\.\d{1,2}\.\d{4}", t)
        return {"zakonczony": ds[-1] if ds else fmt(dzis)}
    if re.search(r"otwart|ciągł|ciagl|\btrwa\b", tl):
        return {}
    if re.search(r"wstrzyman|zawieszon", tl):
        return {"aktywny": False}
    okresy = daty(t)
    if okresy:
        for s, k, od in okresy:
            if k is None or k >= dzis:
                return {"start": fmt(s), **({"koniec": fmt(k)} if k else {})}
        s, k, _ = okresy[-1]
        return {"aktywny": False, "ostatni": f"{fmt(s)}–{fmt(k)}" if k and k != s else fmt(s)}
    if re.search(r"planowan|ogłosz|kwarta|stycz|lut|marz|kwie|maj|czerw|lip|sierp|wrze|paźdz|listop|grud", tl):
        przybl = termin_przyblizony(t)
        if "ogłosz" in tl:
            return {"start": f"{przybl} (termin do ogłoszenia)" if przybl else "termin do ogłoszenia"}
        return {"start": przybl or t.split(";")[0].split("(")[0].replace(", planowany", "").strip()}
    return {}


def poziomy(t):
    wynik = {}
    for k, wz in WIELKOSCI.items():
        m = re.search(r"(?:" + wz + r")[^%\n]{0,45}?(\d{1,3})\s*(?:[-–]\s*(\d{1,3}))?\s*%", t, re.I)
        if m:
            wynik[k] = f"{m.group(1)}–{m.group(2)}%" if m.group(2) else f"{m.group(1)}%"
    m = re.search(r"reszta\D{0,10}(\d{1,3})\s*%", t, re.I)
    if m:
        for k in WIELKOSCI:
            wynik.setdefault(k, f"{m.group(1)}%")
    return wynik


def limity(t):
    """Limity na firmę według wielkości (pomija listy „na 1 pracownika: …”)."""
    wynik, kontekst = {}, "firma"
    for linia in re.split(r"\n|(?<=zł),|(?<=PLN),|(?<=zł)\.\s|(?<=zł)/", t):
        l = linia.strip()
        if not l:
            continue
        ll = l.lower()
        if l.endswith(":"):
            fi = max(ll.rfind("przedsiębiorstw"), ll.rfind("przedsiębiorc"), ll.rfind("podmiot"), ll.rfind("firm"))
            pr = max(ll.rfind("pracownik"), ll.rfind("osob"))
            kontekst = "pracownik" if pr > fi else "firma"
            if not re.search(KWOTA, l):
                continue
        if kontekst == "pracownik":
            continue
        odwr = re.search(KWOTA + r"\s*dla\s+(.+)", l, re.I)
        if odwr:
            for k, wz in WIELKOSCI.items():
                if re.search(wz, odwr.group(2), re.I):
                    wynik.setdefault(k, na_liczbe(odwr.group(1)))
            continue
        for k, wz in WIELKOSCI.items():
            m = re.search(r"(?:" + wz + r")[^\n]{0,60}?" + KWOTA, l, re.I)
            if m and not re.search(r"pracowni|\b1 osob|na osob|osobę", l[: m.start(1)][m.start():], re.I):
                wynik.setdefault(k, na_liczbe(m.group(1)))
    return {k: v for k, v in wynik.items() if v >= 1000}


def limit_firma(t):
    m = re.search(r"(?:na (?:jeden |jedno |jednego )?(?:podmiot|pracodawc\w*|przedsiębior\w*)|dla jednego przedsiębiorcy[^:]*)[^\d\n]{0,40}" + KWOTA, t, re.I)
    return na_liczbe(m.group(1)) if m else 0


def limit_pracownik(t):
    m = re.search(r"(?:pracownika\b|pracownicę|pracownika/|1 osob\w*|osobę)[^\n]{0,60}?" + KWOTA, t, re.I) \
        or re.search(r"(?:pracownika\b|pracownicę|1 osob\w*|osobę)[^\d]{0,60}?" + KWOTA, t, re.I) \
        or re.search(KWOTA + r"\s*(?:netto\s*)?(?:na|dla)\s+(?:jednego\s+|1\s+)?pracownika", t, re.I)
    return na_liczbe(m.group(1)) if m else 0


def procenty(t):
    wynik = []
    for a, b in re.findall(r"(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\s*%", t):
        wynik += [int(a)] + ([int(b)] if b else [])
    return [x for x in wynik if 0 < x <= 100]


def zl(n):
    return f"{n:,}".replace(",", " ") + " zł"


def program(r, dzis):
    g = lambda k: czysc(r.get(k))
    nazwa = re.sub(r'^[„"“]+|[”"“,]+$', "", g("NAZWA PROJEKTU").replace("\n", " ")).strip()
    poz_t, lim_t = g("MAX. POZIOM DOFINANSOWANIA"), g("LIMIT KWOTOWY")
    p = {"nazwa": nazwa, "operator": g("OPERATOR"), "termin": g("TERMIN NABORU"), "dlaKogo": g("DLA KOGO?"), "region": g("REGIONY"),
         "poziomTekst": poz_t, "limitTekst": lim_t, "tematyka": g("TEMATYKA SZKOLEŃ"), "punkty": g("PUNKTY PREMIUJĄCE"),
         "forma": g("FORMA WSPARCIA"), "info": g("DODATKOWE INFORMACJE"), "link": g("LINK")}
    p.update(status(p["termin"], dzis))
    pz = poziomy(poz_t)
    lm = limity(lim_t or poz_t)
    lf, lp = limit_firma(lim_t or poz_t), limit_pracownik(lim_t or poz_t)
    pr = procenty(poz_t) or [int(x[:-1]) for x in pz.values() for x in [x.split("–")[-1]]]
    if pz: p["poziomy"] = pz
    if lm: p["limity"] = lm
    if lp: p["limitPracownik"] = lp
    if lf: p["limitFirma"] = lf
    # podsumowanie dla mapy i karty
    if pr:
        p["poziom"] = f"Od {min(pr)}% do {max(pr)}%" if min(pr) != max(pr) else f"{max(pr)}%"
    firma = max(list(lm.values()) + [lf])
    if not firma and not lp:  # np. limity wg liczby pracowników („1-3 pracowników 18 000 zł”) – bierzemy najwyższą kwotę
        kw = [na_liczbe(x) for x in re.findall(KWOTA, lim_t)]
        firma = max([k for k in kw if k >= 1000], default=0)
    if firma:
        p["kwota"], p["kwotaMax"], p["kwotaNa"] = f"Do {zl(firma)}", firma, "firma"
    elif lp:
        p["kwota"], p["kwotaMax"], p["kwotaNa"] = f"Do {zl(lp)} na pracownika", lp, "pracownik"
    p["dla"] = "MŚP i duże przedsiębiorstwa" if re.search(r"duż", p["dlaKogo"] + " " + " ".join(lm), re.I) else "MŚP"
    return {k: v for k, v in p.items() if v not in ("", None, {}, [])}


def wczytaj(sciezka, dzis):
    wb = openpyxl.load_workbook(sciezka, data_only=True, read_only=True)
    regionalne, krajowe, pominiete = [], [], []
    for ws in wb.worksheets:
        nazwa = ws.title.strip().lower()
        if nazwa in POMIJANE_ZAKLADKI:
            pominiete.append(ws.title); continue
        wiersze = list(ws.iter_rows(values_only=True))
        if not wiersze:
            continue
        nagl = [czysc(h).upper() for h in wiersze[0]]
        if "NAZWA PROJEKTU" not in nagl:
            pominiete.append(ws.title); continue
        for w in wiersze[1:]:
            r = {nagl[i]: v for i, v in enumerate(w) if i < len(nagl) and nagl[i] and nagl[i] not in POMIJANE_KOLUMNY}
            if not czysc(r.get("NAZWA PROJEKTU")):
                continue
            p = program(r, dzis)
            if nazwa in WOJEWODZTWA:
                regionalne.append({"woj": nazwa, **p})
            else:
                krajowe.append({"kategoria": KATEGORIE.get(nazwa, ws.title.strip().capitalize()), **p})
    return regionalne, krajowe, pominiete


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    dzis = date.today()
    if "--data" in sys.argv:
        dzis = datetime.strptime(sys.argv[sys.argv.index("--data") + 1], "%d.%m.%Y").date()
    reg, kraj, pom = wczytaj(sys.argv[1], dzis)
    # województwa bez żadnego programu w arkuszu → "brak naboru"
    for w in WOJEWODZTWA:
        if not any(p["woj"] == w for p in reg):
            reg.append({"woj": w, "aktywny": False})
    reg.sort(key=lambda p: WOJEWODZTWA.index(p["woj"]))
    naglowek = (f"/* PLIK GENEROWANY AUTOMATYCZNIE z arkusza naborów – nie edytuj ręcznie.\n"
                f"   Aktualizacja: python3 narzedzia/aktualizuj_nabory.py arkusz.xlsx\n   Stan na: {fmt(dzis)} */\n")
    js = (naglowek + f"const NABORY_AKTUALIZACJA = {json.dumps(fmt(dzis))};\n"
          + "const NABORY_REGIONALNE = " + json.dumps(reg, ensure_ascii=False, indent=1) + ";\n"
          + "const NABORY_KRAJOWE_ARKUSZ = " + json.dumps(kraj, ensure_ascii=False, indent=1) + ";\n")
    (KATALOG / "js" / "nabory-dane.js").write_text(js, encoding="utf-8")
    print(f"Zapisano js/nabory-dane.js – {len(reg)} pozycji regionalnych, {len(kraj)} ogólnopolskich/branżowych. Pominięte zakładki: {', '.join(pom) or '–'}")
    for p in reg + kraj:
        st = "BRAK" if p.get("aktywny") is False else "HISTORIA " + p["zakonczony"] if p.get("zakonczony") else \
             ("START " + p["start"] + (" → " + p["koniec"] if p.get("koniec") else "")) if p.get("start") else "TRWA"
        print(f"- {p.get('woj') or p.get('kategoria')}: {p.get('nazwa', '(brak programu)')[:60]} | {st} | {p.get('poziom', '')} | {p.get('kwota', '')}"
              + (f" | wielkości: {p['poziomy']}" if p.get("poziomy") else "") + (f" | limity: {p['limity']}" if p.get("limity") else ""))


if __name__ == "__main__":
    main()
