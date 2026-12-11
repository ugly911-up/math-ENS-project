import { useState, type ReactNode } from "react";
import { COLORS, Plot, type Series } from "@/components/Plot";
import { M, Tx } from "@/components/Math";
import { Btn, Callout, Controls, PlayButton, Readout, Slider, useTimePlayer } from "@/components/ui";
import {
  clamp,
  decayN,
  euler,
  fmt,
  halfDistance,
  halfLife,
  intensity,
  jouleEquilibrium,
  jouleTemperature,
  lambdaFromHalfLife,
  parachutistDistance,
  parachutistSpeed,
  planetTemperature,
  powerFromUR,
  sample,
  terminalSpeed,
} from "@/lib/solvers";

const heat = (T: number, lo: number, hi: number) => `hsl(${220 - 220 * clamp((T - lo) / (hi - lo), 0, 1)} 75% 46%)`;

function Chk({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (b: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-800">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-4 accent-indigo-700" />
      {label}
    </label>
  );
}

function Effect({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm text-slate-800">👁 {children}</p>;
}

/* ================================================================== */
/* Activité 1 — Parachutiste                                           */
/* ================================================================== */
export function ParachuteSim() {
  const D = { m: 80, k: 12, g: 9.81, eul: false, h: 2 };
  const [m, setM] = useState(D.m);
  const [k, setK] = useState(D.k);
  const [g, setG] = useState(D.g);
  const [eul, setEul] = useState(D.eul);
  const [h, setH] = useState(D.h);
  const TMAX = 60;
  const player = useTimePlayer(TMAX, 24);
  const t = player.t;
  const vinf = terminalSpeed(m, g, k);
  const v = parachutistSpeed(t, m, g, k);
  const d = parachutistDistance(t, m, g, k);
  const Dmax = parachutistDistance(TMAX, m, g, k);
  const tau = m / k;
  const eu = eul ? euler((_t, y) => g - (k / m) * y, 0, 0, h, Math.floor(TMAX / h)) : null;
  const series: Series[] = [
    { id: "v", label: "v(t) exacte", color: COLORS.blue, pts: sample((s) => parachutistSpeed(s, m, g, k), 0, TMAX, 240) },
    ...(eu ? [{ id: "eu", label: `Euler (h = ${fmt(h)} s) — approximation`, color: COLORS.orange, kind: "dots" as const, pts: eu.t.map((s, i) => [s, eu.y[i]] as [number, number]) }] : []),
  ];
  const py = 34 + (d / Dmax) * 250;
  const arrow = 6 + (v / vinf) * 40;
  return (
    <div className="space-y-4">
      <Controls
        onReset={() => { setM(D.m); setK(D.k); setG(D.g); setEul(D.eul); setH(D.h); player.setT(0); player.stop(); }}
      >
        <Slider label={<><M t="m" /> masse</>} unit="kg" value={m} min={40} max={150} step={1} onChange={setM} />
        <Slider label={<><M t="k" /> coefficient de frottement</>} unit="kg/s" value={k} min={1} max={40} step={0.5} onChange={setK} />
        <Slider label={<><M t="g" /> pesanteur</>} unit="m/s²" value={g} min={1.6} max={25} step={0.01} onChange={setG} hint="Lune 1,62 · Terre 9,81" />
        <Slider label="Temps écoulé t" unit="s" value={Math.min(t, TMAX)} min={0} max={TMAX} step={0.5} onChange={(x) => { player.stop(); player.setT(x); }} />
        <PlayButton player={player} />
        <div className="space-y-2">
          <Chk label="Afficher les points d'Euler (approximation)" checked={eul} onChange={setEul} />
          {eul && <Slider label={<M t="h" />} unit="s" value={h} min={0.5} max={10} step={0.5} onChange={setH} />}
        </div>
      </Controls>
      <div className="grid gap-4 md:grid-cols-[170px_1fr]">
        <figure className="m-0">
          <svg viewBox="0 0 170 330" className="mx-auto w-full max-w-[200px] rounded-lg border border-slate-200 bg-sky-50" role="img" aria-label={`Parachutiste après ${fmt(t)} secondes : distance parcourue ${fmt(d)} mètres, vitesse ${fmt(v)} mètres par seconde.`}>
            <rect x="0" y="312" width="170" height="18" fill="#a3b18a" />
            <text x="85" y="326" fontSize="10" textAnchor="middle" fill="#1f2937">sol</text>
            <line x1="14" y1="34" x2="14" y2="300" stroke="#94a3b8" strokeDasharray="3 3" />
            <text x="18" y="30" fontSize="9" fill="#475569">départ (d = 0)</text>
            <g transform={`translate(85 ${py})`}>
              <path d="M-34 0 A34 26 0 0 1 34 0 Z" fill="#c2410c" opacity="0.9" />
              <line x1="-34" y1="0" x2="-2" y2="30" stroke="#334155" />
              <line x1="34" y1="0" x2="2" y2="30" stroke="#334155" />
              <circle cx="0" cy="34" r="5" fill="#334155" />
              <line x1="0" y1="39" x2="0" y2="56" stroke="#334155" strokeWidth="3" />
              <line x1="0" y1="45" x2="-8" y2="52" stroke="#334155" strokeWidth="2" />
              <line x1="0" y1="45" x2="8" y2="52" stroke="#334155" strokeWidth="2" />
              <line x1="0" y1="56" x2="-6" y2="70" stroke="#334155" strokeWidth="2" />
              <line x1="0" y1="56" x2="6" y2="70" stroke="#334155" strokeWidth="2" />
              <line x1="52" y1="10" x2="52" y2={10 + arrow} stroke={COLORS.blue} strokeWidth="3" />
              <path d={`M46 ${6 + arrow} L52 ${14 + arrow} L58 ${6 + arrow} Z`} fill={COLORS.blue} />
              <text x="60" y="26" fontSize="9" fill={COLORS.blue}>v</text>
            </g>
            <text x="85" y="304" fontSize="10" textAnchor="middle" fill="#0f172a">d = {fmt(d)} m</text>
          </svg>
          <figcaption className="mt-1 text-center text-xs text-slate-600">Schéma : position verticale proportionnelle à la distance parcourue ; flèche ∝ vitesse.</figcaption>
        </figure>
        <Plot
          series={series}
          hlines={[{ y: vinf, color: COLORS.orange, label: `v∞ = mg/k = ${fmt(vinf)} m/s` }]}
          markers={[{ x: t, y: v, color: COLORS.rose, label: `v(${fmt(t)}) = ${fmt(v)}` }]}
          xDomain={[0, TMAX]}
          yDomain={[0, Math.max(vinf * 1.12, 10)]}
          xLabel="temps t (s)"
          yLabel="vitesse v (m/s)"
          title="Vitesse du parachutiste en fonction du temps"
          height={330}
        />
      </div>
      <Readout items={[{ label: "vitesse limite v∞", value: `${fmt(vinf)} m/s` }, { label: "v(t)", value: `${fmt(v)} m/s` }, { label: "v(t) / v∞", value: `${fmt((100 * v) / vinf, 3)} %` }, { label: <>τ = m/k</>, value: `${fmt(tau)} s` }, { label: "≈ 95 % de v∞ après 3τ", value: `${fmt(3 * tau)} s` }, { label: "distance parcourue d(t)", value: `${fmt(d)} m` }]} />
      <Effect>
        {m !== D.m || k !== D.k ? <Tx t={`Avec $m=${fmt(m)}$ et $k=${fmt(k)}$ : $v_\\infty=${fmt(vinf)}$ m/s et on atteint 95 % de cette valeur après environ ${fmt(3 * tau)} s.`} /> : "Modifiez m ou k : la vitesse limite est proportionnelle à m/k, et le temps caractéristique m/k règle la rapidité."}
      </Effect>
      {tau * 3 > TMAX && <Callout kind="note">Avec ces valeurs, la vitesse limite n'est pas encore atteinte à t = 60 s : le temps caractéristique m/k est grand.</Callout>}
    </div>
  );
}

/* ================================================================== */
/* Activité 2 — Effet Joule                                            */
/* ================================================================== */
export function JouleSim() {
  const D = { P: 20, K: 0.5, c: 40, amb: 20, th0: 25, useUR: false, U: 12, R: 6 };
  const [P0, setP] = useState(D.P);
  const [K, setK] = useState(D.K);
  const [c, setC] = useState(D.c);
  const [amb, setAmb] = useState(D.amb);
  const [th0, setTh0] = useState(D.th0);
  const [useUR, setUseUR] = useState(D.useUR);
  const [U, setU] = useState(D.U);
  const [R, setR] = useState(D.R);
  const P = useUR ? powerFromUR(U, R) : P0;
  const Tmax = Math.max(20, Math.min(2000, Math.ceil((5 * c) / K / 20) * 20));
  const player = useTimePlayer(Tmax, 20);
  const t = Math.min(player.t, Tmax);
  const th = (s: number) => jouleTemperature(s, P, K, c, amb, th0);
  const eq = jouleEquilibrium(P, K, amb);
  const now = th(t);
  const loss = K * (now - amb);
  const tau = c / K;
  const col = heat(now, 0, 150);
  const coil = "M20 60 H50 " + Array.from({ length: 8 }, (_, i) => `l12 ${i % 2 ? 22 : -22}`).join(" ") + " H300 ";
  return (
    <div className="space-y-4">
      <Controls onReset={() => { setP(D.P); setK(D.K); setC(D.c); setAmb(D.amb); setTh0(D.th0); setUseUR(D.useUR); setU(D.U); setR(D.R); player.stop(); player.setT(0); }}>
        {!useUR && <Slider label={<><M t="P" /> puissance</>} unit="W" value={P0} min={0} max={100} step={1} onChange={setP} />}
        {useUR && <Slider label={<><M t="U" /> tension</>} unit="V" value={U} min={1} max={30} step={0.5} onChange={setU} />}
        {useUR && <Slider label={<><M t="R" /> résistance</>} unit="Ω" value={R} min={1} max={50} step={0.5} onChange={setR} hint={`P = U²/R = ${fmt(P)} W`} />}
        <Slider label={<><M t="K" /> coefficient de pertes</>} unit="W/°C" value={K} min={0.1} max={2} step={0.05} onChange={setK} />
        <Slider label={<><M t="c" /> capacité thermique</>} unit="J/°C" value={c} min={10} max={200} step={5} onChange={setC} />
        <Slider label={<><M t="\theta_{amb}" /> ambiante</>} unit="°C" value={amb} min={0} max={40} step={1} onChange={setAmb} />
        <Slider label={<><M t="\theta_0" /> initiale</>} unit="°C" value={th0} min={0} max={150} step={1} onChange={setTh0} />
        <Slider label="Temps écoulé t" unit="s" value={t} min={0} max={Tmax} step={Tmax / 200} onChange={(x) => { player.stop(); player.setT(x); }} />
        <div className="space-y-2">
          <PlayButton player={player} />
          <Chk label={<>Calculer <M t="P=U^2/R" /> à partir de U et R</>} checked={useUR} onChange={setUseUR} />
        </div>
      </Controls>
      <div className="grid gap-4 md:grid-cols-[minmax(0,320px)_1fr]">
        <figure className="m-0 rounded-lg border border-slate-200 bg-white p-2">
          <svg viewBox="0 0 320 150" className="w-full" role="img" aria-label={`Fil chauffant à ${fmt(now)} degrés Celsius`}>
            <path d={coil} fill="none" stroke={col} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
            <text x="12" y="30" fontSize="12" fill="#334155">⚡ P = {fmt(P)} W</text>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} opacity={clamp(loss / Math.max(P, 1e-6), 0.1, 1)}>
                <path d={`M${90 + i * 55} 55 v-22 m-5 7 l5 -7 l5 7`} stroke="#b45309" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              </g>
            ))}
            <text x="160" y="22" fontSize="11" textAnchor="middle" fill="#b45309">pertes {fmt(loss)} W</text>
            <rect x="20" y="108" width="280" height="12" rx="6" fill="#e2e8f0" />
            <rect x="20" y="108" width={280 * clamp(now / 150, 0, 1)} height="12" rx="6" fill={col} />
            <line x1={20 + 280 * clamp(eq / 150, 0, 1)} x2={20 + 280 * clamp(eq / 150, 0, 1)} y1="102" y2="126" stroke={COLORS.orange} strokeWidth="2.5" />
            <text x="20" y="143" fontSize="11" fill="#334155">0 °C</text>
            <text x="300" y="143" fontSize="11" textAnchor="end" fill="#334155">150 °C</text>
            <text x="160" y="143" fontSize="11" textAnchor="middle" fontWeight="700" fill="#0f172a">θ = {fmt(now)} °C (trait orange : θeq)</text>
          </svg>
        </figure>
        <Plot
          series={[{ id: "th", label: "θ(t) exacte", color: COLORS.blue, pts: sample(th, 0, Tmax, 240) }]}
          hlines={[{ y: eq, color: COLORS.orange, label: `θeq = ${fmt(eq)} °C` }, { y: amb, color: COLORS.green, label: `θamb = ${fmt(amb)} °C` }]}
          markers={[{ x: t, y: now, color: COLORS.rose }]}
          xDomain={[0, Tmax]}
          xLabel="temps t (s)"
          yLabel="température θ (°C)"
          title="Température du fil en fonction du temps"
          height={320}
        />
      </div>
      <Readout items={[{ label: "puissance P", value: `${fmt(P)} W` }, { label: <>θeq = θamb + P/K</>, value: `${fmt(eq)} °C` }, { label: "θ(t)", value: `${fmt(now)} °C` }, { label: <>τ = c/K</>, value: `${fmt(tau)} s` }, { label: "≈ 95 % de l'écart après 3τ", value: `${fmt(3 * tau)} s` }, { label: "pertes K(θ − θamb)", value: `${fmt(loss)} W` }]} />
      <Effect>
        <Tx t={`Bilan de puissance : reçue $P=${fmt(P)}$ W, perdue ${fmt(loss)} W. ${Math.abs(P - loss) < 0.02 * Math.max(P, 1) ? "Les deux sont égales : équilibre." : P > loss ? "La puissance reçue dépasse les pertes : θ augmente." : "Les pertes dépassent la puissance reçue : θ diminue."}`} />
      </Effect>
    </div>
  );
}

/* ================================================================== */
/* Activité 5 — Radioactivité                                          */
/* ================================================================== */
function Estimate() {
  const [vals, setVals] = useState(["", "", ""]);
  const [checked, setChecked] = useState(false);
  const truth = [50, 25, 12.5];
  const parse = (s: string) => parseFloat(s.replace(",", "."));
  return (
    <div className="rounded-xl border border-slate-300 bg-white p-4">
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-indigo-800">À vous d'estimer avant de regarder la courbe</p>
      <p className="mb-2 text-sm">Quel pourcentage de la quantité initiale reste-t-il après…</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((n, i) => {
          const ok = checked && Math.abs(parse(vals[i]) - truth[i]) <= 0.6;
          return (
            <label key={n} className="text-sm">
              {n} demi-vie{n > 1 ? "s" : ""} (%)
              <input
                inputMode="decimal"
                value={vals[i]}
                onChange={(e) => { const c = [...vals]; c[i] = e.target.value; setVals(c); setChecked(false); }}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-2 py-1.5"
                aria-describedby={`est${i}`}
              />
              {checked && <span id={`est${i}`} className={ok ? "text-emerald-800" : "text-rose-800"}>{ok ? "✔ correct" : `✘ réponse : ${String(truth[i]).replace(".", ",")} %`}</span>}
            </label>
          );
        })}
      </div>
      <Btn className="mt-3" onClick={() => setChecked(true)}>Vérifier</Btn>
    </div>
  );
}

export function DecaySim() {
  const D = { N0: 100, lam: 0.1, lam2: 0.25, cmp: true, mode: "lambda" as "lambda" | "half" };
  const [N0, setN0] = useState(D.N0);
  const [lam, setLam] = useState(D.lam);
  const [lam2, setLam2] = useState(D.lam2);
  const [cmp, setCmp] = useState(D.cmp);
  const [mode, setMode] = useState<"lambda" | "half">(D.mode);
  const T = halfLife(lam);
  const Tslow = cmp ? Math.max(T, halfLife(lam2)) : T;
  const Tmax = Math.max(5, Math.ceil(6 * Tslow));
  const player = useTimePlayer(Tmax, 16);
  const t = Math.min(player.t, Tmax);
  const N = decayN(t, N0, lam);
  const frac = N / N0;
  const left = Math.round(frac * 100);
  const ks = [1, 2, 3].filter((k) => k * T <= Tmax);
  const series: Series[] = [
    { id: "N1", label: `N(t), λ = ${fmt(lam)} Ma⁻¹`, color: COLORS.blue, pts: sample((s) => decayN(s, N0, lam), 0, Tmax, 240) },
    ...(cmp ? [{ id: "N2", label: `N(t), λ₂ = ${fmt(lam2)} Ma⁻¹ (comparaison)`, color: COLORS.violet, dashed: true, pts: sample((s) => decayN(s, N0, lam2), 0, Tmax, 240) }] : []),
  ];
  return (
    <div className="space-y-4">
      <Estimate />
      <Controls onReset={() => { setN0(D.N0); setLam(D.lam); setLam2(D.lam2); setCmp(D.cmp); setMode(D.mode); player.stop(); player.setT(0); }}>
        <Slider label={<><M t="N_0" /> quantité initiale</>} unit="u.a." value={N0} min={10} max={1000} step={10} onChange={setN0} />
        <div>
          <fieldset className="mb-1 flex gap-4 text-sm">
            <legend className="sr-only">Paramétrer par</legend>
            <label className="flex items-center gap-1.5"><input type="radio" checked={mode === "lambda"} onChange={() => setMode("lambda")} className="accent-indigo-700" /> constante λ</label>
            <label className="flex items-center gap-1.5"><input type="radio" checked={mode === "half"} onChange={() => setMode("half")} className="accent-indigo-700" /> demi-vie T½</label>
          </fieldset>
          {mode === "lambda" ? (
            <Slider label={<M t="\lambda" />} unit="Ma⁻¹" value={lam} min={0.01} max={1} step={0.01} onChange={setLam} hint={`T½ = ${fmt(T)} Ma`} />
          ) : (
            <Slider label={<M t="T_{1/2}" />} unit="Ma" value={Number(T.toFixed(2))} min={0.7} max={69} step={0.1} onChange={(x) => setLam(lambdaFromHalfLife(x))} hint={`λ = ${fmt(lam)} Ma⁻¹`} />
          )}
        </div>
        <Slider label="Temps écoulé t" unit="Ma" value={t} min={0} max={Tmax} step={Tmax / 200} onChange={(x) => { player.stop(); player.setT(x); }} />
        <PlayButton player={player} />
        <Chk label="Comparer avec un 2ᵉ isotope" checked={cmp} onChange={setCmp} />
        {cmp && <Slider label={<M t="\lambda_2" />} unit="Ma⁻¹" value={lam2} min={0.01} max={1} step={0.01} onChange={setLam2} hint={`T½ = ${fmt(halfLife(lam2))} Ma`} />}
      </Controls>
      <div className="grid gap-4 md:grid-cols-[minmax(0,230px)_1fr]">
        <figure className="m-0">
          <svg viewBox="0 0 220 230" className="w-full max-w-[260px] rounded-lg border border-slate-200 bg-slate-900" role="img" aria-label={`Météorite : ${left} noyaux radioactifs restants sur 100 représentés`}>
            <path d="M30 70 Q40 20 100 18 Q170 12 196 60 Q214 110 188 160 Q160 212 100 208 Q40 206 22 150 Q12 100 30 70Z" fill="#57534e" stroke="#a8a29e" strokeWidth="2" />
            {Array.from({ length: 100 }, (_, i) => {
              const cx = 52 + (i % 10) * 14.5;
              const cy = 46 + Math.floor(i / 10) * 14.5;
              const alive = i < left;
              return <circle key={i} cx={cx} cy={cy} r="4.6" fill={alive ? "#fde047" : "none"} stroke={alive ? "#fde047" : "#d6d3d1"} strokeWidth="1" strokeDasharray={alive ? undefined : "1.5 2"} />;
            })}
            <text x="110" y="222" fontSize="11" textAnchor="middle" fill="#fff">● noyaux restants : {left} % (○ désintégrés)</text>
          </svg>
        </figure>
        <Plot
          series={series}
          vlines={[{ x: t, label: "t choisi", color: COLORS.slate }]}
          markers={[
            { x: t, y: N, color: COLORS.rose, label: `N = ${fmt(N)}` },
            ...ks.map((k) => ({ x: k * T, y: N0 / 2 ** k, color: COLORS.orange, label: `${k === 1 ? "" : k}T½ → N0/${2 ** k}` })),
          ]}
          xDomain={[0, Tmax]}
          yDomain={[0, N0 * 1.05]}
          xLabel="temps t (Ma)"
          yLabel="quantité restante N (u.a.)"
          title="Décroissance radioactive"
          height={320}
        />
      </div>
      <Readout items={[{ label: <>T½ = ln2/λ</>, value: `${fmt(T)} Ma` }, { label: "N(t)", value: `${fmt(N)} u.a.` }, { label: "fraction restante", value: `${fmt(100 * frac)} %` }, { label: "nombre de demi-vies écoulées", value: fmt(t / T) }, { label: <>N(T½) = N₀/2</>, value: fmt(decayN(T, N0, lam)) }, { label: "2ᵉ isotope : T½", value: cmp ? `${fmt(halfLife(lam2))} Ma` : "—" }]} />
    </div>
  );
}

/* ================================================================== */
/* Activité 6 — Réponse thermique d'une planète                        */
/* ================================================================== */
export function PlanetSim() {
  const D = { T0: 10, Teq: 15, r: 0.2 };
  const [T0, setT0] = useState(D.T0);
  const [Teq, setTeq] = useState(D.Teq);
  const [r, setR] = useState(D.r);
  const Tmax = Math.max(10, Math.ceil(5 / r / 5) * 5);
  const player = useTimePlayer(Tmax, 16);
  const t = Math.min(player.t, Tmax);
  const T = (s: number) => planetTemperature(s, T0, Teq, r);
  const now = T(t);
  const rate = r * (Teq - now);
  const state = Math.abs(rate) < 0.01 ? "≈ équilibre" : rate > 0 ? "↑ réchauffement" : "↓ refroidissement";
  const col = heat(now, -30, 50);
  return (
    <div className="space-y-4">
      <Controls onReset={() => { setT0(D.T0); setTeq(D.Teq); setR(D.r); player.stop(); player.setT(0); }}>
        <Slider label={<><M t="T_0" /> initiale</>} unit="°C" value={T0} min={-30} max={50} step={1} onChange={setT0} />
        <Slider label={<><M t="T_{eq}" /> d'équilibre</>} unit="°C" value={Teq} min={-30} max={50} step={1} onChange={setTeq} />
        <Slider label={<><M t="r" /> taux de réponse</>} unit="an⁻¹" value={r} min={0.02} max={1} step={0.01} onChange={setR} />
        <Slider label="Temps écoulé t" unit="ans" value={t} min={0} max={Tmax} step={Tmax / 200} onChange={(x) => { player.stop(); player.setT(x); }} />
        <PlayButton player={player} />
      </Controls>
      <div className="grid gap-4 md:grid-cols-[minmax(0,230px)_1fr]">
        <figure className="m-0 rounded-lg border border-slate-200 bg-slate-900 p-2">
          <svg viewBox="0 0 220 230" className="w-full" role="img" aria-label={`Planète à ${fmt(now)} degrés, ${state}`}>
            <circle cx="95" cy="100" r="70" fill={col} stroke="#e2e8f0" strokeWidth="2" />
            <ellipse cx="75" cy="80" rx="22" ry="12" fill="#fff" opacity="0.18" />
            <text x="95" y="106" fontSize="22" fontWeight="700" textAnchor="middle" fill="#fff" stroke="#0f172a" strokeWidth="4" paintOrder="stroke">{fmt(now)} °C</text>
            <rect x="188" y="30" width="14" height="150" rx="7" fill="#e2e8f0" />
            <rect x="188" y={30 + 150 * (1 - clamp((now + 30) / 80, 0, 1))} width="14" height={150 * clamp((now + 30) / 80, 0, 1)} rx="7" fill={col} />
            <line x1="182" x2="208" y1={30 + 150 * (1 - clamp((Teq + 30) / 80, 0, 1))} y2={30 + 150 * (1 - clamp((Teq + 30) / 80, 0, 1))} stroke={COLORS.orange} strokeWidth="3" />
            <text x="195" y="196" fontSize="9" textAnchor="middle" fill="#cbd5e1">−30</text>
            <text x="195" y="24" fontSize="9" textAnchor="middle" fill="#cbd5e1">50</text>
            <text x="110" y="205" fontSize="14" fontWeight="700" textAnchor="middle" fill="#fff">{state}</text>
            <text x="110" y="222" fontSize="10" textAnchor="middle" fill="#cbd5e1">trait orange : Teq</text>
          </svg>
        </figure>
        <Plot
          series={[{ id: "T", label: "T(t) exacte", color: COLORS.blue, pts: sample(T, 0, Tmax, 240) }]}
          hlines={[{ y: Teq, color: COLORS.orange, label: `Teq = ${fmt(Teq)} °C` }, { y: T0, color: COLORS.slate, label: `T0 = ${fmt(T0)} °C` }]}
          markers={[{ x: t, y: now, color: COLORS.rose }]}
          xDomain={[0, Tmax]}
          xLabel="temps t (ans)"
          yLabel="température T (°C)"
          title="Température de surface en fonction du temps"
          height={320}
        />
      </div>
      <Readout items={[{ label: "T(t)", value: `${fmt(now)} °C` }, { label: "T′(t) = r(Teq − T)", value: `${fmt(rate)} °C/an` }, { label: "écart restant Teq − T", value: `${fmt(Teq - now)} °C` }, { label: <>τ = 1/r</>, value: `${fmt(1 / r)} ans` }, { label: "≈ 95 % de l'écart après 3τ", value: `${fmt(3 / r)} ans` }, { label: "Équation y′ = ay + b", value: `a = ${fmt(-r)} ; b = ${fmt(r * Teq)}` }]} />
      <Effect>
        <Tx t={`$T'=-rT+rT_{eq}$ : $a=${fmt(-r)}$, $b=${fmt(r * Teq)}$, équilibre $-b/a=${fmt(Teq)}$ °C. ${T0 < Teq ? "Départ en dessous de l'équilibre : réchauffement." : T0 > Teq ? "Départ au-dessus de l'équilibre : refroidissement." : "Départ à l'équilibre : rien ne change."}`} />
      </Effect>
    </div>
  );
}

/* ================================================================== */
/* Activité 7 — Lumière et poussière                                   */
/* ================================================================== */
const DUST = Array.from({ length: 70 }, (_, i) => [((i * 37) % 100) / 100, ((i * 53 + 17) % 100) / 100] as const);

function Strip({ kappa, x, I0, y, label, color }: { kappa: number; x: number; I0: number; y: number; label: string; color: string }) {
  const XM = 10;
  const w = (x / XM) * 270;
  const frac = intensity(x, I0, kappa) / I0;
  const n = Math.min(70, Math.round(kappa * 30));
  const gid = `g${label.replace(/\W/g, "")}`;
  return (
    <g transform={`translate(0 ${y})`}>
      <defs>
        <linearGradient id={gid} x1="0" x2="1">
          <stop offset="0" stopColor="#fde047" stopOpacity="1" />
          <stop offset="1" stopColor="#fde047" stopOpacity={frac} />
        </linearGradient>
      </defs>
      <rect x="60" y="8" width="270" height="44" fill="#78716c" opacity="0.12" stroke="#a8a29e" strokeDasharray="4 3" />
      <rect x="58" y="24" width="12" height="12" fill="#fde047" />
      <rect x="70" y="24" width={w} height="12" fill={`url(#${gid})`} />
      <rect x={70 + w} y="24" width={Math.max(0, 330 - 70 - w)} height="12" fill="#fde047" opacity={frac} />
      <rect x="330" y="24" width="50" height="12" fill="#fde047" opacity={frac} />
      {DUST.slice(0, n).map(([a, b], i) => <circle key={i} cx={64 + a * 262} cy={11 + b * 38} r="1.7" fill="#57534e" opacity="0.8" />)}
      <line x1={70 + w} x2={70 + w} y1="4" y2="56" stroke={color} strokeWidth="2.5" />
      <text x="62" y="6" fontSize="10" fill="#334155">{label} — κ = {fmt(kappa)} pc⁻¹</text>
      <text x="384" y="34" fontSize="11" fontWeight="700" fill="#0f172a">I = {fmt(intensity(x, I0, kappa))}</text>
    </g>
  );
}

export function DustSim() {
  const D = { I0: 100, k1: 0.5, k2: 1.5, cmp: true };
  const [I0, setI0] = useState(D.I0);
  const [k1, setK1] = useState(D.k1);
  const [k2, setK2] = useState(D.k2);
  const [cmp, setCmp] = useState(D.cmp);
  const XM = 10;
  const player = useTimePlayer(XM, 12);
  const x = Math.min(player.t, XM);
  return (
    <div className="space-y-4">
      <Controls onReset={() => { setI0(D.I0); setK1(D.k1); setK2(D.k2); setCmp(D.cmp); player.stop(); player.setT(0); }}>
        <Slider label={<><M t="I_0" /> intensité initiale</>} unit="u.a." value={I0} min={10} max={1000} step={10} onChange={setI0} />
        <Slider label={<><M t="\kappa" /> milieu 1</>} unit="pc⁻¹" value={k1} min={0.05} max={3} step={0.05} onChange={setK1} />
        <Slider label="Distance traversée x" unit="pc" value={x} min={0} max={XM} step={0.1} onChange={(v) => { player.stop(); player.setT(v); }} />
        <PlayButton player={player} />
        <Chk label="Comparer avec un 2ᵉ milieu" checked={cmp} onChange={setCmp} />
        {cmp && <Slider label={<><M t="\kappa_2" /> milieu 2</>} unit="pc⁻¹" value={k2} min={0.05} max={3} step={0.05} onChange={setK2} />}
      </Controls>
      <figure className="m-0 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-2">
        <svg viewBox="0 0 470 150" className="mx-auto w-full min-w-[440px]" role="img" aria-label={`Lumière d'une étoile traversant ${fmt(x)} parsecs de poussière : intensité restante ${fmt(intensity(x, I0, k1))} sur ${fmt(I0)}.`}>
          <circle cx="30" cy={cmp ? 78 : 40} r="13" fill="#fde047" />
          <text x="30" y={cmp ? 108 : 70} fontSize="10" textAnchor="middle" fill="#fff">étoile</text>
          <rect x="0" y="0" width="470" height="150" fill="none" />
          <g fill="#e2e8f0">
            <Strip kappa={k1} x={x} I0={I0} y={cmp ? 4 : 10} label="Milieu 1" color="#38bdf8" />
            {cmp && <Strip kappa={k2} x={x} I0={I0} y={80} label="Milieu 2" color="#f472b6" />}
          </g>
        </svg>
        <figcaption className="px-1 text-center text-xs text-slate-300">Le trait vertical marque la distance x parcourue dans le nuage ; l'opacité du faisceau représente l'intensité restante.</figcaption>
      </figure>
      <Plot
        series={[
          { id: "i1", label: `I(x), κ = ${fmt(k1)} pc⁻¹`, color: COLORS.blue, pts: sample((s) => intensity(s, I0, k1), 0, XM, 240) },
          ...(cmp ? [{ id: "i2", label: `I(x), κ₂ = ${fmt(k2)} pc⁻¹`, color: COLORS.violet, dashed: true, pts: sample((s) => intensity(s, I0, k2), 0, XM, 240) }] : []),
        ]}
        hlines={[{ y: I0 / 2, color: COLORS.orange, label: "I₀/2" }]}
        vlines={[{ x: halfDistance(k1), label: `x½ (milieu 1) = ${fmt(halfDistance(k1))} pc`, color: COLORS.blue }, ...(cmp ? [{ x: halfDistance(k2), label: `x½ (milieu 2) = ${fmt(halfDistance(k2))} pc`, color: COLORS.violet }] : [])]}
        markers={[{ x, y: intensity(x, I0, k1), color: COLORS.rose }]}
        xDomain={[0, XM]}
        yDomain={[0, I0 * 1.05]}
        xLabel="distance x dans le nuage (pc)"
        yLabel="intensité I (u.a.)"
        title="Intensité lumineuse en fonction de la distance"
        height={320}
      />
      <Readout items={[{ label: "I(x), milieu 1", value: `${fmt(intensity(x, I0, k1))} u.a.` }, { label: "fraction restante (1)", value: `${fmt((100 * intensity(x, I0, k1)) / I0)} %` }, { label: <>x½ = ln2/κ (1)</>, value: `${fmt(halfDistance(k1))} pc` }, { label: "I(x), milieu 2", value: cmp ? `${fmt(intensity(x, I0, k2))} u.a.` : "—" }, { label: "fraction restante (2)", value: cmp ? `${fmt((100 * intensity(x, I0, k2)) / I0)} %` : "—" }, { label: <>x½ (2)</>, value: cmp ? `${fmt(halfDistance(k2))} pc` : "—" }]} />
    </div>
  );
}
