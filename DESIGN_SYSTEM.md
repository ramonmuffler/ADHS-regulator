# ADHS-Regulator · Gestaltung

Die Oberfläche verbindet ein ruhiges Gartenjournal mit einem nützlichen Tagesplan. Eine warme Papierfläche, dunkle Waldtinte und einzelne farbige Flächen bilden den Rahmen für das vertraute Ziegli. Farben markieren Zusammenhänge und Zustände. Beschriftung und Symbol tragen dieselbe Information.

## Grundlagen

| Rolle | Farbe |
| --- | --- |
| Hintergrund und Papier | #F8F3E6 · #FFFCF4 |
| Tinte und sekundärer Text | #282B22 · #5A5B4D |
| Hauptaktion und Timerfläche | #344F39 · #293D30 |
| Rand, Hover und Tastaturfokus | #C7C3AE · leicht abdunkeln · #7C3F53 |
| Pflanzung und erledigt | #DFE9CA mit #334C35 |
| Gedanken und Verknüpfungen | #EEE5F4 mit #53425C |
| Termine und Hinweise | #F3D9C9 · #F5E6AA |
| Fehler, Warnung, deaktiviert | #863826 · #85520C · reduzierte Deckkraft mit deaktivierter Semantik |

Fraunces für Überschriften, DM Sans für Bedienung und Lesetext. Auf nativen Geräten bleiben Systemschrift und bestehende Schriftgrössenoptionen erhalten. Timerziffern sind tabellarisch. Beide Webfonts werden lokal ausgeliefert. Die Dateien und SIL-OFL-Texte liegen unter public/fonts.

Abstände 4, 8, 16, 24 und 36 Pixel. Kleine Ecken 4, Bedienelemente 6 und Panels 10 Pixel. Linien und farbige Flächen sind der Standard. Schatten bleiben Popups und besonderen Bildflächen vorbehalten. Die Webnavigation wechselt ab 1024 CSS-Pixeln von der unteren Leiste zur Seitennavigation.

## Komponenten und Ansichten

- Heute kombiniert Schnellerfassung, Tagesplan und Garten. Auf breiten Fenstern steht die Garten- und Fokusspalte neben dem Tagesplan. Routinen stehen über den heute eingeplanten Aufgaben.
- Aufgaben, Routinen, Kalender und Journal arbeiten mit beschrifteten Reihen. Die Sonne plant eine Aufgabe für heute, das Quadrat hakt sie ab. Gedankenaufgaben haben eine helle Journalfarbe und ein Textmerkmal.
- Der Fokus zeigt eine eigenständige Frühlingswiese mit einer kontrastreichen Timerfläche. Das Auswahlmenü behält dieselbe Fokuslogik und gilt als Dialog.
- Profil, Wiese und Garderobe zeigen das bestehende Maskottchen prominent. Einstellungen und Hilfe bleiben lesbare Abschnitte mit klaren Überschriften.
- Ein primärer Button pro Handlung. Tastaturfokus bleibt sichtbar. Eingabefelder, Checks und Navigation behalten zugängliche Namen und Zustände. Ziele haben meist 48 Pixel Mindesthöhe und dekorative Illustrationen sind für Assistenztechnik verborgen.

## Ziegli und Garten

Ziegli ist als eigene Vektorfigur mit grossen Augen, weichen Ohren und kleinen Hufen neu gezeichnet. Bestehende Einstellungen für Garderobe, Fell und Accessoires bleiben erhalten. Kakao und umschaltbare Sommersprossen ergänzen sie. Ohren, Kopf und Gesicht bewegen sich in getrennten Ebenen. Blinzeln, Neugier, Freude, Knabbern und ein verträumter Ausdruck gehören zur Figur.

Die Frühlingsszene ist ein eigenes SVG. Blüten, Baumwipfel und Wiesen folgen denselben warmen Blatt- und Blütenfarben. Zusätzliche Pflanzen sollten einen Zustand, ein Thema oder eine Handlung unterstützen.

Kurze Tastenübergänge dauern rund 130 ms, normale Übergänge rund 240 ms. Wind und Blinzeln sind langsam. Die App-Einstellung und die Betriebssystempräferenz für reduzierte Bewegung werden berücksichtigt. React Native Animated und Web-CSS bleiben die Bewegungsbasis. Der Charakter nutzt React Native SVG. Federparameter und Zustandswechsel sind an Motion und Rives Trennung von Bewegung und Zustand angelehnt. [Motion](https://motion.dev/docs/react-transitions) · [Rive](https://rive.app/) Rive, Lottie und zusätzliche JS-Bewegungsbibliotheken wurden als Alternativen geprüft und würden für diese Bewegungen zusätzliche Laufzeit oder Asset-Authoring erfordern.

## Referenzen und Lizenzen

- [Impeccable](https://github.com/pbakaus/impeccable) und [Vercel React Best Practices](https://github.com/vercel-labs/agent-skills/tree/main/skills/react-best-practices) dienten als Richtlinien für visuelle Hierarchie, konsistente Interaktionen und geringe Clientkosten. Keine fremden Design-Skills installiert und keine Vorlagendateien übernommen.
- Die ergänzenden Repositories Anti Slop Atlas, Anti Slop Design, Design Pro, Codex Frontend Design und No Slop UI wurden als Vergleich geprüft. Mobbin, Finch, Duolingo und Neobrutalism dienten als Anregung für Navigation, Figurenreaktionen und Formen. Keine Assets oder Bildschirmkomposition dieser Angebote übernommen.
- [WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/) ist Ziel für Kontrast, Fokus, Labels und Bedienung. Automatisierte Tests ersetzen keine Prüfung auf echten Geräten oder mit Screenreadern.
- Eigene Vektorfigur, eigene Frühlingsillustration und vorhandene Repository-Grafiken. Feather-Icons kommen weiterhin aus Expo Vector Icons. Fraunces und DM Sans stehen unter SIL OFL 1.1. Web Push verwendet die [MIT-Bibliothek web-push](https://github.com/web-push-libs/web-push) serverseitig.
- Behance, Land-book und Awwwards liessen sich im Recherchewerkzeug nicht lesen und wurden nicht als Grundlage verwendet.

Bei neuen Ansichten zuerst die häufigste Handlung und den Leseweg im mobilen Format festlegen. Danach vorhandene Tokens, Zeilen und Zustände nutzen. Desktopaufteilung separat prüfen. Keine neuen Fremdassets oder Bewegungsbibliotheken ohne klaren Bedarf.


## Verifikation und Grenzen

- TypeScript, ESLint und 17 bestehende beziehungsweise angepasste Tests. Web-, Android- und iOS-Export über Expo.
- Playwright in Chromium bei 375, 390, 768, 1024 und 1440 Pixeln sowie im Querformat bei 844 × 390 Pixeln, mit Screenshots der Hauptansichten bei 390 und 1440 Pixeln. Geprüft wurden auch direkte Tagesplanung, Journalblöcke, Aufgabenverknüpfung sowie Offline-Neuladen mit erhaltenen Daten.
- Axe-Prüfung der Startseite mit ausgewählten WCAG-A- und AA-Regeln. Die Prüfung ist keine vollständige WCAG-Konformitätsprüfung.
- Wrangler-Dry-Run und lokaler Worker mit D1. Asset-Auslieferung, Cache-Header, API-Validierung, Planung und Cron-Einstieg geprüft. Die echte Zustellung an Android erfordert eine öffentliche HTTPS-Installation mit VAPID und einen Gerätetest.
- Neue Projektabhängigkeiten sind web-push für den Worker und Wrangler als Entwicklungswerkzeug. Der Browser lädt keine fremden Illustrationen, Schriften oder Animation-SDKs.
