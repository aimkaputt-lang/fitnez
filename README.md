# FitLog – Trainingstagebuch

Eine Fitness-Web-App fürs Handy. Du kannst sie über GitHub Pages hosten und auf dem iPhone zum Home-Bildschirm hinzufügen. Danach startet sie wie eine normale App, ohne Browserleiste, und funktioniert auch offline.

## Funktionen

Die App hat drei Seiten, erreichbar über die Leiste unten:

- **Home:** eigene Workouts erstellen (Name, Übungen, Sätze × Wiederholungen) und mit einem Tipp starten, oder ein freies Training beginnen. Während des Trainings trägst du Gewicht (kg) und Wiederholungen pro Satz ein und hakst ihn mit ✓ ab. Die Werte vom letzten Mal stehen als Vorschlag drin. Ein Pausen-Timer startet automatisch.
- **History:** alle gespeicherten Workouts, nach Monaten sortiert. Ein Monat lässt sich aufklappen, die Zahl in Klammern zeigt die Anzahl der Workouts. Ein Tipp auf ein Workout zeigt alle Sätze, die Dauer und das Volumen.
- **Einstellungen** (Zahnrad oben rechts auf Home): Pausenzeit, Backup exportieren und importieren, alle Daten löschen.
- **Übungen:** Kacheln mit Filter nach Körpergruppe und Trainingsart (Langhantel, Kurzhantel, Maschine, Kabelzug, Körpergewicht). Über 40 Übungen mit Schritt-für-Schritt-Anleitung, Tipps, häufigen Fehlern, einer Körpergrafik der trainierten Muskeln und deinem Fortschritt (Diagramm, Bestleistung). Eigene Übungen lassen sich hinzufügen.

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
- Wenn du die App vom Home-Bildschirm löschst, sind auch die Daten weg. Mach deshalb ab und zu unter **Home → Zahnrad → Backup exportieren** eine Sicherung, z. B. in der Dateien-App oder in iCloud Drive.

## App später ändern

Geänderte Dateien einfach erneut auf GitHub hochladen. Damit iPhones die neue Version sicher laden, in `sw.js` die Zeile `const CACHE = 'fitlog-v10';` hochzählen (z. B. auf `fitlog-v11`). Die App lädt die neue Version automatisch, sobald sie online geöffnet wird.
