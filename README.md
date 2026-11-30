# KKG Planer 📚

Schulplaner-Web-App (PWA) für das **Kaiser-Karls-Gymnasium Aachen** – im Neobrutalismus-Design.
Läuft komplett über **GitHub Pages**, wird auf iPhone und iPad wie eine echte App installiert und funktioniert offline.

## Funktionen

- **Heute**: aktuelle/nächste Stunde mit Restzeit, Tagesübersicht, fällige Hausaufgaben, Klausur-Countdown, Notenschnitt
- **Stundenplan-Import**: Klasse 5a–10d oder EF/Q1/Q2 wählen, Wahlfächer/Kurse antippen – Stunden, **Räume**, Kurse und Lehrkraft-Kürzel werden automatisch übernommen (inkl. 14-tägiger Stunden: A = ungerade, B = gerade KW)
- **Stundenplan**: Tages- und Wochenansicht mit dem KKG-Stundenraster (1.–11. Stunde, Pausen), Raum bei jeder Stunde, Hinweis bei Raumwechsel
- **Räume**: freie Räume zu jeder Stunde finden, Wochenbelegung jedes Raums nachschlagen
- **Hausaufgaben**: mit Fälligkeit „Nächste Stunde“ (automatisch aus dem Stundenplan), gruppiert nach Überfällig/Heute/Morgen/…
- **Klausuren & Tests**: Countdown, Thema, Export in die Kalender-App (.ics, mit Erinnerung am Vortag), Note direkt nachtragen
- **Noten**: Noten 1–6 (mit +/–) oder Punkte 0–15, schriftlich vs. sonstige Mitarbeit, Gewichtung pro Fach, Gesamtschnitt
- **Fächer**: alle KKG-Fächer mit Farbe, Lehrkraft, Raum und Link zur Fachseite
- **Lehrkräfte**: alle Kürzel mit Fächern, durchsuchbar; Namen/Notizen kannst du privat selbst ergänzen
- **Notizen**, **KKG-Links** (Vertretungsplan, Termine …), **Backup** als JSON
- **Sync iPhone ⇄ iPad** über einen privaten GitHub Gist

## 1. Veröffentlichen mit GitHub Pages

1. Neues Repository auf github.com anlegen (z. B. `kkg-planer`).
2. Alle Dateien aus der ZIP hochladen (*Add file → Upload files*, alles auf einmal hineinziehen). Es gibt keine Unterordner.
3. Im Repo: **Settings → Pages → Build and deployment → Source: „Deploy from a branch“**, Branch `main`, Ordner `/ (root)` → **Save**.
4. Nach ca. 1 Minute ist die App erreichbar unter `https://<dein-name>.github.io/kkg-planer/`.

## 2. Auf iPhone & iPad installieren

1. Die Adresse in **Safari** öffnen.
2. Teilen-Symbol → **„Zum Home-Bildschirm“** → Hinzufügen.
3. Die App ab jetzt immer über das Symbol auf dem Home-Bildschirm öffnen (dort läuft sie im Vollbild und offline).

## 3. Sync zwischen iPhone und iPad einrichten

Die Daten liegen zuerst nur lokal auf dem Gerät. Für den Abgleich wird ein **privater Gist** in deinem GitHub-Konto genutzt:

1. github.com → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
2. Name z. B. „KKG Planer“, Ablauf z. B. 1 Jahr. Unter **Account permissions → Gists → „Read and write“**. Sonst nichts auswählen.
   *(Alternativ: klassischer Token nur mit dem Scope `gist`.)*
3. In der App: **Mehr → Einstellungen → Sync** → Token einfügen → **Verbinden**.
4. Auf dem zweiten Gerät dasselbe mit demselben Token. Die App findet den vorhandenen Gist automatisch und führt die Daten zusammen.

Synchronisiert wird automatisch: beim Öffnen, kurz nach jeder Änderung, beim Wechsel zurück in die App und alle 2 Minuten.
Bei gleichzeitigen Änderungen gewinnt pro Eintrag die neuere Änderung.

> Der Token wird nur auf dem jeweiligen Gerät gespeichert, nie im Gist oder im Repo. Der Gist ist „secret“, also nicht öffentlich gelistet.
> Wer den Link kennt, könnte ihn aber öffnen. Trag deshalb keine sensiblen Daten in Notizen ein.

## Datenschutz

- Lehrkräfte sind im Code **nur mit Kürzel und Fächern** hinterlegt, ohne Namen. Aus den Stundenplänen wurden die Namen der Klassenleitungen nicht übernommen.
- Alles, was du einträgst, bleibt auf deinen Geräten und, falls aktiviert, in deinem eigenen privaten Gist. Es gibt keinen Server und kein Tracking.

## Anpassen

- **Stundenraster, Fächer, Lehrer-Kürzel, Links**: `data.js`
- **Stundenpläne** (Stand 16.07.2026): `plans.js`. Bei einem neuen Schulplan diese Datei ersetzen; danach in der App unter *Plan → Import* neu übernehmen (deine Kurswahl bleibt gespeichert).
- **Farben & Design**: Variablen oben in `style.css`
- Nach Änderungen in `sw.js` die `VERSION` erhöhen, damit installierte Apps das Update laden.
- Zum Testen einer Uhrzeit: `…/?now=2026-12-01T10:05`

## Grenzen einer Web-App auf iOS

- Push-Benachrichtigungen bräuchten einen eigenen Server. Für Erinnerungen an Klausuren gibt es den **.ics-Export** in die Kalender-App.
- Widgets und Apple Watch sind nur mit einer nativen App möglich.
