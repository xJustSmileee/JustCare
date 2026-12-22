# JustCare

Offline-Lern-App für die Pflegeausbildung: Karteikarten, Lernplan, Quiz, Prüfungen, Medikamentenrechnen und Nachschlagewerk.

- `pflegelern.update`: unterschriebene Oberfläche, die sich die Android-App selbst holt
- `docs/`: Internet-Fassung fürs iPhone, entsteht automatisch aus `projekt/web/` und der Oberfläche: https://xjustsmileee.github.io/JustCare/
- `projekt/`: Quellcode der Android-App
- Die Bilder der vier Designs wurden mit ChatGPT erstellt.

Alle Eingaben bleiben auf dem Gerät. Die Inhalte dienen dem Lernen und ersetzen keine Fachliteratur.

## Neue Version veröffentlichen

1. Änderungen in `projekt/app/src/main/assets/` machen.
2. `UPDATE-VEROEFFENTLICHEN.bat` starten. Die Versionsnummer steigt dabei automatisch. Der Signaturschlüssel liegt nicht in diesem Ordner.

Bei Änderungen am Kotlin-Teil `app-native` in `index.html` und `NATIV` in `Update.kt` erhöhen. Dann ist auch eine neue APK nötig (`APK-BAUEN.bat`).

Hinweis: Intern heißt die App weiter `de.pflegelern.app`. Diese Kennung und der Schlüssel dürfen sich nicht ändern, sonst lassen sich installierte Apps nicht mehr aktualisieren.
