/**
 * Solveurs et modèles mathématiques — AUCUNE dépendance à l'interface.
 * Tout ce qui est affiché dans le site s'appuie sur ces fonctions (testées dans solvers.test.ts).
 */

export type Pt = [number, number];

export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

/** Valide une valeur saisie : renvoie `fallback` si NaN / infinie, sinon la valeur bornée. */
export function validate(x: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(x)) return fallback;
  return clamp(x, min, max);
}

/** Échantillonne une fonction. Les valeurs hors domaine donnent NaN (la courbe est coupée). */
export function sample(fn: (x: number) => number, a: number, b: number, n = 240): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    let y = NaN;
    try {
      y = fn(x);
    } catch {
      y = NaN;
    }
    pts.push([x, Number.isFinite(y) ? y : NaN]);
  }
  return pts;
}

/** Dérivée numérique centrée (pour vérifier F' = f). */
export function derivative(F: (x: number) => number, x: number, h = 1e-5): number {
  return (F(x + h) - F(x - h)) / (2 * h);
}

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

export interface RefPrimitive {
  id: string;
  fTex: string;
  FTex: string;
  domainTex: string;
  domainText: string;
  inDomain: (x: number) => boolean;
  f: (x: number) => number;
  F: (x: number) => number;
}

/** Primitive de x^n (n entier relatif ≠ −1). */
export function powerPrimitive(n: number) {
  if (!Number.isInteger(n)) throw new Error("n doit être un entier");
  if (n === -1) throw new Error("n = −1 est exclu : la primitive de 1/x est ln(x)");
  return {
    f: (x: number) => Math.pow(x, n),
    F: (x: number) => Math.pow(x, n + 1) / (n + 1),
  };
}

export function referencePrimitives(n = 2): RefPrimitive[] {
  const p = powerPrimitive(n === -1 ? 2 : n);
  const nn = n === -1 ? 2 : n;
  return [
    {
      id: "power",
      fTex: `x^{${nn}}`,
      FTex: `\\dfrac{x^{${nn + 1}}}{${nn + 1}}`,
      domainTex: nn >= 0 ? "\\mathbb{R}" : "]-\\infty,0[ \\text{ ou } ]0,+\\infty[",
      domainText: nn >= 0 ? "ℝ" : "un intervalle ne contenant pas 0",
      inDomain: (x) => (nn >= 0 ? true : x !== 0),
      f: p.f,
      F: p.F,
    },
    {
      id: "inverse",
      fTex: "\\dfrac{1}{x}",
      FTex: "\\ln(x)",
      domainTex: "I \\subset ]0,+\\infty[",
      domainText: "un intervalle contenu dans ]0, +∞[",
      inDomain: (x) => x > 0,
      f: (x) => 1 / x,
      F: (x) => Math.log(x),
    },
    {
      id: "exp",
      fTex: "e^{x}",
      FTex: "e^{x}",
      domainTex: "\\mathbb{R}",
      domainText: "ℝ",
      inDomain: () => true,
      f: Math.exp,
      F: Math.exp,
    },
    {
      id: "cos",
      fTex: "\\cos(x)",
      FTex: "\\sin(x)",
      domainTex: "\\mathbb{R}",
      domainText: "ℝ",
      inDomain: () => true,
      f: Math.cos,
      F: Math.sin,
    },
    {
      id: "sin",
      fTex: "\\sin(x)",
      FTex: "-\\cos(x)",
      domainTex: "\\mathbb{R}",
      domainText: "ℝ",
      inDomain: () => true,
      f: Math.sin,
      F: (x) => -Math.cos(x),
    },
  ];
}

/** Fonctions de l'activité 4 (famille de primitives). */
export interface FamilyFn {
  id: string;
  fTex: string;
  FTex: string;
  f: (x: number) => number;
  F: (x: number) => number;
  /** borne inférieure stricte du domaine (ex. 0 pour ln) */
  domainMin?: number;
  /** Expressions Python (module math importé) pour x */
  pyf: string;
  pyF: string;
  defaultInterval: [number, number];
}

export const FAMILY_FUNCTIONS: FamilyFn[] = [
  { id: "2x", fTex: "2x", FTex: "x^2 + C", f: (x) => 2 * x, F: (x) => x * x, pyf: "2*x", pyF: "x**2", defaultInterval: [-3, 3] },
  { id: "3x2", fTex: "3x^2", FTex: "x^3 + C", f: (x) => 3 * x * x, F: (x) => x ** 3, pyf: "3*x**2", pyF: "x**3", defaultInterval: [-2, 2] },
  { id: "cos", fTex: "\\cos(x)", FTex: "\\sin(x) + C", f: Math.cos, F: Math.sin, pyf: "math.cos(x)", pyF: "math.sin(x)", defaultInterval: [-6, 6] },
  { id: "exp", fTex: "e^{x}", FTex: "e^{x} + C", f: Math.exp, F: Math.exp, pyf: "math.exp(x)", pyF: "math.exp(x)", defaultInterval: [-3, 3] },
  { id: "inv", fTex: "\\dfrac{1}{x}\\ (x>0)", FTex: "\\ln(x) + C", f: (x) => 1 / x, F: Math.log, domainMin: 0, pyf: "1/x", pyF: "math.log(x)", defaultInterval: [0.1, 6] },
];

/** Constante C telle que F(x0) + C = y0 pour une primitive F donnée. */
export function constantFromPoint(F: (x: number) => number, x0: number, y0: number) {
  return y0 - F(x0);
}

/** Primitive composée : (v'∘u)·u' → v∘u. Exemple du cours : f(x)=2x e^{x²+1}. */
export const composedExample = {
  f: (x: number) => 2 * x * Math.exp(x * x + 1),
  F: (x: number) => Math.exp(x * x + 1),
};

/** Intégrale définie ∫_a^b f = F(b) − F(a) (nombre, indépendant de C). */
export function definiteIntegral(F: (x: number) => number, a: number, b: number) {
  return F(b) - F(a);
}

/* ------------------------------------------------------------------ */
/* Équations différentielles linéaires                                  */
/* ------------------------------------------------------------------ */

/** Équilibre y* = −b/a (a ≠ 0), null si a = 0. */
export function equilibrium(a: number, b: number): number | null {
  return a === 0 ? null : -b / a;
}

/** Solution exacte de y' = a y + b, y(t0) = y0. */
export function solveLinear(a: number, b: number, y0: number, t0 = 0) {
  const eq = equilibrium(a, b);
  return (t: number) => (eq === null ? y0 + b * (t - t0) : eq + (y0 - eq) * Math.exp(a * (t - t0)));
}

/** Constante C : y = C e^{ax} − b/a (a≠0)  ou  y = bx + C (a=0), avec y(0)=y0. */
export function constantC(a: number, b: number, y0: number) {
  const eq = equilibrium(a, b);
  return eq === null ? y0 : y0 - eq;
}

export interface EulerResult {
  t: number[];
  y: number[];
}

/** Méthode d'Euler : t_{n+1}=t_n+h ; y_{n+1}=y_n+h f(t_n,y_n). Renvoie n+1 points. */
export function euler(f: (t: number, y: number) => number, t0: number, y0: number, h: number, n: number): EulerResult {
  if (!(h > 0) || !Number.isFinite(h)) throw new Error("h doit être > 0");
  const N = Math.max(0, Math.floor(n));
  const t = [t0];
  const y = [y0];
  for (let i = 0; i < N; i++) {
    y.push(y[i] + h * f(t[i], y[i]));
    t.push(t0 + (i + 1) * h);
  }
  return { t, y };
}

export function eulerLinear(a: number, b: number, y0: number, h: number, n: number, t0 = 0) {
  return euler((_t, y) => a * y + b, t0, y0, h, n);
}

/** Erreur maximale |y_exact − y_euler| aux nœuds. */
export function maxEulerError(res: EulerResult, exact: (t: number) => number) {
  return res.t.reduce((m, t, i) => Math.max(m, Math.abs(exact(t) - res.y[i])), 0);
}

/* ------------------------------------------------------------------ */
/* Modèles des activités                                                */
/* ------------------------------------------------------------------ */

// 1 — Parachutiste : v' = g − (k/m) v, v(0)=0
export const terminalSpeed = (m: number, g: number, k: number) => (m * g) / k;
export const parachutistSpeed = (t: number, m: number, g: number, k: number) => terminalSpeed(m, g, k) * (1 - Math.exp((-k * t) / m));
/** Distance parcourue : ∫ v = v∞ (t − (m/k)(1 − e^{−kt/m})) */
export const parachutistDistance = (t: number, m: number, g: number, k: number) =>
  terminalSpeed(m, g, k) * (t - (m / k) * (1 - Math.exp((-k * t) / m)));

// 2 — Effet Joule : c θ' = P − K(θ − θamb)
export const jouleEquilibrium = (P: number, K: number, amb: number) => amb + P / K;
export const jouleTemperature = (t: number, P: number, K: number, c: number, amb: number, th0: number) => {
  const eq = jouleEquilibrium(P, K, amb);
  return eq + (th0 - eq) * Math.exp((-K * t) / c);
};
export const powerFromUR = (U: number, R: number) => (U * U) / R;

// 5 — Désintégration radioactive : N' = −λN
export const decayN = (t: number, N0: number, lambda: number) => N0 * Math.exp(-lambda * t);
export const halfLife = (lambda: number) => Math.LN2 / lambda;
export const lambdaFromHalfLife = (T: number) => Math.LN2 / T;

// 6 — Réponse thermique : T' = r (Teq − T)
export const planetTemperature = (t: number, T0: number, Teq: number, r: number) => Teq + (T0 - Teq) * Math.exp(-r * t);

// 7 — Atténuation : I' = −κ I
export const intensity = (x: number, I0: number, kappa: number) => I0 * Math.exp(-kappa * x);
export const halfDistance = (kappa: number) => Math.LN2 / kappa;

/** Formatage lisible (virgule décimale française). */
export function fmt(x: number, digits = 3): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const ax = Math.abs(x);
  if (ax >= 1e6 || ax < 1e-3) return x.toExponential(2).replace(".", ",");
  const s = Number(x.toPrecision(digits + (ax >= 100 ? 0 : 0))).toString();
  return s.replace(".", ",");
}
