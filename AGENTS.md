# Projektregeln

- Bewahre Expo, React Native Web, das native Ziel und den lokalen Datenspeicher. Ergänze Datenmodelle rückwärtskompatibel.
- Nutze Farben, Abstände, Typografie und Elemente aus src/ui.tsx. Details stehen in DESIGN_SYSTEM.md.
- Die App ist ein Gartenjournal. Nutze offene Zeilen, wenige farbige Flächen und moderate Ecken. Keine dekorativen Badges oder generische Kartenraster.
- Bewahre die Silhouette des bestehenden Ziegli und die Kombination aus Fell, Kleidung und Accessoires. Verwende Animationen für Zustände und Handlungen. Respektiere reduzierte Bewegung.
- Prüfe Pixel-Layout und Tastaturbedienung sowie 375, 390, 768, 1024 und 1440 Pixel. Behaupte keine Geräte- oder WCAG-Prüfung ohne entsprechende Kontrolle.
- Bewahre die lokale Datengrenze. Nur freigegebene Erinnerungspläne und Push-Abonnements verlassen das Gerät. VAPID-Schlüssel gehören in Cloudflare-Secrets.
- Prüfe Änderungen mit npm run typecheck, npm run lint, npm test und npm run build:web. Veröffentliche Deployments nur auf ausdrücklichen Auftrag.
