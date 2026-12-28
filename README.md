# IT-Kompass

Interaktive Lernplattform für den Einstieg in den IT-Support und die Systemadministration, mit Schwerpunkt auf dem Arbeitsmarkt in Deutschland und Österreich. Deutsch ist die Hauptsprache, jeder Inhalt liegt auch auf Englisch vor.

*An interactive learning app for starting out in IT support. German first, fully available in English.*

**App:** https://faryad-kf.github.io/it-kompass/

## Funktionen

- IT-Lexikon mit 422 Begriffen, fehlertoleranter Suche, Filtern und verlinkten Begriffen
- Karteikarten mit Spaced Repetition (FSRS-5)
- Quiz: Auswahl, Richtig/Falsch, Lückentext, Zuordnen, Abkürzungen, Support-Fälle
- Tägliche Lernrunde und sechs aufeinander aufbauende Lernpfade
- Praxislabor: fünf Simulationen (Service Desk, Monitoring, Active Directory, Virtualisierung, Microsoft 365) und 28 vollständige Praxisfälle
- Stellenanzeigen-Check: erkennt Begriffe in einer Anzeige und macht daraus eine Lernsammlung, ausschließlich lokal im Browser
- KI im IT-Support: eigene Kategorie, Lernpfad und Prompt-Vorlagen, ohne Anbindung an einen KI-Dienst
- IT-Deutsch für Telefon, Ticket und Team, mit Vorlesefunktion
- Interviewfragen zu allen Themen und Probeinterview
- Drei Sprachmodi (DE, EN, DE+EN), helles und dunkles Design
- Lernstand lokal im Browser, mit Export und Import; offline nutzbar

## Entwicklung

Voraussetzung: Node.js 22 oder neuer.

```bash
npm ci
npm run dev          # Entwicklungsserver auf http://localhost:5173
npm run validate     # Inhalte prüfen
npm test             # Unit-Tests
npm run build        # prüft die Inhalte und erzeugt dist/
npm run test:e2e     # Browsertest des fertigen Builds, BROWSER=chromium|firefox|webkit (einmalig: npx playwright install)
npm run test:live    # prüft die veröffentlichte Seite, URL=https://…
npm run typecheck    # TypeScript
npm run links        # externe Links aufrufen
npm run inventory    # CONTENT_INVENTORY.md neu erzeugen
npm run build:single # alles in einer einzigen HTML-Datei (dist-single/)
```

## Veröffentlichung

`.github/workflows/deploy.yml` prüft und testet jeden Push auf `main` und `release/**` in Chromium, Firefox und WebKit. Von `main` aus wird danach auf GitHub Pages veröffentlicht und die Live-Seite noch einmal geprüft. Einmalig nötig: im Repository unter *Settings > Pages > Source* den Wert *GitHub Actions* wählen.

`dist/` läuft auf jedem statischen Hosting und auch in einem Unterordner. Die Navigation nutzt Hash-Adressen, daher funktionieren Neuladen und Direktlinks ohne Serverregeln.

## Datenschutz

Keine Konten, kein Tracking, keine externen Anfragen. Der Lernstand bleibt im Browser. Exportierte Lernstände gehören nicht in dieses Repository.

## Dokumentation

[PROJECT_STATUS](PROJECT_STATUS.md) · [ROADMAP](ROADMAP.md) · [ARCHITECTURE](ARCHITECTURE.md) · [CONTENT_GUIDELINES](CONTENT_GUIDELINES.md) · [CONTENT_INVENTORY](CONTENT_INVENTORY.md) · [CHANGELOG](CHANGELOG.md)

Produktnamen gehören ihren jeweiligen Inhabern. Firmen, Personen und Tickets in den Beispielen sind erfunden.

---

Entwickelt und gestaltet von [Faryad Kashef](https://www.linkedin.com/in/faryadkashef/) · *Designed & developed by [Faryad Kashef](https://www.linkedin.com/in/faryadkashef/)*
