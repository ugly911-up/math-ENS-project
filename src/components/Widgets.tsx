import { useState } from "react";
import { COLORS, Plot, type Series } from "./Plot";
import { M, MB, Tx } from "./Math";
import { Btn, Callout, Controls, Readout, Slider, cx } from "./ui";
import {
  FAMILY_FUNCTIONS,
  composedExample,
  constantC,
  definiteIntegral,
  derivative,
  equilibrium,
  eulerLinear,
  fmt,
  maxEulerError,
  powerPrimitive,
  referencePrimitives,
  sample,
  solveLinear,
  type FamilyFn,
  type Pt,
} from "@/lib/solvers";

export function Sel<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="block text-sm font-medium text-slate-800">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-normal">
        {options.map((o) => (
          <option key={o.v} value={o.v}>
            {o.l}
          </option>
        ))}
      </select>
    </label>
  );
}

const tangent = (x0: number, y0: number, m: number, half = 0.7): [number, number, number, number] => [x0 - half, y0 - m * half, x0 + half, y0 + m * half];

/ Champ de pentes : segments centrés aux nœuds d'une grille (longueur constante à l'écran, rapport ≈ 1,6). */
export function slopeField(f: (x: number, y: number) => number, xd: [number, number], yd: [number, number], nx = 17, ny = 11, aspect = 1.6) {
  const xr = xd[1] - xd[0];
  const yr = yd[1] - yd[0];
  const len = 0.55 * Math.min(aspect / nx, 1 / ny);
  const out: [number, number, number, number][] = [];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x = xd[0] + ((i + 0.5) / nx) * xr;
      const y = yd[0] + ((j + 0.5) / ny) * yr;
      const m = f(x, y);
      if (!Number.isFinite(m)) continue;
      const th = Math.atan((m * xr) / (yr * aspect));
      const dx = (len * Math.cos(th) * xr) / aspect;
      const dy = len * Math.sin(th) * yr;
      out.push([x - dx / 2, y - dy / 2, x + dx / 2, y + dy / 2]);
    }
  return out;
}

const FX = FAMILY_FUNCTIONS.filter((f) => f.id !== "inv");
const fxOptions = FX.map((f) => ({ v: f.id, l: `f(x) = ${f.id === "2x" ? "2x" : f.id === "3x2" ? "3x²" : f.id === "cos" ? "cos x" : "eˣ"}` }));
const getFx = (id: string): FamilyFn => FX.find((f) => f.id === id) ?? FX[0];

/* ================================================================== */
/* A1 — Vérifier une primitive en dérivant                             */
/* ================================================================== */
const CANDS: Record<string, { tex: string; F: (x: number) => number }[]> = {
  "2x": [
    { tex: "x^2", F: (x) => x * x },
    { tex: "x^2+5", F: (x) => x * x + 5 },
    { tex: "x", F: (x) => x },
    { tex: "2x^2", F: (x) => 2 * x * x },
  ],
  "3x2": [
    { tex: "x^3", F: (x) => x ** 3 },
    { tex: "x^3-2", F: (x) => x ** 3 - 2 },
    { tex: "x^3/3", F: (x) => x ** 3 / 3 },
    { tex: "6x", F: (x) => 6 * x },
  ],
  cos: [
    { tex: "\\sin x", F: Math.sin },
    { tex: "\\sin x+1", F: (x) => Math.sin(x) + 1 },
    { tex: "-\\sin x", F: (x) => -Math.sin(x) },
    { tex: "\\cos x", F: Math.cos },
  ],
  exp: [
    { tex: "e^x", F: Math.exp },
    { tex: "e^x+4", F: (x) => Math.exp(x) + 4 },
    { tex: "x\\,e^x", F: (x) => x * Math.exp(x) },
    { tex: "e^{x^2}", F: (x) => Math.exp(x * x) },
  ],
};
export function DerivCheckWidget() {
  const [fid, setFid] = useState("2x");
  const [ci, setCi] = useState(0);
  const fn = getFx(fid);
  const cand = CANDS[fid][ci];
  const xs: [number, number] = fid === "exp" ? [-2, 2] : [-3, 3];
  const dF = (x: number) => derivative(cand.F, x);
  const err = Math.max(...sample((x) => Math.abs(dF(x) - fn.f(x)), xs[0], xs[1], 120).map((p) => (Number.isFinite(p[1]) ? p[1] : 0)));
  const ok = err < 1e-3;
  const series: Series[] = [
    { id: "f", label: "f(x) (fonction donnée)", color: COLORS.blue, pts: sample(fn.f, ...xs) },
    { id: "dF", label: "F′(x) calculée pour la proposition F", color: COLORS.orange, dashed: true, pts: sample(dF, ...xs) },
    { id: "F", label: "F(x) proposée", color: COLORS.teal, width: 1.6, pts: sample(cand.F, ...xs) },
  ];
  return (
    <div className="space-y-3">
      <Controls onReset={() => { setFid("2x"); setCi(0); }} title="Tester une proposition">
        <Sel label="Fonction f" value={fid} options={fxOptions} onChange={(v) => { setFid(v); setCi(0); }} />
        <Sel label="Proposition F" value={String(ci)} options={CANDS[fid].map((c, i) => ({ v: String(i), l: `F(x) = ${c.tex.replace(/\\/g, "")}` }))} onChange={(v) => setCi(+v)} />
      </Controls>
      <Plot series={series} xDomain={xs} yDomain={fid === "exp" ? [-3, 10] : undefined} xLabel="x" yLabel="valeur" title="Comparaison de f et de la dérivée de F" height={300} />
      <div role="status" className={cx("rounded-lg border px-3 py-2 text-sm", ok ? "border-emerald-400 bg-emerald-50" : "border-rose-400 bg-rose-50")}>
        <Tx t={ok ? `✔ La courbe de $F'$ coïncide avec celle de $f$ : $F(x)=${cand.tex}$ est bien une primitive de $f$.` : `✘ $F'$ ne coïncide pas avec $f$ (écart max ≈ ${fmt(err, 2)}) : $F(x)=${cand.tex}$ n'est pas une primitive de $f$.`} />
      </div>
      <p className="text-xs text-slate-600">La dérivée de F est ici estimée numériquement (taux d'accroissement centré) pour illustrer la vérification ; en cours, on dérive à la main.</p>
    </div>
  );
}

/* ================================================================== */
/* A2 — Famille F + C                                                  */
/* ================================================================== */
export function FamilyWidget() {
  const [fid, setFid] = useState("2x");
  const [C, setC] = useState(2);
  const [x0, setX0] = useState(1);
  const fn = getFx(fid);
  const xs: [number, number] = [-3, 3];
  const yd: [number, number] = fid === "exp" ? [-8, 14] : fid === "3x2" ? [-14, 14] : [-8, 10];
  const F0 = (x: number) => fn.F(x);
  const series: Series[] = [
    ...[-6, -4, -2, 2, 4, 6].map<Series>((c) => ({ id: `fam${c}`, label: "", color: "#cbd5e1", width: 1.2, noLegend: true, pts: sample((x) => F0(x) + c, ...xs) })),
    { id: "F", label: "F(x)  (C = 0)", color: COLORS.slate, dashed: true, pts: sample(F0, ...xs) },
    { id: "FC", label: `F(x) + C  (C = ${fmt(C)})`, color: COLORS.blue, width: 2.8, pts: sample((x) => F0(x) + C, ...xs) },
  ];
  const segs = [tangent(x0, F0(x0), fn.f(x0)), tangent(x0, F0(x0) + C, fn.f(x0))];
  return (
    <div className="space-y-3">
      <Controls onReset={() => { setFid("2x"); setC(2); setX0(1); }}>
        <Sel label="Fonction f" value={fid} options={fxOptions} onChange={setFid} />
        <Slider label={<M t="C" />} value={C} min={-5} max={5} step={0.5} onChange={setC} hint="translation verticale" />
        <Slider label={<M t="x_0" />} value={x0} min={-2.5} max={2.5} step={0.1} onChange={setX0} hint="point de tangence" />
      </Controls>
      <Plot
        series={series}
        segments={segs}
        segColor={COLORS.orange}
        markers={[{ x: x0, y: F0(x0), color: COLORS.slate }, { x: x0, y: F0(x0) + C, color: COLORS.blue }]}
        xDomain={xs}
        yDomain={yd}
        xLabel="x"
        yLabel="y"
        title="Famille de primitives F(x)+C"
        height={320}
      />
      <Readout
        items={[
          { label: <>pente de la tangente à F en x₀</>, value: fmt(derivative(F0, x0)) },
          { label: <>pente de la tangente à F + C en x₀</>, value: fmt(derivative((x) => F0(x) + C, x0)) },
          { label: <>f(x₀)</>, value: fmt(fn.f(x0)) },
        ]}
      />
      <p className="text-sm text-slate-700">
        <Tx t="Les segments orange sont les tangentes : elles sont parallèles car ajouter $C$ translate la courbe verticalement sans changer la pente." />
      </p>
    </div>
  );
}

/* ================================================================== */
/* A3 — Deux primitives & condition d'intervalle                       */
/* ================================================================== */
export function TwoPrimitivesWidget() {
  const [d, setD] = useState(3);
  const [c1, setC1] = useState(0);
  const [c2, setC2] = useState(2);
  const xs: [number, number] = [-3, 3];
  const F1 = (x: number) => x * x;
  const ln = (x: number) => Math.log(Math.abs(x));
  const G = (x: number) => (x > 0 ? ln(x) + c1 : x < 0 ? ln(x) + c2 : NaN);
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h4 className="font-semibold text-slate-900">1. Sur un intervalle : l'écart est constant</h4>
        <Controls onReset={() => setD(3)}>
          <Slider label={<M t="F_2 = F_1 + d,\ \ d" />} value={d} min={-5} max={5} step={0.5} onChange={setD} />
        </Controls>
        <Plot
          series={[
            { id: "F1", label: "F₁(x) = x²", color: COLORS.slate, pts: sample(F1, ...xs) },
            { id: "F2", label: "F₂(x) = x² + d", color: COLORS.blue, pts: sample((x) => F1(x) + d, ...xs) },
            { id: "H", label: "H = F₂ − F₁ (constante)", color: COLORS.orange, dashed: true, pts: sample((x) => F1(x) + d - F1(x), ...xs) },
            { id: "Hp", label: "H′ = f − f = 0", color: COLORS.green, width: 1.6, pts: sample(() => 0, ...xs) },
          ]}
          xDomain={xs}
          yDomain={[-7, 14]}
          xLabel="x"
          yLabel="y"
          title="Deux primitives de 2x"
          height={280}
        />
        <p className="text-sm text-slate-700">
          <Tx t="$H=F_2-F_1$ vérifie $H'=2x-2x=0$ sur $\mathbb{R}$ : la courbe orange est une droite horizontale. Elle est constante car $\mathbb{R}$ est un intervalle." />
        </p>
      </div>
      <div className="space-y-3">
        <h4 className="font-semibold text-slate-900">
          2. Pourquoi l'intervalle compte : <M t="f(x)=1/x" /> sur <M t="\mathbb{R}^*" />
        </h4>
        <Controls onReset={() => { setC1(0); setC2(2); }}>
          <Slider label={<M t="c_1\ (x>0)" />} value={c1} min={-4} max={4} step={0.5} onChange={setC1} />
          <Slider label={<M t="c_2\ (x<0)" />} value={c2} min={-4} max={4} step={0.5} onChange={setC2} />
        </Controls>
        <Plot
          series={[
            { id: "ref", label: "ln|x|", color: COLORS.slate, dashed: true, pts: sample(ln, ...xs) },
            { id: "G", label: "G(x) = ln|x| + c₁ (x>0) ; ln|x| + c₂ (x<0)", color: COLORS.blue, width: 2.8, pts: sample(G, ...xs) },
          ]}
          xDomain={xs}
          yDomain={[-5, 5]}
          xLabel="x"
          yLabel="y"
          title="Deux primitives de 1/x sur R*"
          height={280}
        />
        <p className="text-sm text-slate-700">
          <Tx t={`$G'(x)=1/x$ sur chaque intervalle $]-\\infty,0[$ et $]0,+\\infty[$. Pourtant $G-\\ln|x|$ vaut ${fmt(c1)} à droite et ${fmt(c2)} à gauche${c1 === c2 ? " (ici identiques)" : " : ce n'est PAS une constante sur $\\mathbb{R}^*$"}. Le théorème s'applique seulement sur un intervalle.`} />
        </p>
      </div>
    </div>
  );
}

/* ================================================================== */
/* A4 — Table interactive des primitives                               */
/* ================================================================== */
export function ReferenceTableWidget() {
  const [n, setN] = useState(2);
  const [sel, setSel] = useState("power");
  const [x0, setX0] = useState(1.5);
  const nEff = n === -1 ? 2 : n;
  const table = referencePrimitives(nEff);
  const row = table.find((r) => r.id === sel) ?? table[0];
  const inDom = row.inDomain(x0);
  const xs: [number, number] = [-4, 4];
  const num = inDom ? derivative(row.F, x0) : NaN;
  return (
    <div className="space-y-3">
      <Controls onReset={() => { setN(2); setSel("power"); setX0(1.5); }}>
        <Slider label={<M t="n\ \text{ (pour } x^n)" />} value={n} min={-5} max={6} step={1} onChange={setN} />
        <Slider label={<M t="x_0" />} value={x0} min={-4} max={4} step={0.1} onChange={setX0} />
      </Controls>
      {n === -1 && (
        <Callout kind="mistake" title="Valeur interdite">
          <Tx t="$n=-1$ est exclu pour la formule $\dfrac{x^{n+1}}{n+1}$ (division par $0$). La primitive de $\dfrac1x$ est $\ln(x)$. Le tableau utilise $n=2$." />
        </Callout>
      )}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[520px] text-left text-sm">
          <caption className="sr-only">Tableau des primitives usuelles</caption>
          <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-700">
            <tr>
              <th className="px-3 py-2">f(x)</th>
              <th className="px-3 py-2">Une primitive F(x)</th>
              <th className="px-3 py-2">Intervalle I</th>
              <th className="px-3 py-2">Choisir</th>
            </tr>
          </thead>
          <tbody>
            {table.map((r) => (
              <tr key={r.id} className={cx("border-t border-slate-200", sel === r.id && "bg-indigo-50")}>
                <td className="px-3 py-2"><M t={r.fTex} /></td>
                <td className="px-3 py-2"><M t={r.FTex + "\\ (+C)"} /></td>
                <td className="px-3 py-2"><M t={r.domainTex} /></td>
                <td className="px-3 py-2">
                  <Btn className="!px-2 !py-1 text-xs" aria-pressed={sel === r.id} onClick={() => setSel(r.id)}>
                    {sel === r.id ? "Sélectionné" : "Tracer"}
                  </Btn>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Plot
        series={[
          { id: "f", label: "f(x)", color: COLORS.blue, pts: sample((x) => (row.inDomain(x) ? row.f(x) : NaN), ...xs, 400) },
          { id: "F", label: "F(x) (C = 0)", color: COLORS.teal, pts: sample((x) => (row.inDomain(x) ? row.F(x) : NaN), ...xs, 400) },
        ]}
        markers={inDom ? [{ x: x0, y: row.F(x0), color: COLORS.teal }] : []}
        xDomain={xs}
        yDomain={[-8, 8]}
        xLabel="x"
        yLabel="y"
        title={`Courbes de f et F pour ${row.id}`}
        height={300}
      />
      {inDom ? (
        <Readout items={[{ label: <>F′(x₀) (numérique)</>, value: fmt(num, 5) }, { label: <>f(x₀)</>, value: fmt(row.f(x0), 5) }, { label: "Verdict", value: Math.abs(num - row.f(x0)) < 1e-3 * Math.max(1, Math.abs(row.f(x0))) ? "F′ = f ✔" : "≠" }]} />
      ) : (
        <div role="alert" className="rounded-lg border border-rose-400 bg-rose-50 px-3 py-2 text-sm">
          <Tx t={`x₀ = ${fmt(x0)} est hors du domaine : il faut ${row.domainText}. La fonction n'est pas définie en ce point.`} />
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/* A5 — Fonctions composées                                            */
/* ================================================================== */
export function ComposedWidget() {
  const [x0, setX0] = useState(0.8);
  const [C, setC] = useState(0);
  const xs: [number, number] = [-1.6, 1.6];
  const { f, F } = composedExample;
  const num = derivative((x) => F(x) + C, x0);
  return (
    <div className="space-y-3">
      <Controls onReset={() => { setX0(0.8); setC(0); }}>
        <Slider label={<M t="x_0" />} value={x0} min={-1.5} max={1.5} step={0.05} onChange={setX0} />
        <Slider label={<M t="C" />} value={C} min={-20} max={20} step={1} onChange={setC} />
      </Controls>
      <div className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm sm:grid-cols-2">
        <div><M t={`u(x)=x^2+1 \\;\\Rightarrow\\; u(x_0)=${fmt(x0 * x0 + 1)}`} /></div>
        <div><M t={`u'(x)=2x \\;\\Rightarrow\\; u'(x_0)=${fmt(2 * x0)}`} /></div>
        <div><M t="v(t)=e^{t}\ \text{ donc }\ v'(t)=e^{t}" /></div>
        <div><M t={`f(x_0)=u'(x_0)\\,v'(u(x_0))=${fmt(f(x0), 5)}`} /></div>
      </div>
      <Plot
        series={[
          { id: "f", label: "f(x) = 2x·e^(x²+1)", color: COLORS.blue, pts: sample(f, ...xs) },
          { id: "F", label: `F(x) = e^(x²+1) + C  (C = ${C})`, color: COLORS.teal, pts: sample((x) => F(x) + C, ...xs) },
        ]}
        segments={[tangent(x0, F(x0) + C, f(x0), 0.25)]}
        segColor={COLORS.orange}
        markers={[{ x: x0, y: F(x0) + C, color: COLORS.teal }]}
        xDomain={xs}
        xLabel="x"
        yLabel="y"
        title="f et sa primitive composée"
        height={300}
      />
      <Readout items={[{ label: <>(F+C)′(x₀) numérique</>, value: fmt(num, 5) }, { label: <>f(x₀) exacte</>, value: fmt(f(x0), 5) }, { label: "Écart", value: fmt(Math.abs(num - f(x0)), 2) }]} />
    </div>
  );
}

/* ================================================================== */
/* A6 — Primitive (fonction) vs intégrale définie (nombre)             */
/* ================================================================== */
export function IntegralWidget() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(3);
  const [C, setC] = useState(0);
  const bb = Math.max(b, a + 0.1);
  const F = (x: number) => x * x + C;
  const xs: [number, number] = [0, 4];
  return (
    <div className="space-y-3">
      <Controls onReset={() => { setA(1); setB(3); setC(0); }}>
        <Slider label={<M t="a" />} value={a} min={0} max={3.5} step={0.1} onChange={setA} />
        <Slider label={<M t="b" />} value={bb} min={0.5} max={4} step={0.1} onChange={setB} />
        <Slider label={<M t="C" />} value={C} min={-5} max={5} step={0.5} onChange={setC} />
      </Controls>
      <Plot
        series={[
          { id: "f", label: "f(x) = 2x", color: COLORS.blue, pts: sample((x) => 2 * x, ...xs) },
          { id: "F", label: `F(x) = x² + C  (une fonction)`, color: COLORS.teal, dashed: true, pts: sample(F, ...xs) },
        ]}
        shade={{ pts: sample((x) => 2 * x, a, bb, 60), color: COLORS.blue, label: "aire sous f entre a et b" }}
        vlines={[{ x: a, label: "a", color: COLORS.orange }, { x: bb, label: "b", color: COLORS.orange }]}
        xDomain={xs}
        yDomain={[-6, 22]}
        xLabel="x"
        yLabel="y"
        title="Primitive et intégrale définie"
        height={300}
      />
      <Readout
        items={[
          { label: <>F est une… </>, value: "fonction de x" },
          { label: <>F(b) − F(a) (nombre)</>, value: fmt(definiteIntegral(F, a, bb)) },
          { label: <>aire sous f (a ≤ x ≤ b)</>, value: fmt(bb * bb - a * a) },
        ]}
      />
      <p className="text-sm text-slate-700">
        <Tx t="Changez $C$ : la courbe de $F$ bouge, mais le nombre $F(b)-F(a)$ ne change pas. (Ici : simple clarification — le calcul intégral fait l'objet d'un chapitre séparé.)" />
      </p>
    </div>
  );
}

/* ================================================================== */
/* B — Panneau d'équation différentielle (champ de pentes + solutions) */
/* ================================================================== */
export type OdeMode = "fx" | "ay" | "ayb";
export function OdePanel({ mode, a, b, y0, fnId = "2x", c = 0, showField = true, showFamily = true, height = 320, title }: { mode: OdeMode; a: number; b: number; y0: number; fnId?: string; c?: number; showField?: boolean; showFamily?: boolean; height?: number; title?: string }) {
  const fn = getFx(fnId);
  const xd: [number, number] = mode === "fx" ? [-3, 3] : mode === "ay" ? [0, 4] : [0, 5];
  const yd: [number, number] = mode === "ayb" ? [-12, 12] : [-8, 8];
  const field = mode === "fx" ? (x: number) => fn.f(x) : mode === "ay" ? (_x: number, y: number) => a * y : (_x: number, y: number) => a * y + b;
  const sol = mode === "fx" ? (x: number) => fn.F(x) + c : mode === "ay" ? solveLinear(a, 0, y0) : solveLinear(a, b, y0);
  const famVals = mode === "ayb" ? [-10, -6, -2, 2, 6, 10] : [-6, -4, -2, 2, 4, 6];
  const fam: Series[] = showFamily
    ? famVals.map((v) => ({
        id: `fam${v}`,
        label: "",
        noLegend: true,
        color: "#94a3b8",
        width: 1.3,
        pts: sample(mode === "fx" ? (x: number) => fn.F(x) + v : mode === "ay" ? solveLinear(a, 0, v) : solveLinear(a, b, v), xd[0], xd[1], 160),
      }))
    : [];
  const eq = mode === "ayb" ? equilibrium(a, b) : null;
  const y00 = sol(0);
  const eqLabel = mode === "fx" ? "y' = f(x)" : mode === "ay" ? "y' = ay" : "y' = ay + b";
  return (
    <Plot
      series={[...fam, { id: "sol", label: mode === "fx" ? "solution y = F(x) + C choisie" : "solution exacte choisie", color: COLORS.blue, width: 3, pts: sample(sol, xd[0], xd[1], 200) }]}
      segments={showField ? slopeField(field, xd, yd) : []}
      segColor="#b6c2d2"
      hlines={eq !== null ? [{ y: eq, color: COLORS.orange, label: `équilibre y* = ${fmt(eq)}` }] : []}
      markers={mode === "fx" ? [] : [{ x: 0, y: y00, color: COLORS.blue, label: `y(0) = ${fmt(y00)}` }]}
      xDomain={xd}
      yDomain={yd}
      xLabel="x"
      yLabel="y"
      title={title ?? `Champ de pentes et solutions de ${eqLabel}`}
      height={height}
      readout
    />
  );
}

export function OdePlayground({ mode }: { mode: OdeMode }) {
  const d = { a: mode === "ay" ? 0.5 : 0.5, b: -4, y0: mode === "ayb" ? 12 : 2, c: 0, fid: "2x" };
  const [a, setA] = useState(d.a);
  const [b, setB] = useState(d.b);
  const [y0, setY0] = useState(d.y0);
  const [c, setC] = useState(d.c);
  const [fid, setFid] = useState(d.fid);
  const [field, setField] = useState(true);
  const [fam, setFam] = useState(true);
  const reset = () => { setA(d.a); setB(d.b); setY0(d.y0); setC(d.c); setFid(d.fid); setField(true); setFam(true); };
  const eq = equilibrium(a, b);
  const C = constantC(a, mode === "ayb" ? b : 0, y0);
  return (
    <div className="space-y-3">
      <Controls onReset={reset}>
        {mode === "fx" && <Sel label="Fonction f" value={fid} options={fxOptions} onChange={setFid} />}
        {mode === "fx" && <Slider label={<M t="C" />} value={c} min={-5} max={5} step={0.5} onChange={setC} hint="solution y = F + C" />}
        {mode !== "fx" && <Slider label={<M t="a" />} value={a} min={-2} max={2} step={0.1} onChange={setA} hint={a > 0 ? "croissance" : a < 0 ? "décroissance" : "a = 0"} />}
        {mode === "ayb" && <Slider label={<M t="b" />} value={b} min={-6} max={6} step={0.5} onChange={setB} />}
        {mode !== "fx" && <Slider label={<M t="y(0)=y_0" />} value={y0} min={-10} max={10} step={0.5} onChange={setY0} hint="condition initiale" />}
        <div className="flex flex-wrap items-end gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={field} onChange={(e) => setField(e.target.checked)} className="size-4 accent-indigo-700" /> champ de pentes</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={fam} onChange={(e) => setFam(e.target.checked)} className="size-4 accent-indigo-700" /> autres solutions</label>
        </div>
      </Controls>
      <OdePanel mode={mode} a={a} b={b} y0={y0} c={c} fnId={fid} showField={field} showFamily={fam} />
      <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
        {mode === "fx" && <MB t={`y'=f(x)\\ \\Longrightarrow\\ y(x)=F(x)+C,\\quad C=${fmt(c)}`} />}
        {mode === "ay" && (
          <>
            <MB t={`y'=${fmt(a)}\\,y\\ \\Longrightarrow\\ y(x)=C\\,e^{${fmt(a)}x},\\quad y(0)=${fmt(y0)}\\Rightarrow C=${fmt(C)}`} />
            <p>{a > 0 ? "a > 0 : les solutions s'éloignent de 0 (croissance exponentielle)." : a < 0 ? "a < 0 : les solutions tendent vers 0 (décroissance exponentielle)." : "a = 0 : y' = 0, les solutions sont constantes."}</p>
          </>
        )}
        {mode === "ayb" && (
          <>
            {a !== 0 ? (
              <MB t={`y'=${fmt(a)}y${b >= 0 ? "+" : ""}${fmt(b)}\\ \\Rightarrow\\ y^*=-\\tfrac{b}{a}=${fmt(eq ?? 0)},\\quad y(x)=${fmt(C)}\\,e^{${fmt(a)}x}${(eq ?? 0) >= 0 ? "+" : ""}${fmt(eq ?? 0)}`} />
            ) : (
              <MB t={`a=0:\\ y'=${fmt(b)}\\ \\Rightarrow\\ y(x)=${fmt(b)}x+C,\\ C=y_0=${fmt(y0)}\\ (\\text{pas d'équilibre sauf si } b=0)`} />
            )}
            {a !== 0 && <p>{a < 0 ? "a < 0 : l'équilibre attire toutes les solutions (stable)." : "a > 0 : l'équilibre repousse les solutions (instable) ; seule la solution y = y* y reste."}</p>}
          </>
        )}
      </div>
    </div>
  );
}

/* B5 — Comparer les trois familles côte à côte */
export function CompareWidget() {
  const [a, setA] = useState(0.5);
  const [b, setB] = useState(-4);
  const [y0, setY0] = useState(2);
  return (
    <div className="space-y-3">
      <Controls onReset={() => { setA(0.5); setB(-4); setY0(2); }}>
        <Slider label={<M t="a" />} value={a} min={-1.5} max={1.5} step={0.1} onChange={setA} />
        <Slider label={<M t="b" />} value={b} min={-6} max={6} step={0.5} onChange={setB} />
        <Slider label={<M t="y_0\ (\text{ou } C)" />} value={y0} min={-8} max={8} step={0.5} onChange={setY0} />
      </Controls>
      <div className="grid gap-4 lg:grid-cols-3">
        <div>
          <h4 className="mb-1 text-sm font-semibold"><M t="y'=\cos x" /> : translations</h4>
          <OdePanel mode="fx" fnId="cos" a={a} b={b} y0={y0} c={y0} height={260} showFamily />
          <p className="mt-1 text-xs text-slate-700">Toutes les courbes sont <em>translatées verticalement</em>.</p>
        </div>
        <div>
          <h4 className="mb-1 text-sm font-semibold"><M t="y'=ay" /> : exponentielles</h4>
          <OdePanel mode="ay" a={a} b={b} y0={y0} height={260} />
          <p className="mt-1 text-xs text-slate-700">Toutes les courbes sont <em>multipliées</em> par une constante ; elles tendent vers 0 ou s'en éloignent.</p>
        </div>
        <div>
          <h4 className="mb-1 text-sm font-semibold"><M t="y'=ay+b" /> : équilibre</h4>
          <OdePanel mode="ayb" a={a} b={b} y0={y0} height={260} />
          <p className="mt-1 text-xs text-slate-700">Les solutions se rangent autour de <M t="y^*=-b/a" /> (si <M t="a\neq0" />).</p>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== */
/* B6 — Méthode d'Euler pour y' = y, y(0) = 1                         */
/* ================================================================== */
export function EulerWidget() {
  const [h, setH] = useState(0.25);
  const [i, setI] = useState(0);
  const n = Math.max(1, Math.floor(1 / h + 1e-9));
  const res = eulerLinear(1, 0, 1, h, n);
  const ex = Math.exp;
  const err = maxEulerError(res, ex);
  const k = Math.min(i, n - 1);
  const pts: Pt[] = res.t.map((t, j) => [t, res.y[j]]);
  const slope = res.y[k];
  const compare = [0.5, 0.25, 0.1, 0.05, 0.01].map((hh) => {
    const r = eulerLinear(1, 0, 1, hh, Math.round(1 / hh));
    return { hh, yn: r.y[r.y.length - 1], e: Math.abs(Math.E - r.y[r.y.length - 1]) };
  });
  return (
    <div className="space-y-3">
      <Controls onReset={() => { setH(0.25); setI(0); }}>
        <Slider label={<M t="h\ (\text{pas})" />} value={h} min={0.01} max={1} step={0.01} onChange={setH} hint={`n = ${n} pas`} />
        <Slider label="Étape à examiner (tangente)" value={k} min={0} max={n - 1} step={1} onChange={setI} />
      </Controls>
      <Plot
        series={[
          { id: "ex", label: "solution exacte y = eˣ (courbe exacte)", color: COLORS.blue, pts: sample(ex, 0, 1.05, 200) },
          { id: "eu", label: "approximation d'Euler (points calculés)", color: COLORS.orange, kind: "linedots", width: 1.8, pts },
        ]}
        markers={[{ x: res.t[k], y: res.y[k], color: COLORS.rose, label: `étape ${k}` }]}
        segments={[[res.t[k], res.y[k], res.t[k + 1], res.y[k + 1]]]}
        segColor={COLORS.rose}
        xDomain={[0, 1.05]}
        yDomain={[0.5, 3]}
        xLabel="t"
        yLabel="y"
        title="Méthode d'Euler et solution exacte de y'=y"
        height={320}
      />
      <Readout
        items={[
          { label: <>h = {fmt(h)} ; n</>, value: n },
          { label: <>y({fmt(res.t[n])}) approché</>, value: fmt(res.y[n], 6) },
          { label: <>y({fmt(res.t[n])}) exact</>, value: fmt(ex(res.t[n]), 6) },
          { label: "erreur maximale aux nœuds", value: fmt(err, 3) },
          { label: <>pente à l'étape {k} : f(tₖ,yₖ)</>, value: fmt(slope, 5) },
          { label: <>y<sub>{k + 1}</sub> = y<sub>{k}</sub> + h·pente</>, value: fmt(res.y[k + 1], 6) },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <caption className="bg-slate-100 px-3 py-1.5 text-left text-xs font-bold uppercase tracking-wide text-slate-700">Tableau d'Euler (h = {fmt(h)})</caption>
            <thead><tr className="text-left text-xs text-slate-600"><th className="px-3 py-1">n</th><th className="px-3 py-1">tₙ</th><th className="px-3 py-1">yₙ (Euler)</th><th className="px-3 py-1">eᵗⁿ (exact)</th></tr></thead>
            <tbody>
              {res.t.slice(0, 12).map((t, j) => (
                <tr key={j} className={cx("border-t border-slate-100 font-mono text-xs", j === k && "bg-rose-50")}>
                  <td className="px-3 py-1">{j}</td><td className="px-3 py-1">{fmt(t, 4)}</td><td className="px-3 py-1">{fmt(res.y[j], 8)}</td><td className="px-3 py-1">{fmt(ex(t), 8)}</td>
                </tr>
              ))}
              {res.t.length > 12 && <tr><td colSpan={4} className="px-3 py-1 text-xs text-slate-500">… {res.t.length - 12} lignes supplémentaires</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <caption className="bg-slate-100 px-3 py-1.5 text-left text-xs font-bold uppercase tracking-wide text-slate-700">Erreur sur y(1) = e selon h</caption>
            <thead><tr className="text-left text-xs text-slate-600"><th className="px-3 py-1">h</th><th className="px-3 py-1">y(1) approché</th><th className="px-3 py-1">|e − y|</th></tr></thead>
            <tbody>
              {compare.map((c) => (
                <tr key={c.hh} className="border-t border-slate-100 font-mono text-xs"><td className="px-3 py-1">{fmt(c.hh)}</td><td className="px-3 py-1">{fmt(c.yn, 6)}</td><td className="px-3 py-1">{fmt(c.e, 3)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Callout kind="note" title="Euler ≠ somme de rectangles">
        <Tx t="Les rectangles approchent une aire $\int_a^b f(x)\,dx$ avec $f$ connue. Euler approche une fonction inconnue $y$ pas à pas : la pente $f(t_n,y_n)$ dépend de $y_n$, valeur elle-même approchée. Les erreurs s'accumulent." />
      </Callout>
    </div>
  );
}

// utilitaire exporté pour les leçons : primitive de x^n (vérification)
export { powerPrimitive };
