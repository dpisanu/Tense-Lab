# Tense Lab — Englisch für Klasse 7

Eine **fertige, statische Web-App** für deutschsprachige Schülerinnen und Schüler, um englische Zeitformen zu lernen. Kein Framework, kein Build-Schritt, kein Konto, keine Datenbank, keine Cookies, keine Analytics, keine externen JavaScript-/Font-Dienste.

## Funktionen

- **Überblick:** Matrix aus **Present / Past / Future** × **Simple / Continuous / Perfect / Perfect Continuous**; Spalten einzeln ausblendbar.
- **Schulstoff-Schalter:** standardmäßig werden die sieben Zeitformen gezeigt, die für den aktuellen Lernstoff relevant sind. Fortgeschrittene Zeiten bleiben optional.
- **Will-Future und Going-to-Future:** zwei getrennte Kacheln innerhalb der **Future × Simple**-Zelle, weil sie im Schulstoff separat behandelt werden.
- **Regel-Overlay:** Wann? Wer? Hilfsverb? Verbform? Verneinung, Fragen, Signalwörter, Beispiele und typische Fehler.
- **Test me:** Zeitformen und vier Schwierigkeitsgrade auswählen; Satzkarten werden gemischt. Per Drag-and-drop **oder** Tippen auf das Zielfeld einsortieren.
- **Ergebnisse:** Jedes Feld zeigt richtige/falsche Zuordnungen; **Show me** öffnet einen Bericht inklusive der falschen Sätze, der korrekten Zeitform und einer Begründung.
- **Lernstand (03 / Self-Check):** Interaktive Lern-Matrix für **alle 13 Zeitformen** mit fünf Kompetenzen pro Zeitform: Anwendung, Signalwörter, bejahte Sätze, verneinte Sätze, Fragen und Kurzantworten. Jede Kombination kann als **Kann ich** oder **Noch üben** markiert werden; unmarkierte bleiben **Noch offen**. Unter **?** wartet ein Mini-Check mit verdeckter Musterantwort. Die Übersicht zeigt Zähler und Übungsschwerpunkte.
- **Lernstand-Filter:** Standardmäßig **alle 13 Zeitformen** (65 Kompetenzfelder); optional auf die **7 aktuellen Schulformen** reduzieren (35 Felder). Die Markierungen bleiben beim Umschalten erhalten.
- **Keine Speicherung:** Fortschritt existiert nur in der gerade geöffneten Browserseite. Ein Neuladen beginnt von vorne.
- **Inhalte:** 13 Zeitformen, 156 Übungssätze (je 3 Sätze je Zeitform und Schwierigkeitsstufe) in zwei editierbaren JSON-Dateien.

---

## Lerninhalte bearbeiten

### Einen neuen Satz hinzufügen

Im Repository `data/cards.json` öffnen und auf das **Stift-Symbol** (Edit) klicken. Die Datei ist ein JSON-Array aus Objekten. Ein neuer Eintrag sieht so aus:

```json
{
  "sentence": "My sister usually walks to school.",
  "tense": "simple-present",
  "difficulty": "medium"
}
```

- `sentence`: Ein englischer Beispielsatz.
- `tense`: Exakte Tense-ID aus `data/tenses.json` (Liste unten).
- `difficulty`: **`easy`**, **`medium`**, **`hard`** oder **`difficult`**.
- `focus` *(optional)*: Wenn ein Satz **mehrere Zeitformen** enthält, diejenige Verbphrase angeben, die bewertet werden soll. Sie wird auf der Karte hervorgehoben. Beispiel: `"focus": "was reading"`.

**Wichtig bei JSON:** Zwischen zwei Objekten steht ein Komma, nach dem letzten Objekt nicht. Doppelte Anführungszeichen verwenden, keine Kommentare in JSON.

Danach unten auf **Commit changes** klicken, am besten direkt auf `main`. GitHub Actions prüft alle Daten und veröffentlicht die Änderung automatisch. Wenn die Datei ungültig ist, schlägt die Validierung fehl und die bisherige veröffentlichte Version bleibt erhalten.

**Anmerkung zur Kartenauswahl:** Pro ausgewählter Zeitform werden **maximal drei Karten der gewählten Schwierigkeitsstufe** zufällig in eine Runde genommen. Wenn du mehr Sätze hinzufügst, werden unterschiedliche Sätze zufällig ausgewählt. Für die nächste Runde neu starten oder **Noch eine Runde** klicken.

### Unterstützte Tense-IDs

| Tense-ID | Englische Zeitform | Aktueller Schulstoff? |
| --- | --- | --- |
| `simple-present` | Simple Present | Ja |
| `present-progressive` | Present Progressive | Ja |
| `simple-past` | Simple Past | Ja |
| `past-progressive` | Past Progressive | Ja |
| `present-perfect` | Present Perfect | Ja |
| `going-to-future` | Going-to-Future | Ja |
| `will-future` | Will-Future | Ja |
| `present-perfect-progressive` | Present Perfect Progressive | Extra |
| `past-perfect` | Past Perfect | Extra |
| `past-perfect-progressive` | Past Perfect Progressive | Extra |
| `future-progressive` | Future Progressive | Extra |
| `future-perfect` | Future Perfect | Extra |
| `future-perfect-progressive` | Future Perfect Progressive | Extra |

**Zum Anpassen der Regeln:** `data/tenses.json` bearbeiten. `school: true` bedeutet, dass die Zeitform zum standardmäßig ausgewählten Schulstoff gehört. Für jede Tense-ID müssen ihre Beispiele, ihr Hilfsverb und die Verbform korrekt definiert sein. Verändere vorhandene IDs nur, wenn du sie auch in allen Übungssätzen aktualisierst.

### Lernstand: Inhalt und Bedienung

1. Tab **03 Lernstand** öffnen. **Alle (13)** ist standardmäßig aktiv; bei Bedarf auf **Schulstoff (7)** umschalten.
2. Pro Zeitform in fünf Themen bewerten: **✓ = Kann ich**, **↻ = Noch üben**, unmarkiert = **Noch offen**. Ein erneuter Klick auf die aktive Bewertung entfernt die Markierung wieder.
3. Mit **?** einen Mini-Check zu genau dieser Zeitform und Kompetenz öffnen. Erst selbst überlegen, dann **Antwort aufdecken** wählen; erst danach oder direkt die eigene Sicherheit markieren.
4. Zähler und Fortschrittsbalken zeigen, was sitzt und was noch offen ist. **Zurücksetzen** löscht nach Rückfrage alle Markierungen. **Seite neu laden** löscht den Lernstand ebenfalls sofort.
5. Das Verhalten ist bewusst **keine benotete Prüfung**, sondern eine Selbsteinschätzung. Die Zuordnungsaufgabe im Tab **Test me** bleibt ein separater Test.

Die Mini-Checks beziehen ihre Erklärung ebenfalls aus `data/tenses.json`. Für Fragen und Kurzantworten hat jede Zeitform einen neuen `checkin`-Block:

```json
"checkin": {
  "negativeFormula": "do / does not + Grundform",
  "questionFormula": "Do / Does + Person + Grundform?",
  "shortAnswers": {
    "yes": "Yes, he does.",
    "no": "No, he doesn’t."
  }
}
```

Das Beispiel ist nur ein Ausschnitt aus einem Zeitform-Eintrag, keine vollständige JSON-Datei. Negative/positive Beispielsätze (`examples`) und Signalwörter (`signal`) bleiben weiterhin an ihrer bisherigen Stelle und werden sowohl im Überblick als auch im Lernstand verwendet. Die GitHub-Actions-Datenprüfung kontrolliert die neuen Mini-Check-Felder mit.

---

## Lokal auf dem Computer testen

**Nicht** `index.html` einfach per Doppelklick öffnen. Der Browser blockiert oft das Laden der JSON-Dateien über `file://`.

Öffne stattdessen im Ordner `tense-lab` ein Terminal und starte:

```bash
python3 -m http.server 8000
```

Dann im Browser **http://localhost:8000/** öffnen. Mit **Strg+C** den lokalen Webserver beenden. Wenn Python nicht installiert ist, kannst du alternativ `npx serve .` verwenden (mit installiertem Node.js und Internetzugang für das Paket).

Die Datenprüfung lässt sich lokal aufrufen mit:

```bash
python3 scripts/validate_cards.py
```

## Projektstruktur

```text
tense-lab/
├── index.html                 # Navigation, Überblick, Test me und Lernstand
├── assets/
│   ├── app.js                # Matrix, Karten, Drag & Drop, Reports, Lernstand
│   └── style.css             # Responsives Design
├── data/
│   ├── cards.json            # Alle Übungssätze — hier leicht ergänzen
│   └── tenses.json           # Regeln, Beispiele, Formeln und Erklärungen
├── scripts/
│   └── validate_cards.py     # Content-Prüfung vor dem Deployment
├── .github/
│   └── workflows/
│       └── deploy.yml        # GitHub Pages Deployment-Pipeline
└── README.md
```

## Häufige Probleme

**GitHub zeigt die Seite mit Fehler 404:** Unter `Settings → Pages` muss als Source **GitHub Actions** ausgewählt sein. Danach `Actions` auf einen erfolgreichen `deploy`-Job prüfen. Die URL muss den Repository-Namen am Ende enthalten: `/tense-lab/`.

**In Actions erscheint ein rotes ❌:** Der `build`-Job prüft JSON-Daten. Auf den fehlgeschlagenen Job klicken: dort steht die konkrete Fehlermeldung. Für die erstmalige Einrichtung auch die GitHub Pages-Einstellung kontrollieren.

**Der Satzstapel bleibt leer:** JSON-Syntax kontrollieren, im Browser die Developer Tools (F12) und die Console ansehen; wenn lokal geöffnet, unbedingt den lokalen Webserver verwenden.

**Neue Sätze fehlen:** GitHub Actions muss nach dem Commit erfolgreich beendet sein, danach die Seite neu laden. Der Browser lädt die JSON-Dateien mit `cache: 'no-store'`.

**Der Drag-Vorgang klappt auf dem Handy nicht gut:** Immer alternativ die Zielkarte **antippen**. Das funktioniert auch mit Tastatur (Tab und Enter).

## Datenschutz und Grenzen

- Es gibt **keine Nutzerprofile, Accounts, Cookies, Datenbank, Local Storage, Session Storage, Service Worker oder Analytics** im Anwendungscode.
- Spielstand, Auswahl, Fehlerberichte und **alle Lernstand-Einschätzungen** liegen ausschließlich im Arbeitsspeicher der geladenen Webseite; Browser-Neuladen/Tab-Schließen setzt sie zurück.
- Keine externen Skripte, Fonts oder API-Requests. Der Browser lädt nur Dateien aus dem eigenen GitHub-Pages-Projekt.
- **Hosting-Hinweis:** GitHub als Hosting-Anbieter kann unabhängig davon technische Verbindungsdaten wie IP-Adressen in Serverlogs verarbeiten. Das ist nicht gleichbedeutend mit einer in der App gespeicherten Lernsitzung.
- Alle im öffentlichen GitHub-Repository abgelegten Sätze und Regeln sind öffentlich sichtbar; bitte keine Namen oder persönlichen Angaben ergänzen.

## Didaktik

Die Handreichung der Lehrkraft ist die Grundlage für die sieben ausgewählten Schulzeitformen. Die App zeigt Zeitform **und** Anwendung: nicht „immer bei *while* Past Progressive“, sondern eher „eine Handlung lief zu einem bestimmten Zeitpunkt“. Signalwörter sind Hinweise, keine starren Regeln. Erweiterte Zeiten sind als **Extra** sichtbar und im Schulstoff-Modus ausgeblendet, damit die Lernenden nicht unnötig überfordert werden.

---

Offizielle GitHub-Dokumentation: [Publishing source konfigurieren](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) und [Custom GitHub Pages Workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
