/*
  FORMULARZE ZE STRONY → ARKUSZ GOOGLE (+ powiadomienie e-mail)
  -------------------------------------------------------------
  Jak podpiąć (raz, ok. 5 minut) – szczegóły w README, „Formularze”:
  1. W firmowym Google utwórz nowy Arkusz, np. „Zgłoszenia ze strony”.
  2. Rozszerzenia → Apps Script → usuń przykładowy kod i wklej cały ten plik → Zapisz.
  3. Wdróż → Nowe wdrożenie → typ: Aplikacja internetowa
     Wykonaj jako: Ja · Kto ma dostęp: Każdy → Wdróż → zaakceptuj uprawnienia.
  4. Skopiuj adres aplikacji (kończy się na /exec) i wklej go w js/ustawienia.js → formularzAdres.

  Zgłoszenia z formularza dotacji trafiają do zakładki „Dotacje”, z kursów językowych – do „Kursy językowe”.
  W pliku nie ma żadnych haseł ani kluczy.
*/

const POWIADOMIENIA = "office@highline.com.pl";   // na ten adres przychodzi mail o każdym nowym zgłoszeniu ("" = bez maila)

const KOLUMNY = {
  "Dotacje": ["data", "imie", "firma", "email", "telefon", "pracownicy", "wojewodztwo", "temat", "wiadomosc", "strona"],
  "Kursy językowe": ["data", "imie", "firma", "email", "telefon", "dla", "jezyk", "godzina", "temat", "wiadomosc", "strona"],
};
const NAGLOWKI = {
  data: "Data", imie: "Imię i nazwisko", firma: "Firma", email: "E-mail", telefon: "Telefon", pracownicy: "Pracownicy (UoP)",
  wojewodztwo: "Województwo", temat: "Czego szuka", wiadomosc: "Wiadomość", strona: "Strona", dla: "Dla kogo", jezyk: "Język", godzina: "Godzina kontaktu",
};

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (d._gotcha) return odpowiedz({ ok: true });                       // pułapka na boty
    const nazwa = KOLUMNY[d.formularz] ? d.formularz : "Dotacje";
    const kol = KOLUMNY[nazwa];
    const arkusz = SpreadsheetApp.getActiveSpreadsheet();
    let zakladka = arkusz.getSheetByName(nazwa);
    if (!zakladka) {
      zakladka = arkusz.insertSheet(nazwa);
      zakladka.appendRow(kol.map((k) => NAGLOWKI[k] || k));
      zakladka.setFrozenRows(1);
      zakladka.getRange(1, 1, 1, kol.length).setFontWeight("bold");
    }
    d.data = Utilities.formatDate(new Date(), "Europe/Warsaw", "yyyy-MM-dd HH:mm");
    const wiersz = kol.map((k) => String(d[k] == null ? "" : d[k]).slice(0, 2000).replace(/^[=+\-@]/, "'$&"));
    zakladka.appendRow(wiersz);

    if (POWIADOMIENIA) {
      const tresc = kol.map((k) => `${NAGLOWKI[k] || k}: ${d[k] || "-"}`).join("\n") + `\n\nArkusz: ${arkusz.getUrl()}`;
      MailApp.sendEmail({
        to: POWIADOMIENIA,
        replyTo: /@/.test(d.email || "") ? d.email : POWIADOMIENIA,
        subject: `Nowe zgłoszenie ze strony – ${nazwa} – ${d.imie || ""}`,
        body: tresc,
      });
    }
    return odpowiedz({ ok: true });
  } catch (err) {
    return odpowiedz({ ok: false, blad: String(err) });
  }
}

function odpowiedz(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
