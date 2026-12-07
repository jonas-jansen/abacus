// Übungsblatt 6 (WS 2026/27): Newton's method and difference equations of second order, fully
// interactive as on sheets 4 and 5. Newton applets show the tangent construction step by step,
// the iterates with the sheet's decimals and the error on a log axis (6.1 a, b, 6.2, 6.3,
// 6.4 b); cobwebs show the iteration x_{n+1} = 2x_n − 2x_n² behind 6.1 b and the fixed-point
// iteration e^{−x} (6.1 c, d, 6.4 a); one applet compares both methods' errors (6.4 c); the
// second-order equations of 6.5 run as systems in the plane (y₁, y₂) = (x_n, x_{n+1}).
// Registered in ../index.ts, not in the gallery.

import { bool, category, choice, iteration, iterationN, list, point, quantity, real, sample, steps, type ParamDefs, type Run, type Series } from '@abacus/applet-core'
import { defineApplet, type AppletModule, type Guide } from '@abacus/applet-ui/define'
import { newtonConstruction } from '../newton'
import { num, only, points, segment, seq } from './blatt4'
import { urteil } from './blatt5'

type Scenarios = { label: string; text?: string; params: Record<string, unknown> }[]

/** A value with the sheet's decimals, as the students write it: 0.4200, −1.5329. */
export const dez = (v: number, d: number) => {
  if (!Number.isFinite(v)) return '–'
  // a sequence that runs off: 2.79·10⁹ instead of a long row of digits
  if (Math.abs(v) >= 1e5) {
    const e = Math.floor(Math.log10(Math.abs(v)))
    const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
    return `${(v / 10 ** e).toFixed(2).replace(/^-/, '−')}·10${[...String(e)].map((c) => SUP[+c]).join('')}`
  }
  return v.toFixed(d).replace(/^-/, '−').replace(/^−(0\.0+)$/, '$1')
}
/** Correct decimals of x as an approximation of r (0 to 15). */
const nachkomma = (x: number, r: number) => {
  const e = Math.abs(x - r)
  if (!Number.isFinite(e)) return 0
  return e < 1e-15 ? 15 : Math.max(0, Math.min(15, Math.floor(-Math.log10(2 * e))))
}
/** At most this many iterates in a readout list. */
const LISTE = 8

// ======================================================================= Newton's method

interface NFn {
  label: string
  /** g and g′ as TeX, with live parameters. */
  tex: string
  dtex: string
  g: (p: any) => (x: number) => number
  dg: (p: any) => (x: number) => number
  /** The root the sheet asks for. */
  root: (p: any) => number
  x: (p: any) => [number, number]
  y: (p: any) => [number, number]
  /** A pole of g: the graph is broken there. */
  pole?: number
}

const N_FNS = {
  ln: {
    label: '$\\ln(1 + e^{-x/2}) - 1$',
    tex: String.raw`g(x) = \ln\left(1 + e^{-x/2}\right) - 1`,
    dtex: String.raw`g'(x) = -\frac{e^{-x/2}}{2\left(1 + e^{-x/2}\right)}`,
    g: () => (x: number) => Math.log(1 + Math.exp(-x / 2)) - 1,
    dg: () => (x: number) => -Math.exp(-x / 2) / (2 * (1 + Math.exp(-x / 2))),
    root: () => -2 * Math.log(Math.E - 1),
    x: () => [-3, 2],
    y: () => [-1, 1],
  },
  bruch: {
    label: '$\\frac{1}{x} - 2$',
    tex: String.raw`g(x) = \frac{1}{x} - 2`,
    dtex: String.raw`g'(x) = -\frac{1}{x^2}`,
    g: () => (x: number) => 1 / x - 2,
    dg: () => (x: number) => -1 / (x * x),
    root: () => 0.5,
    x: () => [-2, 2],
    y: () => [-6, 4],
    pole: 0,
  },
  epidemie: {
    label: '$0.99\\,e^{-2A} - 1 + A$',
    tex: String.raw`g(A) = 0.99\,e^{-2A} - 1 + A`,
    dtex: String.raw`g'(A) = 1 - 1.98\,e^{-2A}`,
    g: () => (x: number) => 0.99 * Math.exp(-2 * x) - 1 + x,
    dg: () => (x: number) => 1 - 1.98 * Math.exp(-2 * x),
    root: () => {
      let A = 0.8
      for (let k = 0; k < 8; k++) A -= (0.99 * Math.exp(-2 * A) - 1 + A) / (1 - 1.98 * Math.exp(-2 * A))
      return A
    },
    x: () => [-0.2, 1.2],
    y: () => [-0.25, 0.3],
  },
  quadrat: {
    label: '$x^2 - c$',
    tex: String.raw`g(x) = x^2 - {{c}}`,
    dtex: String.raw`g'(x) = 2x`,
    g: (p: any) => (x: number) => x * x - p.c,
    dg: () => (x: number) => 2 * x,
    root: (p: any) => Math.sqrt(p.c),
    x: (p: any) => [0, Math.max(3, 1.25 * Math.sqrt(p.c), 1.15 * p.x0)],
    y: (p: any) => {
      const X = Math.max(3, 1.25 * Math.sqrt(p.c), 1.15 * p.x0)
      return [-1.15 * p.c, X * X - p.c]
    },
  },
  exp: {
    label: '$e^{-x} - x$',
    tex: String.raw`g(x) = e^{-x} - x`,
    dtex: String.raw`g'(x) = -e^{-x} - 1`,
    g: () => (x: number) => Math.exp(-x) - x,
    dg: () => (x: number) => -Math.exp(-x) - 1,
    root: () => X_STERN,
    x: () => [-0.5, 1.5],
    y: () => [-1.5, 1.2],
  },
} satisfies Record<string, NFn>
type NId = keyof typeof N_FNS

/** The solution of x = e^{−x}. */
const X_STERN = (() => {
  let x = 0.5
  for (let k = 0; k < 8; k++) x -= (Math.exp(-x) - x) / (-Math.exp(-x) - 1)
  return x
})()

/** The graph of g, broken at a pole. */
function graphOf(fn: NFn, p: any, lo: number, hi: number) {
  const g = fn.g(p)
  if (fn.pole === undefined || fn.pole <= lo || fn.pole >= hi) return sample(g, lo, hi, 801)
  const eps = (hi - lo) * 1e-4
  const a = sample(g, lo, fn.pole - eps, 400)
  const b = sample(g, fn.pole + eps, hi, 400)
  return { x: Float64Array.from([...a.x, NaN, ...b.x]), y: Float64Array.from([...a.y, NaN, ...b.y]) }
}

interface NewtonOpts {
  id: string
  title: string
  summary: string
  fn: NId
  /** The variable's name: x, or A for the epidemic. */
  v?: string
  /** Decimals, as the sheet asks for them. */
  stellen: number
  x0: { min: number; max: number; step: number; default: number }
  params?: ParamDefs
  /** Without the error plot, the graph has the whole width. */
  fehler?: boolean
  readouts: string[]
  scenarios: Scenarios
}

function newtonApplet(o: NewtonOpts) {
  const fn: NFn = N_FNS[o.fn]
  const v = o.v ?? 'x'
  const model = iteration({
    id: o.id,
    params: {
      ...(o.params ?? {}),
      x0: real('Startwert', { latex: `${v}_0`, ...o.x0 }),
      N: steps('Schritte', { latex: 'N', default: 3, max: 30 }),
    } as ParamDefs,
    start: (p: any) => p.x0,
    step: (x: number, p: any) => x - fn.g(p)(x) / fn.dg(p)(x),
    horizon: (p: any) => p.N,
    series: { id: 'x', label: `${v}_n` },
    extraSeries: ({ p, n, x, detail }: any) => {
      const [a, b] = fn.x(p)
      const [lo, hi] = detail?.x ?? [a - (b - a) * 0.5, b + (b - a) * 0.5]
      const graph = graphOf(fn, p, lo, hi)
      const r = fn.root(p)
      const out: Series[] = [
        { id: 'graph', label: `g(${v})`, kind: 'continuous', x: graph.x, y: graph.y, role: 'primary' },
        ...newtonConstruction(fn.g(p), fn.dg(p), x, lo, hi, v),
        points('wurzel', `${v}^*`, [[r, 0]], 'data', { name: 'Nullstelle', legend: false }),
        // the error on a log axis; exactly 0 has no place there
        { id: 'fehler', label: `|${v}_n - ${v}^*|`, kind: 'discrete', x: n, y: x.map((u: number) => (Number.isFinite(u) ? Math.max(Math.abs(u - r), 1e-16) : NaN)), role: 'tertiary' },
      ]
      return out
    },
    observables: ({ p, x }: any) => {
      const r = fn.root(p)
      const g = fn.g(p)
      const dg = fn.dg(p)
      const xs: number[] = [...x]
      const shown = xs.slice(1, LISTE + 1)
      const names = shown.map((_, k) => `${v}_{${k + 1}}`)
      const err = xs.map((u) => Math.abs(u - r))
      const flach = xs.slice(0, -1).some((u) => Number.isFinite(u) && Math.abs(dg(u)) < 1e-3)
      const last = err[err.length - 1]
      const verhalten = !Number.isFinite(last) || Math.abs(xs[xs.length - 1]) > 1e6 || (last > 2 * err[0] && (xs.length <= 2 || last > err[err.length - 2]))
        ? 'läuft davon'
        : last < 1e-10
          ? 'konvergiert'
          : last < err[0]
            ? 'nähert sich der Nullstelle'
            : 'noch unterwegs'
      // a note shows only for a missing value: the explanation goes into the tooltip
      const info = flach
        ? `g'(${v}_n) ≈ 0: die Tangente ist fast waagrecht und schneidet die Achse sehr weit weg (oder gar nicht)`
        : verhalten === 'läuft davon'
          ? 'die Tangenten führen immer weiter von der Nullstelle weg'
          : undefined
      return {
        werte: list('Newton-Schritte', shown.map((u) => dez(u, o.stellen)), { names }),
        ableitung: list(`Steigung $g'(${v}_n)$`, xs.slice(0, Math.min(LISTE, xs.length - 1)).map(dg), { digits: 4, names: xs.slice(0, Math.min(LISTE, xs.length - 1)).map((_, k) => `g'(${v}_{${k}})`) }),
        g0: quantity(`$g'(${v}_0)$`, dg(p.x0), { digits: 4 }),
        verhalten: category('Verhalten', flach && verhalten === 'läuft davon' ? 'Tangente fast waagrecht' : verhalten, info ? { info } : {}),
        nullstelle: quantity(`Nullstelle $${v}^*$`, r, { digits: o.stellen + 2, marks: [{ kind: 'point', x: r, y: 0, in: 'map' }] }),
        fehler: list(`Fehler $|${v}_n - ${v}^*|$`, err.slice(0, LISTE + 1).map((e) => (Number.isFinite(e) ? (e < 1e-15 ? 0 : e) : NaN)), { digits: 3, names: err.slice(0, LISTE + 1).map((_, k) => `e_{${k}}`) }),
        stellen: list('richtige Nachkommastellen', xs.slice(0, LISTE + 1).map((u) => nachkomma(u, r)), { names: xs.slice(0, LISTE + 1).map((_, k) => `${v}_{${k}}`) }),
        wert: quantity(`$g(${v}_N)$`, g(xs[xs.length - 1]), { digits: 4 }),
      }
    },
  } as any)

  const graphPlot = {
    type: 'functionGraph' as const,
    title: 'Tangenten-Konstruktion',
    series: ['graph', 'lot', 'spur', 'tangente', 'beruehr', 'punkte', 'wurzel'],
    xLabel: v,
    yLabel: `g(${v})`,
    x: (p: any) => fn.x(p),
    y: (p: any) => fn.y(p),
    drag: { param: 'x0', axis: 'x' as const },
  }
  const fehlerPlot = {
    type: 'timeSeriesDiscrete' as const,
    series: ['fehler'],
    title: 'Fehler',
    xLabel: 'n',
    yLabel: `|${v}_n - ${v}^*|`,
    yScale: 'log' as const,
    yLogRange: [1e-16, 10] as [number, number],
    logToggle: true,
    logHilfe: 'Jede Zehnerpotenz weiter unten ist eine richtige Stelle mehr. Nahe der Nullstelle fallen die Punkte immer steiler: die Zahl der richtigen Stellen verdoppelt sich ungefähr in jedem Schritt.',
  }
  return defineApplet({
    id: o.id,
    title: o.title,
    summary: o.summary,
    chapter: 'I',
    model: model as any,
    horizon: 'N',
    // one step at a time: the timeline opens at the start
    stepwise: true,
    formulas: [
      { label: 'Newton', tex: String.raw`${v}_{n+1} = ${v}_n - \frac{g(${v}_n)}{g'(${v}_n)}` },
      { label: 'Funktion', tex: fn.tex },
      { label: 'Ableitung', tex: fn.dtex },
      { label: 'Start', tex: String.raw`${v}_0 = {{#x0}}` },
    ],
    plots: (o.fehler === false ? [graphPlot] : [graphPlot, fehlerPlot]) as any,
    layout: { main: [...Object.keys(o.params ?? {}), 'x0'] },
    readouts: o.readouts,
    scenarios: o.scenarios as any,
  })
}

// ------------------------------------------------------------------------------- 6.1 a, b

const newton61a = newtonApplet({
  id: 'blatt6-newton-ln',
  title: 'Newton-Verfahren für ln(1 + e^(−x/2)) − 1',
  summary: 'x₀ = 0, drei Schritte',
  fn: 'ln',
  stellen: 4,
  x0: { min: -3, max: 3, step: 0.01, default: 0 },
  readouts: ['werte', 'ableitung', 'nullstelle', 'verhalten'],
  scenarios: [
    { label: 'x₀ = 0', text: 'Drei Schritte: −1.2274, −1.0845, −1.0827. Mit der Zeitleiste geht es Schritt für Schritt, den Startwert kann man im Bild ziehen.', params: { x0: 0, N: 3 } },
    { label: 'Nullstelle', text: 'ln(1 + e^(−x/2)) = 1 heißt e^(−x/2) = e − 1, also x* = −2 ln(e − 1) ≈ −1.0826.', params: { x0: 0, N: 6 } },
    { label: 'x₀ = 2', text: 'Weiter rechts ist g flach: der erste Schritt springt weit nach links, danach geht es schnell.', params: { x0: 2, N: 6 } },
  ],
})

const newton61b = newtonApplet({
  id: 'blatt6-newton-bruch',
  title: 'Newton-Verfahren für 1/x − 2',
  summary: 'x₀ = 1.21: das Verfahren läuft davon',
  fn: 'bruch',
  stellen: 4,
  x0: { min: -2, max: 2, step: 0.01, default: 1.21 },
  readouts: ['werte', 'nullstelle', 'verhalten'],
  scenarios: [
    { label: 'x₀ = 1.21', text: 'Drei Schritte: −0.5082, −1.5329, −7.7656. Die Folge läuft von der Nullstelle 1/2 weg. Den Startwert kann man im Bild ziehen.', params: { x0: 1.21, N: 3 } },
    { label: 'x₀ = 0.3', text: 'Ein Start zwischen 0 und 1: jetzt läuft die Folge schnell zu 1/2.', params: { x0: 0.3, N: 4 } },
    { label: 'x₀ = 0.99', text: 'Knapp unter 1: der erste Schritt landet nahe bei 0, dann geht es zurück zu 1/2.', params: { x0: 0.99, N: 8 } },
  ],
})

// ------------------------------------------------------------------------------- cobwebs

interface CFn {
  tex: string
  dtex: string
  f: (x: number) => number
  df: (x: number) => number
  fix: readonly number[]
  fixNames: readonly string[]
  /** The square window. */
  window: [number, number]
}

const C_FNS = {
  newton: {
    tex: String.raw`x_{n+1} = 2\,x_n - 2\,x_n^2`,
    dtex: String.raw`f'(x) = 2 - 4x`,
    f: (x: number) => 2 * x - 2 * x * x,
    df: (x: number) => 2 - 4 * x,
    fix: [0, 0.5],
    fixNames: ['x_a^*', 'x_b^*'],
    window: [-0.7, 1.4],
  },
  exp: {
    tex: String.raw`x_{n+1} = e^{-x_n}`,
    dtex: String.raw`f'(x) = -e^{-x}`,
    f: (x: number) => Math.exp(-x),
    df: (x: number) => -Math.exp(-x),
    fix: [X_STERN],
    fixNames: ['x^*'],
    window: [0, 1.2],
  },
} satisfies Record<string, CFn>
type CId = keyof typeof C_FNS

const folge = (F: (x: number) => number, x0: number, N: number) => {
  const y = new Float64Array(N + 1)
  y[0] = x0
  for (let k = 0; k < N; k++) y[k + 1] = Number.isFinite(y[k]) && Math.abs(y[k]) < 1e12 ? F(y[k]) : NaN
  return y
}

/** The square window: the function's, wider for starts outside it. */
function cFenster(fn: CFn, p: any): [number, number] {
  let [lo, hi] = fn.window
  for (const s of p.zwei ? [p.x0, p.x0b] : [p.x0]) [lo, hi] = [Math.min(lo, s - 0.1 * (hi - lo)), Math.max(hi, s + 0.1 * (hi - lo))]
  return [lo, hi]
}

interface CobwebOpts {
  id: string
  title: string
  summary: string
  fn: CId
  stellen: number
  x0: { min: number; max: number; step: number; a: number; b: number }
  plots: ('ableitung' | 'zeit')[]
  readouts: string[]
  scenarios: Scenarios
}

function cobwebApplet(o: CobwebOpts) {
  const fn: CFn = C_FNS[o.fn]
  const names = fn.fixNames
  const model = iteration({
    id: o.id,
    params: {
      x0: real('Startwert', { latex: 'x_0', min: o.x0.min, max: o.x0.max, step: o.x0.step, default: o.x0.a }),
      zwei: bool('zweiter Start', { default: false, labelOn: 'an', labelOff: 'aus' }),
      x0b: real('zweiter Startwert', { latex: 'z_0', min: o.x0.min, max: o.x0.max, step: o.x0.step, default: o.x0.b }),
      fix: bool('stationäre Zustände', { default: false, labelOn: 'an', labelOff: 'aus' }),
      tangente: choice('Tangente', [{ value: 'keine', label: 'keine' }, ...names.map((n, i) => ({ value: 'abc'[i], label: `in $${n}$` }))], 'keine'),
      N: steps('Schritte', { latex: 'N', default: 3, max: 200 }),
    } as ParamDefs,
    start: (p: any) => p.x0,
    step: (x: number) => (Number.isFinite(x) && Math.abs(x) < 1e12 ? fn.f(x) : NaN),
    horizon: (p: any) => p.N,
    extraSeries: ({ p, detail }: any) => {
      const [lo, hi] = detail?.x ?? cFenster(fn, p)
      const w = hi - lo
      const g = sample(fn.f, lo - w, hi + w, 1201)
      const out: Series[] = [
        { id: 'f', label: 'f(x)', kind: 'continuous', x: g.x, y: g.y, role: 'primary' },
        seq('x2', 'z_n', folge(fn.f, p.zwei ? p.x0b : NaN, p.N), 'tertiary', { name: 'zweiter Start', legend: p.zwei }),
      ]
      if (p.fix) {
        out.push(points('fixP', 'x^*', fn.fix.map((x) => [x, x]), 'data', { name: 'stationär', legend: false }))
        fn.fix.forEach((x, i) => out.push(segment(`fixL${i}`, 'x^*', [0, x], [p.N, x], 'reference', { name: 'stationär', dash: [3, 3], legend: i === 0 })))
      }
      const i = ['a', 'b', 'c'].indexOf(p.tangente)
      if (i >= 0 && i < fn.fix.length) {
        const s = fn.fix[i]
        const d = fn.df(s)
        // dark and dashed: the second start is already green
        out.push(segment('t', String.raw`t(x) \text{ in } ${names[i]}`, [lo - w, s + d * (lo - w - s)], [hi + w, s + d * (hi + w - s)], 'data', { name: 'Tangente', dash: [6, 4] }))
      }
      const dg = sample(fn.df, lo - w, hi + w, 801)
      out.push(
        { id: 'band', label: "|f'| < 1", name: 'stabil', kind: 'continuous', x: Float64Array.of(lo - w, hi + w, hi + w, lo - w), y: Float64Array.of(-1, -1, 1, 1), role: 'ghost', fill: true },
        { id: 'df', label: "f'(x)", kind: 'continuous', x: dg.x, y: dg.y, role: 'primary' },
        points('dfP', "f'(x^*)", fn.fix.map((x) => [x, fn.df(x)]), 'data', { legend: false }),
      )
      return out
    },
    observables: ({ p, x }: any) => {
      const xs: number[] = [...x]
      const shown = xs.slice(1, LISTE + 1)
      const d = fn.fix.map(fn.df)
      const z = [...folge(fn.f, p.x0b, p.N)].slice(1, LISTE + 1)
      const note = 'Schalter „stationäre Zustände“'
      return {
        werte: list('Folge', shown.map((u) => dez(u, o.stellen)), { names: shown.map((_, k) => `x_{${k + 1}}`) }),
        zwerte: list('zweite Folge', p.zwei ? z.map((u) => dez(u, o.stellen)) : null, { names: z.map((_, k) => `z_{${k + 1}}`), note: 'kein zweiter Start' }),
        fix: list('stationäre Zustände $x^*$', p.fix ? [...fn.fix] : null, { digits: 6, names: [...names], note }),
        steigung: list("Steigung $f'(x^*)$", p.fix ? d : null, { digits: 4, names: names.map((n) => `f'(${n})`), note }),
        kriterium: list('Kriterium', p.fix ? d.map(urteil) : null, { names: [...names], note }),
      }
    },
  } as any)

  const stepGuide = (p: any, { step, run }: { step: number; run: Run }): readonly Guide[] => {
    const x = run.series.find((s) => s.id === 'x')?.y
    const k = Math.min(step, (x?.length ?? 0) - 1)
    const [lo] = cFenster(fn, p)
    if (!x || k < 1 || !Number.isFinite(x[k])) return []
    return [{ kind: 'drop', from: [x[k], x[k]], to: [x[k], Math.max(0, lo)], label: `x_{${k}}` }]
  }
  const PLOTS = {
    cobweb: {
      type: 'cobweb' as const,
      title: 'Spinnwebdiagramm',
      f: 'f',
      orbit: 'x',
      orbits: ['x2'],
      series: ['t', 'fixP'],
      xLabel: 'x',
      yLabel: 'f(x)',
      x: (p: any) => cFenster(fn, p),
      y: (p: any) => cFenster(fn, p),
      drag: [
        { param: 'x0', axis: 'x' as const, at: (p: any): [number, number] => [p.x0, Math.max(0, cFenster(fn, p)[0])], set: (x: number) => ({ x0: x }) },
        { param: 'x0b', axis: 'x' as const, at: (p: any): [number, number] | null => (p.zwei ? [p.x0b, Math.max(0, cFenster(fn, p)[0])] : null), set: (x: number) => ({ x0b: x }) },
      ],
      guides: stepGuide,
    },
    ableitung: {
      type: 'functionGraph' as const,
      title: 'Ableitung und Stabilitätskriterium',
      series: ['band', 'df', 'dfP'],
      xLabel: 'x',
      yLabel: "f'(x)",
      x: (p: any) => cFenster(fn, p),
      y: (p: any): [number, number] => {
        const [lo, hi] = cFenster(fn, p)
        const v = [fn.df(lo), fn.df(hi)]
        return [Math.max(-4, Math.min(-1.3, ...v) - 0.1), Math.min(4, Math.max(1.3, ...v) + 0.1)]
      },
      guides: (p: any): readonly Guide[] =>
        p.fix
          ? fn.fix.map((x, i) => {
              const d = fn.df(x)
              return { kind: 'drop' as const, from: [x, d] as const, to: [x, 0] as const, label: `f'(${names[i]}) ${Math.abs(+d.toFixed(3) - d) > 1e-12 ? '\\approx' : '='} ${num(d, 3)}` }
            })
          : [],
    },
    zeit: {
      type: 'timeSeriesDiscrete' as const,
      title: 'Folgen über die Zeit',
      series: ['x', 'x2', 'fixL0', 'fixL1'],
      xLabel: 'n',
      yLabel: 'x_n',
      y: (p: any) => cFenster(fn, p),
      drag: { param: 'x0', axis: 'y' as const },
    },
  }
  const all = ['x0', 'zwei', 'x0b', 'fix', 'tangente']
  return defineApplet({
    id: o.id,
    title: o.title,
    summary: o.summary,
    chapter: 'I',
    model: model as any,
    horizon: 'N',
    formulas: (p: any) => [
      { label: 'Vorschrift', tex: fn.tex },
      ...(o.plots.includes('ableitung') ? [{ label: 'Ableitung', tex: fn.dtex }] : []),
      { label: 'Start', tex: p.zwei ? String.raw`x_0 = {{#x0}}, \quad z_0 = {{#x0b}}` : String.raw`x_0 = {{#x0}}` },
    ],
    plots: [PLOTS.cobweb, ...o.plots.map((k) => PLOTS[k])] as any,
    layout: only(all, all, { x0b: (p: any) => p.zwei }),
    readouts: o.readouts,
    scenarios: o.scenarios as any,
  })
}

// ------------------------------------------------------------------------------- 6.1 c, d

const N0 = { fix: false, tangente: 'keine' }
const iteration61c = cobwebApplet({
  id: 'blatt6-newton-iteration',
  title: 'Das Newton-Verfahren als Differenzengleichung',
  summary: 'x_{n+1} = 2x_n − 2x_n²',
  fn: 'newton',
  stellen: 4,
  x0: { min: -1, max: 2, step: 0.01, a: 0.3, b: 1.21 },
  plots: ['ableitung'],
  readouts: ['werte', 'zwerte', 'fix', 'steigung', 'kriterium'],
  scenarios: [
    { label: 'c) x₀ = 0.3', text: 'Drei Schritte: 0.4200, 0.4872, 0.4997. Den Startwert kann man im Bild ziehen.', params: { ...N0, x0: 0.3, zwei: false, N: 3 } },
    { label: 'mit x₀ = 1.21', text: 'Der Start aus b) dazu: −0.5082, −1.5329, −7.7656, dieselben Zahlen wie beim Newton-Verfahren.', params: { ...N0, x0: 0.3, zwei: true, x0b: 1.21, N: 3 } },
    { label: 'd) Stabilität', text: "x* = 0 mit f'(0) = 2 ist instabil, x* = 1/2 mit f'(1/2) = 0 ist stabil. Deshalb geht es dort so schnell.", params: { ...N0, fix: true, tangente: 'b', x0: 0.3, zwei: true, x0b: 1.21, N: 6 } },
    { label: 'Tangente in 0', text: 'Steiler als die Diagonale: Starts knapp neben 0 laufen weg, nach rechts zu 1/2, nach links ins Negative.', params: { ...N0, fix: true, tangente: 'a', x0: 0.05, zwei: true, x0b: -0.05, N: 8 } },
  ],
})

// ------------------------------------------------------------------------------------ 6.2

const newton62 = newtonApplet({
  id: 'blatt6-epidemie',
  title: 'Wie viele werden infiziert?',
  summary: 'g(A) = 0.99 e^(−2A) − 1 + A',
  fn: 'epidemie',
  v: 'A',
  stellen: 4,
  x0: { min: -0.2, max: 1.2, step: 0.0001, default: 1 },
  fehler: false,
  readouts: ['werte', 'g0', 'nullstelle', 'verhalten'],
  scenarios: [
    { label: 'a) A₀ = 1', text: 'Drei Schritte: 0.8170, 0.8004, 0.8002. Etwa 80 % der Bevölkerung werden infiziert. Den Startwert kann man im Bild ziehen.', params: { x0: 1, N: 3 } },
    { label: 'b) A₀ = 0.3415', text: "Hier ist g'(A₀) ≈ 0: die Tangente liegt waagrecht und trifft die Achse erst bei etwa −1636.", params: { x0: 0.3415, N: 1 } },
    { label: 'knapp daneben', text: 'Etwas weiter rechts ist die Tangente noch flach: der erste Schritt schießt weit über die Nullstelle hinaus.', params: { x0: 0.4, N: 6 } },
  ],
})

// ------------------------------------------------------------------------------------ 6.3

const heron63 = newtonApplet({
  id: 'blatt6-heron',
  title: 'Das Heron-Verfahren als Newton-Verfahren',
  summary: 'x_{n+1} = (x_n + c/x_n)/2',
  fn: 'quadrat',
  stellen: 8,
  params: { c: real('Zahl unter der Wurzel', { latex: 'c', min: 0.5, max: 20, step: 0.1, default: 5 }) },
  x0: { min: 0.1, max: 6, step: 0.01, default: 2 },
  readouts: ['werte', 'fehler', 'stellen'],
  scenarios: [
    { label: 'b) √5', text: 'Drei Schritte ab 2: 2.25, 2.23611111, 2.23606798. Den Startwert kann man im Bild ziehen.', params: { c: 5, x0: 2, N: 3 } },
    { label: 'c) Fehler', text: 'Die Fehler 0.236, 0.0139, 0.0000431, 0.00000000042: die Zahl der richtigen Stellen verdoppelt sich ungefähr.', params: { c: 5, x0: 2, N: 4 } },
    { label: 'Heron für √2', text: 'c = 2 ab x₀ = 1: das Verfahren aus Kapitel 1.', params: { c: 2, x0: 1, N: 4 } },
  ],
})

// ------------------------------------------------------------------------------- 6.4 a, b

const fix64a = cobwebApplet({
  id: 'blatt6-fixpunkt',
  title: 'Fixpunktiteration für x = e⁻ˣ',
  summary: 'x_{n+1} = e^(−x_n)',
  fn: 'exp',
  stellen: 6,
  x0: { min: 0, max: 3, step: 0.01, a: 0.5, b: 1 },
  plots: ['zeit'],
  readouts: ['werte', 'fix', 'steigung', 'kriterium'],
  scenarios: [
    { label: 'a) x₀ = 0.5', text: 'Sechs Schritte: 0.606531, 0.545239, 0.579703, 0.560065, 0.571172, 0.564863. Den Startwert kann man im Bild ziehen.', params: { ...N0, x0: 0.5, zwei: false, N: 6 } },
    { label: 'Tangente in x*', text: "f'(x*) = −e^(−x*) = −x* ≈ −0.567: stabil und pendelnd, aber nicht sehr flach.", params: { ...N0, fix: true, tangente: 'a', x0: 0.5, zwei: false, N: 6 } },
    { label: 'weiter', text: '30 Schritte: die Treppe zieht sich langsam zusammen.', params: { ...N0, fix: true, x0: 0.5, zwei: false, N: 30 } },
  ],
})

const newton64b = newtonApplet({
  id: 'blatt6-newton-exp',
  title: 'Newton-Verfahren für e⁻ˣ − x',
  summary: 'x₀ = 0.5, acht Nachkommastellen',
  fn: 'exp',
  stellen: 8,
  x0: { min: -0.5, max: 1.5, step: 0.01, default: 0.5 },
  readouts: ['werte', 'fehler', 'stellen'],
  scenarios: [
    { label: 'b) x₀ = 0.5', text: 'Drei Schritte: 0.56631100, 0.56714317, 0.56714329. Den Startwert kann man im Bild ziehen.', params: { x0: 0.5, N: 3 } },
    { label: 'weiter weg', text: 'Auch von x₀ = 1.5 aus genügen wenige Schritte.', params: { x0: 1.5, N: 5 } },
  ],
})

// ------------------------------------------------------------------------------------ 6.4 c

const vergleichModel = iteration({
  id: 'blatt6-vergleich',
  params: {
    x0: real('Startwert', { latex: 'x_0', min: 0, max: 2, step: 0.01, default: 0.5 }),
    N: steps('Schritte', { latex: 'N', default: 6, max: 60 }),
  },
  start: (p) => p.x0,
  step: (x) => Math.exp(-x),
  horizon: (p) => p.N,
  series: { id: 'x', label: 'x_n', name: 'Fixpunktiteration' },
  extraSeries: ({ p, x }) => {
    const nw = folge((u) => u - (Math.exp(-u) - u) / (-Math.exp(-u) - 1), p.x0, p.N)
    const fehler = (y: Float64Array) => y.map((u) => Math.max(Math.abs(u - X_STERN), 1e-16))
    return [
      seq('newton', 'x_n', nw, 'tertiary', { name: 'Newton', dash: [6, 4] }),
      segment('stern', 'x^*', [0, X_STERN], [p.N, X_STERN], 'reference', { name: 'Lösung', dash: [3, 3] }),
      seq('eFix', '|x_n - x^*|', fehler(x), 'primary', { name: 'Fixpunktiteration' }),
      seq('eNewton', '|x_n - x^*|', fehler(nw), 'tertiary', { name: 'Newton', dash: [6, 4] }),
    ]
  },
  observables: ({ p, x }) => {
    const nw = folge((u) => u - (Math.exp(-u) - u) / (-Math.exp(-u) - 1), p.x0, p.N)
    const k = Math.min(6, p.N)
    const err = (y: Float64Array) => [...y].slice(0, k + 1).map((u) => Math.abs(u - X_STERN))
    const eF = err(x)
    const eN0 = err(nw).map((e) => (e < 1e-15 ? 0 : e))
    const eN = eN0.slice(0, eN0.indexOf(0) < 0 ? eN0.length : eN0.indexOf(0) + 1)
    const q = eF.length > 1 && eF[eF.length - 2] > 0 ? eF[eF.length - 1] / eF[eF.length - 2] : null
    return {
      fix: list('Fehler Fixpunkt', eF, { digits: 3, names: eF.map((_, i) => `e_{${i}}`) }),
      // up to the first exact hit: after that, only zeros
      newton: list('Fehler Newton', eN, { digits: 3, names: eN.map((_, i) => `e_{${i}}`) }),
      quote: quantity(`Fixpunkt: $e_{${k}} / e_{${k - 1}}$`, q, { digits: 3 }),
      steigung: quantity("$f'(x^*) = -e^{-x^*} = -x^*$", -X_STERN, { digits: 4 }),
      kriterium: category('Kriterium', urteil(-X_STERN)),
    }
  },
})

const vergleich64c = defineApplet({
  id: 'blatt6-vergleich',
  title: 'Fixpunktiteration und Newton im Vergleich',
  summary: 'Fehler beider Verfahren für x = e⁻ˣ',
  chapter: 'I',
  model: vergleichModel,
  horizon: 'N',
  formulas: [
    { label: 'Fixpunkt', tex: String.raw`x_{n+1} = e^{-x_n}` },
    { label: 'Newton', tex: String.raw`x_{n+1} = x_n + \frac{e^{-x_n} - x_n}{e^{-x_n} + 1}` },
    { label: 'Lösung', tex: String.raw`x^* \approx 0.56714329` },
  ],
  plots: [
    { type: 'timeSeriesDiscrete', title: 'Beide Folgen', series: ['x', 'newton', 'stern'], xLabel: 'n', yLabel: 'x_n', y: (p: any) => [Math.min(0.4, p.x0 - 0.05), Math.max(0.7, p.x0 + 0.05)], drag: { param: 'x0', axis: 'y' } },
    {
      type: 'timeSeriesDiscrete',
      title: 'Fehler',
      series: ['eFix', 'eNewton'],
      xLabel: 'n',
      yLabel: '|x_n - x^*|',
      yScale: 'log',
      yLogRange: [1e-16, 10],
      logToggle: true,
      logHilfe: 'Die Fixpunktiteration fällt auf einer Geraden: der Fehler schrumpft in jedem Schritt um den Faktor 0.567. Beim Newton-Verfahren werden die Schritte immer steiler.',
    },
  ],
  layout: { main: ['x0'] },
  readouts: ['fix', 'newton', 'quote', 'steigung', 'kriterium'],
  scenarios: [
    { label: 'c) Fehler', text: 'Nach drei Schritten ist Newton auf acht Stellen genau, die Fixpunktiteration nach sechs Schritten nur auf zwei.', params: { x0: 0.5, N: 6 } },
    { label: 'langsam', text: "Jeder Schritt der Fixpunktiteration verkleinert den Fehler etwa um |f'(x*)| ≈ 0.567. Das Vorzeichen wechselt, darum pendelt die Folge um x*.", params: { x0: 0.5, N: 30 } },
  ],
})

// ------------------------------------------------------------------------------------ 6.5

type SP = { modell: 'linear' | 'verzoegert'; b: number; a: number; start: [number, number]; N: number }
/** x_{n+1} = f(x_n, x_{n−1}) */
const f65 = (p: SP) => (xn: number, xm: number) => (p.modell === 'linear' ? xn - p.b * xm : p.a * xn * (1 - xm))
const folge65 = (p: SP, N = p.N) => {
  const x = [p.start[0], p.start[1]]
  for (let k = 1; k < N + 1; k++) x.push(f65(p)(x[k], x[k - 1]))
  return x
}
function fenster65(p: SP): [number, number] {
  let [lo, hi] = [Math.min(0, ...p.start), Math.max(p.modell === 'linear' ? 0.3 : 1, ...p.start)]
  for (const v of folge65(p)) if (Number.isFinite(v) && Math.abs(v) < 1e6) [lo, hi] = [Math.min(lo, v), Math.max(hi, v)]
  const w = hi - lo
  return [lo - 0.08 * w, hi + 0.08 * w]
}

const systemModel = iterationN({
  id: 'blatt6-system',
  params: {
    modell: choice('Gleichung', [{ value: 'linear', label: 'linear' }, { value: 'verzoegert', label: 'verzögert logistisch' }], 'linear'),
    b: real('Koeffizient', { latex: 'b', min: 0, max: 2, step: 0.01, default: 1.1 }),
    a: real('Wachstumsrate', { latex: 'a', min: 0.5, max: 2.5, step: 0.01, default: 2 }),
    start: point('Anfangswerte', { latex: '\\mathbf{y}_0', xBounds: [-1, 1], yBounds: [-1, 1], default: [0.1, 0.2] }),
    N: steps('Schritte', { latex: 'N', default: 2, max: 200 }),
  },
  components: [
    { id: 'y1', label: 'y_{1,n} = x_n', name: 'y_1 = x_n', role: 'primary' },
    { id: 'y2', label: 'y_{2,n} = x_{n+1}', name: 'y_2 = x_{n+1}', role: 'secondary' },
  ],
  start: (p) => p.start,
  step: ([y1, y2], p) => [y2, f65(p as SP)(y2, y1)],
  horizon: (p) => p.N,
  extraSeries: ({ p }) => [seq('x', 'x_n', Float64Array.from(folge65(p as SP)), 'primary')],
  observables: ({ p }) => {
    const x = folge65(p as SP, Math.max(p.N, 2))
    const shown = x.slice(0, Math.min(x.length, LISTE + 2))
    const N = p.N
    return {
      werte: list('Folge', shown.map((v) => dez(v, 4)), { names: shown.map((_, k) => `x_{${k}}`) }),
      vektor: list(`$\\mathbf{y}_{${N}} = (x_{${N}}, x_{${N + 1}})$`, [x[N], x[N + 1]], { digits: 4, form: 'vector' }),
      art: category('das System ist', p.modell === 'linear' ? 'linear' : 'nichtlinear', {
        info: p.modell === 'linear' ? 'y₂ − b y₁: nur Vielfache der Variablen, keine Produkte' : 'a y₂ (1 − y₁) enthält das Produkt y₁ y₂',
      }),
    }
  },
})

const fTex = (p: any) => (p.modell === 'linear' ? String.raw`f(x_n, x_{n-1}) = x_n - {{b}}{{*}}x_{n-1}` : String.raw`f(x_n, x_{n-1}) = {{a}}{{*}}x_n\,(1 - x_{n-1})`)
const sysTex = (p: any) =>
  p.modell === 'linear'
    ? String.raw`\begin{pmatrix} y_{1,n+1} \\ y_{2,n+1} \end{pmatrix} = \begin{pmatrix} y_{2,n} \\ y_{2,n} - {{b}}{{*}}y_{1,n} \end{pmatrix}`
    : String.raw`\begin{pmatrix} y_{1,n+1} \\ y_{2,n+1} \end{pmatrix} = \begin{pmatrix} y_{2,n} \\ {{a}}{{*}}y_{2,n}\,(1 - y_{1,n}) \end{pmatrix}`

const system65 = (id: string, title: string, modell: SP['modell'], scenarios: Scenarios) =>
  defineApplet({
    id,
    title,
    summary: 'y_{1,n} = x_n, y_{2,n} = x_{n+1}',
    chapter: 'I',
    model: systemModel,
    horizon: 'N',
    formulas: (p: any) => [
      { label: 'Gleichung', tex: String.raw`x_{n+1} = f(x_n, x_{n-1})` },
      { label: 'Funktion', tex: fTex(p) },
      { label: 'System', tex: sysTex(p) },
      { label: 'Start', tex: String.raw`\mathbf{y}_0 = \begin{pmatrix} x_0 \\ x_1 \end{pmatrix} = {{#start}}` },
    ],
    plots: [
      { type: 'timeSeriesDiscrete', title: 'Die Folge', series: ['x'], xLabel: 'n', yLabel: 'x_n', y: (p: any) => fenster65(p) },
      {
        type: 'phasePlane',
        title: 'Das System in der Ebene',
        xSeries: 'y1',
        ySeries: 'y2',
        xLabel: 'y_1 = x_n',
        yLabel: 'y_2 = x_{n+1}',
        x: (p: any) => fenster65(p),
        y: (p: any) => fenster65(p),
        drag: [{ param: 'start', axis: 'xy' }],
      },
    ] as any,
    layout: { main: ['modell', 'b', 'a', 'start'], visible: { b: (p: any) => p.modell === 'linear', a: (p: any) => p.modell === 'verzoegert' } },
    readouts: ['werte', 'vektor', 'art'],
    scenarios: scenarios.map((s) => ({ ...s, params: { modell, ...s.params } })),
  })

const system65a = system65('blatt6-system-linear', 'Eine lineare Gleichung 2. Ordnung', 'linear', [
  { label: 'a) x₃', text: 'x₂ = 0.2 − 1.1 · 0.1 = 0.09 und x₃ = 0.09 − 1.1 · 0.2 = −0.13. Den Startpunkt kann man rechts ziehen.', params: { b: 1.1, start: [0.1, 0.2], N: 2 } },
  { label: 'weiter', text: '40 Schritte: die Folge schwingt mit wachsendem Ausschlag, in der Ebene läuft der Punkt spiralförmig nach außen.', params: { b: 1.1, start: [0.1, 0.2], N: 40 } },
  { label: 'b = 0.9', text: 'Mit b = 0.9 klingt die Schwingung ab.', params: { b: 0.9, start: [0.1, 0.2], N: 40 } },
])
const system65b = system65('blatt6-system-verzoegert', 'Die verzögerte logistische Gleichung', 'verzoegert', [
  { label: 'b) x₃', text: 'x₂ = 2 · 0.2 · 0.9 = 0.36 und x₃ = 2 · 0.36 · 0.8 = 0.576. Den Startpunkt kann man rechts ziehen.', params: { a: 2, start: [0.1, 0.2], N: 2 } },
  { label: 'weiter', text: '100 Schritte: der Bestand schwingt um 1/2, und der Ausschlag wird nur sehr langsam kleiner.', params: { a: 2, start: [0.1, 0.2], N: 100 } },
  { label: 'a = 2.2', text: 'Mit a = 2.2 hört das Schwingen nicht mehr auf: in der Ebene läuft der Punkt auf einer geschlossenen Kurve.', params: { a: 2.2, start: [0.1, 0.2], N: 200 } },
  { label: 'c) linear?', text: 'Das Produkt xₙ · xₙ₋₁ macht dieses System nichtlinear, das aus a) ist linear.', params: { a: 2, start: [0.1, 0.2], N: 2 } },
])

export const blatt6: AppletModule<any>[] = [newton61a, newton61b, iteration61c, newton62, heron63, fix64a, newton64b, vergleich64c, system65a, system65b]
