# Murmels Gipfelsturm 2.0 – Gameplay-Prototyp

**Datei:** `prototype.html` (eigenständig, ohne Build-Schritt, ohne Engine/Backend). Einfach im Browser öffnen.
`index.html` (das Original) ist **unverändert**.

## Was umgesetzt ist

### Drei Etappen
| Etappe | Inhalt | Checkpoints | Schätze | Geheimgänge |
|---|---|---|---|---|
| **1 · Vorarlberg** | Start am Bodensee-Ufer. Das Tutorial läuft über kurze Hinweise im Spiel, ohne Textfenster: laufen, springen, einrollen, Schanze, Tunnel, Bruchfels. Danach kommen die erste Rollpassage mit Schanze, der erste geheime Murmeltiergang mit Kammer, ein Bach mit morschen Brettern und eine Felsnadel aus Bruchfels. Weiter geht es mit Hängebrett, **Bootsfahrt über den Bodensee** (zwei Boote, Trittsteine), Pfänder-Hängen, Wellen und einer Höhle hinter einer falschen Wand. Zum Schluss Bregenzerwald, Schwarzenberg, Bezau und Rappenlochschlucht. | 8 | 5 | 3 |
| **2 · Tirol** | Steilhang mit Schanze über die Schlucht (schnell) **oder** Höhlenweg (sicher). An der Talstation geht es mit der **Gondel oder** über die Kletterwand mit Fixseil und Steinschlag weiter. Danach Seegrube mit Eis, Brettern und Geheimnische, dann der Nordketten-Grat: Säulen, Bröckelbrücke über dem Abgrund, Bruchfels, Tunnel, Verzweigung, Schanze, Feder. Vom Hafelekar aus folgt die **Lawinenflucht**: Abfahrt mit Hindernissen, Bruchfels, Murmeltiergang unter einem Überhang und rettende Lawinengalerie. | 8 | 4 | 2 |
| **3 · Zermatt** | Senkrechter Nachtaufstieg aufs Matterhorn: Dorf, Gondel zum Schwarzsee, Hörnli (Fixseil mit Steinschlag, Rollnische mit Bruchfels), Solvay (Eisscholle, Föhn-Böen, morsche Bretter, Geheimnische), Schulter (Seil, eingerollt über die Schanze und die Rinne) und Gipfelflanke (Scholle, Föhn, Eis, letztes Seil). Oben **Sonnenaufgang am Gipfelkreuz**, Endanimation und Ergebnis. | 4 Hütten | 2 | 1 |

- Jede Etappe lässt sich einzeln über die **Etappenauswahl** starten. **„Abenteuer starten“** spielt sie der Reihe nach und setzt beim nächsten Start dort fort.
- Etappe 1 und 2 sind aus festen Abschnitten und einem **wiederverwendbaren Abschnitts-Baukasten** (`SEC` im Code) zusammengesetzt. Bausteine: Säulen, Bröckelbrücke, Tunnelhügel mit optionaler Geheimkammer, Rollsprung mit Federgrube, Bruchfels-Tor, Wellen, Fähre/Brett, Verzweigung oben/unten und Federfelsen. `insertSections()` misst die Breite einer Abschnittsfolge vorab und fügt sie an beliebiger Stelle ein. Alles Spätere (Objekte, Checkpoints, Lawine) rückt dabei automatisch mit.

### Mechaniken
- **Murmel-Rolle** (↓ / S halten, auf dem Handy ●):
  - Echte Schwungphysik: bergab wird man schneller, bergauf langsamer. Kaum Reibung, bremsen durch Gegenlenken.
  - Schanzen-Absprünge: Hang-Schwung wird zur Flugbahn.
  - Bruchfels (`O`) zerbricht nur ab Mindesttempo.
  - **Murmeltiergänge**: nur eingerollt passierbar, im Gang ist Ausrollen gesperrt.
  - Kontrolliertes Ausrollen.
  - Dazu Partikel, Sounds, Kamera-Wackeln und Roll-Geräusch.
- **Schrägen** in 45° und 22,5° mit sauberer Kollision.
- **Geheimgänge / Alternativrouten** als System: falsche Wände blenden beim Betreten aus und zählen als Fund. Verzweigungen oben/unten, Höhlenweg und Gondel oder Kletterwand.
- **Spielgefühl:**
  - Sprungsteuerung: Coyote-Time, Sprungpuffer, variable Sprunghöhe, Salto als zweiter Sprung.
  - Rückmeldung: Squash & Stretch, Staub- und Funkenpartikel.
  - Kamera mit Vorausschau.
  - Kurzes Antippen der Sprungtaste geht nicht verloren (neu, siehe unten).
- **Checkpoints:**
  - Kein Game Over und keine Leben.
  - Nach einem Sturz geht es nach 0,75 s am letzten Checkpoint weiter, ohne Neuladen. Gesammeltes bleibt gesammelt.
  - Taste **R**: sofort zurück zum Checkpoint.
  - Statistik: Stürze und Zeit.
- **Lawine:**
  - Eigenständige Verfolgung mit Gummiband: Wer zurückfällt, wird eingeholt; schneller als eine gute Rolle wird sie nie.
  - Warnpfeil, Grollen und Wackeln.
  - Nach einem Neustart in der Fluchtstrecke startet sie mit fairem Vorsprung neu.
  - Die Galerie ist die sichere Zone.
- **Alpenpass** (localStorage, Präfix `murmel-proto-`):
  - Stempel pro Etappe.
  - Bestzeit, Schätze, Geheimgänge, Münzen, wenigste Stürze und Gesamtfortschritt.
  - Zurücksetzen mit Sicherheitsabfrage.
- **Menüs:**
  - Hauptmenü mit Abenteuer, Etappenauswahl, Alpenpass, Einstellungen und Sprache DE/EN.
  - Pause: Weiter, Checkpoint, Neustart, Einstellungen, Menü.
  - Ergebnis: Nächste Etappe, Nochmal, Menü.
  - Einstellungen: Ton, Musik, Wackeln, Touch automatisch/an/aus und Tastenbelegung ändern.
- **Mobil:**
  - Touch-Steuerung mit mehreren Fingern; der Daumen darf zwischen ◀ und ▶ gleiten.
  - Vollbild-Knopf, Hinweis bei Hochformat, gut lesbares HUD.
  - Gamepad wird ebenfalls abgefragt (nicht getestet, siehe unten).

### Steuerung
| Aktion | Tastatur | Touch |
|---|---|---|
| Laufen | ← → / A D | ◀ ▶ |
| Springen (halten = höher), in der Luft nochmal = Salto | Leertaste / ↑ / W | ▲ |
| Einrollen (halten) | ↓ / S | ● |
| Fixseil | ▲ halten = klettern, ● = runter, ▲ + Richtung = abspringen | |
| Neustart am Checkpoint | R | Pause → Checkpoint |
| Pause | Esc / P | II |
| Ton aus/an | M | Einstellungen |

Alle Tasten lassen sich in den Einstellungen umbelegen.

## Änderungen gegenüber dem Original (`index.html`)
- Die Grafik-, Sound- und Musik-Routinen des Originals (Pixel-Art-Kacheln, Hintergründe, Akkordeon-Musik, Sprites) werden übernommen. Neu bzw. ersetzt sind die Physik (Schrägen, Rolle, Schwung), der Level-Baukasten, alle drei Etappen, HUD, Menüs, Alpenpass und Touch.
- Statt 28 Etappen gibt es nur Vorarlberg, Tirol und Zermatt. Das Lebens-/Game-Over-System ist durch sofortige Checkpoint-Neustarts ersetzt.
- Neue Kacheln: Schrägen, Bruchfels, Murmeltiergang, Hintergrundwand für Höhlen und falsche Wände.
- Bei der Entwicklung gefundene und behobene Fehler:
  - Schrägen blockierten beim Laufen und Rollen.
  - Man fiel durch Schrägen, wenn man in der Vorwärtsbewegung darauf landete.
  - Ein Salto kurz nach einer Feder bremste den Federsprung aus.
  - Federn schleuderten ohne gehaltene Sprungtaste nur halb so hoch.
  - **An drei Zermatt-Seilen kam man oben nicht vom Seil herunter.**
  - In eine Gondel auf gleicher Höhe konnte man nicht einsteigen.
  - Kurz angetippte Sprünge gingen verloren.
  - Der Hochformat-Hinweis erschien nie (CSS-Selektor).
  - Hängebretter endeten eine Kachel vor dem Ufer.

## Tests, die tatsächlich durchgeführt wurden
Alle Tests laufen automatisiert in Chromium (Playwright) gegen `prototype.html`. Die Skripte liegen in `prototype-tests/`. Mit `?test` in der URL ist der Zufall fest eingestellt, und die Test-Schnittstelle `window.__proto` ist aktiv.

1. **`node prototype-tests/ui.js` → 42/42 bestanden.** Geprüft wird:
   - Menüs und Etappenauswahl; Tastatur (Laufen, Sprung-Antippen); Pause hält die Zeit an.
   - Rolle durch den Tunnel, Ausrollen im Gang gesperrt.
   - Bruchfels: hält beim Laufen, bricht beim Rollen. Schanze schleudert.
   - Absturz → Checkpoint in 45 Frames; kein Game Over nach 6 Stürzen; Taste R.
   - Boot trägt Murmel.
   - Lawine startet, erwischt Stehenbleibende und setzt sich nach dem Neustart zurück.
   - Ziel → Ergebnis → Alpenpass-Speicherung und -Anzeige.
   - Abenteuer-Reihenfolge und Fortsetzen.
   - Zermatt-Gipfel → Endsequenz → Ergebnis.
   - Sprache wird gespeichert.
   - Emuliertes iPhone im Querformat: Touch-Knöpfe sichtbar und ≥ 44 px, ▶ per Touch bewegt Murmel, Hochformat-Hinweis.
   - Keine JavaScript-Fehler.
2. **`node prototype-tests/reach.js 0|1|2`:** Graphensuche über alle Stehplätze (Sprung höchstens 3 Reihen hoch und 4 Spalten weit, Seile, Federn, Plattformen, Schanzen). In allen drei Etappen sind **Ziel, alle Checkpoints und alle Schätze erreichbar**.
3. **`node prototype-tests/bot.js 0` und `bot.js 1`:** Ein heuristischer Spiel-Bot spielt mit echten Eingaben vom Start bis ins Ziel.
   - **Vorarlberg:** geschafft, 0 Stürze, 3727 Frames ≈ **62 s**.
   - **Tirol:** geschafft, inklusive Lawine, 2 Stürze, 3724 Frames ≈ **62 s**.
   - Der Bot sucht keine Geheimgänge und sammelt nicht gezielt; die Zeiten sind direkte Läufe.
4. **`node prototype-tests/ropes.js`:** Alle 6 Fixseile lassen sich greifen, erklettern und oben verlassen.
5. **`node prototype-tests/zermatt.js`:** Gondel Zermatt → Schwarzsee einsteigen und oben aussteigen; erstes Seil erklettern.

**Nicht getestet:**
- Kein Mensch hat den Prototyp gespielt.
- Kein echtes Handy oder Tablet (nur Emulation).
- Kein Gamepad.
- Klang und Musik (Headless-Browser).
- Zermatt wurde nicht komplett durchgespielt, auch nicht vom Bot, weil der Bot nur waagrecht spielt. Dort gibt es nur die Erreichbarkeitsprüfung, die gezielten Mechanik-Tests und den Test der Gipfelsequenz.

## Bekannte Probleme / offene Punkte
- **Spieldauer:** Direkte Bot-Läufe dauern je ca. 1 Minute für Vorarlberg und Tirol. Zermatt ist nicht gemessen. Meine **Schätzung** (nicht gemessen) für geübte Spieler, die beim ersten Mal Schätze und Geheimgänge mitnehmen: etwa **5–7 Minuten insgesamt**. Damit liegt der Prototyp vermutlich **unter dem Ziel von 8–12 Minuten**. Mit dem Baukasten lässt er sich schnell verlängern, weitere Abschnitte sollten aber erst nach echten Spieltests dazukommen.
- Die Kletterwand in Tirol (Seil im Steinschlag) verlangt, dass man auf den Staub-Warnungen stehen bleibt. Der Bot ist dort ohne diese Regel gestorben. Die Gondel ist die sichere Alternative.
- Das Höhlen-Seil in Tirol reicht oben ein paar Kacheln über das Plateau hinaus (nur optisch).
- Die Sprache folgt beim ersten Start der Browsersprache; in Englisch eingestellten Browsern erscheint also Englisch.
- Die Pixel-Schrift wird von Google Fonts geladen. Offline greift die Ersatzschrift.
- Die Leistung auf schwachen Geräten wurde nicht gemessen.

## Empfehlungen für die übrigen 25 Etappen
1. **Baukasten statt Handarbeit:** Neue Etappen aus `SEC`-Bausteinen plus 1–2 handgebauten Höhepunkten zusammensetzen. Pro Region eigene Bausteine ergänzen (z. B. Seilbahn-Kette, Eisfall, Gletscherspalte, Zahnradbahn).
2. **Jede Etappe bekommt *eine* neue Hauptidee** und kombiniert sie mit bekannten Mechaniken. Die drei Prototyp-Etappen zeigen das Muster: Tutorial → Verfolgung → Vertikalaufstieg.
3. **Automatische Prüfung als Pflicht:** `reach.js` (alles erreichbar) und der Bot (durchspielbar, Zeit) für jede Etappe laufen lassen, am besten bei jedem Commit. Der Bot braucht für senkrechte Etappen noch eine Wegpunkt-Steuerung.
4. **Spieltests mit Menschen** vor dem Ausbau: Zeiten und Sturz-Stellen über die vorhandene Statistik sammeln und Bausteine danach feinjustieren (Säulenabstände, Brett-Takt, Lawinen-Tempo).
5. **Level als Daten:** Die Abschnittsfolgen sind schon jetzt fast reine Daten. Ein kleines JSON-Format pro Etappe würde Bearbeitung und Übersetzung vereinfachen.
6. Für den Alpenpass gehören pro Etappe 1 Stempel, 3–5 Schätze und 1–3 Geheimgänge eingeplant, damit sich Wiederspielen lohnt.
