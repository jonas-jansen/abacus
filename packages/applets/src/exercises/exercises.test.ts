import { defaultParams } from '@abacus/applet-core'
import { describe, expect, it } from 'vitest'
import { applets, exerciseApplets } from '../index'

const run = (id: string, scenario: string) => {
  const def = exerciseApplets[id]
  const s = def.scenarios!.find((x) => x.label === scenario)!
  return def.model.run({ ...defaultParams(def.model), ...s.params } as never)
}
const values = (id: string, scenario: string, series = 'x') => Array.from(run(id, scenario).series.find((s) => s.id === series)!.y)

describe('Übungsblatt 1', () => {
  it('has its own ids, none of them in the gallery', () => {
    for (const id of Object.keys(exerciseApplets)) expect(applets[id]).toBeUndefined()
  })

  it('1.1: the first five terms', () => {
    expect(values('blatt1-sonnenblume', 'n = 0 … 4')).toEqual([5, 8, 11, 14, 17])
    expect(values('blatt1-wirkstoff', 'n = 0 … 4').map((v) => +v.toFixed(4))).toEqual([100, 80, 64, 51.2, 40.96])
    expect(values('blatt1-insekten', 'n = 0 … 4')).toEqual([800, 200, 800, 200, 800])
  })

  it('1.2: Beverton–Holt from 1/2, 1 and 2', () => {
    expect(values('blatt1-fische', 'a) x₀ = 1/2', 'half').map((v) => +v.toFixed(6))).toEqual([0.5, +(2 / 3).toFixed(6), 0.8, +(8 / 9).toFixed(6)])
    expect(values('blatt1-fische', 'b) x₀ = 1', 'one')).toEqual([1, 1, 1, 1])
    expect(values('blatt1-fische', 'c) x₀ = 2', 'two').map((v) => +v.toFixed(6))).toEqual([2, +(4 / 3).toFixed(6), +(8 / 7).toFixed(6), +(16 / 15).toFixed(6)])
    expect(run('blatt1-fische', 'd) alle drei').series.filter((s) => ['half', 'one', 'two'].includes(s.id))).toHaveLength(3)
  })

  it('1.4 and 1.5: E. coli after 2 hours, the catfish after 6 months', () => {
    expect(values('blatt1-ecoli', '2 Stunden').at(-1)).toBe(128)
    expect(values('blatt1-ecoli', '6 Stunden').at(-1)).toBe(2 * 2 ** 18)
    const q = 1.08 ** 6
    expect(values('blatt1-welse', '6 Monate').at(-1)).toBeCloseTo(5000 * q - (300 * (q - 1)) / 0.08, 6)
    // a catch of 400 holds the pond at 5000 (8 % of 5000)
    expect(values('blatt1-welse', '400 im Monat').at(-1)).toBeCloseTo(5000, 6)
  })
})

describe('Übungsblatt 2', () => {
  it('2.1: c₀ … c₄ = 1, 1, 4/3, 2, 16/5, and the formula 2ⁿ/(n + 1) fits', () => {
    const c = values('blatt2-zellkultur', 'c₀ … c₄')
    expect(c.map((v) => +v.toFixed(9))).toEqual([1, 1, +(4 / 3).toFixed(9), 2, 3.2])
    for (const [n, v] of c.entries()) expect(v).toBeCloseTo(2 ** n / (n + 1), 12)
  })

  it('2.2: x₀ … x₅ = 10, 20, 70, 200, 610, 1820', () => {
    expect(values('blatt2-mohn', 'x₀ … x₅')).toEqual([10, 20, 70, 200, 610, 1820])
  })
})

describe('Übungsblatt 4', () => {
  const obs = (id: string, scenario: string, key: string) => {
    const def = exerciseApplets[id]
    const s = def.scenarios!.find((x) => x.label === scenario)!
    const p = { ...defaultParams(def.model), ...s.params } as never
    return def.model.run(p).observables![key].value
  }

  it('4.1: x₀ = 1900 dies out at once (x₁ = −152), the limit is K(1 + 1/r) ≈ 1833.3', () => {
    expect(values('blatt4-ausloeschung', 'x₀ = 1900')[1]).toBeCloseTo(-152, 9)
    expect(values('blatt4-ausloeschung', 'x₀ = 500')[1]).toBeCloseTo(800, 9)
    expect(obs('blatt4-ausloeschung', 'Grenze', 'grenze')).toBeCloseTo(1000 * (1 + 1 / 1.2), 9)
    expect(obs('blatt4-gleichgewicht', 'Gleichgewichte', 'fix')).toEqual([0, 1000])
  })

  it('4.2: W at 0, 1000, 2000, 3000 and x₁, x₂, x₃ = 602.4, 970.7, 1005.4 from 2000', () => {
    const w = obs('blatt4-ricker-faktor', 'W(0), W(1000), W(2000), W(3000)', 'werte') as number[]
    expect(w.map((v) => +v.toFixed(4))).toEqual([3.3201, 1, 0.3012, 0.0907])
    expect(values('blatt4-ricker-folge', 'x₁, x₂, x₃').map((v) => +v.toFixed(1))).toEqual([2000, 602.4, 970.7, 1005.4])
  })

  it('4.3: the sequence from 1/2 is 2ⁿ/(1 + 2ⁿ), f(X) → 2, the quotient at 0 → 2', () => {
    for (const [n, v] of values('blatt4-bh', 'a) Grenzwert').entries()) expect(v).toBeCloseTo(2 ** n / (1 + 2 ** n), 12)
    expect(obs('blatt4-bh-unendlich', 'x bis 100 000', 'fX')).toBeCloseTo(2, 4)
    expect(obs('blatt4-bh-ableitung', 'h = 0.01', 'quotient')).toBeCloseTo(2 / 1.01, 9)
    expect(obs('blatt4-bh-ableitung', 'h = 0.01', 'rechts')).toBeCloseTo(2, 5)
  })

  it('4.4: (1 − x)/(2 + x) has f′(1) = −1/3, |x| at 0 has −1 and 1', () => {
    expect(obs('blatt4-differenzierbar', 'a) h = 0.5', 'links')).toBeCloseTo(-1 / 3, 5)
    expect(obs('blatt4-differenzierbar', 'a) h = 0.5', 'rechts')).toBeCloseTo(-1 / 3, 5)
    expect(obs('blatt4-differenzierbar', 'b) h > 0', 'links')).toBe(-1)
    expect(obs('blatt4-differenzierbar', 'b) h > 0', 'rechts')).toBe(1)
    expect(obs('blatt4-differenzierbar', 'b) h > 0', 'ergebnis')).toMatch(/^nein/)
    expect(obs('blatt4-differenzierbar', 'b) a = 1', 'ergebnis')).toBe("ja, f'(a) = 1")
  })
})

describe('Übungsblatt 5', () => {
  const obs = (id: string, scenario: string, key: string) => {
    const def = exerciseApplets[id]
    const s = def.scenarios!.find((x) => x.label === scenario)!
    const p = { ...defaultParams(def.model), ...s.params } as never
    return def.model.run(p).observables![key].value
  }
  const round = (v: unknown) => (v as number[]).map((x) => +x.toFixed(4))

  it("5.1: f'(0) = 2.2 and e^1.2, f'(K) = −0.2 in both models; r decides", () => {
    expect(round(obs('blatt5-logistisch', 'nahe K', 'steigung'))).toEqual([2.2, -0.2])
    expect(round(obs('blatt5-ricker', 'nahe K', 'steigung'))).toEqual([+Math.exp(1.2).toFixed(4), -0.2])
    expect(obs('blatt5-ricker', 'nahe K', 'kriterium')).toEqual(['instabil', 'stabil, pendelnd'])
    expect(obs('blatt5-rate', 'r = 0.5', 'verhalten')).toBe('stabil, monoton')
    expect(obs('blatt5-rate', 'r = 1.2', 'verhalten')).toBe('stabil, pendelnd')
    expect(obs('blatt5-rate', 'd) r = 2.5', 'verhalten')).toBe('instabil')
  })

  it("5.2: f'(0) = 2, f'(1) = 1/2", () => {
    expect(round(obs('blatt5-bh', 'x₀ = 1/2', 'steigung'))).toEqual([2, 0.5])
  })

  it('5.3: from 20 to 0, from 40 to 100; x* = 0, 30, 100 with slopes 0.4, 1.42, −0.4', () => {
    expect(values('blatt5-allee', 'weiter').at(-1)).toBeCloseTo(0, 3)
    expect(run('blatt5-allee', 'weiter').series.find((s) => s.id === 'x2')!.y.at(-1)).toBeCloseTo(100, 3)
    expect(obs('blatt5-allee-stabilitaet', 'Kriterium', 'fix')).toEqual([0, 30, 100])
    expect(round(obs('blatt5-allee-stabilitaet', 'Kriterium', 'steigung'))).toEqual([0.4, 1.42, -0.4])
    expect(obs('blatt5-allee-stabilitaet', 'Kriterium', 'kriterium')).toEqual(['stabil, monoton', 'instabil', 'stabil, pendelnd'])
  })

  it('5.4: the quotient is f′(y*) − a h; h = 0.1 misleads, h = 0.034 does not', () => {
    expect(round(obs('blatt5-quotient', 'h = 0.1', 'liste'))).toEqual([-1.19, -0.929, -0.9029])
    expect(obs('blatt5-quotient', 'h = 0.1', 'richtig')).toBe('nein')
    expect(obs('blatt5-quotient', 'h = 0.01', 'richtig')).toBe('ja')
    expect(obs('blatt5-quotient', 'c) Grenze', 'richtig')).toBe('ja')
    expect(obs('blatt5-quotient', 'h = 0.1', 'schwelle')).toBeCloseTo(0.1 / 2.9, 9)
  })
})

describe('Übungsblatt 6', () => {
  const obs = (id: string, scenario: string, key: string) => {
    const def = exerciseApplets[id]
    const s = def.scenarios!.find((x) => x.label === scenario)!
    const p = { ...defaultParams(def.model), ...s.params } as never
    return def.model.run(p).observables![key].value
  }

  it('6.1: Newton for ln(1 + e^{−x/2}) − 1 and 1/x − 2; the iteration 2x − 2x²', () => {
    expect(obs('blatt6-newton-ln', 'x₀ = 0', 'werte')).toEqual(['−1.2274', '−1.0845', '−1.0827'])
    expect(obs('blatt6-newton-bruch', 'x₀ = 1.21', 'werte')).toEqual(['−0.5082', '−1.5329', '−7.7656'])
    expect(obs('blatt6-newton-bruch', 'x₀ = 1.21', 'verhalten')).toBe('läuft davon')
    expect(obs('blatt6-newton-iteration', 'c) x₀ = 0.3', 'werte')).toEqual(['0.4200', '0.4872', '0.4997'])
    expect(obs('blatt6-newton-iteration', 'mit x₀ = 1.21', 'zwerte')).toEqual(['−0.5082', '−1.5329', '−7.7656'])
    expect(obs('blatt6-newton-iteration', 'd) Stabilität', 'kriterium')).toEqual(['instabil', 'stabil'])
  })

  it('6.2: A ≈ 0.8002 from A₀ = 1; a flat tangent at ½ ln 1.98', () => {
    expect(obs('blatt6-epidemie', 'a) A₀ = 1', 'werte')).toEqual(['0.8170', '0.8004', '0.8002'])
    expect(Math.abs(obs('blatt6-epidemie', 'b) A₀ = 0.3415', 'g0') as number)).toBeLessThan(1e-3)
  })

  it('6.3: Heron for √5 from 2, the error roughly squares', () => {
    expect(obs('blatt6-heron', 'b) √5', 'werte')).toEqual(['2.25000000', '2.23611111', '2.23606798'])
    expect(obs('blatt6-heron', 'c) Fehler', 'stellen')).toEqual([0, 1, 4, 9, 15])
  })

  it('6.4: fixed point and Newton for x = e^{−x}', () => {
    expect(obs('blatt6-fixpunkt', 'a) x₀ = 0.5', 'werte')).toEqual(['0.606531', '0.545239', '0.579703', '0.560065', '0.571172', '0.564863'])
    expect(obs('blatt6-newton-exp', 'b) x₀ = 0.5', 'werte')).toEqual(['0.56631100', '0.56714317', '0.56714329'])
    expect(obs('blatt6-vergleich', 'c) Fehler', 'kriterium')).toBe('stabil, pendelnd')
    expect(obs('blatt6-vergleich', 'langsam', 'quote')).toBeCloseTo(-1 * -0.5671, 2)
  })

  it('6.5: x₃ = −0.13 and 0.576; linear and nonlinear', () => {
    expect(obs('blatt6-system-linear', 'a) x₃', 'werte')).toEqual(['0.1000', '0.2000', '0.0900', '−0.1300'])
    expect(obs('blatt6-system-verzoegert', 'b) x₃', 'werte')).toEqual(['0.1000', '0.2000', '0.3600', '0.5760'])
    expect(obs('blatt6-system-linear', 'a) x₃', 'art')).toBe('linear')
    expect(obs('blatt6-system-verzoegert', 'c) linear?', 'art')).toBe('nichtlinear')
  })
})

describe('Übungsblatt 7', () => {
  const obs = (id: string, scenario: string, key: string) => {
    const def = exerciseApplets[id]
    const s = def.scenarios!.find((x) => x.label === scenario)!
    const p = { ...defaultParams(def.model), ...s.params } as never
    return def.model.run(p).observables![key].value
  }

  it('7.1: Nicholson–Bailey from (40, 10)', () => {
    expect(obs('blatt7-parasitoid', 'b) drei Jahre', 'w')).toEqual(['40.5294', '21.1824', '5.5319'])
    expect(obs('blatt7-parasitoid', 'b) drei Jahre', 'p')).toEqual(['19.7353', '29.9381', '18.4165'])
  })

  it('7.2: predator and prey from (0.5, 0.2); without one of them', () => {
    expect(obs('blatt7-raeuber-beute', 'a) drei Schritte', 'u')).toEqual(['0.6000', '0.7050', '0.7702'])
    expect(obs('blatt7-raeuber-beute', 'a) drei Schritte', 'v')).toEqual(['0.1500', '0.1350', '0.1428'])
    expect(obs('blatt7-raeuber-beute', 'b) ohne Beute', 'raeuber')).toBe('ausgestorben')
  })

  it('7.4: the wetland after 30 years; columns sum to 1, the area stays 100', () => {
    expect(obs('blatt7-feuchtgebiet', 'c) 30 Jahre', 'zustand')).toEqual(['83.3677', '12.3633', '4.2690'])
    expect((obs('blatt7-feuchtgebiet', 'b) Gesamtfläche', 'spalten') as number[]).map((v) => +v.toFixed(12))).toEqual([1, 1, 1])
    expect(obs('blatt7-feuchtgebiet', 'b) Gesamtfläche', 'gesamt')).toBeCloseTo(100, 9)
  })
})
