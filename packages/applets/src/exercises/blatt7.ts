// Übungsblatt 7 (WS 2026/27): systems of difference equations, fully interactive as on the
// sheets before. Host and parasitoid after Nicholson and Bailey (7.1), the dimensionless
// predator–prey model (7.2) and the wetland as a linear compartment model x_{n+1} = A x_n
// (7.4), each over time and in the plane (or as bars). 7.3 (matrix times vector) and 7.5
// (bison) have no applet, as agreed. Registered in ../index.ts, not in the gallery.

import { bool, category, iterationN, list, point, quantity, real, steps, type Series } from '@abacus/applet-core'
import { defineApplet, type AppletModule } from '@abacus/applet-ui/define'
import { num, segment } from './blatt4'
import { dez } from './blatt6'

/** At most this many steps in a readout list. */
const LISTE = 6
const werteListe = (y: Float64Array, name: string) => {
  const shown = [...y].slice(1, LISTE + 1)
  return list(`$${name}_n$`, shown.map((v) => dez(v, 4)), { names: shown.map((_, k) => `${name}_{${k + 1}}`) })
}
/** A window [0, hi] for the values of the run, a little wider than the largest. */
const bis = (ys: readonly ArrayLike<number>[], min: number): [number, number] => {
  let hi = min
  for (const y of ys) for (let i = 0; i < y.length; i++) if (Number.isFinite(y[i]) && y[i] < 1e6) hi = Math.max(hi, y[i])
  return [-0.04 * hi, 1.08 * hi]
}

// ===================================================================== 7.1 Wirt und Parasitoid

type NB = { R: number; a: number; start: [number, number]; N: number }
const nbFolge = (p: NB) => {
  const w = new Float64Array(p.N + 1)
  const q = new Float64Array(p.N + 1)
  ;[w[0], q[0]] = p.start
  for (let k = 0; k < p.N; k++) [w[k + 1], q[k + 1]] = [p.R * w[k] * Math.exp(-p.a * q[k]), w[k] * (1 - Math.exp(-p.a * q[k]))]
  return [w, q]
}
/** The equilibrium with both species: p* = ln R / a, w* = R p* / (R − 1). */
const nbStern = (p: NB): [number, number] | null => (p.R > 1 ? [(p.R * Math.log(p.R)) / ((p.R - 1) * p.a), Math.log(p.R) / p.a] : null)

const nbModel = iterationN({
  id: 'blatt7-parasitoid',
  params: {
    R: real('Nachkommen je Wirt', { latex: 'R', min: 1, max: 4, step: 0.01, default: 2 }),
    a: real('Suchrate der Wespen', { latex: 'a', min: 0.01, max: 0.2, step: 0.001, default: 0.068 }),
    start: point('Anfangswerte', { latex: '(w_0, p_0)', xBounds: [0, 80], yBounds: [0, 60], default: [40, 10] }),
    N: steps('Jahre', { latex: 'N', default: 3, max: 200 }),
  },
  components: [
    { id: 'w', label: 'w_n', name: 'Wirte', role: 'primary' },
    { id: 'p', label: 'p_n', name: 'Parasitoide', role: 'secondary' },
  ],
  start: (p) => p.start,
  step: ([w, q], p) => [p.R * w * Math.exp(-p.a * q), w * (1 - Math.exp(-p.a * q))],
  horizon: (p) => p.N,
  extraSeries: ({ p }) => {
    const s = nbStern(p as NB)
    return s
      ? [
          segment('wStern', 'w^*', [0, s[0]], [p.N, s[0]], 'primary', { name: 'Gleichgewicht', dash: [3, 3] }),
          segment('pStern', 'p^*', [0, s[1]], [p.N, s[1]], 'secondary', { name: 'Gleichgewicht', dash: [3, 3], legend: false }),
          { id: 'stern', label: '(w^*, p^*)', kind: 'discrete', x: Float64Array.of(s[0]), y: Float64Array.of(s[1]), role: 'data', connect: false, legend: false } as Series,
        ]
      : []
  },
  observables: ({ p, x: [w, q] }) => {
    const k = Math.min(LISTE, q.length - 1)
    const frei = [...q].slice(0, k).map((v) => Math.exp(-p.a * v))
    const s = nbStern(p as NB)
    return {
      w: werteListe(w, 'w'),
      p: werteListe(q, 'p'),
      frei: list('Anteil nicht parasitiert', frei.map((v) => dez(v, 4)), { names: frei.map((_, n) => `e^{-a p_{${n}}}`) }),
      stern: list('Gleichgewicht $(w^*, p^*)$', s, { digits: 4, form: 'vector', note: 'nur für R > 1' }),
    }
  },
})

const nb71 = defineApplet({
  id: 'blatt7-parasitoid',
  title: 'Wirt und Parasitoid',
  summary: 'Nicholson-Bailey: w_{n+1} = R w_n e^(−a p_n)',
  chapter: 'I',
  model: nbModel,
  horizon: 'N',
  formulas: [
    { label: 'Wirte', tex: String.raw`w_{n+1} = {{R}}{{*}}w_n\,e^{-{{a}}{{*}}p_n}` },
    { label: 'Parasitoide', tex: String.raw`p_{n+1} = w_n \left(1 - e^{-{{a}}{{*}}p_n}\right)` },
    { label: 'Start', tex: String.raw`(w_0, p_0) = {{#start}}` },
  ],
  plots: [
    { type: 'timeSeriesDiscrete', title: 'Über die Jahre', series: ['w', 'p', 'wStern', 'pStern'], xLabel: 'n \\text{ (Jahre)}', yLabel: 'w_n, p_n', y: (p: any) => bis(nbFolge(p), 50) },
    {
      type: 'phasePlane',
      title: 'Wirte gegen Parasitoide',
      xSeries: 'w',
      ySeries: 'p',
      overlay: ['stern'],
      xLabel: 'w',
      yLabel: 'p',
      x: (p: any) => bis([nbFolge(p)[0]], 50),
      y: (p: any) => bis([nbFolge(p)[1]], 40),
      stretch: true,
      drag: [{ param: 'start', axis: 'xy' }],
    },
  ] as any,
  layout: { main: ['R', 'a', 'start'] },
  readouts: ['w', 'p', 'frei', 'stern'],
  scenarios: [
    { label: 'a) die Faktoren', text: 'e^(−0.068 p) ist der Anteil der Larven, den keine Wespe findet: daraus schlüpfen Wirte, im Mittel 2 je Larve. Der Rest 1 − e^(−0.068 p) ist parasitiert und liefert die Wespen des nächsten Jahres.', params: { R: 2, a: 0.068, start: [40, 10], N: 1 } },
    { label: 'b) drei Jahre', text: 'w₁ = 40.5294, p₁ = 19.7353, w₂ = 21.1824, p₂ = 29.9381, w₃ = 5.5319, p₃ = 18.4165. Den Startpunkt kann man rechts ziehen.', params: { R: 2, a: 0.068, start: [40, 10], N: 3 } },
    { label: 'weiter', text: 'Erst brechen die Wirte ein, dann die Wespen. Ohne Wespen erholen sich die Wirte, die Wespen vermehren sich explosionsartig, und am Ende brechen beide zusammen.', params: { R: 2, a: 0.068, start: [40, 10], N: 14 } },
    { label: 'nahe am Gleichgewicht', text: 'Auch knapp neben (w*, p*) ≈ (20.39, 10.19) entfernen sich die Werte in wachsenden Spiralen: das Gleichgewicht ist instabil.', params: { R: 2, a: 0.068, start: [21, 10], N: 26 } },
  ],
})

// ======================================================================= 7.2 Räuber und Beute

type RB = { r: number; gamma: number; start: [number, number]; N: number }
const rbFolge = (p: RB) => {
  const u = new Float64Array(p.N + 1)
  const v = new Float64Array(p.N + 1)
  ;[u[0], v[0]] = p.start
  for (let k = 0; k < p.N; k++) [u[k + 1], v[k + 1]] = [(1 + p.r) * u[k] - p.r * u[k] ** 2 - p.gamma * u[k] * v[k], p.gamma * u[k] * v[k]]
  return [u, v]
}

const rbModel = iterationN({
  id: 'blatt7-raeuber-beute',
  params: {
    r: real('Wachstumsrate der Beute', { latex: 'r', min: 0, max: 3, step: 0.01, default: 1 }),
    gamma: real('Jagderfolg', { latex: '\\gamma', min: 0, max: 3, step: 0.01, default: 1.5 }),
    start: point('Anfangswerte', { latex: '(u_0, v_0)', xBounds: [0, 1.2], yBounds: [0, 1], default: [0.5, 0.2] }),
    N: steps('Schritte', { latex: 'N', default: 3, max: 200 }),
  },
  components: [
    { id: 'u', label: 'u_n', name: 'Beute', role: 'primary' },
    { id: 'v', label: 'v_n', name: 'Räuber', role: 'secondary' },
  ],
  start: (p) => p.start,
  step: ([u, v], p) => [(1 + p.r) * u - p.r * u * u - p.gamma * u * v, p.gamma * u * v],
  horizon: (p) => p.N,
  extraSeries: ({ p }) => {
    const eq: [number, number] = p.gamma > 1 ? [1 / p.gamma, (p.r * (1 - 1 / p.gamma)) / p.gamma] : [1, 0]
    return [{ id: 'stern', label: '(u^*, v^*)', kind: 'discrete', x: Float64Array.of(eq[0]), y: Float64Array.of(eq[1]), role: 'data', connect: false, legend: false } as Series]
  },
  observables: ({ p, x: [u, v] }) => {
    const coexist = p.gamma > 1
    const last = (y: Float64Array) => y[y.length - 1]
    return {
      u: werteListe(u, 'u'),
      v: werteListe(v, 'v'),
      stern: list(coexist ? 'Koexistenz $(u^*, v^*)$' : 'Gleichgewicht ohne Räuber', coexist ? [1 / p.gamma, (p.r * (1 - 1 / p.gamma)) / p.gamma] : [1, 0], { digits: 4, form: 'vector' }),
      beute: category('Beute bei $N$', last(u) < 1e-6 ? 'ausgestorben' : !Number.isFinite(last(u)) || last(u) < 0 ? 'negativ: das Modell bricht zusammen' : 'lebt'),
      raeuber: category('Räuber bei $N$', last(v) < 1e-6 ? 'ausgestorben' : 'leben'),
    }
  },
})

const rb72 = defineApplet({
  id: 'blatt7-raeuber-beute',
  title: 'Räuber und Beute',
  summary: 'u_{n+1} = (1 + r) u_n − r u_n² − γ u_n v_n, v_{n+1} = γ u_n v_n',
  chapter: 'I',
  model: rbModel,
  horizon: 'N',
  formulas: [
    { label: 'Beute', tex: String.raw`u_{n+1} = (1 + {{r}})\,u_n - {{r}}{{*}}u_n^2 - {{gamma}}{{*}}u_n v_n` },
    { label: 'Räuber', tex: String.raw`v_{n+1} = {{gamma}}{{*}}u_n v_n` },
    { label: 'Start', tex: String.raw`(u_0, v_0) = {{#start}}` },
  ],
  plots: [
    { type: 'timeSeriesDiscrete', title: 'Über die Zeit', series: ['u', 'v'], xLabel: 'n', yLabel: 'u_n, v_n', y: (p: any) => bis(rbFolge(p), 1) },
    {
      type: 'phasePlane',
      title: 'Beute gegen Räuber',
      xSeries: 'u',
      ySeries: 'v',
      overlay: ['stern'],
      xLabel: 'u',
      yLabel: 'v',
      x: (p: any) => bis([rbFolge(p)[0]], 0.9),
      y: (p: any) => bis([rbFolge(p)[1]], 0.3),
      stretch: true,
      drag: [{ param: 'start', axis: 'xy' }],
    },
  ] as any,
  layout: { main: ['r', 'gamma', 'start'] },
  readouts: ['u', 'v', 'stern', 'beute', 'raeuber'],
  scenarios: [
    { label: 'a) drei Schritte', text: 'u₁ = 0.6, v₁ = 0.15, u₂ = 0.705, v₂ = 0.135, u₃ = 0.7702, v₃ = 0.1428. Den Startpunkt kann man rechts ziehen.', params: { r: 1, gamma: 1.5, start: [0.5, 0.2], N: 3 } },
    { label: 'weiter', text: 'Auf lange Sicht pendeln sich beide ein, bei u* = 2/3 und v* = 2/9.', params: { r: 1, gamma: 1.5, start: [0.5, 0.2], N: 40 } },
    { label: 'b) ohne Räuber', text: 'Mit v₀ = 0 bleibt v = 0, und die Beute wächst logistisch: uₙ₊₁ = 2uₙ − uₙ², sie nähert sich 1.', params: { r: 1, gamma: 1.5, start: [0.5, 0], N: 10 } },
    { label: 'b) ohne Beute', text: 'Mit u₀ = 0 ist schon v₁ = 1.5 · 0 · v₀ = 0: die Räuber verhungern in einem Schritt.', params: { r: 1, gamma: 1.5, start: [0, 0.2], N: 5 } },
  ],
})

// ========================================================================== 7.4 Feuchtgebiet

type FG = { ws: number; wt: number; sw: number; st: number; tw: number; ts: number; w0: number; s0: number; t0: number; schema: boolean; N: number }
/** The matrix: off-diagonal the transfer rates, on the diagonal what stays (1 − what leaves). */
const matrix = (p: FG) => [
  [1 - p.ws - p.wt, p.sw, p.tw],
  [p.ws, 1 - p.sw - p.st, p.ts],
  [p.wt, p.st, 1 - p.tw - p.ts],
]
const schritt = (A: number[][], x: readonly number[]) => A.map((row) => row[0] * x[0] + row[1] * x[1] + row[2] * x[2])
/** The long-term state: the vector A leaves fixed, scaled to the total area. */
function langfristig(p: FG) {
  const A = matrix(p)
  let x = [p.w0, p.s0, p.t0]
  for (let k = 0; k < 20000; k++) x = schritt(A, x)
  return x
}
const rate = (label: string, latex: string, def: number) => real(label, { latex, min: 0, max: 0.3, step: 0.01, default: def })

const fgModel = iterationN({
  id: 'blatt7-feuchtgebiet',
  params: {
    ws: rate('überschwemmt → gesättigt', 'a_{sw}', 0.05),
    wt: rate('überschwemmt → getrocknet', 'a_{tw}', 0.01),
    sw: rate('gesättigt → überschwemmt', 'a_{ws}', 0.02),
    st: rate('gesättigt → getrocknet', 'a_{ts}', 0.12),
    tw: rate('getrocknet → überschwemmt', 'a_{wt}', 0.01),
    ts: rate('getrocknet → gesättigt', 'a_{st}', 0.06),
    w0: real('überschwemmt am Anfang', { latex: 'w_0', min: 0, max: 100, step: 1, default: 100 }),
    s0: real('gesättigt am Anfang', { latex: 's_0', min: 0, max: 100, step: 1, default: 0 }),
    t0: real('getrocknet am Anfang', { latex: 't_0', min: 0, max: 100, step: 1, default: 0 }),
    schema: bool('Kompartimentschema', { default: false, labelOn: 'an', labelOff: 'aus' }),
    N: steps('Schritte (je 10 Jahre)', { latex: 'N', default: 3, max: 100 }),
  },
  components: [
    { id: 'w', label: 'w_n', name: 'überschwemmt', role: 'primary' },
    { id: 's', label: 's_n', name: 'gesättigt', role: 'secondary' },
    { id: 't', label: 't_n', name: 'getrocknet', role: 'tertiary' },
  ],
  start: (p) => [p.w0, p.s0, p.t0],
  step: (x, p) => schritt(matrix(p as FG), x),
  horizon: (p) => p.N,
  extraSeries: ({ n, x }) => [
    { id: 'gesamt', label: 'w_n + s_n + t_n', name: 'gesamt', kind: 'discrete', x: n, y: n.map((_, i) => x[0][i] + x[1][i] + x[2][i]), role: 'reference' },
  ],
  observables: ({ p, x }) => {
    const N = x[0].length - 1
    const A = matrix(p as FG)
    const sums = [0, 1, 2].map((j) => A[0][j] + A[1][j] + A[2][j])
    return {
      zustand: list(`Zustand nach ${10 * N} Jahren`, [x[0][N], x[1][N], x[2][N]].map((v) => dez(v, 4)), { names: [`w_{${N}}`, `s_{${N}}`, `t_{${N}}`] }),
      gesamt: quantity('Gesamtfläche $w_N + s_N + t_N$', x[0][N] + x[1][N] + x[2][N], { digits: 6 }),
      spalten: list('Spaltensummen von $A$', sums, { digits: 4, names: ['\\text{Spalte } 1', '\\text{Spalte } 2', '\\text{Spalte } 3'] }),
      lang: list('auf lange Sicht', langfristig(p as FG), { digits: 4, names: ['w^*', 's^*', 't^*'] }),
    }
  },
})

/** The scheme with the current numbers: what moves per step between the kinds of soil, and what stays. */
const schemaTex = (A: number[][]) => {
  const d = (v: number) => num(v, 4)
  const box = (i: number, n: string) => String.raw`\overset{\circlearrowleft\ ${d(A[i][i])}}{\boxed{\,${n}\,}}`
  const pfeil = (hin: number, her: number) => String.raw`\xrightleftharpoons[\ ${d(her)}\ ]{\ ${d(hin)}\ }`
  return String.raw`${box(0, 'w')} ${pfeil(A[1][0], A[0][1])} ${box(1, 's')} ${pfeil(A[2][1], A[1][2])} ${box(2, 't')} \qquad \boxed{\,w\,} ${pfeil(A[2][0], A[0][2])} \boxed{\,t\,}`
}

const FG0 = { ws: 0.05, wt: 0.01, sw: 0.02, st: 0.12, tw: 0.01, ts: 0.06, w0: 100, s0: 0, t0: 0 }

const fg74 = defineApplet({
  id: 'blatt7-feuchtgebiet',
  title: 'Feuchtgebiet',
  summary: 'x_{n+1} = A x_n mit Spaltensummen 1',
  chapter: 'I',
  model: fgModel,
  horizon: 'N',
  formulas: (p: any) => {
    const A = matrix(p)
    const d = (v: number) => num(v, 4)
    return [
      ...(p.schema
        ? [{ label: 'Kompartimentschema', tex: schemaTex(A) }]
        : []),
      {
        label: 'System',
        tex: String.raw`\begin{pmatrix} w_{n+1} \\ s_{n+1} \\ t_{n+1} \end{pmatrix} = \begin{pmatrix} ${d(A[0][0])} & {{sw}} & {{tw}} \\ {{ws}} & ${d(A[1][1])} & {{ts}} \\ {{wt}} & {{st}} & ${d(A[2][2])} \end{pmatrix} \begin{pmatrix} w_n \\ s_n \\ t_n \end{pmatrix}`,
      },
      { label: 'Start', tex: String.raw`\mathbf{x}_0 = \begin{pmatrix} {{#w0}} \\ {{#s0}} \\ {{#t0}} \end{pmatrix}` },
    ]
  },
  plots: [
    { type: 'timeSeriesDiscrete', title: 'Flächen über die Zeit', series: ['w', 's', 't', 'gesamt'], xLabel: 'n \\text{ (je 10 Jahre)}', yLabel: '\\text{Hektar}', y: (p: any) => [0, 1.08 * Math.max(100, p.w0 + p.s0 + p.t0)] },
    { type: 'bars', series: ['w', 's', 't'], title: 'Aufteilung bei n', xLabel: '1 = w, 2 = s, 3 = t', yLabel: '\\text{Hektar}', y: (p: any) => [0, 1.05 * Math.max(100, p.w0 + p.s0 + p.t0)] },
  ] as any,
  layout: { main: ['schema', 'ws', 'wt', 'sw', 'st', 'tw', 'ts', 'w0', 's0', 't0'] },
  readouts: ['zustand', 'gesamt', 'spalten', 'lang'],
  scenarios: [
    { label: 'a) Schema', text: 'Jede Zahl außerhalb der Diagonale von A ist ein Pfeil: der Anteil, der in zehn Jahren von einer Bodenart zur anderen wechselt. Auf der Diagonale steht, was bleibt.', params: { ...FG0, schema: true, N: 1 } },
    { label: 'b) Gesamtfläche', text: 'In jeder Spalte von A ist die Summe 1: was eine Bodenart verliert, kommt einer anderen zugute. Darum bleibt die Summe immer 100 Hektar.', params: { ...FG0, schema: false, N: 20 } },
    { label: 'c) 30 Jahre', text: 'Drei Schritte: w₃ = 83.3677, s₃ = 12.3633, t₃ = 4.2690 Hektar.', params: { ...FG0, schema: false, N: 3 } },
    { label: 'auf lange Sicht', text: 'Nach vielen Jahrzehnten ändert sich kaum noch etwas: etwa 18.4 Hektar bleiben überschwemmt, 29.1 gesättigt und 52.5 getrocknet.', params: { ...FG0, schema: false, N: 100 } },
  ],
})

export const blatt7: AppletModule<any>[] = [nb71, rb72, fg74]
