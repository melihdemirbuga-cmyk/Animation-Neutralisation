# Das unsichtbare Rätsel

Ein interaktiver 3D-Unterrichtsfilm mit leiser, abschaltbarer Originalmusik für einen problemorientierten Einstieg zur Neutralisation. Chemie · Gymnasium · Jahrgang 9 · 100 Sekunden · Version 1.2.

## Sofort im Unterricht verwenden

1. **`Unterricht-starten.html` doppelklicken.** Alternativ `Start-Windows.cmd` öffnen. Es ist keine Installation, Internetverbindung oder Serveranwendung nötig.
2. Im aktuellen Chrome, Edge, Firefox oder Safari öffnen. Hardwarebeschleunigung/WebGL 2 muss verfügbar sein.
3. **F** für Vollbild, dann **Unterricht starten** oder **Leertaste**. Maus aus dem Bereich der Bedienleiste bewegen.
4. Die Bedienoberfläche verschwindet nach kurzer Inaktivität. **H** blendet sie sofort aus. Mausbewegung blendet sie wieder ein.
5. Standardmäßig hält jede der sechs Szenen an. Mit **Nächste Szene** oder der **Leertaste** wird erst auf deinen Druck weitergespielt; Bild und Musik bleiben in der Denkpause angehalten. Nach Szene 6 bleibt das Schlussbild stehen, der einzelne Button **Neu starten** beginnt wieder von vorn.

Für eine Vorführung ohne Zwischenstopps in der Bedienleiste **Am Stück** wählen. Die reine Filmzeit beträgt weiterhin 100 Sekunden; Denkpausen kommen im Unterrichtsmodus hinzu.

Die einzelne HTML-Datei enthält JavaScript, CSS, Shader und prozedural erzeugte Materialien. Sie lässt sich allein auf einen USB-Stick oder einen anderen Rechner kopieren. Der Ordner `dist/` enthält zusätzlich den regulären Produktionsbuild und eine weitere Kopie der eigenständigen HTML-Datei.

macOS: direkt die HTML-Datei öffnen. Optional `Start-macOS.command` verwenden; bei fehlendem Ausführungsrecht einmal `chmod +x Start-macOS.command` ausführen.

## Unterrichtlicher Einsatz

Die fachliche Auflösung erfolgt **nach** dem Film im Unterricht. Es gibt eine zurückhaltende Ambient-Musik, keine Sprecherstimme, keine Reaktionsgleichung, keine pH-Skala und keine Darstellung eines Reaktionsmechanismus. Mit **M** lässt sich die Musik vollständig stummschalten. Die Schrift im laufenden Film beschränkt sich auf Gefäß-/Teilchenbezeichnungen und die Modellkennzeichnung. Die Startseite, Szenenauswahl und Begleitinformationen sind für die Lehrkraft und verschwinden zur Vorführung.

Vorwissen: saure/basische Lösungen, Indikatoren, Ionen, Oxonium- und Hydroxid-Ionen.

Nach dem Film zunächst unverfälschte Beobachtungen sammeln. Anschließend können die Lernenden eine eigene Problemfrage und Hypothesen zu den Teilchenvorgängen formulieren oder zeichnen. Geeignete offene Impulse:

- „Was habt ihr beobachtet?“
- „Was überrascht euch daran?“
- „Welche Frage müssten wir untersuchen?“
- „Wie könnte eure Vermutung im Teilchenmodell aussehen?“

Die grüne Mischung steht im Schlussbild oben. Die beiden Modellbereiche darunter gehören zu den **ursprünglichen** Proben: links Salzsäure, rechts Natronlauge. Feine Verbindungslinien verbinden jeweils eine Referenzprobe mit ihrem eigenen Modell. Es wird keine Teilchenzusammensetzung der fertigen Mischung gezeigt.

## Ablauf

| Filmzeit | Szene | Visuelle Handlung |
|---|---|---|
| 0–12 s | Die Ausgangsstoffe | Gleich gefüllte farblose Proben, langsame Kamerafahrt |
| 12–27 s | Zwei Gegensätze | Gleiche Indikatortropfen, Makrofahrt, Farbschlieren, rötliche/blauviolette Referenzen |
| 27–48 s | Das überraschende Ereignis | Zwei vorgefüllte Transfergefäße, gleiche Volumina, lokale Farbbereiche, grüne Mischung |
| 48–65 s | In die unsichtbare Welt | Rückkehr zur linken Ausgangsprobe, Zoom und fließender Übergang zum gekennzeichneten Modell |
| 65–85 s | Zwei Teilchenwelten | Elektroneutrale, räumlich getrennte Modelle der ursprünglichen Lösungen |
| 85–100 s | Der ungelöste Moment | Langsame Annäherung der Bereiche ohne Kontakt oder Reaktion; gemeinsames Schlussbild |

## Bedienung

| Taste / Bedienfeld | Funktion |
|---|---|
| Leertaste | Start / Pause / Fortsetzen; am Szenenende nächste Szene; nach Filmende von vorn starten |
| F | Vollbild ein/aus |
| R | Von vorn neu starten |
| ← / → | Je 5 Sekunden zurück / vor |
| 1–6 | Direkt zum Beginn der entsprechenden Szene |
| H | Bedienleiste aus-/einblenden |
| M / ♪ | Musik stummschalten / einschalten |
| Lautstärkeregler | Lautstärke der Musik anpassen |
| Esc | Hinweise schließen / Browser-Vollbild verlassen |
| Nächste Szene | Startet nach einer Denkpause genau die nächste Szene |
| Mit Szenenstopps / Am Stück | Unterricht mit selbst bestimmten Pausen / durchgehender Film |
| Zeitleiste | Beliebige Filmzeit wählen, auch bei Pause |
| 0,5× / 1× / 1,5× | Wiedergaberate; bei 1× dauert der Film 100 s |
| Low / High / Ultra | Darstellungsqualität ändern |
| ⓘ | Begleitinformationen für Lehrkräfte; pausiert den Film |

Während ein Auswahlfeld oder die Zeitleiste fokussiert ist, bleiben deren eigene Tastaturfunktionen erhalten. Mit Tab lässt sich der Fokus verlassen.

## Modellgrenzen und fachliche Entscheidungen

- Gleich konzentrierte, verdünnte Ausgangslösungen: jeweils **0,01 mol/l**, gleiches Referenzvolumen **50 ml**. Proben und Transferportionen repräsentieren jeweils dasselbe Volumen. Die Originalproben bleiben unangetastet. Das Zielvolumen entspricht exakt der Summe beider Transferportionen; die geometrischen Füllhöhen werden über die Gefäßquerschnitte verknüpft.
- Universalindikator wird in kleinen, gleichen Mengen dargestellt. Tropfen und Indikatormenge sind aus Gründen der Sichtbarkeit vergrößert. Ihre Volumenänderung und Säure-/Basenwirkung werden vernachlässigt. Beides sind didaktische Vereinfachungen, keine Vorgaben für einen quantitativen Laborversuch.
- **Rötlich (sauer), blauviolett (basisch) und grün (neutral) sind idealisierte Farben des Universalindikators.** Reale Farben hängen unter anderem von Konzentration, Herstellung und Alter des Indikators ab. Vor der Vorführung mit dem eigenen Versuch abgleichen und gegebenenfalls konfigurieren.
- Der Mischungs-Shader berechnet ein räumliches, vorzeichenbehaftetes Überschussfeld. Lokaler Säureüberschuss wählt den sauren, lokaler Basenüberschuss den basischen Indikatorzustand; bei abnehmendem Überschuss entsteht der grüne Zustand. Es wird **keine rote und violette RGB-Farbe zu einer „neutralen Farbe“ gemittelt**. Die Farbfunktion ist dennoch eine visuelle Näherung und kein berechnetes Indikatorgleichgewicht.
- Das Strömungsmodell nutzt ein prozedurales, verformtes 3D-Feld und eine Volumenintegration mit analytischen Gefäßgrenzen. Es ist keine CFD-, Reaktionskinetik- oder Molekulardynamiksimulation. Die Füllstände sind volumenbasiert; gekippte Transfergefäße erhalten eine horizontale, am Gefäß begrenzte Flüssigkeitsoberfläche über numerische Volumenintegration.
- Pro Modellbereich: vier positive und vier negative Ionen, also jeweils elektrische Neutralität. Beide Ausgangsmodelle enthalten gleich viele Oxonium- bzw. Hydroxid-Ionen. Es verschwinden keine Ionen. Die beiden Bereiche berühren sich vor dem Ende nicht.
- Standardmäßig 112 Wassermoleküle pro Bereich, gegenüber acht Ionen. Wasser ist gegenüber der realen Konzentration extrem unterrepräsentiert. Größen, Abstände, Bewegungen und Wasser/Ionen-Verhältnis sind **vereinfacht und nicht maßstabsgetreu**. Ionen sind zur Erkennbarkeit vergrößert. Indikatorteilchen, Hydrathüllen und Wasserautoprotolyse sind ausgelassen.
- Wassermoleküle besitzen eine gewinkelte Geometrie (104,5°), Oxonium ein O- und drei H-Atome in einer stilisierten trigonal-pyramidalen Anordnung, Hydroxid ein O- und ein H-Atom. Na⁺ und Cl⁻ sind einatomig. Atomfarben sind über die Szenen konsistent; Wasser wird nur transparenter und kleiner gezeigt.
- Der Zoom ist ein Filmübergang in ein ausdrücklich gekennzeichnetes Modell, kein Blick durch ein optisches Mikroskop. Die Modellbereiche nähern sich als Ganzes; es gibt keine selektive Annäherung einzelner Ionensorten und keine Protonenübertragung.
- Glasreflexionen, Brechung, Menisken und Oberflächenwellen sind Echtzeitdarstellungen. Schwache Lichtstreuung wird durch Raumtiefe/Fog und einen Fokusübergang angenähert; es gibt keine rechenintensive volumetrische Strahlverfolgung.

## Anpassbare Parameter

Nach Quellcodeänderungen `npm run build` ausführen. Die ausgelieferte einzelne HTML-Datei wird dabei automatisch erneuert.

| Datei | Parameter |
|---|---|
| `src/config/ChemistryConfig.ts` | Indikatorfarben (`indicator`), Atom-/Ionenfarben, Konzentrationsbeschriftung, Referenzvolumen, Füllhöhe, Radien, Ionenpaare, Teilchenbeschriftungen, Wassermolekülwinkel |
| `src/config/VisualConfig.ts` | Lichtstärke, Belichtung, Seed, Kameraparallaxe (`cameraMotion`), Wassermenge je Qualitätsstufe, Auflösung, Raymarch-Schritte, Schatten, Postprocessing, automatische UI-Ausblendung |
| `src/config/AudioConfig.ts` | Musik aktivieren, Grundlautstärke, Audio-Abtastrate, Ein-/Ausblendzeiten |
| `src/config/InteractionConfig.ts` | Standard-Abspielmodus und die tatsächlich verfügbaren Aktionen je Szenenende; aktuell genau ein Weiter-Button, am Schluss Neu starten |
| `src/config/TimelineConfig.ts` | Gesamtdauer, relative Dauer der sechs Szenen, Ereigniszeiten der 100-s-Regiefassung |
| `src/core/CameraController.ts` | Kamerapositionen, Blickziele und Brennweiten der Regiefassung |

`duration` ändert die gesamte Abspieldauer. `sceneDurations` verteilt diese Dauer proportional auf die Szenen; dadurch lassen sich Beobachtungs- und Denkzeiten verlängern. Eine stückweise Zeitabbildung passt alle Objekt-, Kamera-, Flüssigkeits- und Modellzustände gemeinsam an. Die `events`-Werte beschreiben Zeiten innerhalb der ursprünglichen 100-s-Regiefassung; nach Ereignisänderungen die angrenzenden Kamera-/Pipettenfahrten visuell kontrollieren.

`sampleVolumeML` und `concentrationMolL` dokumentieren die fachliche Referenz, sind keine Eingaben einer quantitativen Reaktionsrechnung. Die Konzentrationsbeschriftung wird aus der Konfiguration erzeugt. Bei Änderung der Konzentration muss die Indikatorfarbe experimentell abgeglichen werden.

Das voreingestellte Maximum von vier Ionenpaaren passt zur kuratierten Komposition. Bei zusätzlichen Paaren die Positionsliste in `MolecularSystem.ts` erweitern, um Überlagerungen zu vermeiden.

## Architektur

`Timeline` ist die einzige Wiedergabeuhr. Kameras, Flüssigkeitsfüllstände, Farbfelder, Tropfen, Transfergefäße und Moleküle werden direkt aus der aktuellen Filmzeit berechnet. Teilchenpositionen sind durch einen festen Seed reproduzierbar; es gibt keinen fortlaufend integrierten Simulationszustand. Pause und Rücksprung verändern den nächsten Zustand nicht.

`Laboratory` und `MolecularWorld` werden in lokale Render Targets gezeichnet. Ein Composite-Shader führt den räumlichen Übergang und das gemeinsame Schlussbild zusammen. High/Ultra verwenden einen Farb-/Tonemapping-Pass und anschließend FXAA im dafür erforderlichen sRGB-Raum. Gemeinsame Geometrien und InstancedMesh reduzieren die Renderkosten der Wassermoleküle.

In High/Ultra wird die tatsächliche Laborszene einschließlich Flüssigkeiten einmal ohne Glaswände und aufgedruckte Markierungen aufgenommen. Die Glaswände nutzen dieses Bild für gekrümmte, normalengeführte Lichtbrechung sowie Fresnel- und Softboxreflexionen. Beschriftungen werden anschließend genau einmal darüber gezeichnet. Low verwendet dieselbe Konturbeleuchtung ohne den zusätzlichen Brechungspass. Die Brechung bleibt eine Screen-Space-Approximation; sie ist kein physikalischer Mehrfachstrahlen-Tracer.

## Musik

Die Musik ist eine für dieses Projekt programmierte, langsame modale Klangfläche mit wenigen weichen Obertönen. Sie enthält keine Sprachaufnahme, kein Schlagzeug, keine dramatischen Reaktionssignale und keinen harmonischen Schlussakkord, der das Rätsel als gelöst inszenieren würde. Alle Audiodaten entstehen lokal über `OfflineAudioContext`; es werden keine Musikdateien, Dienste oder fremden Aufnahmen geladen.

Audio beginnt erst nach einer Bedienhandlung. Pause, Fortsetzen, Zeitsprung, Neustart und Wiedergaberate werden mit der Filmzeit synchronisiert. Beim Ausblenden des Browserfensters pausiert auch die Musik. Kurze Lautstärkerampen vermeiden harte Anschlüsse; vor dem Schlussbild klingt die Musik aus. **M** schaltet sie ab, der Regler verändert die Lautstärke. Die musikalische Gestaltung ist in `src/audio/Score.ts`, die Grundlautstärke und Ausblendung in `src/config/AudioConfig.ts` anpassbar. Eine lokal exportierte Hörprobe liegt nach der Audioprüfung in `qa/Musik-Hoerprobe.wav`.

Die Wiedergabe zeichnet im Pause- und Schlusszustand kein neues Bild. Die Auflösung ist je Qualitätsstufe begrenzt; bei hohen gemessenen Bildzeiten wird sie reduziert, wobei sowohl CPU-Renderkosten als auch der Abstand tatsächlich angezeigter Frames berücksichtigt werden. 60 FPS sind ein Ziel auf geeigneter Hardware, keine für jeden Schullaptop belegte Garantie. Low reduziert Wasserzahl, Volumenschritte, Auflösung und Postprocessing und ersetzt die aufwendige Glastransmission durch eine transparente Reflexionsdarstellung.

## Entwicklung und Prüfung

Voraussetzung für Änderungen: Node.js 22.13 oder neuer und npm. Nur die erste Abhängigkeitsinstallation benötigt Internet.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
npm run test:browser
npm run test:playback
npm run test:audio
npm run test:interaction
npm run test:performance
```

`npm test` prüft die zentrale Zeitsteuerung. `npm run test:browser` öffnet die tatsächlich gebaute einzelne HTML-Datei offline in Chrome, erfasst Schlüsselszenen in 1920×1080 und das Schlussbild in 1280×720, prüft deterministische Rücksprünge einschließlich Bildgleichheit, Ionenzusammensetzung, Ladungsbilanz, Volumenerhaltung, eingefrorenes Ende, Tastatursteuerung, Browser-/Shaderfehler und externe Netzwerkanfragen. Der Chrome-Pfad kann über `CHROME_PATH` gesetzt werden. Die Bildprüfung verwendet die verfügbare Standard-Grafikimplementierung; über `SOFTWARE_RENDERER=1` lässt sich SwiftShader als Software-Fallback wählen. `npm run test:playback` prüft zusätzlich einen durchgehenden 100-s-Abspieldurchlauf bei 1280×720 in Low. Ergebnisse einschließlich erkannter Grafikimplementierung und Bildschirmaufnahmen liegen in `qa/`.

Technische Referenzen: [Three.js-Dokumentation](https://threejs.org/docs/), [Vite-Produktionsbuild](https://vite.dev/guide/build), [Web Audio / OfflineAudioContext](https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext). Bibliotheken sind lokal gebündelt; diese Links werden vom Film nicht aufgerufen.

Die optionale Videoexportfunktion ist nicht Bestandteil dieser Fassung. Die interaktive Offline-Datei ist das auslieferbare Unterrichtsmedium.

Die kritische Sichtprüfung mit Befunden zu allen sechs Szenen und den umgesetzten Korrekturen steht in `QUALITAETSPRUEFUNG.md`. Aktuelle Browser-, Audio-, Leistungs- und Abspielprüfungen liegen in `qa/`.

## Farbwahl und Interaktion in Version 1.2

Für die gewünschte Farbfolge wurde auf **Universalindikator** umgestellt: Salzsäure rötlich, Natronlauge blauviolett, die Mischung gleicher Portionen grün. Rotkohlindikator wäre für ein neutrales grünes Ergebnis nicht die passende Bezeichnung. Die fachliche Zuordnung ist zum Beispiel in [pH and Color Change der American Chemical Society](https://www.acs.org/middleschoolchemistry/lessonplans/chapter6/lesson8.html) beschrieben. Kommerzielle Universalindikatoren unterscheiden sich; die Darstellung bleibt am eigenen Realversuch abzugleichen.

Der Unterrichtsmodus hält die letzte Ansicht der abgeschlossenen Szene fest. Die nächste Szene wird vor dem Weiterklick nicht angeschnitten. Die Musik stoppt während jeder Denkpause und setzt passend zur Filmzeit wieder ein. Der Button selbst verrät keine Erklärung. Weitere inhaltliche Wahlmöglichkeiten sind noch nicht eingebaut; erst nach ihrer Festlegung werden passende Aktionen und Szenen ergänzt. Die Liste in `src/config/InteractionConfig.ts` enthält ausschließlich die gegenwärtig sinnvollen Aktionen.

`npm run test:interaction` prüft im Browser alle sechs Haltepunkte, Einzelschritt, Leertaste, Musikpause, dauerhaften Stillstand, Neustart und die Umschaltung auf Am Stück.