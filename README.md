# divelog

Persönliches Tauch-Logbuch als Web-App fürs iPhone. Kein App Store, kein Mac, kein Account. Alle Daten bleiben lokal auf dem Gerät.

## Funktionen
- Logbuch mit Nummer, Datum, Platz, Tiefe, Dauer, Temperatur, Sicht, Flaschendruck, Buddy, Sichtungen, Bewertung, Notizen
- Karte mit Tauchplätzen (OpenStreetMap dunkel oder Satellit), Plätze per Tippen oder GPS setzen
- Standard-Ausrüstung wird automatisch vorausgefüllt
- Statistik: Rekorde, Tauchgänge pro Jahr, Top-Plätze, Sichtungen
- Backup als eine JSON-Datei, Speicherort frei wählbar, und Wiederherstellen
- Tauchgänge an den Buddy schicken (es kommen nur fehlende dazu)
- Offline nutzbar (Service Worker)

## Installation auf dem iPhone
1. Die Adresse der App in **Safari** öffnen.
2. **Teilen** → **Zum Home-Bildschirm**.
3. divelog vom Home-Bildschirm starten.

## Technik
Reines HTML/CSS/JavaScript ohne Build-Schritt. IndexedDB als Speicher, Leaflet für die Karte (im Ordner `vendor/`).
Lokal testen: `npx http-server .` und `http://localhost:8080` öffnen.
