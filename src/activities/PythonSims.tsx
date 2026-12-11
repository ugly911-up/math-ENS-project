import { useEffect, useMemo, useState } from "react";
import { COLORS, Plot, type Series } from "@/components/Plot";
import { M, Tx } from "@/components/Math";
import { Btn, Callout, Controls, Readout, Slider, cx } from "@/components/ui";
import { Sel } from "@/components/Widgets";
import { checkPythonSafety, loadPython, runPython, usePython } from "@/lib/python";
import { FAMILY_FUNCTIONS, eulerLinear, fmt, sample, solveLinear } from "@/lib/solvers";

/* ------------------------------------------------------------------ */
/* Panneau Python : code affiché, édition limitée, exécution Pyodide   */
/* ------------------------------------------------------------------ */
function PythonPanel<T>({ generated, parse, onData, notes }: { generated: string; parse: (out: string) => T | null; onData: (d: T | null) => void; notes: { code: string; text: string }[] }) {
  const py = usePython();
  const [editing, setEditing] = useState(false);
  const [custom, setCustom] = useState(generated);
  const [running, setRunning] = useState(false);
  const [res, setRes] = useState<{ code: string; ok: boolean; out: string; error?: string; data: T | null } | null>(null);
  useEffect(() => {
    if (!editing) setCustom(generated);
  }, [generated, editing]);
  const code = editing ? custom : generated;
  const warn = editing ? checkPythonSafety(code) : null;
  useEffect(() => {
    onData(res && res.code === code && res.ok ? res.data : null);
  }, [res, code, onData]);
  const run = async () => {
    setRunning(true);
    const r = await runPython(code);
    setRes({ code, ...r, data: r.ok ? parse(r.out) : null });
    setRunning(false);
  };
  const stale = res && res.code !== code;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {py.status === "idle" && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">Python non chargé (≈ 10 Mo, chargé à la demande)</span>}
        {py.status === "loading" && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-900" role="status">⏳ Chargement de Pyodide…</span>}
        {py.status === "ready" && <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-900">✔ Python prêt (exécuté dans votre navigateur)</span>}
        {py.status === "error" && <span className="rounded-full bg-rose-100 px-2.5 py-1 text-rose-900" role="alert">✘ {py.errorMsg}</span>}
        {py.status !== "ready" && py.status !== "loading" && (
          <Btn onClick={() => loadPython().catch(() => undefined)}>Charger Python</Btn>
        )}
        <Btn variant="primary" onClick={run} disabled={running || !!warn}>{running ? "Exécution…" : "▶ Exécuter le code Python"}</Btn>
        <Btn onClick={() => setEditing((e) => !e)} aria-pressed={editing}>{editing ? "Verrouiller le code" : "✎ Modifier le code"}</Btn>
        {editing && <Btn variant="ghost" onClick={() => setCustom(generated)}>↺ Code d'origine</Btn>}
      </div>
      {editing ? (
        <div>
          <textarea
            aria-label="Code Python modifiable"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            spellCheck={false}
            rows={Math.min(30, custom.split("\n").length + 1)}
            className="w-full rounded-lg border border-slate-400 bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-100"
          />
          <p className="text-xs text-slate-600">Édition limitée : imports math et json uniquement, pas d'accès fichiers/réseau/système, 4000 caractères max, délai d'exécution de 8 s. Le code s'exécute dans un Web Worker de votre navigateur — jamais sur un serveur.</p>
          {warn && <p role="alert" className="mt-1 text-sm font-semibold text-rose-800">⚠ {warn}</p>}
        </div>
      ) : (
        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-slate-100" tabIndex={0} aria-label="Code Python"><code>{code}</code></pre>
      )}
      {res && (
        <details className="rounded-lg border border-slate-300 bg-white p-2 text-xs" open={!res.ok || !res.data}>
          <summary className="cursor-pointer font-semibold">Sortie de l'exécution Python{stale ? " (code modifié depuis)" : ""}</summary>
          {res.error && <p className="mt-1 whitespace-pre-wrap text-rose-800">Erreur : {res.error}</p>}
          {res.ok && !res.data && <p className="mt-1 text-amber-800">Le programme s'est exécuté, mais sa sortie n'a pas le format attendu pour le tracé.</p>}
          <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap break-all text-slate-700">{res.out.slice(0, 500)}{res.out.length > 500 ? "…" : ""}</pre>
        </details>
      )}
      <details className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
        <summary className="cursor-pointer font-semibold text-slate-900">Lecture du code, ligne par ligne</summary>
        <ul className="mt-2 space-y-1.5">
          {notes.map((n, i) => (
            <li key={i}><code className="rounded bg-slate-200 px-1 py-0.5 text-xs">{n.code}</code> — {n.text}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function Origin({ python }: { python: boolean }) {
  return python ? (
    <p className="rounded-lg border border-emerald-400 bg-emerald-50 px-3 py-2 text-sm text-emerald-900" role="status">
      ✔ <strong>Résultats calculés par Python</strong> (Pyodide, dans votre navigateur) avec le code ci-dessus.
    </p>
  ) : (
    <p className="rounded-lg border border-amber-400 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
      ⚠ <strong>Simulation JavaScript — le code Python n'a pas été exécuté</strong> (ou ses paramètres ont changé depuis). Les nombres ci-dessous sont calculés par le site avec les mêmes formules.
    </p>
  );
}

const lastJson = (out: string) => {
  try {
    return JSON.parse(out.trim().split("\n").pop() ?? "");
  } catch {
    return null;
  }
};

/* ================================================================== */
/* Activité 3 — Atelier Euler                                          */
/* ================================================================== */
interface ERow { n: number; t: number; euler: number; exact: number; error: number }
const parseRows = (out: string): ERow[] | null => {
  const j = lastJson(out);
  return Array.isArray(j) && j.length > 0 && j.every((r) => r && [r.t, r.euler, r.exact].every((v) => typeof v === "number" && Number.isFinite(v))) ? (j as ERow[]) : null;
};

export function EulerWorkbench() {
  const D = { eq: "y", k: 1, a: 1, b: 0, y0: 1, h: 0.25, auto: true, nManual: 4 };
  const [eq, setEq] = useState<"y" | "ky" | "ayb">("y");
  const [k, setK] = useState(D.k);
  const [a, setA] = useState(D.a);
  const [b, setB] = useState(D.b);
  const [y0, setY0] = useState(D.y0);
  const [h, setH] = useState(D.h);
  const [auto, setAuto] = useState(D.auto);
  const [nManual, setNManual] = useState(D.nManual);
  const [pyRows, setPyRows] = useState<ERow[] | null>(null);

  const A = eq === "y" ? 1 : eq === "ky" ? -k : a;
  const B = eq === "ayb" ? b : 0;
  const n = Math.min(200, auto ? Math.max(1, Math.round(1 / h)) : nManual);
  const desc = eq === "y" ? "y' = y" : eq === "ky" ? `y' = -k y avec k = ${k}` : "y' = a y + b";
  const code = `import math, json

# Équation : ${desc}   ->   y' = a*y + b
a, b = ${A}, ${B}
y0 = ${y0}      # condition initiale y(0)
h = ${h}        # pas
n = ${n}        # nombre de pas

def f(t, y):
    return a * y + b

def exact(t):   # solution exacte de y' = a*y + b
    if a == 0:
        return y0 + b * t
    ystar = -b / a                     # équilibre
    return ystar + (y0 - ystar) * math.exp(a * t)

t, y = 0.0, y0
rows = []
for i in range(n + 1):
    rows.append({"n": i, "t": t, "euler": y, "exact": exact(t), "error": abs(exact(t) - y)})
    y = y + h * f(t, y)      # pas de tangente
    t = (i + 1) * h

print(json.dumps(rows))`;

  const jsRows: ERow[] = useMemo(() => {
    const r = eulerLinear(A, B, y0, h, n);
    const ex = solveLinear(A, B, y0);
    return r.t.map((t, i) => ({ n: i, t, euler: r.y[i], exact: ex(t), error: Math.abs(ex(t) - r.y[i]) }));
  }, [A, B, y0, h, n]);
  const fromPy = !!pyRows && pyRows.length === n + 1;
  const rows = fromPy ? pyRows! : jsRows;
  const tEnd = rows[rows.length - 1].t;
  const maxErr = Math.max(...rows.map((r) => r.error));
  const ex = solveLinear(A, B, y0);
  const reset = () => { setEq("y"); setK(D.k); setA(D.a); setB(D.b); setY0(D.y0); setH(D.h); setAuto(D.auto); setNManual(D.nManual); };
  const series: Series[] = [
    { id: "ex", label: "solution exacte (formule)", color: COLORS.blue, pts: sample(ex, 0, tEnd * 1.02, 200) },
    { id: "eu", label: fromPy ? "Euler — calculé par Python" : "Euler — simulation JavaScript", color: COLORS.orange, kind: "linedots", pts: rows.map((r) => [r.t, r.euler]) },
  ];
  const unstable = eq !== "ayb" && A < 0 && h * -A >= 1;
  return (
    <div className="space-y-4">
      <Controls onReset={reset} title="Paramètres du programme">
        <Sel label="Équation" value={eq} options={[{ v: "y", l: "y′ = y" }, { v: "ky", l: "y′ = −k y" }, { v: "ayb", l: "y′ = a y + b" }]} onChange={setEq} />
        {eq === "ky" && <Slider label={<M t="k" />} value={k} min={0.1} max={5} step={0.1} onChange={setK} />}
        {eq === "ayb" && <Slider label={<M t="a" />} value={a} min={-3} max={3} step={0.1} onChange={setA} />}
        {eq === "ayb" && <Slider label={<M t="b" />} value={b} min={-5} max={5} step={0.5} onChange={setB} />}
        <Slider label={<M t="y_0" />} value={y0} min={-5} max={5} step={0.5} onChange={setY0} />
        <Slider label={<><M t="h" /> (pas)</>} value={h} min={0.01} max={1} step={0.01} onChange={setH} />
        <div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-indigo-700" checked={auto} onChange={(e) => setAuto(e.target.checked)} /> n = 1/h (couvrir [0 ; 1])</label>
          {!auto && <Slider label="Nombre de pas n" value={nManual} min={1} max={100} step={1} onChange={setNManual} />}
        </div>
      </Controls>
      {unstable && <Callout kind="mistake" title="Pas trop grand"><Tx t={`Ici $h\\,|a|=${fmt(h * -A)}\\ge1$ : Euler ne décroît plus correctement (valeurs qui oscillent ou s'annulent) alors que la vraie solution décroît vers $0$.`} /></Callout>}
      <PythonPanel
        generated={code}
        parse={parseRows}
        onData={setPyRows}
        notes={[
          { code: "a, b = …", text: "coefficients de y' = a·y + b (y' = y correspond à a = 1, b = 0)." },
          { code: "def f(t, y)", text: "membre de droite de l'équation : la pente imposée au point (t, y)." },
          { code: "exact(t)", text: "solution exacte de y' = ay + b : y* + (y0 − y*) e^{at}, avec y* = −b/a." },
          { code: "y = y + h * f(t, y)", text: "pas de tangente : on avance de h le long de la tangente de pente f(t, y)." },
          { code: "print(json.dumps(rows))", text: "le programme envoie le tableau au site, qui le trace." },
        ]}
      />
      <Origin python={fromPy} />
      <Plot
        series={series}
        xDomain={[0, tEnd * 1.02]}
        xLabel="t"
        yLabel="y"
        title="Euler contre solution exacte"
        height={330}
      />
      <Readout items={[{ label: <>h ; n</>, value: `${fmt(h)} ; ${n}` }, { label: `t final`, value: fmt(tEnd, 4) }, { label: "y final (Euler)", value: fmt(rows[rows.length - 1].euler, 7) }, { label: "y final exact", value: fmt(rows[rows.length - 1].exact, 7) }, { label: "erreur finale", value: fmt(rows[rows.length - 1].error, 3) }, { label: "erreur maximale", value: fmt(maxErr, 3) }]} />
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[480px] text-sm">
          <caption className="bg-slate-100 px-3 py-1.5 text-left text-xs font-bold uppercase tracking-wide text-slate-700">Tableau numérique — {fromPy ? "calculé par Python" : "simulation JavaScript"}</caption>
          <thead><tr className="text-left text-xs text-slate-600"><th className="px-3 py-1">n</th><th className="px-3 py-1">tₙ</th><th className="px-3 py-1">yₙ (Euler)</th><th className="px-3 py-1">y(tₙ) exact</th><th className="px-3 py-1">erreur</th></tr></thead>
          <tbody>
            {rows.slice(0, 16).map((r) => (
              <tr key={r.n} className="border-t border-slate-100 font-mono text-xs"><td className="px-3 py-1">{r.n}</td><td className="px-3 py-1">{fmt(r.t, 4)}</td><td className="px-3 py-1">{fmt(r.euler, 8)}</td><td className="px-3 py-1">{fmt(r.exact, 8)}</td><td className="px-3 py-1">{fmt(r.error, 3)}</td></tr>
            ))}
            {rows.length > 16 && <tr><td colSpan={5} className="px-3 py-1 text-xs text-slate-500">… {rows.length - 16} lignes supplémentaires</td></tr>}
          </tbody>
        </table>
      </div>
      <Callout kind="note" title="Interprétation : le pas de tangente">
        <Tx t={`Au point $(t_0,y_0)=(0;${fmt(y0)})$ la pente vaut $f(0,y_0)=${fmt(A * y0 + B)}$. En avançant de $h=${fmt(h)}$ le long de la tangente : $y_1=${fmt(y0)}+${fmt(h)}\\times${fmt(A * y0 + B)}=${fmt(rows[1]?.euler ?? NaN, 6)}$. On recommence depuis ce nouveau point.`} />
      </Callout>
    </div>
  );
}

/* ================================================================== */
/* Activité 4 — Visualiseur de primitives                              */
/* ================================================================== */
interface PRow { x: number; f: number; F: number; FC: number }
interface PData { rows: PRow[]; slope: number; slope_exact: number; y0: number }
const parsePrim = (out: string): PData | null => {
  const j = lastJson(out);
  if (!j || !Array.isArray(j.rows) || j.rows.length < 2 || typeof j.slope !== "number") return null;
  return j.rows.every((r: PRow) => [r.x, r.f, r.F, r.FC].every((v) => typeof v === "number")) ? (j as PData) : null;
};

export function PrimitiveVisualizer() {
  const [fi, setFi] = useState(0);
  const fn = FAMILY_FUNCTIONS[fi];
  const [C, setC] = useState(0);
  const [xmin, setXmin] = useState(fn.defaultInterval[0]);
  const [xmax, setXmax] = useState(fn.defaultInterval[1]);
  const [x0r, setX0] = useState(1);
  const [showF, setShowF] = useState(true);
  const [showPrim, setShowPrim] = useState(true);
  const [showFC, setShowFC] = useState(true);
  const [data, setData] = useState<PData | null>(null);

  const dmin = fn.domainMin;
  const domainWarn = dmin !== undefined && xmin <= dmin;
  const a0 = dmin !== undefined ? Math.max(xmin, 0.1) : xmin;
  const b0 = Math.max(xmax, a0 + 0.5);
  const x0 = Math.min(b0, Math.max(a0, x0r));
  const pick = (i: number) => { setFi(i); setC(0); setXmin(FAMILY_FUNCTIONS[i].defaultInterval[0]); setXmax(FAMILY_FUNCTIONS[i].defaultInterval[1]); setX0(Math.max(FAMILY_FUNCTIONS[i].defaultInterval[0] + 0.5, 1)); };

  const code = `import math, json

def f(x):            # la fonction donnée
    return ${fn.pyf}

def F(x):            # UNE primitive de f
    return ${fn.pyF}

C = ${C}             # constante choisie
a, b = ${a0}, ${b0}  # intervalle d'étude
x0 = ${x0}           # point où l'on regarde la tangente
N = 120

xs = [a + (b - a) * i / N for i in range(N + 1)]
rows = [{"x": x, "f": f(x), "F": F(x), "FC": F(x) + C} for x in xs]

# pente de la tangente à F + C en x0 (taux d'accroissement centré)
dx = 1e-5
slope = ((F(x0 + dx) + C) - (F(x0 - dx) + C)) / (2 * dx)

print(json.dumps({"rows": rows, "slope": slope, "slope_exact": f(x0), "y0": F(x0) + C}))`;

  const jsRows: PRow[] = useMemo(() => sample(fn.f, a0, b0, 120).map(([x, f]) => ({ x, f, F: fn.F(x), FC: fn.F(x) + C })), [fn, a0, b0, C]);
  const fromPy = !!data;
  const rows = data ? data.rows : jsRows;
  const slopeF = data ? data.slope : (fn.F(x0 + 1e-5) - fn.F(x0 - 1e-5)) / 2e-5;
  const y0v = data ? data.y0 : fn.F(x0) + C;
  const mk = (key: "f" | "F" | "FC") => rows.map((r) => [r.x, r[key]] as [number, number]);
  const series: Series[] = [
    { id: "f", label: "f(x)", color: COLORS.blue, pts: mk("f"), hidden: !showF },
    { id: "F", label: "F(x)  (C = 0)", color: COLORS.slate, dashed: true, pts: mk("F"), hidden: !showPrim },
    { id: "FC", label: `F(x) + C  (C = ${fmt(C)})`, color: COLORS.teal, width: 3, pts: mk("FC"), hidden: !showFC },
  ];
  const m = fn.f(x0);
  const half = Math.max(0.3, (b0 - a0) / 12);
  const segs: [number, number, number, number][] = [];
  if (showPrim) segs.push([x0 - half, fn.F(x0) - m * half, x0 + half, fn.F(x0) + m * half]);
  if (showFC) segs.push([x0 - half, fn.F(x0) + C - m * half, x0 + half, fn.F(x0) + C + m * half]);
  const reset = () => { pick(0); setShowF(true); setShowPrim(true); setShowFC(true); setX0(1); };
  return (
    <div className="space-y-4">
      <Controls onReset={reset} title="Paramètres du programme">
        <Sel label="Fonction f" value={String(fi)} options={FAMILY_FUNCTIONS.map((_f, i) => ({ v: String(i), l: `f(x) = ${["2x", "3x²", "cos x", "eˣ", "1/x (x > 0)"][i]}` }))} onChange={(v) => pick(+v)} />
        <Slider label={<M t="C" />} value={C} min={-5} max={5} step={0.5} onChange={setC} hint="translation verticale" />
        <Slider label="x min" value={xmin} min={-10} max={9} step={0.5} onChange={setXmin} />
        <Slider label="x max" value={xmax} min={-9} max={10} step={0.5} onChange={setXmax} />
        <Slider label={<><M t="x_0" /> (point choisi)</>} value={x0} min={Math.round(a0 * 10) / 10} max={Math.round(b0 * 10) / 10} step={0.1} onChange={setX0} />
        <fieldset className="flex flex-wrap gap-4 text-sm">
          <legend className="mb-1 text-sm font-medium">Courbes affichées</legend>
          {[["f", showF, setShowF], ["F", showPrim, setShowPrim], ["F + C", showFC, setShowFC]].map(([l, v, s]) => (
            <label key={l as string} className="flex items-center gap-1.5"><input type="checkbox" className="size-4 accent-indigo-700" checked={v as boolean} onChange={(e) => (s as (b: boolean) => void)(e.target.checked)} /> {l as string}</label>
          ))}
        </fieldset>
      </Controls>
      {domainWarn && <div role="alert" className="rounded-lg border border-rose-400 bg-rose-50 px-3 py-2 text-sm"><Tx t="Domaine : $\ln(x)$ et $\dfrac1x$ exigent $x>0$. L'intervalle a été restreint à partir de $x=0{,}1$." /></div>}
      {xmax < xmin + 0.5 && <div role="alert" className="rounded-lg border border-amber-400 bg-amber-50 px-3 py-2 text-sm">x max doit dépasser x min : l'intervalle a été corrigé.</div>}
      <PythonPanel
        generated={code}
        parse={parsePrim}
        onData={setData}
        notes={[
          { code: "def f(x)", text: "la fonction dont on cherche une primitive." },
          { code: "def F(x)", text: "une primitive de f : on a F′(x) = f(x) (à vérifier en dérivant !)." },
          { code: "C = …", text: "la constante ajoutée : F + C est encore une primitive." },
          { code: "rows = [...]", text: "120 points (x, f, F, F + C) envoyés au site pour tracer les courbes." },
          { code: "slope = …", text: "pente de la tangente à F + C en x0, calculée avec un taux d'accroissement centré." },
        ]}
      />
      <Origin python={fromPy} />
      <Plot
        series={series}
        segments={segs}
        segColor={COLORS.orange}
        markers={[...(showPrim ? [{ x: x0, y: fn.F(x0), color: COLORS.slate }] : []), ...(showFC ? [{ x: x0, y: y0v, color: COLORS.teal, label: "x₀" }] : [])]}
        xDomain={[a0, b0]}
        xLabel="x"
        yLabel="y"
        title="Fonction, primitive et famille F + C"
        height={340}
      />
      <Readout items={[{ label: "pente de la tangente à F + C en x₀", value: `${fmt(slopeF, 6)} ${fromPy ? "(Python)" : "(JS)"}` }, { label: "f(x₀) (valeur exacte)", value: fmt(m, 6) }, { label: "écart", value: fmt(Math.abs(slopeF - m), 2) }, { label: "F(x₀) + C", value: fmt(y0v, 5) }, { label: "valeur de C", value: fmt(C) }, { label: "domaine", value: dmin !== undefined ? "x > 0" : "ℝ" }]} />
      <p className={cx("text-sm text-slate-800")}>
        <Tx t="Changez $C$ : la courbe $F+C$ glisse verticalement, mais le segment orange (tangente) garde la même pente $f(x_0)$ — c'est la preuve visuelle que $(F+C)'=f$." />
      </p>
    </div>
  );
}
