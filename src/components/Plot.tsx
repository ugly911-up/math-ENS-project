import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Pt } from "@/lib/solvers";

export const COLORS = {
  ink: "#0f172a",
  blue: "#1d4ed8",
  teal: "#0f766e",
  orange: "#c2410c",
  violet: "#6d28d9",
  rose: "#be123c",
  slate: "#64748b",
  green: "#15803d",
};

export interface Series {
  id: string;
  label: string;
  color: string;
  pts: Pt[];
  dashed?: boolean;
  width?: number;
  kind?: "line" | "dots" | "linedots";
  hidden?: boolean;
  noLegend?: boolean;
}
export interface HLine {
  y: number;
  label: string;
  color: string;
}
export interface VLine {
  x: number;
  label: string;
  color: string;
}
export interface Marker {
  x: number;
  y: number;
  label?: string;
  color: string;
}
export interface PlotProps {
  series: Series[];
  hlines?: HLine[];
  vlines?: VLine[];
  markers?: Marker[];
  /** segments [x1,y1,x2,y2] (champ de pentes / tangentes) */
  segments?: [number, number, number, number][];
  segColor?: string;
  shade?: { pts: Pt[]; color: string; label?: string };
  xDomain?: [number, number];
  yDomain?: [number, number];
  xLabel: string;
  yLabel: string;
  height?: number;
  title: string;
  readout?: boolean;
}

function niceStep(range: number, target: number) {
  const raw = range / target;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}
function ticks(a: number, b: number, target: number) {
  const s = niceStep(b - a, target);
  const out: number[] = [];
  for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) out.push(Math.abs(v) < s * 1e-9 ? 0 : +v.toPrecision(12));
  return out;
}
const tf = (v: number) => {
  const a = Math.abs(v);
  if (v === 0) return "0";
  if (a >= 1e5 || a < 1e-3) return v.toExponential(0).replace(".", ",");
  return String(+v.toPrecision(4)).replace(".", ",");
};
const rf = (v: number) => (Number.isFinite(v) ? String(+v.toPrecision(4)).replace(".", ",") : "—");

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth || 640);
    const ro = new ResizeObserver(() => setW(el.clientWidth || 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function Plot(props: PlotProps) {
  const { series, hlines = [], vlines = [], markers = [], segments = [], shade, xLabel, yLabel, title, readout = true } = props;
  const [wrap, width] = useWidth();
  const uid = useId().replace(/:/g, "");
  const [cursor, setCursor] = useState<number | null>(null);

  const H = Math.min(props.height ?? 340, Math.max(220, width * 0.78));
  const m = { l: 52, r: 14, t: 12, b: 42 };
  const W = Math.max(260, width);
  const pw = W - m.l - m.r;
  const ph = H - m.t - m.b;

  const visible = series.filter((s) => !s.hidden);

  const [x0, x1] = useMemo(() => {
    if (props.xDomain) return props.xDomain;
    let lo = Infinity,
      hi = -Infinity;
    visible.forEach((s) =>
      s.pts.forEach(([x]) => {
        lo = Math.min(lo, x);
        hi = Math.max(hi, x);
      })
    );
    return lo < hi ? ([lo, hi] as [number, number]) : ([0, 1] as [number, number]);
  }, [props.xDomain, visible]);

  const [y0, y1] = useMemo(() => {
    if (props.yDomain) return props.yDomain;
    let lo = Infinity,
      hi = -Infinity;
    const add = (y: number) => {
      if (Number.isFinite(y)) {
        lo = Math.min(lo, y);
        hi = Math.max(hi, y);
      }
    };
    visible.forEach((s) => s.pts.forEach(([, y]) => add(y)));
    hlines.forEach((h) => add(h.y));
    markers.forEach((k) => add(k.y));
    if (!(lo < hi)) {
      lo = (Number.isFinite(lo) ? lo : 0) - 1;
      hi = lo + 2;
    }
    const pad = (hi - lo) * 0.08;
    return [lo - pad, hi + pad] as [number, number];
  }, [props.yDomain, visible, hlines, markers]);

  const sx = (x: number) => m.l + ((x - x0) / (x1 - x0)) * pw;
  const sy = (y: number) => m.t + (1 - (y - y0) / (y1 - y0)) * ph;
  const cl = (v: number) => Math.max(-1e5, Math.min(1e5, v));

  const path = (pts: Pt[]) => {
    let d = "";
    let pen = false;
    for (const [x, y] of pts) {
      if (!Number.isFinite(y)) {
        pen = false;
        continue;
      }
      d += `${pen ? "L" : "M"}${sx(x).toFixed(1)},${cl(sy(y)).toFixed(1)}`;
      pen = true;
    }
    return d;
  };

  const xt = ticks(x0, x1, Math.max(3, Math.floor(pw / 80)));
  const yt = ticks(y0, y1, Math.max(3, Math.floor(ph / 50)));

  const cursorVals =
    cursor === null
      ? []
      : visible
          .filter((s) => (s.kind ?? "line") !== "dots")
          .map((s) => {
            let best: Pt | null = null;
            for (const p of s.pts) if (Number.isFinite(p[1]) && (best === null || Math.abs(p[0] - cursor) < Math.abs(best[0] - cursor))) best = p;
            return { s, p: best };
          })
          .filter((v) => v.p && Math.abs(v.p[0] - cursor) <= (x1 - x0) / 20);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    if (px < m.l || px > W - m.r) return setCursor(null);
    setCursor(x0 + ((px - m.l) / pw) * (x1 - x0));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = (x1 - x0) / 100;
    if (e.key === "ArrowRight") {
      setCursor((c) => Math.min(x1, (c ?? x0) + step));
      e.preventDefault();
    } else if (e.key === "ArrowLeft") {
      setCursor((c) => Math.max(x0, (c ?? x1) - step));
      e.preventDefault();
    } else if (e.key === "Escape") setCursor(null);
  };

  const legendItems = [
    ...series.map((s) => ({ key: s.id, color: s.color, label: s.label, dashed: s.dashed, dots: s.kind === "dots", hidden: s.hidden })),
    ...hlines.map((h, i) => ({ key: `h${i}`, color: h.color, label: h.label, dashed: true, dots: false, hidden: false })),
    ...vlines.map((v, i) => ({ key: `v${i}`, color: v.color, label: v.label, dashed: true, dots: false, hidden: false })),
  ].filter((l) => !l.hidden);
  const legendShown = legendItems.filter((l) => !series.find((s) => s.id === l.key)?.noLegend);

  return (
    <figure className="m-0 min-w-0">
      <div ref={wrap} className="w-full min-w-0 overflow-hidden">
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`${title}. Axe horizontal : ${xLabel}. Axe vertical : ${yLabel}. Flèches gauche/droite pour lire les valeurs.`}
          tabIndex={readout ? 0 : -1}
          onPointerMove={readout ? onMove : undefined}
          onPointerLeave={() => setCursor(null)}
          onKeyDown={readout ? onKey : undefined}
          onBlur={() => setCursor(null)}
          className="block max-w-full touch-pan-y rounded-lg bg-white outline-offset-2 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          <defs>
            <clipPath id={`c${uid}`}>
              <rect x={m.l} y={m.t} width={pw} height={ph} />
            </clipPath>
          </defs>
          {/* grille */}
          <g stroke="#e2e8f0" strokeWidth={1}>
            {xt.map((v) => (
              <line key={`gx${v}`} x1={sx(v)} x2={sx(v)} y1={m.t} y2={m.t + ph} />
            ))}
            {yt.map((v) => (
              <line key={`gy${v}`} x1={m.l} x2={m.l + pw} y1={sy(v)} y2={sy(v)} />
            ))}
          </g>
          {/* axes en 0 */}
          {y0 < 0 && y1 > 0 && <line x1={m.l} x2={m.l + pw} y1={sy(0)} y2={sy(0)} stroke="#475569" strokeWidth={1.3} />}
          {x0 < 0 && x1 > 0 && <line x1={sx(0)} x2={sx(0)} y1={m.t} y2={m.t + ph} stroke="#475569" strokeWidth={1.3} />}
          <rect x={m.l} y={m.t} width={pw} height={ph} fill="none" stroke="#94a3b8" />
          {/* graduations */}
          <g fontSize={11} fill="#334155">
            {xt.map((v) => (
              <text key={`tx${v}`} x={sx(v)} y={m.t + ph + 15} textAnchor="middle">
                {tf(v)}
              </text>
            ))}
            {yt.map((v) => (
              <text key={`ty${v}`} x={m.l - 6} y={sy(v) + 4} textAnchor="end">
                {tf(v)}
              </text>
            ))}
          </g>
          <text x={m.l + pw / 2} y={H - 6} fontSize={12} fill="#0f172a" textAnchor="middle" fontWeight={600}>
            {xLabel}
          </text>
          <text transform={`translate(13 ${m.t + ph / 2}) rotate(-90)`} fontSize={12} fill="#0f172a" textAnchor="middle" fontWeight={600}>
            {yLabel}
          </text>

          <g clipPath={`url(#c${uid})`}>
            {shade && <path d={path(shade.pts) + `L${sx(shade.pts[shade.pts.length - 1][0])},${sy(0)}L${sx(shade.pts[0][0])},${sy(0)}Z`} fill={shade.color} opacity={0.25} />}
            {segments.map((s, i) => (
              <line key={i} x1={sx(s[0])} y1={sy(s[1])} x2={sx(s[2])} y2={sy(s[3])} stroke={props.segColor ?? "#94a3b8"} strokeWidth={1.6} strokeLinecap="round" />
            ))}
            {hlines.map((h, i) => (
              <g key={`hl${i}`}>
                <line x1={m.l} x2={m.l + pw} y1={sy(h.y)} y2={sy(h.y)} stroke={h.color} strokeWidth={1.8} strokeDasharray="7 5" />
              </g>
            ))}
            {vlines.map((v, i) => (
              <line key={`vl${i}`} x1={sx(v.x)} x2={sx(v.x)} y1={m.t} y2={m.t + ph} stroke={v.color} strokeWidth={1.5} strokeDasharray="5 4" />
            ))}
            {visible.map((s) => {
              const kind = s.kind ?? "line";
              return (
                <g key={s.id}>
                  {kind !== "dots" && <path d={path(s.pts)} fill="none" stroke={s.color} strokeWidth={s.width ?? 2.4} strokeDasharray={s.dashed ? "6 4" : undefined} strokeLinejoin="round" />}
                  {kind !== "line" &&
                    s.pts.map(([x, y], i) => Number.isFinite(y) && <circle key={i} cx={sx(x)} cy={cl(sy(y))} r={3.6} fill={s.color} stroke="#fff" strokeWidth={1} />)}
                </g>
              );
            })}
            {markers.map((k, i) => (
              <g key={`mk${i}`}>
                <circle cx={sx(k.x)} cy={cl(sy(k.y))} r={5.5} fill={k.color} stroke="#fff" strokeWidth={2} />
                {k.label && (
                  <text x={sx(k.x) + 8} y={sy(k.y) - 8} fontSize={11} fill={k.color} fontWeight={600} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                    {k.label}
                  </text>
                )}
              </g>
            ))}
            {cursor !== null && <line x1={sx(cursor)} x2={sx(cursor)} y1={m.t} y2={m.t + ph} stroke="#0f172a" strokeWidth={1} strokeDasharray="2 3" />}
            {cursorVals.map(({ s, p }) => (
              <circle key={s.id} cx={sx(p![0])} cy={cl(sy(p![1]))} r={4.5} fill="none" stroke={s.color} strokeWidth={2} />
            ))}
          </g>
          {/* étiquettes des lignes horizontales */}
          {hlines.map((h, i) => {
            const yy = sy(h.y);
            return yy > m.t && yy < m.t + ph ? (
              <text key={`hlt${i}`} x={m.l + pw - 4} y={yy - 5} fontSize={11} textAnchor="end" fill={h.color} fontWeight={600} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                {h.label}
              </text>
            ) : null;
          })}
          {cursor !== null && cursorVals.length > 0 && (
            <g>
              <rect x={m.l + 6} y={m.t + 6} width={Math.min(pw - 12, 210)} height={18 + cursorVals.length * 15} rx={6} fill="#fff" stroke="#cbd5e1" opacity={0.95} />
              <text x={m.l + 12} y={m.t + 20} fontSize={11} fill="#0f172a" fontWeight={700}>
                {`${xLabel.split("(")[0].trim()} = ${rf(cursor)}`}
              </text>
              {cursorVals.map(({ s, p }, i) => (
                <text key={s.id} x={m.l + 12} y={m.t + 35 + i * 15} fontSize={11} fill={s.color}>
                  {`${s.label.length > 22 ? s.label.slice(0, 21) + "…" : s.label} : ${rf(p![1])}`}
                </text>
              ))}
            </g>
          )}
        </svg>
      </div>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-800">
        {legendShown.map((l) => (
          <span key={l.key} className="inline-flex items-center gap-1.5">
            <svg width="26" height="10" aria-hidden="true">
              {l.dots ? <circle cx="13" cy="5" r="3.6" fill={l.color} /> : <line x1="0" x2="26" y1="5" y2="5" stroke={l.color} strokeWidth="2.6" strokeDasharray={l.dashed ? "6 4" : undefined} />}
            </svg>
            {l.label}
          </span>
        ))}
        {shade?.label && (
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-5 opacity-40" style={{ background: shade.color }} />
            {shade.label}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
