# ADHS-Regulator

Eine iPhone- und Android-App zur Alltagsorganisation. Sie hilft, Aufgaben festzuhalten, einen kleinen Schritt zu beginnen und Pläne an den eigenen Tag anzupassen. Die Oberfläche ist auf Deutsch (Schweiz) ausgelegt.

## Was im MVP enthalten ist

- Sieben überspringbare Einrichtungsschritte. Bei «Was soll leichter werden?» kannst du mehrere Hilfen auswählen.
- Tagesübersicht mit direkt für heute einplanbaren Aufgaben, fix eingeplanten Terminen, Aufgaben und Routinen, weiteren offenen Aufgaben und Schnelleingabe.
- Aufgaben und Termine direkt in den Listen abhaken. In den Details kannst du bis zu sechs Schritte festhalten und Einträge verschieben oder auslassen. Uhrzeiten wählst du per Schnellwahl oder über Stunden und Minuten.
- Pausierbarer Fokus-Timer für eine Aufgabe, eine Routine, einen geparkten Gedanken oder freien Fokus. Du kannst das Ziel über das Menü am unteren Rand wechseln. Nach dem Aufgabenfokus fragt die App, ob die Aufgabe erledigt ist. Gedanken lassen sich mehrfach auswählen. Notizen und Fokuszeiten sind unter **Nachgedacht** sichtbar.
- Wiederkehrende Checklisten nach Wochentag mit sichtbarem Status. Fortschritt, Auslassen und einmaliges Verschieben gelten für den betreffenden Tag.
- Im Kalender kannst du von der voreingestellten Tagesagenda zur Wochenagenda wechseln. Beide zeigen Routinen samt Status, geplante Einträge und erledigte Aufgaben. Wähle im Monatskalender darunter ein Datum, um direkt hinzuspringen.
- Die Schnellerfassung öffnet sich über das Plus neben dem Kalender. Das Journal speichert datierte, aufklappbare Notizen. Ein Tipp auf den Vers öffnet das Kapitel in YouVersion.
- Die Tagesblume wird beim Abhaken einer Aufgabe gegossen. Für eine Blume auf der Wiese braucht es drei erledigte Aufgaben am selben Tag. Erledigte Inbox-Aufgaben zählen mit. Jede erstmals erledigte Aufgabe bringt eine Karotte, die Tagesblüte zwei weitere.
- In **Wiese öffnen** kannst du Ziegli füttern. Je fünf aktive Fokusminuten gibt ein ganzes Rüeblibündel. Kurze Sitzungen zählen zusammen. Neue Bündel erscheinen mit einer kurzen Animation und in den Mitteilungen. Beim Füttern gibt es Herzen und Knuspergeräusche.
- Unter **Profil → Ziegli gestalten** bleibt Ziegli beim Ausprobieren von Kleidung, Farben und Accessoires sichtbar. Gesammelte Blumen bleiben erhalten, auch wenn du später den Tagesplan anpasst. Die Info-Schaltflächen erklären die jeweilige Ansicht.
- Das Ziegli zeigt den Vers des Tages in einer Sprechblase. Im Bereich **I need a verse** wechselt der Vers bei jedem Antippen eines Gefühls. Neue Profile zeigen Bibelverse standardmässig an. Im Profil kannst du sie jederzeit ausschalten. Die Verse stammen aus der gemeinfreien Lutherbibel 1912 und stehen mit Referenz, Übersetzung und Kapitelquelle in der App. [eBible.org und Nutzungsrechte](https://ebible.org/find/details.php?id=deu1912)
- Über die Glocke auf **Heute** öffnest du Mitteilungen zu Blumen, Fokus und Rüeblibündeln. Auf dem Handy lassen sich lokale Erinnerungen und ein täglicher Check-in mit Ruhezeiten und neutralen Sperrbildschirmtexten einschalten. Schriftgrösse, Kontrast, reduzierte Bewegung und Geräusche lassen sich anpassen. Export und Löschen stehen unter **Einstellungen → Datenschutz** zur Verfügung.

## Projekt starten

Voraussetzung ist Node.js 24 LTS und npm. Die genauen JavaScript-Abhängigkeiten stehen in `package-lock.json`. Expo SDK 58 unterstützt iOS ab 16.4 und Android ab Version 7. [Expo-Kompatibilität](https://docs.expo.dev/versions/latest/)

```bash
git clone https://github.com/ramonmuffler/ADHS-regulator.git
cd ADHS-regulator
npm ci
npm start
```

Für einen schnellen Test im selben WLAN öffnest du den QR-Code mit Expo Go auf Android oder mit der Kamera auf dem iPhone. Verwende die zu Expo SDK 58 passende Expo-Go-Version. Wenn der Rechner im WLAN nicht erreichbar ist, versuche `npm start -- --tunnel`. Der Entwicklungsserver stellt das Bundle bereit. Ein installiertes APK oder ein TestFlight-Build braucht diesen Server im Betrieb nicht. [Expo-Entwicklungsstart](https://docs.expo.dev/get-started/start-developing/)

`npm run web` startet eine Browser-Vorschau für die Oberfläche. `npm run android` startet mit eingerichtetem Android-SDK auf einem angeschlossenen Gerät oder Emulator. `npm run ios` startet mit Xcode auf macOS. Web-Push-Mitteilungen benötigen das konfigurierte Cloudflare-Backend.

## Installierbare Web-App und Cloudflare

`npm run build:web` erstellt den statischen Export in `dist/pwa` inklusive Manifest, lokalen Schriften, Service Worker und Offline-Cache. Für einen lokalen Test kannst du den Ordner über HTTP auf localhost bereitstellen. Nach dem ersten erfolgreichen Laden und Cachen ist die Web-App offline startbar. Ein Cloudflare-Worker liefert beide Teile über dieselbe HTTPS-Origin aus.

### Einmalige Einrichtung für Web Push

1. `npx wrangler login` und `npx wrangler d1 create adhs-regulator-reminders` ausführen. Die ausgegebene Datenbank-ID in `wrangler.jsonc` einsetzen.
2. `npx wrangler d1 execute adhs-regulator-reminders --remote --file worker/schema.sql` ausführen.
3. Mit `npx web-push generate-vapid-keys` ein Schlüsselpaar erzeugen. `npx wrangler secret put VAPID_PUBLIC_KEY`, `npx wrangler secret put VAPID_PRIVATE_KEY` und `npx wrangler secret put VAPID_SUBJECT` ausführen. Für den Subject-Wert eine Kontaktadresse als `mailto:adresse@example.org` verwenden. Schlüssel nicht committen.
4. `npm run build:web` und danach `npx wrangler deploy` ausführen. Auf dem Pixel die HTTPS-Adresse in Chrome öffnen und im Browsermenü **Zum Startbildschirm hinzufügen → Installieren** wählen. In **Profil → Einstellungen → Handy-Mitteilungen** erlauben und eine eigene Erinnerung testen. [Cloudflare Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Web Push](https://developer.mozilla.org/en-US/docs/Web/API/Push_API)

Der Cron-Trigger prüft die Warteschlange minütlich. Browser und Betriebssystem können die Anzeige verzögern. Ein Gerät plant bei geöffnetem Browser bis zu sieben Tage im Voraus. Es übermittelt nur die Push-Adresse und geplante Benachrichtigungen. Mit neutralem Sperrbildschirmtext werden keine Aufgaben- oder Routinentitel gesendet. Abschalten oder Löschen entfernt geplante Mitteilungen bei einer erfolgreichen Verbindung. Aufgaben und Journal bleiben im jeweiligen Browserprofil und auf der jeweiligen Origin gespeichert.

## Google Pixel installieren

### Über ein signiertes EAS-APK

Einmalig mit einem Expo-Konto anmelden und das Repository mit einem Expo-Projekt verbinden. In `app.json` steht die Paketkennung `ch.ramonmuffler.adhsregulator`. Passe sie vor dem ersten Build an, falls dein Expo- oder Apple-Projekt eine andere Kennung verwendet.

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile pixel
```

Beim ersten Build kannst du EAS den Android-Signaturschlüssel erzeugen lassen. Öffne nach dem Build den APK-Link auf dem Pixel, lade das APK herunter und öffne es. Android kann die Installation für die App abfragen, mit der du die Datei geöffnet hast. Alternativ installierst du das APK mit aktiviertem USB-Debugging über `adb install -r datei.apk`. Ein Google-Play-Entwicklerkonto ist für diesen Installationsweg nicht nötig. [EAS-interne Verteilung](https://docs.expo.dev/build/internal-distribution/)

### APK für den Gerätetest ohne Expo-Konto

Der GitHub-Workflow **Native Testbuilds** kann in **Actions → Run workflow** gestartet werden. Er stellt im Artefakt **ADHS-Regulator-Pixel** ein signiertes APK für ARM64-Pixel und x86_64-Emulatoren bereit. Entpacke den Download und öffne die APK-Datei auf dem Pixel. Der iPhone-Job baut für einen Simulator und legt einen Screenshot des Einstiegs ab.

Für denselben Build lokal unter Linux brauchst du Android SDK Platform 37.0, Build-Tools 36.0.0 und 37.0.0, NDK 27.1.12297006, CMake 3.22.1, JDK 21 und ein gesetztes `ANDROID_HOME`.

```bash
npm ci
npx expo prebuild --platform android --no-install
cd android
./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64
```

Das Ergebnis liegt unter `android/app/build/outputs/apk/release/app-release.apk`. GitHub und der lokale Build nutzen den Debug-Schlüssel der Expo-Vorlage. Das APK enthält das JavaScript-Bundle und startet eigenständig. Für Updates muss der Signaturschlüssel übereinstimmen. Plane beim Wechsel zum EAS-APK eine Neuinstallation ein. Eine Deinstallation löscht den lokalen App-Speicher.

Auf Windows kannst du das APK über den GitHub-Workflow erzeugen. Beim nativen Windows-Build traten im getesteten OneDrive-Pfad Pfadlängen- und C++-Linkerfehler auf.

## iPhone über TestFlight installieren

Voraussetzungen für die Person, die den Build hochlädt, sind ein Apple-Developer-Program-Konto und Zugriff auf App Store Connect. Lege dort einen App-Eintrag mit der Bundle-ID aus `app.json` an. Verwende dasselbe Expo-Projekt wie für Android.

```bash
npx eas-cli@latest build --platform ios --profile testflight
npx eas-cli@latest submit --platform ios --profile testflight --latest
```

EAS fragt beim ersten Durchlauf nach den nötigen Apple-Zugängen für Signierung und Upload. Sobald Apple den Build verarbeitet hat, füge ihn in App Store Connect einer TestFlight-Testgruppe hinzu. Das iPhone installiert **TestFlight** aus dem App Store, öffnet die Einladung und tippt dort auf **Installieren**. Externe Testgruppen benötigen gegebenenfalls eine Beta-App-Prüfung. [Expo-Anleitung zu TestFlight](https://docs.expo.dev/submit/testflight/)

## Einstellungen und Daten

- `app.json` enthält App-Namen, Paketkennungen und das native Benachrichtigungs-Plugin. `eas.json` enthält die Profile `pixel` und `testflight`. Für den App-Betrieb gibt es keine Umgebungsvariablen oder API-Schlüssel.
- Aufgaben, Routinen, App-Einstellungen, Timer, Reflexionen, Blumen, Karotten und die letzte Versauswahl bleiben nach dem Schliessen im lokalen App-Speicher. Der Export erstellt eine JSON-Datei. Welche Kopien beim Teilen und bei Gerätesicherungen gespeichert werden, bestimmen Betriebssystem und gewählter Dienst. Android-Backups sind für diese App deaktiviert.
- Termine werden in der App eingetragen. Erinnerungen werden je nach Freigabe pro Kontext für bis zu sieben lokale Kalendertage im Voraus geplant. Beim Öffnen und bei Änderungen wird der Plan erneuert. Die Ruhezeiten gelten auch fürs Verschieben eines Hinweises um zehn Minuten. Android kann Hinweise je nach Energiespareinstellung verzögert anzeigen.
- Das Ziegli berücksichtigt die App-Einstellung und die Systempräferenz für reduzierte Bewegung. Der Timer speichert einen Endzeitpunkt, damit Sperrbildschirm und Hintergrund ihn nicht aus dem Takt bringen.
- Der MVP nutzt manuelle Erfassung und die installierte Tastatur, eigene Termine und eine einzelne Installation pro Gerät. Externer Kalenderabgleich, eigene Spracherkennung, Co-Fokus und geräteübergreifende Synchronisation bleiben mögliche Erweiterungen.

## Prüfen

```bash
npm run typecheck
npm run lint
npm test
npm run bundle
npx expo-doctor
```

Auf jedem Testgerät einmal die Einrichtung abschliessen und einmal überspringen. Danach im Flugmodus einen Eintrag erfassen, ihn zu Heute hinzufügen, einen Teilschritt im Fokus abhaken, eine Routine verschieben und die App schliessen und wieder öffnen. Für den Gerätestart des Timers einen Fokus beginnen, pausieren, die App beenden und erneut öffnen. Teste zusätzlich grosse Systemschrift, VoiceOver beziehungsweise TalkBack sowie reduzierte Bewegung. Für die Erinnerungsprüfung setze den Vorlauf auf null, plane einen Termin wenige Minuten in der Zukunft und sperre das Gerät. Wiederhole den Test innerhalb der Ruhezeit und prüfe, dass die App dafür keinen Hinweis plant.

### Designreferenzen

Touchflächen, flexibel umbrechende Texte und die untere Navigation orientieren sich an [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility) und [Material Design 3](https://m3.material.io/foundations/accessible-design). Für Inspirationsmuster und technische Beispiele dienen [Mobbin](https://mobbin.com/discover/apps/ios) und [Expo Examples](https://github.com/expo/examples).
