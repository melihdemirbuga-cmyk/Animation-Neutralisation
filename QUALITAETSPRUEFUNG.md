# Kritische Sichtprüfung · Version 1.2

Die Prüfung erfolgte durch tatsächliches Öffnen der Offline-Datei in Chrome und Betrachten der Szenenaufnahmen. Die technische Lauffähigkeit allein war kein Abnahmekriterium. Vergleichsaufnahmen liegen in `qa/before/`, überarbeitete Aufnahmen in `qa/revision/`; die regulären Browsertests erzeugen weitere 1080p- und 720p-Bilder direkt aus dem Produktionsbuild.

| Szene | Befund der vorherigen Fassung | Umgesetzte Korrektur |
|---|---|---|
| 1 · Ausgangslösungen | Milchig wirkende Glaswände, dicke weiße Reifen am Rand, flache Raumkulisse und stark gestauchte Schrift auf schwarzen Karten. | Brechung der tatsächlich hinter der Wand gerenderten Szene, Fresnelreflexionen, dünne abgerundete Lippen mit Ausguss, transparentere Beschriftungsflächen mit passendem Seitenverhältnis; abgestufte Hintergrundhelligkeit und räumlich gesetzte Leuchten. |
| 2 · Indikator | Der Tropfen wurde mit einer sanften Kamerakurve statt einer Fallbewegung bewegt. Kaum erkennbare Einschnürung; die Makroaufnahme beschnitt das Gefäß stark. Farbschlieren wirkten diffus statt strömend. | Beschleunigter Fall, wachsende und abreißende Verbindung am Pipettenende, volumenwahrende Tropfenverformung; weiter gefasste Makrokomposition. Wandernde Ringwellen, höhenabhängige Schlierenköpfe und advehierte Filamente statt eines bloßen globalen Farbwechsels. |
| 3 · Mischen | Zufällig verteilte, harte Farbflecken wirkten wie ein Tarnmuster. Der mathematische Säureüberschuss lag anfangs auf der falschen Seite. Transfergefäße schwebten ohne sichtbare Halterung. | Links positiver Säureüberschuss, rechts negativer Basenüberschuss; weich gefaltete dreidimensionale Übergänge mit grünen Grenzbereichen. Gleiche Portionen und Volumenerhaltung bleiben erhalten. Ausgießwinkel werden aus dem verbleibenden Volumen bestimmt; Haltebügel und von außen kommende Ausleger tragen die Transfergefäße. Strahlen verjüngen sich mit zunehmender Fallgeschwindigkeit. |
| 4 · Modellübergang | Riesige transparente Molekülwolken und übergroße Formeln lagen gleichzeitig über einem noch vollständig sichtbaren Becherglas. Das sah wie eine Mehrfachbelichtung aus und erschwerte die Ebenentrennung. | Späterer Modellübergang während des tiefen Flüssigkeitszooms; moderatere Anfangsvergrößerung des Modells. Ionenformeln erscheinen erst nach der Fahrt und behalten eine kontrollierte Bildschirmgröße. Die Modellkennzeichnung ist kontrastreich. |
| 5 · Ausgangsmodelle | Perlglanz, wenig Tiefenstaffelung, dichtes visuelles Rauschen aus Wasser und Formeln; mehrere Beschriftungen lagen auf fremden Teilchen. | Mattierte, feinere Atomgeometrien, zurückhaltendes Wasser, Tiefenabschwächung, unregelmäßige Ionenverteilung und individuell versetzte Beschriftungen. Wassermoleküle verwenden effizientere Instanzgeometrien; alle Atomfarben und Elementarladungen bleiben konsistent. |
| 6 · Offenes Ende | Beim Wiederauftauchen der Stoffebene begann die Kamera noch innerhalb der Ausgangsprobe. Dadurch erschien vorübergehend ein riesiger Gefäßausschnitt. | Die finale Laborkomposition wird bereits während der unsichtbaren Laborphase vorbereitet. Sie kehrt als vollständige, ruhige Einstellung zurück. Die grüne Mischung bleibt oben; Zuordnungslinien führen ausschließlich von den ursprünglichen Proben zu ihren eigenen Modellen. |

Zusätzlich wurden bei der iterativen Browserprüfung entstandene doppelte Beschriftungen im neuen Brechungspass und ungültige Projektionen noch nicht eingeblendeter Modellkameras behoben. Beschriftungen und Graduierungen werden nicht in die Brechungskopie aufgenommen. Dadurch entstehen keine verschobenen Text-Doppelbilder.

## Fachliche und didaktische Abnahme

- Die Referenzproben werden nicht entleert. Zwei identische Transferportionen repräsentieren gleiche Volumina gleich konzentrierter Lösungen.
- Die Farbe hängt von lokalem Säure-/Basenüberschuss ab. Das grüne Resultat wird nicht aus einer optischen Rot-Violett-Mischung hergeleitet. Das Überschussfeld ist eine qualitative Visualisierung, kein berechnetes chemisches Gleichgewicht.
- Wassermoleküle sind gewinkelt; Oxonium besitzt ein O- und drei H-Atome, Hydroxid ein O- und ein H-Atom. Natrium und Chlorid sind einatomige Ionen.
- Beide Ausgangsmodelle bleiben elektroneutral. Gleich viele Oxonium- und Hydroxid-Ionen sind in ihren jeweiligen Ausgangslösungen vorhanden.
- Kein Ion verschwindet, kein neues Wassermolekül wird gebildet, keine Protonenübertragung wird gezeigt. Die beiden Modellbereiche bleiben räumlich getrennt.
- Das Schlussbild zeigt die Teilchenmodelle der Ausgangsproben, nicht die Zusammensetzung der grünen Mischung. Bei 100 Sekunden stoppt die Filmzeit dauerhaft.
- Die auf Wunsch ergänzte Musik liefert keine sprachliche oder harmonische Auflösung. Sie verklingt vor dem eingefrorenen Diskussionsbild und ist abschaltbar.

## Grenzen der Bewertung

Die Echtzeitdarstellung verwendet approximierte Strömung, Screen-Space-Brechung und modellhafte thermische Bewegung. Sie beansprucht keine vollständige optische, fluiddynamische oder molekulardynamische Simulation. Größen und Konzentrationsverhältnisse im Teilchenbild sind didaktisch vereinfacht; Details stehen in der Anleitung. Die Indikatorfarben müssen weiterhin am eigenen Realversuch abgeglichen werden.

Die Beamerlesbarkeit wird anhand von 1920×1080- und 1280×720-Aufnahmen beurteilt. Ein physischer Unterrichtsbeamer und dessen Raumlicht wurden in dieser Umgebung nicht geprüft. Die tatsächlichen Testresultate und die gemessene Leistung des verfügbaren Grafiksystems stehen in `qa/`; erfolgreiche Prüfungen werden erst nach ihrer Ausführung dort dokumentiert.

## Ergänzende Prüfung der Unterrichtssteuerung

Version 1.2 verwendet fachlich passend zur gewünschten Farbfolge Universalindikator (sauer rötlich, basisch blauviolett, neutral grün). Die Zuordnung ist an allen Beschriftungen und in der zentralen Konfiguration angepasst. Die atomaren Modelle und das ungelöste Ende bleiben erhalten.

Im Standardmodus halten alle sechs Szenen an ihrer Grenze. Die letzte Ansicht der abgeschlossenen Szene bleibt unverändert; die nächste Szene beginnt erst nach dem Weiterklick oder der Leertaste. Es ist genau eine Aktion vorgesehen, am Schluss Neu starten. Weitere Entscheidungsmöglichkeiten werden erst nach inhaltlicher Festlegung ergänzt. Der optionale Modus Am Stück bleibt verfügbar. Die Musik stoppt während der Pausen. Prüfresultate liegen in `qa/interaction-report.json`.