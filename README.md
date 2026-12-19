# FitLog – Trainingstagebuch

Eine Fitness-Web-App fürs Handy. Du kannst sie über GitHub Pages hosten und auf dem iPhone zum Home-Bildschirm hinzufügen. Danach startet sie wie eine normale App, ohne Browserleiste, und funktioniert auch offline.

## Funktionen

- **Training loggen:** Gewicht (kg) und Wiederholungen für jeden Satz eintragen und mit ✓ abhaken. Die Werte vom letzten Mal werden als Vorschlag angezeigt.
- **Pausen-Timer:** startet automatisch nach jedem abgehakten Satz und ist einstellbar.
- **Trainingspläne:** eigene Pläne mit beliebig vielen Trainingstagen, Übungen, Sätzen und Wiederholungen erstellen.
- **Übungsbibliothek:** über 40 Übungen mit Schritt-für-Schritt-Anleitung, Tipps, häufigen Fehlern und einer Körpergrafik der trainierten Muskeln. Eigene Übungen lassen sich hinzufügen.
- **Fortschritt:** Diagramm pro Übung, Bestleistungen 🏆 und ein geschätztes Maximalgewicht.
- **Verlauf & Backup:** alle Trainings im Überblick, dazu Export und Import als Datei.

## Auf GitHub Pages veröffentlichen

1. Auf [github.com](https://github.com) anmelden und oben rechts auf **+ → New repository** gehen.
2. Einen Namen vergeben, z. B. `fitlog`, **Public** wählen und **Create repository** klicken.
3. Auf der neuen Seite den Link **„uploading an existing file“** anklicken.
4. Diese Dateien und Ordner hineinziehen:
   `index.html`, `app.js`, `data.js`, `styles.css`, `sw.js`, `manifest.webmanifest` und den Ordner `icons`.
   Danach auf **Commit changes** klicken.
5. Im Repository auf **Settings → Pages** gehen.
   Unter *Build and deployment* bei **Source** „Deploy from a branch“ wählen, dann Branch **main** und Ordner **/ (root)**. Mit **Save** bestätigen.
6. Nach etwa 1–2 Minuten ist die App erreichbar unter:
   `https://DEIN-GITHUB-NAME.github.io/fitlog/`

## Auf dem iPhone installieren

1. Die Adresse oben in **Safari** öffnen.
2. Unten auf das **Teilen-Symbol** tippen (Quadrat mit Pfeil nach oben).
3. **„Zum Home-Bildschirm“** wählen und **Hinzufügen** antippen.

Ab jetzt startet FitLog wie eine App über das Symbol auf dem Home-Bildschirm.

## Wichtig zu deinen Daten

- Alle Daten bleiben **nur auf deinem iPhone** und werden nirgendwohin hochgeladen.
- Die Home-Bildschirm-App hat einen eigenen Speicher, getrennt von Safari.
- Wenn du die App vom Home-Bildschirm löschst, sind auch die Daten weg. Mach deshalb ab und zu unter **Verlauf → Backup exportieren** eine Sicherung, z. B. in der Dateien-App oder in iCloud Drive.

## App später ändern

Geänderte Dateien einfach erneut auf GitHub hochladen. Damit iPhones die neue Version sicher laden, in `sw.js` die Zeile `const CACHE = 'fitlog-v3';` hochzählen (z. B. auf `fitlog-v4`). Die App aktualisiert sich dann beim nächsten oder übernächsten Öffnen.
