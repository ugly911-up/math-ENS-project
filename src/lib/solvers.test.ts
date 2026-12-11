import { describe, expect, it } from "vitest";
import {
  FAMILY_FUNCTIONS,
  composedExample,
  constantC,
  constantFromPoint,
  decayN,
  definiteIntegral,
  derivative,
  equilibrium,
  euler,
  eulerLinear,
  halfDistance,
  halfLife,
  intensity,
  jouleEquilibrium,
  jouleTemperature,
  lambdaFromHalfLife,
  maxEulerError,
  parachutistDistance,
  parachutistSpeed,
  planetTemperature,
  powerFromUR,
  powerPrimitive,
  referencePrimitives,
  solveLinear,
  terminalSpeed,
  validate,
} from "./solvers";

const close = (a: number, b: number, tol = 1e-5) => expect(Math.abs(a - b)).toBeLessThan(tol * Math.max(1, Math.abs(b)));

describe("Primitives", () => {
  it("chaque primitive de référence se dérive en f", () => {
    for (const n of [-4, -3, -2, 0, 1, 2, 3, 5]) {
      for (const r of referencePrimitives(n)) {
        for (const x of [0.5, 1, 2.3, 3.7]) {
          if (!r.inDomain(x)) continue;
          close(derivative(r.F, x), r.f(x), 1e-4);
        }
      }
    }
  });
  it("n = −1 est refusé pour x^n", () => {
    expect(() => powerPrimitive(-1)).toThrow();
    expect(() => powerPrimitive(1.5)).toThrow();
  });
  it("domaines : ln et 1/x exigent x > 0", () => {
    const inv = referencePrimitives(2).find((r) => r.id === "inverse")!;
    expect(inv.inDomain(-1)).toBe(false);
    expect(inv.inDomain(0)).toBe(false);
    expect(inv.inDomain(2)).toBe(true);
    expect(Number.isNaN(inv.F(-1))).toBe(true);
    const neg = referencePrimitives(-2)[0];
    expect(neg.inDomain(0)).toBe(false);
  });
  it("les 5 familles de l'activité 4 : (F + C)' = f", () => {
    for (const fn of FAMILY_FUNCTIONS) {
      for (const C of [-3, 0, 2.5]) {
        for (const x of [0.4, 1.1, 2.2]) {
          close(derivative((t) => fn.F(t) + C, x), fn.f(x), 1e-4);
        }
      }
    }
    expect(FAMILY_FUNCTIONS).toHaveLength(5);
  });
  it("primitive composée : (e^{x²+1})' = 2x e^{x²+1}", () => {
    for (const x of [-1.2, -0.3, 0, 0.8, 1.5]) close(derivative(composedExample.F, x), composedExample.f(x), 1e-4);
  });
  it("constante C à partir d'un point", () => {
    expect(constantFromPoint((x) => x * x, 1, 5)).toBe(4);
    close(constantFromPoint(Math.sin, Math.PI / 2, 4), 3);
    close(constantFromPoint(composedExample.F, 0, Math.E + 1), 1);
  });
  it("intégrale définie indépendante de C", () => {
    const F = (x: number) => x * x;
    expect(definiteIntegral(F, 1, 3)).toBe(8);
    expect(definiteIntegral((x) => F(x) + 99, 1, 3)).toBe(8);
  });
});

describe("Équations différentielles linéaires", () => {
  it("y' = ay + b : la solution vérifie l'équation et la condition initiale", () => {
    for (const [a, b, y0] of [[0.5, -4, 12], [-2, 10, 0], [3, 1, -1], [-0.7, 0, 5]]) {
      const y = solveLinear(a, b, y0);
      close(y(0), y0);
      for (const x of [0, 0.5, 1.3]) close(derivative(y, x), a * y(x) + b, 1e-4);
    }
  });
  it("exemple du cours : y' = 0,5y − 4, y(0)=12 → 4e^{x/2}+8", () => {
    const y = solveLinear(0.5, -4, 12);
    for (const x of [0, 1, 2, -1]) close(y(x), 4 * Math.exp(x / 2) + 8);
    expect(constantC(0.5, -4, 12)).toBe(4);
  });
  it("équilibre = −b/a (a ≠ 0), absent si a = 0", () => {
    expect(equilibrium(0.5, -4)).toBe(8);
    expect(equilibrium(-3, 12)).toBe(4);
    expect(equilibrium(0, 3)).toBeNull();
  });
  it("a = 0 : y' = b → y = bx + C", () => {
    const y = solveLinear(0, 2, 5);
    expect(y(3)).toBe(11);
    expect(constantC(0, 2, 5)).toBe(5);
  });
  it("y' = ay : y = y0 e^{ax}", () => {
    close(solveLinear(3, 0, 2)(1), 2 * Math.exp(3));
  });
});

describe("Méthode d'Euler", () => {
  it("y' = y, y(0)=1, h=0,25 : 1; 1,25; 1,5625; 1,953125; 2,44140625", () => {
    const r = euler((_t, y) => y, 0, 1, 0.25, 4);
    expect(r.y).toEqual([1, 1.25, 1.5625, 1.953125, 2.44140625]);
    expect(r.t).toEqual([0, 0.25, 0.5, 0.75, 1]);
  });
  it("des pas plus petits améliorent l'approximation de e", () => {
    const errs = [0.5, 0.25, 0.1, 0.05, 0.01].map((h) => {
      const r = eulerLinear(1, 0, 1, h, Math.round(1 / h));
      return Math.abs(Math.E - r.y[r.y.length - 1]);
    });
    for (let i = 1; i < errs.length; i++) expect(errs[i]).toBeLessThan(errs[i - 1]);
  });
  it("erreur maximale décroît avec h", () => {
    const ex = solveLinear(1, 0, 1);
    const e1 = maxEulerError(eulerLinear(1, 0, 1, 0.25, 4), ex);
    const e2 = maxEulerError(eulerLinear(1, 0, 1, 0.125, 8), ex);
    expect(e2).toBeLessThan(e1);
  });
  it("exercices à la main", () => {
    expect(euler((_t, y) => y, 0, 1, 0.5, 2).y[2]).toBe(2.25);
    close(eulerLinear(-2, 0, 1, 0.1, 2).y[2], 0.64);
    close(euler((t, y) => t + y, 0, 1, 0.1, 2).y[2], 1.22);
  });
  it("h invalide rejeté", () => {
    expect(() => euler((_t, y) => y, 0, 1, 0, 3)).toThrow();
    expect(() => euler((_t, y) => y, 0, 1, -1, 3)).toThrow();
  });
});

describe("Modèles des activités", () => {
  it("parachutiste : v(0)=0, v→mg/k, v' = g − (k/m)v", () => {
    const [m, g, k] = [80, 9.81, 12];
    expect(parachutistSpeed(0, m, g, k)).toBe(0);
    close(parachutistSpeed(1000, m, g, k), terminalSpeed(m, g, k), 1e-9);
    for (const t of [0, 1, 3, 10]) {
      close(derivative((s) => parachutistSpeed(s, m, g, k), t), g - (k / m) * parachutistSpeed(t, m, g, k), 1e-4);
      close(derivative((s) => parachutistDistance(s, m, g, k), t), parachutistSpeed(t, m, g, k), 1e-4);
    }
    expect(parachutistDistance(0, m, g, k)).toBeCloseTo(0, 10);
  });
  it("effet Joule : équation, condition initiale, équilibre", () => {
    const [P, K, c, amb, th0] = [20, 0.5, 40, 20, 25];
    close(jouleTemperature(0, P, K, c, amb, th0), th0);
    close(jouleEquilibrium(P, K, amb), 60);
    for (const t of [0, 5, 30, 100]) {
      const th = (s: number) => jouleTemperature(s, P, K, c, amb, th0);
      close(c * derivative(th, t), P - K * (th(t) - amb), 1e-4);
    }
    close(jouleTemperature(1e4, P, K, c, amb, th0), 60, 1e-9);
    close(powerFromUR(12, 6), 24);
  });
  it("radioactivité : N(T½) = N0/2 et N' = −λN", () => {
    for (const lam of [0.01, 0.3, 2]) {
      close(decayN(halfLife(lam), 100, lam), 50, 1e-9);
      close(decayN(3 * halfLife(lam), 100, lam), 12.5, 1e-9);
      close(derivative((t) => decayN(t, 100, lam), 1), -lam * decayN(1, 100, lam), 1e-4);
    }
    close(halfLife(lambdaFromHalfLife(5730)), 5730);
  });
  it("réponse thermique : T' = r(Teq − T) et T' = −rT + r Teq", () => {
    const [T0, Teq, r] = [10, 15, 0.3];
    close(planetTemperature(0, T0, Teq, r), T0);
    for (const t of [0, 2, 9]) {
      const T = (s: number) => planetTemperature(s, T0, Teq, r);
      close(derivative(T, t), r * (Teq - T(t)), 1e-4);
      close(derivative(T, t), -r * T(t) + r * Teq, 1e-4);
    }
    close(planetTemperature(200, T0, Teq, r), Teq, 1e-9);
  });
  it("lumière : I' = −κI, demi-distance ln2/κ", () => {
    for (const k of [0.1, 1, 4]) {
      close(intensity(halfDistance(k), 80, k), 40, 1e-9);
      close(derivative((x) => intensity(x, 80, k), 0.7), -k * intensity(0.7, 80, k), 1e-4);
    }
    expect(halfDistance(2)).toBeLessThan(halfDistance(1));
  });
  it("validation des paramètres", () => {
    expect(validate(NaN, 1, 5, 2)).toBe(2);
    expect(validate(10, 1, 5, 2)).toBe(5);
    expect(validate(-10, 1, 5, 2)).toBe(1);
    expect(validate(Infinity, 1, 5, 2)).toBe(2);
  });
});
