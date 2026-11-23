// Übungsblatt 5 (WS 2026/27): stability of stationary states, fully interactive as on sheet 4.
// One model per family of update functions (the fish stock, Beverton–Holt, the Allee effect,
// the logistic equation): the cobweb with a tangent at a chosen x*, the graph of f′ with the
// band |f′| < 1, and the sequences over time. Two applets of their own: the growth rate r
// against f′(K) = 1 − r (5.1 c, d), and the difference quotient that decides stability (5.4).
// Registered in ../index.ts, not in the gallery.

import { bool, category, choice, closedForm, iteration, list, quantity, real, sample, steps, type ParamDefs, type Run, type Series } from '@abacus/applet-core'
import { defineApplet, type AppletModule, type Guide } from '@abacus/applet-ui/define'
import { num, only, points, segment, seq } from './blatt4'

type Scenarios = { label: string; text?: string; params: Record<string, unknown> }[]

/** What the stability criterion says about a slope f′(x*). */
export const urteil = (d: number) => {
  if (!Number.isFinite(d)) return '–'
  if (Math.abs(Math.abs(d) - 1) < 1e-9) return 'keine Aussage'
  if (Math.abs(d) > 1) return 'instabil'
  if (Math.abs(d) < 1e-12) return 'stabil'
  return d > 0 ? 'stabil, monoton' : 'stabil, pendelnd'
}
const NAMES = ['x_a^*', 'x_b^*', 'x_c^*']

// ================================================================ families of update functions

interface Fn {
  label: string
  /** f and f′ as TeX, with live parameters. */
  tex: string
  dtex: string
  f: (p: any) => (x: number) => number
  df: (p: any) => (x: number) => number
  fix: (p: any) => number[]
}
interface Family {
  id: string
  fns: Record<string, Fn>
  params: ParamDefs
  x0: { max: number; step: number; a: number; b: number }
  /** The smallest window [0, X] (the sheet's picture). */
  minX: (p: any) => number
  /** How many stationary states can be chosen for the tangent. */
  fixCount: number
  xLabel?: string
}

const FISCH: Family = {
  id: 'fisch',
  fns: {
    logistisch: {
      label: 'logistisch',
      tex: String.raw`f_L(x) = x + {{r}}{{*}}\left(1 - \frac{x}{{{K}}}\right) x`,
      dtex: String.raw`f_L'(x) = 1 + {{r}}{{*}}\left(1 - \frac{2x}{{{K}}}\right)`,
      f: (p) => (x) => x + p.r * (1 - x / p.K) * x,
      df: (p) => (x) => 1 + p.r * (1 - (2 * x) / p.K),
      fix: (p) => [0, p.K],
    },
    ricker: {
      label: 'Ricker',
      tex: String.raw`f_R(x) = x\,e^{{{r}}\left(1 - \frac{x}{{{K}}}\right)}`,
      dtex: String.raw`f_R'(x) = e^{{{r}}\left(1 - \frac{x}{{{K}}}\right)} \left(1 - \frac{{{r}}{{*}}x}{{{K}}}\right)`,
      f: (p) => (x) => x * Math.exp(p.r * (1 - x / p.K)),
      df: (p) => (x) => Math.exp(p.r * (1 - x / p.K)) * (1 - (p.r * x) / p.K),
      fix: (p) => [0, p.K],
    },
  },
  params: {
    r: real('Wachstumsrate', { latex: 'r', min: 0.05, max: 3, step: 0.01, default: 1.2 }),
    K: real('Tragfähigkeit', { latex: 'K', min: 100, max: 3000, step: 10, default: 1000 }),
  },
  x0: { max: 5000, step: 1, a: 900, b: 20 },
  minX: (p) => 2 * p.K,
  fixCount: 2,
}

const BH: Family = {
  id: 'bh',
  fns: {
    bh: {
      label: 'Beverton–Holt',
      tex: String.raw`f(x) = \frac{2x}{1 + x}`,
      dtex: String.raw`f'(x) = \frac{2}{(1 + x)^2}`,
      f: () => (x) => (2 * x) / (1 + x),
      df: () => (x) => 2 / (1 + x) ** 2,
      fix: () => [0, 1],
    },
  },
  params: {},
  x0: { max: 6, step: 0.01, a: 0.5, b: 3 },
  minX: () => 2.2,
  fixCount: 2,
  xLabel: 'x \\text{ (Tausend Fische)}',
}

const ALLEE: Family = {
  id: 'allee',
  fns: {
    allee: {
      label: 'Allee-Effekt',
      tex: String.raw`f(x) = x + 0.6\,x \left(\frac{x}{30} - 1\right)\left(1 - \frac{x}{100}\right)`,
      dtex: String.raw`f'(x) = 0.4 + 0.052\,x - 0.0006\,x^2`,
      f: () => (x) => x + 0.6 * x * (x / 30 - 1) * (1 - x / 100),
      df: () => (x) => 0.4 + 0.052 * x - 0.0006 * x * x,
      fix: () => [0, 30, 100],
    },
  },
  params: {},
  x0: { max: 150, step: 0.1, a: 20, b: 40 },
  minX: () => 120,
  fixCount: 3,
}

const LOGISTISCH: Family = {
  id: 'logistisch',
  fns: {
    logistisch: {
      label: 'logistisch',
      tex: String.raw`f(y) = {{a}}{{*}}y\,(1 - y)`,
      dtex: String.raw`f'(y) = {{a}}{{*}}(1 - 2y)`,
      f: (p) => (x) => p.a * x * (1 - x),
      df: (p) => (x) => p.a * (1 - 2 * x),
      fix: (p) => (p.a > 1 ? [0, 1 - 1 / p.a] : [0]),
    },
  },
  params: { a: real('Wachstumsrate', { latex: 'a', min: 0.5, max: 4, step: 0.01, default: 2.9 }) },
  x0: { max: 1, step: 0.001, a: 0.2, b: 0.9 },
  minX: () => 1,
  fixCount: 2,
}

const fnOf = (fam: Family, p: any): Fn => fam.fns[p.fn] ?? Object.values(fam.fns)[0]
/** One step; a stock that died out (x < 0) ends the sequence. */
const schritt = (F: (x: number) => number) => (x: number) => (x === 0 ? 0 : x < 0 || !Number.isFinite(x) ? NaN : F(x))
const folge = (F: (x: number) => number, x0: number, N: number) => {
  const y = new Float64Array(N + 1)
  y[0] = x0
  for (let k = 0; k < N; k++) y[k + 1] = schritt(F)(y[k])
  return y
}

/** The window [0, X]: the sheet's, wider for large starts or a high peak of f. */
function fensterX(fam: Family, p: any): number {
  const F = fnOf(fam, p).f(p)
  let X = Math.max(fam.minX(p), 1.15 * p.x0, p.zwei ? 1.15 * p.x0b : 0)
  for (const v of sample(F, 0, X, 400).y) if (Number.isFinite(v)) X = Math.max(X, 1.08 * v)
  return X
}
/** Down to a first negative value (a stock that died out), else just below 0. */
function fensterY(fam: Family, p: any): [number, number] {
  const X = fensterX(fam, p)
  const F = fnOf(fam, p).f(p)
  let lo = -0.05 * X
  for (const s of p.zwei ? [p.x0, p.x0b] : [p.x0]) {
    const v = F(s)
    if (Number.isFinite(v)) lo = Math.min(lo, 1.1 * v)
  }
  return [Math.max(lo, -X), X]
}
function ableitungY(fam: Family, p: any): [number, number] {
  let [lo, hi] = [-1.3, 1.3]
  for (const v of sample(fnOf(fam, p).df(p), 0, fensterX(fam, p), 300).y) if (Number.isFinite(v)) [lo, hi] = [Math.min(lo, v), Math.max(hi, v)]
  return [Math.max(-4, lo - 0.1), Math.min(4, hi + 0.1)]
}
const tangentIndex = (p: any) => ['a', 'b', 'c'].indexOf(p.tangente)

function stabModel(fam: Family) {
  const fns = Object.keys(fam.fns)
  return iteration({
    id: `blatt5-${fam.id}`,
    params: {
      fn: choice('Modell', fns.map((value) => ({ value, label: fam.fns[value].label })), fns[0]),
      ...fam.params,
      x0: real('Startwert', { latex: 'x_0', min: 0, max: fam.x0.max, step: fam.x0.step, default: fam.x0.a }),
      zwei: bool('zweiter Start', { default: false, labelOn: 'an', labelOff: 'aus' }),
      x0b: real('zweiter Startwert', { latex: 'z_0', min: 0, max: fam.x0.max, step: fam.x0.step, default: fam.x0.b }),
      fix: bool('stationäre Zustände', { default: true, labelOn: 'an', labelOff: 'aus' }),
      tangente: choice(
        'Tangente',
        [{ value: 'keine', label: 'keine' }, ...NAMES.slice(0, fam.fixCount).map((n, i) => ({ value: 'abc'[i], label: `in $${n}$` }))],
        'keine',
      ),
      N: steps('Schritte', { latex: 'N', default: 10, max: 200 }),
    } as ParamDefs,
    start: (p: any) => p.x0,
    step: (x: number, p: any) => schritt(fnOf(fam, p).f(p))(x),
    horizon: (p: any) => p.N,
    extraSeries: ({ p, detail }: any) => {
      const fn = fnOf(fam, p)
      const F = fn.f(p)
      const D = fn.df(p)
      const X = fensterX(fam, p)
      const [lo, hi] = detail?.x ?? [0, X]
      const w = hi - lo
      const g = sample(F, Math.max(0, lo - w), hi + w, 1201)
      const xs = fn.fix(p)
      const out: Series[] = [
        { id: 'f', label: 'f(x)', kind: 'continuous', x: g.x, y: g.y, role: 'primary' },
        seq('x2', 'z_n', folge(F, p.zwei ? p.x0b : NaN, p.N), 'tertiary', { name: 'zweiter Start', legend: p.zwei }),
      ]
      if (p.fix) {
        out.push(points('fixP', 'x^*', xs.map((x) => [x, x]), 'data', { name: 'stationär', legend: false }))
        xs.forEach((x, i) => out.push(segment(`fixL${i}`, `x^*`, [0, x], [p.N, x], 'reference', { name: 'stationär', dash: [3, 3], legend: i === 0 })))
      }
      const i = tangentIndex(p)
      if (i >= 0 && i < xs.length) {
        const s = xs[i]
        const d = D(s)
        out.push(segment('t', String.raw`t(x) \text{ in } ${NAMES[i]}`, [lo - w, s + d * (lo - w - s)], [hi + w, s + d * (hi + w - s)], 'tertiary', { name: 'Tangente' }))
      }
      // f′ with the band |f′| < 1, and its values at the stationary states
      const dg = sample(D, 0, 2 * X, 801)
      out.push(
        { id: 'band', label: "|f'| < 1", name: 'stabil', kind: 'continuous', x: Float64Array.of(0, 2 * X, 2 * X, 0), y: Float64Array.of(-1, -1, 1, 1), role: 'ghost', fill: true },
        { id: 'df', label: "f'(x)", kind: 'continuous', x: dg.x, y: dg.y, role: 'primary' },
        points('dfP', "f'(x^*)", xs.map((x) => [x, D(x)]), 'data', { legend: false }),
      )
      return out
    },
    observables: ({ p, x, run }: any) => {
      const fn = fnOf(fam, p)
      const xs = fn.fix(p)
      const d = xs.map(fn.df(p))
      const names = NAMES.slice(0, xs.length)
      const z = folge(fn.f(p), p.x0b, p.N)
      return {
        xN: quantity('$x_N$', x[x.length - 1], { digits: 5, note: 'ausgestorben' }),
        zN: quantity('$z_N$', p.zwei ? z[z.length - 1] : null, { digits: 5, note: p.zwei ? 'ausgestorben' : 'kein zweiter Start' }),
        fix: list('stationäre Zustände $x^*$', p.fix ? xs : null, { digits: 5, names, note: 'Schalter „stationäre Zustände“' }),
        steigung: list("Steigung $f'(x^*)$", p.fix ? d : null, { digits: 4, names: names.map((n) => `f'(${n})`), note: 'Schalter „stationäre Zustände“' }),
        kriterium: list('Kriterium', p.fix ? d.map(urteil) : null, { names, note: 'Schalter „stationäre Zustände“' }),
      }
    },
  } as any)
}

const stepGuide = (p: any, { step, run }: { step: number; run: Run }): readonly Guide[] => {
  const x = run.series.find((s) => s.id === 'x')?.y
  const k = Math.min(step, (x?.length ?? 0) - 1)
  if (!x || k < 1 || !Number.isFinite(x[k])) return []
  return [{ kind: 'drop', from: [x[k], x[k]], to: [x[k], 0], label: `x_{${k}}` }]
}

const plotsFor = (fam: Family) => {
  const xl = fam.xLabel ?? 'x'
  return {
    cobweb: {
      type: 'cobweb' as const,
      title: 'Spinnwebdiagramm',
      f: 'f',
      orbit: 'x',
      orbits: ['x2'],
      series: ['t', 'fixP'],
      xLabel: xl,
      yLabel: 'f(x)',
      x: (p: any): [number, number] => [0, fensterX(fam, p)],
      y: (p: any) => fensterY(fam, p),
      stretch: true,
      drag: [
        { param: 'x0', axis: 'x' as const, at: (p: any): [number, number] => [p.x0, 0], set: (x: number) => ({ x0: Math.max(0, x) }) },
        { param: 'x0b', axis: 'x' as const, at: (p: any): [number, number] | null => (p.zwei ? [p.x0b, 0] : null), set: (x: number) => ({ x0b: Math.max(0, x) }) },
      ],
      guides: stepGuide,
    },
    ableitung: {
      type: 'functionGraph' as const,
      title: "Ableitung und Stabilitätskriterium",
      series: ['band', 'df', 'dfP'],
      xLabel: xl,
      yLabel: "f'(x)",
      x: (p: any): [number, number] => [0, fensterX(fam, p)],
      y: (p: any) => ableitungY(fam, p),
      guides: (p: any): readonly Guide[] => {
        if (!p.fix) return []
        const fn = fnOf(fam, p)
        return fn.fix(p).map((x, i) => {
          const d = fn.df(p)(x)
          return { kind: 'drop' as const, from: [x, d] as const, to: [x, 0] as const, label: `f'(${NAMES[i]}) ${Math.abs(+d.toFixed(3) - d) > 1e-12 ? '\\approx' : '='} ${num(d, 3)}` }
        })
      },
    },
    zeit: {
      type: 'timeSeriesDiscrete' as const,
      title: 'Folgen über die Zeit',
      series: ['x', 'x2', 'fixL0', 'fixL1', 'fixL2'],
      xLabel: 'n',
      yLabel: 'x_n',
      y: (p: any) => fensterY(fam, p),
      drag: { param: 'x0', axis: 'y' as const },
    },
  }
}

const stabFormulas = (fam: Family, ableitung: boolean) => (p: any) => {
  const fn = fnOf(fam, p)
  return [
    { label: 'Vorschrift', tex: fn.tex },
    ...(ableitung ? [{ label: 'Ableitung', tex: fn.dtex }] : []),
    { label: 'Start', tex: p.zwei ? String.raw`x_0 = {{#x0}}, \quad z_0 = {{#x0b}}` : String.raw`x_0 = {{#x0}}` },
  ]
}

function stabApplet(fam: Family, model: ReturnType<typeof stabModel>, o: { id: string; title: string; summary: string; plots: ('cobweb' | 'ableitung' | 'zeit')[]; readouts: string[]; scenarios: Scenarios; ableitung?: boolean }) {
  const P = plotsFor(fam)
  const all = ['fn', ...Object.keys(fam.params), 'x0', 'zwei', 'x0b', 'fix', 'tangente']
  const shown = all.filter((id) => id !== 'fn' || Object.keys(fam.fns).length > 1)
  return defineApplet({
    id: o.id,
    title: o.title,
    summary: o.summary,
    chapter: 'I',
    model: model as any,
    horizon: 'N',
    formulas: stabFormulas(fam, o.ableitung ?? o.plots.includes('ableitung')),
    plots: o.plots.map((k) => P[k]) as any,
    layout: only(shown, all, { x0b: (p: any) => p.zwei }),
    readouts: o.readouts,
    scenarios: o.scenarios,
  })
}

const fischModel = stabModel(FISCH)
const bhModel = stabModel(BH)
const alleeModel = stabModel(ALLEE)
const logModel = stabModel(LOGISTISCH)

// ---------------------------------------------------------------------------- 5.1 a, b

const FL = { fn: 'logistisch', r: 1.2, K: 1000, fix: true }
const FR = { ...FL, fn: 'ricker' }
const fischScenarios = (F: Record<string, unknown>, name: string): Scenarios => [
  { label: 'nahe K', text: `${name}: Start bei 900. Die Treppe läuft pendelnd zu K, die Tangente ist flach. Den Startwert kann man im Bild ziehen.`, params: { ...F, x0: 900, zwei: false, tangente: 'b', N: 10 } },
  { label: 'nahe 0', text: 'Start bei 20: die Treppe läuft von 0 weg, die Tangente ist steiler als die Diagonale.', params: { ...F, x0: 20, zwei: false, tangente: 'a', N: 10 } },
  { label: 'beide Starts', text: 'Von 20 und von 1500 aus: beide Folgen landen bei K.', params: { ...F, x0: 20, zwei: true, x0b: 1500, tangente: 'keine', N: 15 } },
]

const stab51a = stabApplet(FISCH, fischModel, {
  id: 'blatt5-logistisch',
  title: 'Stabilität im logistischen Modell',
  summary: "f_L'(x) = 1 + r (1 − 2x/K)",
  plots: ['cobweb', 'ableitung'],
  readouts: ['fix', 'steigung', 'kriterium'],
  scenarios: fischScenarios(FL, 'Logistisch'),
})
const stab51b = stabApplet(FISCH, fischModel, {
  id: 'blatt5-ricker',
  title: 'Stabilität im Ricker-Modell',
  summary: "f_R'(x) = e^{r(1 − x/K)} (1 − r x/K)",
  plots: ['cobweb', 'ableitung'],
  readouts: ['fix', 'steigung', 'kriterium'],
  scenarios: fischScenarios(FR, 'Ricker'),
})

// ---------------------------------------------------------------------------- 5.1 c, d

type RP = { r: number; K: number; x0: number; ricker: boolean; N: number }
const fL = (p: RP) => (x: number) => x + p.r * (1 - x / p.K) * x
const fR = (p: RP) => (x: number) => x * Math.exp(p.r * (1 - x / p.K))
const R_MAX = 3
function rFenster(p: RP): [number, number] {
  let [lo, hi] = [0, Math.max(p.K, p.x0)]
  for (const y of [folge(fL(p), p.x0, p.N), p.ricker ? folge(fR(p), p.x0, p.N) : new Float64Array()])
    for (const v of y) if (Number.isFinite(v)) [lo, hi] = [Math.min(lo, v), Math.max(hi, v)]
  return [lo - 0.05 * hi, 1.08 * hi]
}

const rateModel = iteration({
  id: 'blatt5-rate',
  params: {
    r: real('Wachstumsrate', { latex: 'r', min: 0.05, max: R_MAX, step: 0.01, default: 1.2 }),
    K: real('Tragfähigkeit', { latex: 'K', min: 100, max: 3000, step: 10, default: 1000 }),
    x0: real('Startwert', { latex: 'x_0', min: 0, max: 3000, step: 1, default: 600 }),
    ricker: bool('Ricker-Modell dazu', { default: true, labelOn: 'an', labelOff: 'aus' }),
    N: steps('Schritte', { latex: 'N', default: 25, max: 200 }),
  },
  start: (p) => p.x0,
  step: (x, p) => schritt(fL(p as RP))(x),
  horizon: (p) => p.N,
  series: { id: 'x', label: 'x_n', name: 'logistisch' },
  extraSeries: ({ p }) => [
    seq('xR', 'x_n', folge(fR(p as RP), p.ricker ? p.x0 : NaN, p.N), 'tertiary', { name: 'Ricker', dash: [6, 4], legend: p.ricker }),
    segment('KL', 'K', [0, p.K], [p.N, p.K], 'reference', { name: 'Gleichgewicht', dash: [3, 3] }),
    { id: 'band', label: "|f'(K)| < 1", name: 'stabil', kind: 'continuous', x: Float64Array.of(0, R_MAX, R_MAX, 0), y: Float64Array.of(-1, -1, 1, 1), role: 'ghost', fill: true },
    segment('gerade', "f'(K) = 1 - r", [0, 1], [R_MAX, 1 - R_MAX], 'primary', { name: 'beide Modelle' }),
    points('rP', 'r', [[p.r, 1 - p.r]], 'secondary', { legend: false }),
  ],
  observables: ({ p }) => ({
    ableitung: quantity("$f'(K) = 1 - r$", 1 - p.r, { digits: 4 }),
    verhalten: category('Kriterium für $x_b^* = K$', urteil(1 - p.r)),
  }),
})

const rate = defineApplet({
  id: 'blatt5-rate',
  title: 'Welche Wachstumsraten sind stabil?',
  summary: "f'(K) = 1 − r in beiden Modellen",
  chapter: 'I',
  model: rateModel,
  horizon: 'N',
  formulas: [
    { label: 'logistisch', tex: String.raw`f_L'(K) = 1 + {{r}}{{*}}(1 - 2) = 1 - {{r}}` },
    { label: 'Ricker', tex: String.raw`f_R'(K) = e^{0}\,(1 - {{r}}) = 1 - {{r}}` },
    { label: 'Start', tex: String.raw`x_0 = {{#x0}}` },
  ],
  plots: [
    {
      type: 'functionGraph',
      title: 'Steigung in K über der Wachstumsrate',
      series: ['band', 'gerade', 'rP'],
      xLabel: 'r',
      yLabel: "f'(K)",
      x: [0, R_MAX],
      y: [-2.2, 1.3],
      drag: [{ param: 'r', axis: 'x', at: (p) => [p.r, 1 - p.r], set: (x) => ({ r: Math.min(R_MAX, Math.max(0.05, x)) }) }],
      // the boundaries: monotone below 1, oscillating between 1 and 2, unstable above
      guides: (): readonly Guide[] => [
        { kind: 'drop', from: [1, 0], to: [1, -2.2], label: 'r = 1' },
        { kind: 'drop', from: [2, -1], to: [2, -2.2], label: 'r = 2' },
      ],
    },
    { type: 'timeSeriesDiscrete', title: 'Bestand über die Zeit', series: ['x', 'xR', 'KL'], xLabel: 'n \\text{ (Jahre)}', yLabel: 'x_n', y: (p: any) => rFenster(p), drag: { param: 'x0', axis: 'y' } },
  ],
  layout: { main: ['r', 'K', 'x0', 'ricker'] },
  readouts: ['ableitung', 'verhalten'],
  scenarios: [
    { label: 'r = 0.5', text: "0 < f'(K) < 1: der Bestand nähert sich K monoton. Die Rate kann man im linken Bild ziehen.", params: { r: 0.5, K: 1000, x0: 600, ricker: true, N: 25 } },
    { label: 'r = 1.2', text: "−1 < f'(K) < 0: der Bestand pendelt sich bei K ein.", params: { r: 1.2, K: 1000, x0: 600, ricker: true, N: 25 } },
    { label: 'r = 1.9', text: 'Knapp unter 2: das Pendeln klingt nur langsam ab.', params: { r: 1.9, K: 1000, x0: 600, ricker: true, N: 40 } },
    { label: 'd) r = 2.5', text: 'Zu große Rate: jeder kleine Überschuss wird im nächsten Jahr zu einem großen Einbruch und umgekehrt.', params: { r: 2.5, K: 1000, x0: 950, ricker: true, N: 40 } },
  ],
})

// ------------------------------------------------------------------------------------ 5.2

const stab52 = stabApplet(BH, bhModel, {
  id: 'blatt5-bh',
  title: 'Stabilität bei Beverton und Holt',
  summary: "f'(x) = 2/(1 + x)²",
  plots: ['cobweb', 'ableitung'],
  readouts: ['fix', 'steigung', 'kriterium'],
  scenarios: [
    { label: 'x₀ = 1/2', text: "Wie in 4.3 a: die Folge läuft zu 1, dort ist f'(1) = 1/2. Den Startwert kann man im Bild ziehen.", params: { fix: true, x0: 0.5, zwei: false, tangente: 'b', N: 10 } },
    { label: 'nahe 0', text: "f'(0) = 2: kleine Bestände verdoppeln sich und laufen von 0 weg.", params: { fix: true, x0: 0.05, zwei: false, tangente: 'a', N: 10 } },
    { label: 'von unten und oben', text: 'Start bei 0.05 und bei 3: beide Folgen laufen zu 1.', params: { fix: true, x0: 0.05, zwei: true, x0b: 3, tangente: 'keine', N: 12 } },
  ],
})

// ------------------------------------------------------------------------------------ 5.3

const A0 = { fix: false, tangente: 'keine' }
const allee53a = stabApplet(ALLEE, alleeModel, {
  id: 'blatt5-allee',
  title: 'Allee-Effekt: Spinnwebdiagramme',
  summary: 'x_{n+1} = x_n + 0.6 x_n (x_n/30 − 1)(1 − x_n/100)',
  plots: ['cobweb', 'zeit'],
  readouts: ['xN', 'zN'],
  ableitung: false,
  scenarios: [
    { label: 'x₀ = 20 und 40', text: 'Wohin laufen die Folgen? Die Startwerte kann man im Bild ziehen.', params: { ...A0, x0: 20, zwei: true, x0b: 40, N: 6 } },
    { label: 'weiter', text: '30 Schritte: von 20 aus stirbt die Population aus, von 40 aus wächst sie auf 100.', params: { ...A0, x0: 20, zwei: true, x0b: 40, N: 30 } },
  ],
})
const allee53b = stabApplet(ALLEE, alleeModel, {
  id: 'blatt5-allee-zustaende',
  title: 'Allee-Effekt: stationäre Zustände',
  summary: 'x = f(x): x* = 0, 30, 100',
  plots: ['cobweb', 'zeit'],
  readouts: ['fix'],
  ableitung: false,
  scenarios: [
    { label: 'ablesen', text: 'Wo schneidet f die Diagonale?', params: { ...A0, x0: 20, zwei: true, x0b: 40, N: 0 } },
    { label: 'stationäre Zustände', text: 'x* = 0, x* = 30 und x* = 100.', params: { ...A0, fix: true, x0: 20, zwei: true, x0b: 40, N: 0 } },
    { label: 'Start in x*', text: 'Wer genau bei 30 startet, bleibt dort.', params: { ...A0, fix: true, x0: 30, zwei: true, x0b: 100, N: 10 } },
  ],
})
const allee53d = stabApplet(ALLEE, alleeModel, {
  id: 'blatt5-allee-stabilitaet',
  title: 'Allee-Effekt: Stabilität',
  summary: "f'(x) = 0.4 + 0.052 x − 0.0006 x²",
  plots: ['cobweb', 'ableitung'],
  readouts: ['fix', 'steigung', 'kriterium'],
  scenarios: [
    { label: 'Kriterium', text: "f'(0) = 0.4, f'(30) = 1.42, f'(100) = −0.4.", params: { ...A0, fix: true, x0: 20, zwei: true, x0b: 40, N: 30 } },
    { label: 'Tangente in 30', text: 'Steiler als die Diagonale: Starts knapp neben 30 laufen weg. Die Startwerte kann man im Bild ziehen.', params: { ...A0, fix: true, tangente: 'b', x0: 28, zwei: true, x0b: 32, N: 15 } },
    { label: 'Tangente in 100', text: 'Fallend und flacher als die Diagonale: die Treppe pendelt sich ein.', params: { ...A0, fix: true, tangente: 'c', x0: 80, zwei: false, N: 15 } },
    { label: 'e) Schwelle', text: 'x* = 30 ist eine Schwelle: darunter stirbt die Population aus, darüber erholt sie sich.', params: { ...A0, fix: true, tangente: 'keine', x0: 29, zwei: true, x0b: 31, N: 40 } },
  ],
})

// ------------------------------------------------------------------------------------ 5.4

const stab54a = stabApplet(LOGISTISCH, logModel, {
  id: 'blatt5-logistisch-a',
  title: 'Logistisch mit a = 2.9',
  summary: "f'(y*) = 2 − a = −0.9",
  plots: ['cobweb', 'ableitung'],
  readouts: ['fix', 'steigung', 'kriterium'],
  scenarios: [
    { label: 'a = 2.9', text: "f'(y*) = 2.9 (1 − 2 y*) = 2 − 2.9 = −0.9: stabil, aber nur knapp. Den Startwert kann man im Bild ziehen.", params: { a: 2.9, fix: true, tangente: 'b', x0: 0.2, zwei: false, N: 40 } },
    { label: 'a = 3.1', text: "Etwas größer: f'(y*) = −1.1, die Treppe pendelt sich nicht mehr ein.", params: { a: 3.1, fix: true, tangente: 'b', x0: 0.2, zwei: false, N: 40 } },
  ],
})

type QP = { a: number; h: number }
const QF = (a: number) => (y: number) => a * y * (1 - y)
const stern = (p: QP) => 1 - 1 / p.a
const exakt = (p: QP) => 2 - p.a
const quotient = (p: QP, h = p.h) => (QF(p.a)(stern(p) + h) - QF(p.a)(stern(p))) / h
const stabil = (d: number) => Math.abs(d) < 1
/** The h > 0 where the quotient d − a h crosses ±1, so the program's verdict changes. */
const schwellen = (p: QP) => [(exakt(p) + 1) / p.a, (exakt(p) - 1) / p.a].filter((h) => h > 0).sort((u, v) => u - v)
const H_LIST = [0.1, 0.01, 0.001]
const hFenster = (p: QP) => Math.max(0.15, 1.3 * p.h, ...schwellen(p).map((h) => 1.3 * h))
/** Around y*, as wide as h allows: secant and tangent stay apart until h is small. */
const qW = (p: QP) => Math.max(2.5 * p.h, 0.0005)
const qS = (p: QP) => 1.3 * Math.max(Math.abs(exakt(p)), Math.abs(quotient(p)), 0.3)

const quotientModel = closedForm({
  id: 'blatt5-quotient',
  params: {
    a: real('Wachstumsrate', { latex: 'a', min: 1.05, max: 4, step: 0.01, default: 2.9 }),
    h: real('Schrittweite', { latex: 'h', min: 0.0001, max: 0.5, step: 0.0001, default: 0.1, scale: 'log' }),
  },
  domain: (p) => [stern(p) - 3 * qW(p), stern(p) + 3 * qW(p)],
  samples: 400,
  curves: { f: { label: 'f(y)', f: (y, p) => QF(p.a)(y) } },
  extraSeries: ({ p }) => {
    const s = stern(p)
    const fs = QF(p.a)(s)
    const w = 4 * qW(p)
    const H = hFenster(p)
    return [
      segment('tangente', 't(y)', [s - w, fs - exakt(p) * w], [s + w, fs + exakt(p) * w], 'tertiary', { name: 'Tangente' }),
      segment('sekante', 's(y)', [s - w, fs - quotient(p) * w], [s + w, fs + quotient(p) * w], 'secondary', { name: 'Sekante', dash: [6, 4] }),
      points('sP', 'y^*', [[s, fs]], 'data', { legend: false }),
      points('hP', 'y^* + h', [[s + p.h, QF(p.a)(s + p.h)]], 'secondary', { legend: false }),
      { id: 'band', label: '|g(h)| < 1', name: 'Programm sagt stabil', kind: 'continuous', x: Float64Array.of(0, 2 * H, 2 * H, 0), y: Float64Array.of(-1, -1, 1, 1), role: 'ghost', fill: true },
      segment('q', "f'(y^*) - a\\,h", [0, exakt(p)], [2 * H, exakt(p) - 2 * p.a * H], 'primary', { name: 'Differenzenquotient' }),
      segment('exakt', "f'(y^*)", [0, exakt(p)], [2 * H, exakt(p)], 'reference', { name: 'exakt', dash: [3, 3] }),
      points('qP', 'h', [[p.h, quotient(p)]], 'secondary', { legend: false }),
      points('qListe', 'h = 0.1, 0.01, 0.001', H_LIST.map((h) => [h, quotient(p, h)]), 'data', { legend: false }),
    ]
  },
  observables: ({ p }) => {
    const q = quotient(p)
    const richtig = stabil(q) === stabil(exakt(p))
    const s = schwellen(p)
    return {
      exakt: quantity("exakt: $f'(y^*) = 2 - a$", exakt(p), { digits: 4 }),
      quotient: quantity('$g(h)$ beim gewählten $h$', q, { digits: 5 }),
      liste: list('Differenzenquotient $g(h)$', H_LIST.map((h) => quotient(p, h)), { digits: 5, names: H_LIST.map((h) => `g(${h})`) }),
      programm: category('das Programm sagt', stabil(q) ? 'stabil' : 'instabil'),
      richtig: category('richtig?', richtig ? 'ja' : 'nein'),
      schwelle: quantity('richtig für $h <$', s.length ? s[0] : null, { digits: 4, note: 'für jedes h > 0' }),
    }
  },
})

const quotient54 = defineApplet({
  id: 'blatt5-quotient',
  title: 'Stabilität mit dem Differenzenquotienten',
  summary: "(f(y* + h) − f(y*))/h = f'(y*) − a h",
  chapter: 'I',
  model: quotientModel,
  formulas: [
    { label: 'Funktion', tex: String.raw`f(y) = {{a}}{{*}}y\,(1 - y), \quad y^* = 1 - \frac{1}{{{a}}}` },
    { label: 'Differenzenquotient', tex: String.raw`g(h) = \frac{f(y^* + {{h}}) - f(y^*)}{{{h}}} = f'(y^*) - {{a}}{{*}}{{h}}` },
  ],
  plots: [
    {
      type: 'functionGraph',
      title: 'Sekante und Tangente in y*',
      series: ['f', 'tangente', 'sekante', 'sP', 'hP'],
      xLabel: 'y',
      yLabel: 'f(y)',
      x: (p: any) => [stern(p) - 1.5 * qW(p), stern(p) + 1.5 * qW(p)],
      y: (p: any) => {
        const fs = QF(p.a)(stern(p))
        return [fs - qS(p) * 1.5 * qW(p), fs + qS(p) * 1.5 * qW(p)]
      },
      drag: [{ param: 'h', axis: 'x', label: 'y^* + h', at: (p: any) => [stern(p) + p.h, QF(p.a)(stern(p) + p.h)], set: (x: number, _y: number, p: any) => ({ h: Math.min(0.5, Math.max(0.0001, x - stern(p))) }) }],
    },
    {
      type: 'functionGraph',
      title: 'Differenzenquotient über h',
      series: ['band', 'exakt', 'q', 'qListe', 'qP'],
      xLabel: 'h',
      yLabel: 'g(h)',
      x: (p: any) => [0, hFenster(p)],
      y: (p: any) => {
        const H = hFenster(p)
        const lo = Math.min(-1.3, exakt(p) - p.a * H)
        return [lo - 0.1, Math.max(1.3, exakt(p)) + 0.1]
      },
      drag: [{ param: 'h', axis: 'x', at: (p: any) => [p.h, quotient(p)], set: (x: number) => ({ h: Math.min(0.5, Math.max(0.0001, x)) }) }],
      guides: (p: any): readonly Guide[] => schwellen(p).map((h) => ({ kind: 'drop' as const, from: [h, exakt(p) - p.a * h] as const, to: [h, 0] as const, label: `h \\approx ${num(h, 4)}` })),
    },
  ],
  layout: { main: ['a', 'h'] },
  readouts: ['exakt', 'liste', 'quotient', 'programm', 'richtig', 'schwelle'],
  scenarios: [
    { label: 'h = 0.1', text: 'Der Quotient −1.19 liegt außerhalb des Bandes: das Programm meldet „instabil“, und das ist falsch. h kann man in beiden Bildern ziehen.', params: { a: 2.9, h: 0.1 } },
    { label: 'h = 0.01', text: '−0.929: jetzt stimmt das Ergebnis.', params: { a: 2.9, h: 0.01 } },
    { label: 'h = 0.001', text: '−0.9029, fast der exakte Wert −0.9.', params: { a: 2.9, h: 0.001 } },
    { label: 'c) Grenze', text: 'Richtig, solange 2.9 h < 0.1 ist, also h < 0.1/2.9 ≈ 0.0345.', params: { a: 2.9, h: 0.0345 } },
  ],
})

export const blatt5: AppletModule<any>[] = [stab51a, stab51b, rate, stab52, allee53a, allee53b, allee53d, stab54a, quotient54]
