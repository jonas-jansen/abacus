/**
 * Exercise sheets: one page per sheet (/<course>/uebung/<id>) for the exercise class, a tab
 * per part, each with its equation box and a scenario applet (packages/applets/src/exercises).
 * The sheets themselves (PDF) stay out of the repository's site.
 */

export interface SheetPart {
  /** Anchor and tab: '1.1a' → …/uebung/1#1.1a. */
  id: string
  /** On the tab, e.g. "1.1 a". */
  tab: string
  /** What it is about, e.g. "Höhe einer Sonnenblume". */
  title: string
  /** The exercise applet (packages/applets/src/exercises). */
  applet: string
}

export interface Sheet {
  id: string
  title: string
  parts: readonly SheetPart[]
}

export const sheets: readonly Sheet[] = [
  {
    id: '1',
    title: 'Übungsblatt 1',
    parts: [
      { id: '1.1a', tab: '1.1 a', title: 'Höhe einer Sonnenblume', applet: 'blatt1-sonnenblume' },
      { id: '1.1b', tab: '1.1 b', title: 'Wirkstoffmenge im Blut', applet: 'blatt1-wirkstoff' },
      { id: '1.1c', tab: '1.1 c', title: 'Insekten mit zweijährigem Zyklus', applet: 'blatt1-insekten' },
      { id: '1.2', tab: '1.2', title: 'Fischpopulation nach Beverton und Holt', applet: 'blatt1-fische' },
      { id: '1.3', tab: '1.3', title: 'Eine Lösungsformel erraten', applet: 'blatt1-fische-formel' },
      { id: '1.4', tab: '1.4', title: 'Escherichia coli', applet: 'blatt1-ecoli' },
      { id: '1.5', tab: '1.5', title: 'Welse im Teich', applet: 'blatt1-welse' },
    ],
  },
  {
    id: '2',
    title: 'Übungsblatt 2',
    parts: [
      { id: '2.1', tab: '2.1', title: 'Zellkultur mit Verdünnung', applet: 'blatt2-zellkultur' },
      { id: '2.2', tab: '2.2', title: 'Klatschmohn', applet: 'blatt2-mohn' },
    ],
  },
  {
    id: '4',
    title: 'Übungsblatt 4',
    parts: [
      { id: '4.1a', tab: '4.1 a', title: 'Logistisches Modell: sofortige Auslöschung', applet: 'blatt4-ausloeschung' },
      { id: '4.1b', tab: '4.1 b', title: 'Vermehrungsfaktor pro Tier', applet: 'blatt4-faktor' },
      { id: '4.1c', tab: '4.1 c', title: 'Gleichgewichtspunkte', applet: 'blatt4-gleichgewicht' },
      { id: '4.2a', tab: '4.2 a', title: 'Vermehrungsfaktor nach Ricker', applet: 'blatt4-ricker-faktor' },
      { id: '4.2b', tab: '4.2 b', title: 'Ricker-Modell ab x₀ = 2000', applet: 'blatt4-ricker-folge' },
      { id: '4.2c', tab: '4.2 c', title: 'Gleichgewichtspunkte im Ricker-Modell', applet: 'blatt4-ricker-gleichgewicht' },
      { id: '4.3ab', tab: '4.3 a–b', title: 'Beverton–Holt: Grenzwert und Fixpunkte', applet: 'blatt4-bh' },
      { id: '4.3c', tab: '4.3 c', title: 'Beverton–Holt: sehr große Bestände', applet: 'blatt4-bh-unendlich' },
      { id: '4.3d', tab: '4.3 d', title: "Beverton–Holt: f'(0) mit der Definition", applet: 'blatt4-bh-ableitung' },
      { id: '4.3d-t', tab: '4.3 d Tangente', title: 'Beverton–Holt: die Tangente und eine kleine Population', applet: 'blatt4-bh-tangente' },
      { id: '4.4', tab: '4.4', title: 'Differenzierbar oder nicht?', applet: 'blatt4-differenzierbar' },
    ],
  },
  {
    id: '5',
    title: 'Übungsblatt 5',
    parts: [
      { id: '5.1a', tab: '5.1 a', title: 'Stabilität im logistischen Modell', applet: 'blatt5-logistisch' },
      { id: '5.1b', tab: '5.1 b', title: 'Stabilität im Ricker-Modell', applet: 'blatt5-ricker' },
      { id: '5.1cd', tab: '5.1 c–d', title: 'Welche Wachstumsraten sind stabil?', applet: 'blatt5-rate' },
      { id: '5.2', tab: '5.2', title: 'Stabilität bei Beverton und Holt', applet: 'blatt5-bh' },
      { id: '5.3a', tab: '5.3 a', title: 'Allee-Effekt: Spinnwebdiagramme', applet: 'blatt5-allee' },
      { id: '5.3bc', tab: '5.3 b–c', title: 'Allee-Effekt: stationäre Zustände', applet: 'blatt5-allee-zustaende' },
      { id: '5.3de', tab: '5.3 d–e', title: 'Allee-Effekt: Stabilität', applet: 'blatt5-allee-stabilitaet' },
      { id: '5.4a', tab: '5.4 a', title: 'Logistisch mit a = 2.9', applet: 'blatt5-logistisch-a' },
      { id: '5.4bc', tab: '5.4 b–c', title: 'Stabilität mit dem Differenzenquotienten', applet: 'blatt5-quotient' },
    ],
  },
  {
    id: '6',
    title: 'Übungsblatt 6',
    parts: [
      { id: '6.1a', tab: '6.1 a', title: 'Newton-Verfahren: drei Schritte', applet: 'blatt6-newton-ln' },
      { id: '6.1b', tab: '6.1 b', title: 'Newton-Verfahren für 1/x − 2', applet: 'blatt6-newton-bruch' },
      { id: '6.1cd', tab: '6.1 c–d', title: 'Das Newton-Verfahren als Differenzengleichung', applet: 'blatt6-newton-iteration' },
      { id: '6.2', tab: '6.2', title: 'Wie viele werden infiziert?', applet: 'blatt6-epidemie' },
      { id: '6.3', tab: '6.3', title: 'Das Heron-Verfahren als Newton-Verfahren', applet: 'blatt6-heron' },
      { id: '6.4a', tab: '6.4 a', title: 'Fixpunktiteration für x = e⁻ˣ', applet: 'blatt6-fixpunkt' },
      { id: '6.4b', tab: '6.4 b', title: 'Newton-Verfahren für e⁻ˣ − x', applet: 'blatt6-newton-exp' },
      { id: '6.4c', tab: '6.4 c', title: 'Beide Verfahren im Vergleich', applet: 'blatt6-vergleich' },
      { id: '6.5a', tab: '6.5 a', title: 'Eine lineare Gleichung 2. Ordnung', applet: 'blatt6-system-linear' },
      { id: '6.5bc', tab: '6.5 b–c', title: 'Die verzögerte logistische Gleichung', applet: 'blatt6-system-verzoegert' },
    ],
  },
  {
    id: '7',
    title: 'Übungsblatt 7',
    parts: [
      { id: '7.1', tab: '7.1', title: 'Wirt und Parasitoid', applet: 'blatt7-parasitoid' },
      { id: '7.2', tab: '7.2', title: 'Räuber und Beute', applet: 'blatt7-raeuber-beute' },
      { id: '7.4', tab: '7.4', title: 'Feuchtgebiet', applet: 'blatt7-feuchtgebiet' },
    ],
  },
]

/**
 * Lectures: one page per slide set (/<course>/vorlesung/<id>) with the applets of its
 * visualisations, a tab per slide, fully interactive, for the beamer
 * (packages/applets/src/lectures). Only in the beta on GitHub Pages.
 */
export const lectures: readonly Sheet[] = [
  {
    id: '1b',
    title: 'Kapitel 1b: Differenzengleichungen',
    parts: [
      { id: 'f3', tab: '3', title: 'Beispiel: Aktualisierungsfunktion', applet: 'v1b-heron' },
      { id: 'f14', tab: '14', title: 'Lösungsformel der arithmetischen Progression', applet: 'v1b-arithmetisch' },
      { id: 'f16', tab: '16', title: 'Lösungsformel der geometrischen Progression', applet: 'v1b-geometrisch' },
      { id: 'f18', tab: '18', title: 'Arithmetisch oder geometrisch?', applet: 'v1b-wettlauf' },
      { id: 'f20', tab: '19–20', title: 'Lineare Differenzengleichung: Medikament', applet: 'v1b-linear' },
      { id: 'f22', tab: '22–23', title: 'Newtonsches Gesetz der Abkühlung', applet: 'v1b-abkuehlung' },
      { id: 'f25', tab: '25', title: 'Veränderliche Wachstumsrate', applet: 'v1b-rate' },
      { id: 'f27', tab: '27', title: 'Aktualisierungsfunktion des logistischen Wachstums', applet: 'v1b-logistisch-f' },
      { id: 'f29', tab: '29', title: 'Parameterstudie', applet: 'v1b-parameterstudie' },
      { id: 'f31', tab: '30–32', title: 'Langzeitverhalten und Bifurkationsdiagramm', applet: 'v1b-bifurkation' },
      { id: 'f33', tab: '33', title: 'Sensitive Abhängigkeit vom Anfangswert', applet: 'v1b-chaos' },
    ],
  },
  {
    id: 'anhang-a',
    title: 'Anhang A: Mathematische Werkzeuge',
    parts: [
      { id: 'f3', tab: '3–4', title: 'Grenzwert: die Idee', applet: 'va-grenzwert' },
      { id: 'f5', tab: '5', title: 'Konvergenz der Folge 1/n', applet: 'va-eins-durch-n' },
      { id: 'f6', tab: '6', title: 'Konvergent oder divergent?', applet: 'va-folgen-6' },
      { id: 'f7', tab: '7', title: 'Konvergent oder divergent?', applet: 'va-folgen-7' },
      { id: 'f13', tab: '13', title: 'Stetigkeit: die Idee', applet: 'va-stetig' },
      { id: 'f14', tab: '14', title: 'Stetigkeit: Definition', applet: 'va-stetig-folge' },
      { id: 'f16', tab: '16', title: 'Beispiel: eine unstetige Funktion', applet: 'va-unstetig' },
      { id: 'f18', tab: '18', title: 'Beispiel: Heron-Verfahren', applet: 'va-heron' },
      { id: 'f19', tab: '19', title: 'Grenzwert einer Funktion für x → a', applet: 'va-grenzwert-a' },
      { id: 'f20', tab: '20', title: 'Grenzwert einer Funktion für x → ∞', applet: 'va-grenzwert-unendlich' },
      { id: 'f22', tab: '22', title: 'Differenzenquotient', applet: 'va-sekante' },
      { id: 'f23', tab: '23', title: 'Differenzenquotient als Funktion von h', applet: 'va-quotient' },
      { id: 'f24', tab: '24–25', title: 'Ableitung und Tangente', applet: 'va-tangente' },
      { id: 'f26', tab: '26', title: 'Blick durch die Lupe', applet: 'va-lupe' },
      { id: 'f30', tab: '27–30', title: 'Ableitungsfunktion', applet: 'va-ableitungsfunktion' },
    ],
  },
  {
    id: 'stabilitaet',
    title: 'Kapitel 1: Stationäre Zustände und Stabilität',
    parts: [
      { id: 'rueckblick', tab: 'Rückblick', title: 'Rückblick und Konvergenz', applet: 'vs-rueckblick' },
      { id: 'stetigkeit', tab: 'Stetigkeit', title: 'Wiederholung: Stetigkeit', applet: 'vs-stetigkeit' },
      { id: 'ableitung', tab: 'Ableitung', title: 'Wiederholung: Ableitung', applet: 'vs-ableitung' },
      { id: 'tangente', tab: 'Tangente', title: 'Wiederholung: Tangente', applet: 'vs-tangente' },
      { id: 'f36', tab: '36', title: 'Stationäre Zustände grafisch', applet: 'vs-fixpunkte-36' },
      { id: 'f37', tab: '37', title: 'Beispiel: Medikament', applet: 'vs-fixpunkte-37' },
      { id: 'f38', tab: '38', title: 'Gibt es immer einen stationären Zustand?', applet: 'vs-fixpunkte-38' },
      { id: 'f39', tab: '39', title: 'Beispiel: Wurzelfunktion', applet: 'vs-fixpunkte-39' },
      { id: 'f40', tab: '40', title: 'Beispiel: logistisches Wachstum', applet: 'vs-fixpunkte-40' },
      { id: 'f41', tab: '41', title: 'Welches Langzeitverhalten ist möglich?', applet: 'vs-langzeit-41' },
      { id: 'f42', tab: '42', title: 'Was der Satz nicht sagt', applet: 'vs-langzeit-42' },
      { id: 'f44', tab: '44', title: 'Das Spinnwebdiagramm', applet: 'vs-spinnweb-44' },
      { id: 'f45', tab: '45', title: 'Lineare Differenzengleichung mit 0 < a < 1', applet: 'vs-spinnweb-45' },
      { id: 'f46', tab: '46', title: 'Lineare Differenzengleichung mit a > 1', applet: 'vs-spinnweb-46' },
      { id: 'f47', tab: '47', title: 'Lineare Differenzengleichung mit a < 0', applet: 'vs-spinnweb-47' },
      { id: 'f48', tab: '48', title: 'Langzeitverhalten linearer Differenzengleichungen', applet: 'vs-spinnweb-48' },
      { id: 'f51', tab: '51', title: 'Nichtlineare Beispiele', applet: 'vs-spinnweb-51' },
      { id: 'f55', tab: '53–55', title: 'Stabilität bei der Wurzelfunktion', applet: 'vs-spinnweb-55' },
      { id: 'f56', tab: '56', title: 'Blick durch die Lupe: 0 < f′(x*) < 1', applet: 'vs-lupe-56' },
      { id: 'f57', tab: '57', title: 'Blick durch die Lupe: f′(x*) > 1', applet: 'vs-lupe-57' },
      { id: 'f58', tab: '58', title: 'Blick durch die Lupe: −1 < f′(x*) < 0', applet: 'vs-lupe-58' },
      { id: 'f59', tab: '59', title: 'Blick durch die Lupe: f′(x*) < −1', applet: 'vs-lupe-59' },
      { id: 'f64', tab: '63–64', title: 'Stabilität im Bifurkationsdiagramm', applet: 'vs-bifurkation' },
      { id: 'f68', tab: '68', title: 'Idee 1: einfach iterieren', applet: 'vs-spinnweb-68' },
      { id: 'f69', tab: '69–72', title: 'Das Newton-Verfahren', applet: 'vs-newton' },
      { id: 'f73', tab: '73', title: 'Stabilität numerisch entscheiden', applet: 'vs-numerisch' },
    ],
  },
]
