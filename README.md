# Tense Lab — Englisch für Klasse 7

Eine **fertige, statische Web-App** für deutschsprachige Schülerinnen und Schüler, um englische Zeitformen zu lernen. Kein Framework, kein Build-Schritt, kein Konto, keine Datenbank, keine Cookies, keine Analytics, keine externen JavaScript-/Font-Dienste.

## Funktionen

- **Überblick:** Matrix aus **Present / Past / Future** × **Simple / Continuous / Perfect / Perfect Continuous**; Spalten einzeln ausblendbar.
- **Schulstoff-Schalter:** standardmäßig werden die sieben Zeitformen gezeigt, die für den aktuellen Lernstoff relevant sind. Fortgeschrittene Zeiten bleiben optional.
- **Will-Future und Going-to-Future:** zwei getrennte Kacheln innerhalb der **Future × Simple**-Zelle, weil sie im Schulstoff separat behandelt werden.
- **Regel-Overlay:** Wann? Wer? Hilfsverb? Verbform? Verneinung, Fragen, Signalwörter, Beispiele und typische Fehler.
- **Test me:** Zeitformen und vier Schwierigkeitsgrade auswählen; Satzkarten werden gemischt. Per Drag-and-drop **oder** Tippen auf das Zielfeld einsortieren.
- **Ergebnisse:** Jedes Feld zeigt richtige/falsche Zuordnungen; **Show me** öffnet einen Bericht inklusive der falschen Sätze, der korrekten Zeitform und einer Begründung.
- **Lernstand (Self-Check):** Interaktive Lern-Matrix für **alle 13 Zeitformen** mit fünf Kompetenzen pro Zeitform: Anwendung, Signalwörter, bejahte Sätze, verneinte Sätze, Fragen und Kurzantworten. Jede Kombination kann als **Kann ich** oder **Noch üben** markiert werden; unmarkierte bleiben **Noch offen**. Unter **?** wartet ein Mini-Check mit verdeckter Musterantwort. Die Übersicht zeigt Zähler und Übungsschwerpunkte.
- **Einheitliche Auswahl:** Test me, Lernstand und Satzlabor verwenden die drei Presets **Schulstoff (7)**, **Alle (13)** und **Reset**. Reset leert die Zeitformenauswahl; im Lernstand bleiben vorhandene Markierungen erhalten. Standardmäßig zeigt der Lernstand alle 13 Zeitformen (65 Kompetenzfelder).
- **Satzlabor (Clue Hunt):** Ausgewählte Zeitformen, vier Schwierigkeitsgrade, echte Satz- und Story-Fälle. Für jeden Fall Zeitform und Verbform wählen, Hinweise im Text antippen und die passende deutsche Begründung auswählen; bei Difficult die Verbform selbst eintippen. Hilfen, Teilpunkte, direktes Feedback und Fehlerwiederholung.
- **Keine Speicherung:** Fortschritt existiert nur in der gerade geöffneten Browserseite. Ein Neuladen beginnt von vorne.
- **Inhalte:** 13 Zeitformen, 156 Zuordnungskarten und 104 Satzlabor-Fälle in drei editierbaren JSON-Dateien.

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

### Neue Fälle für das Satzlabor hinzufügen

Das Satzlabor lädt beim Start `data/sentence-lab.json`. Die Datei enthält ein JSON-Array mit **104 Fällen**, jeweils zwei pro Zeitform und Schwierigkeitsgrad. Anders als bei `data/cards.json` wird hier auch die **Verbform**, die **Begründung** und die **Textstelle mit dem Hinweis** gepflegt. Beispiel:

```json
{
  "id": "going-to-future-easy-03",
  "tense": "going-to-future",
  "difficulty": "easy",
  "mode": "sentence",
  "segments": [
    {"text": "Look at those dark clouds!", "clue": "context", "role": "decisive"},
    {"text": " It "},
    {"blank": "rain"},
    {"text": " in a minute.", "clue": "time", "role": "supporting"}
  ],
  "correctForm": "is going to rain",
  "choices": ["will rain", "is going to rain", "rains", "is raining"],
  "reason": "evidence",
  "reasons": [
    {"id": "evidence", "text_de": "Eine Vorhersage beruht auf Hinweisen, die man jetzt sehen kann."},
    {"id": "will_guess", "text_de": "Es ist eine persönliche Vermutung über die Zukunft, ohne sichtbaren Beleg."},
    {"id": "plan", "text_de": "Es geht um einen vorher gefassten Plan für die Zukunft."}
  ],
  "explanation_de": "Die dunklen Wolken liefern sichtbare Hinweise. 'In a minute' zeigt nur einen Zukunftsbezug.",
  "hint_de": "Gibt es Hinweise, die du jetzt sehen kannst?"
}
```

**Schema und Regeln:**

- `id` ist eindeutig; `tense` muss eine bestehende Zeitform-ID sein; `difficulty` ist `easy`, `medium`, `hard` oder `difficult`.
- `mode` ist `sentence` oder `story`. Beide haben im ersten Release **eine auszufüllende Verb-Lücke**; Stories sind längere zusammenhängende Texte. Bei `difficult` wird die Form ohne Antwortvorschläge eingetippt.
- `segments` zerlegt den sichtbaren englischen Text in Textstücke und **genau eine** Lücke (`blank` = Grundform, die der Schüler sieht). Alle Textstücke sind antippbar, damit niemand schon durch die Darstellung erfährt, welche Wörter Hinweise sind.
- Ein Hinweis hat `clue: "time"`, `"context"` oder `"form"` und `role: "decisive"` (entscheidend) oder `"supporting"` (zusätzlich hilfreich). Entscheidende Hinweise müssen markiert werden; zusätzliche sind optional. Wer ohne eindeutiges Signalwort arbeitet, ergänzt `context_de` für den situativen Zusammenhang und lässt `decisive` weg.
- `correctForm` enthält die vollständige erwartete Verbform inklusive Hilfsverben. Die vier `choices` müssen diese Form enthalten; die App mischt sie vor jeder Runde.
- `reason` ist die ID der richtigen Begründung; `reasons` enthält genau drei Optionen mit `id` und `text_de`.
- `explanation_de` und `hint_de` müssen enthalten sein; `context_de` ist sonst optional. Kontext soll beim Verstehen helfen, **nicht schon die Lösung aussprechen**.
- Unter Umständen sind mehrere englische Formen grammatisch möglich. Die Beispiele sollen so geschrieben sein, dass für den dargestellten Zusammenhang eine Form **am besten passt**. Echte Mehrdeutigkeiten bitte vermeiden und den Fall vor Veröffentlichung fachlich prüfen.

Die GitHub-Action führt `python3 scripts/validate_cards.py` aus. Sie prüft die Struktur und Vollständigkeit von `sentence-lab.json`, zusätzlich zu den bisherigen zwei JSON-Dateien. Die **grammatische Qualität und Eindeutigkeit** muss trotzdem ein Mensch prüfen.

Die App speichert weder Antworten noch Punkte: Beim Neuladen ist die Runde weg. Das Satzlabor bewertet drei Bereiche je Fall: (1) **Zeitform und vollständige Verbform**, (2) **Hinweise im Text**, (3) **Erklärung**. In der Zusammenfassung kann man unvollständige Fälle erneut lösen.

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

1. Tab **Lernstand** öffnen. **Alle (13)** ist standardmäßig aktiv; bei Bedarf auf **Schulstoff (7)** umschalten. **Reset** blendet alle Zeitformen aus, ohne Bewertungen zu löschen.
2. Pro Zeitform in fünf Themen bewerten: **✓ = Kann ich**, **↻ = Noch üben**, unmarkiert = **Noch offen**. Ein erneuter Klick auf die aktive Bewertung entfernt die Markierung wieder.
3. Mit **?** einen Mini-Check zu genau dieser Zeitform und Kompetenz öffnen. Erst selbst überlegen, dann **Antwort aufdecken** wählen; erst danach oder direkt die eigene Sicherheit markieren.
4. Zähler und Fortschrittsbalken zeigen, was sitzt und was noch offen ist. **Markierungen löschen** löscht nach Rückfrage alle Bewertungen; **Reset** leert nur die Anzeigeauswahl. **Seite neu laden** löscht den Lernstand ebenfalls sofort.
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
├── index.html                 # Navigation, Überblick, Test me, Lernstand, Satzlabor
├── assets/
│   ├── app.js                # Matrix, Spiele, Satzlabor, Reports, Lernstand
│   └── style.css             # Responsives Design
├── data/
│   ├── cards.json            # Alle Übungssätze — hier leicht ergänzen
│   ├── tenses.json           # Regeln, Beispiele, Formeln und Erklärungen
│   └── sentence-lab.json     # 104 Satzlabor-Fälle: Lösungen, Hinweise, Erklärungen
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

**Der Satzstapel oder das Satzlabor bleibt leer:** JSON-Syntax kontrollieren, im Browser die Developer Tools (F12) und die Console ansehen; wenn lokal geöffnet, unbedingt den lokalen Webserver verwenden.

**Neue Sätze fehlen:** GitHub Actions muss nach dem Commit erfolgreich beendet sein, danach die Seite neu laden. Der Browser lädt die JSON-Dateien mit `cache: 'no-store'`.

**Der Drag-Vorgang klappt auf dem Handy nicht gut:** Immer alternativ die Zielkarte **antippen**. Das funktioniert auch mit Tastatur (Tab und Enter).

## Lizenzhinweis

Die Bildungsinhalte in `data/cards.json`, `data/tenses.json` und `data/sentence-lab.json` sind zur Veröffentlichung unter **CC BY-SA 4.0** vorgesehen (siehe deine bestehende `data/LICENSE` im GitHub-Repository). Der Anwendungscode und die übrigen App-Assets bleiben **proprietär / All Rights Reserved**, solange keine andere Lizenz veröffentlicht wird. Dieses Update **verändert oder ersetzt keine LICENSE-Dateien**. Beim Übernehmen der Projektdateien die vorhandenen Lizenzdateien im Repository unbedingt beibehalten.

## Datenschutz und Grenzen

- Es gibt **keine Nutzerprofile, Accounts, Cookies, Datenbank, Local Storage, Session Storage, Service Worker oder Analytics** im Anwendungscode.
- Spielstand, Auswahl, Satzlabor-Punkte und Fehlerberichte sowie **alle Lernstand-Einschätzungen** liegen ausschließlich im Arbeitsspeicher der geladenen Webseite; Browser-Neuladen/Tab-Schließen setzt sie zurück.
- Keine externen Skripte, Fonts oder API-Requests. Der Browser lädt nur Dateien aus dem eigenen GitHub-Pages-Projekt.
- **Hosting-Hinweis:** GitHub als Hosting-Anbieter kann unabhängig davon technische Verbindungsdaten wie IP-Adressen in Serverlogs verarbeiten. Das ist nicht gleichbedeutend mit einer in der App gespeicherten Lernsitzung.
- Alle im öffentlichen GitHub-Repository abgelegten Sätze und Regeln sind öffentlich sichtbar; bitte keine Namen oder persönlichen Angaben ergänzen.

## Didaktik

Die Handreichung der Lehrkraft ist die Grundlage für die sieben ausgewählten Schulzeitformen. Die App zeigt Zeitform **und** Anwendung: nicht „immer bei *while* Past Progressive“, sondern eher „eine Handlung lief zu einem bestimmten Zeitpunkt“. Signalwörter sind Hinweise, keine starren Regeln. Erweiterte Zeiten sind als **Extra** sichtbar und im Schulstoff-Modus ausgeblendet, damit die Lernenden nicht unnötig überfordert werden.

---

Offizielle GitHub-Dokumentation: [Publishing source konfigurieren](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) und [Custom GitHub Pages Workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
