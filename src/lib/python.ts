/**
 * Exécution de Python dans le NAVIGATEUR via Pyodide (WebAssembly), chargé à la demande.
 * - Le code s'exécute dans un Web Worker (pas d'accès au DOM) avec un délai maximal.
 * - Aucun code n'est jamais envoyé à un serveur.
 * - Si Pyodide n'est pas disponible (hors-ligne…), l'interface bascule sur une simulation JavaScript clairement étiquetée.
 */
import { useSyncExternalStore } from "react";

const PYODIDE_BASE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";

export type PyStatus = "idle" | "loading" | "ready" | "error";
let status: PyStatus = "idle";
let errorMsg = "";
const subs = new Set<() => void>();
const emit = () => {
  snapshot = { status, errorMsg };
  subs.forEach((f) => f());
};
let snapshot: { status: PyStatus; errorMsg: string } = { status: "idle", errorMsg: "" };

let worker: Worker | null = null;
let readyResolvers: { res: () => void; rej: (e: Error) => void }[] = [];
const pending = new Map<number, { res: (r: PyResult) => void; timer: ReturnType<typeof setTimeout> }>();
let counter = 0;

export interface PyResult {
  ok: boolean;
  out: string;
  error?: string;
}

const WORKER_SRC = `
importScripts('${PYODIDE_BASE}pyodide.js');
const pyP = loadPyodide({ indexURL: '${PYODIDE_BASE}' });
pyP.then(() => self.postMessage({ ready: true }), (e) => self.postMessage({ fatal: String(e) }));
self.onmessage = async (e) => {
  const { id, code } = e.data;
  try {
    const py = await pyP;
    const out = [];
    py.setStdout({ batched: (s) => out.push(s) });
    py.setStderr({ batched: (s) => out.push(s) });
    await py.runPythonAsync(code);
    self.postMessage({ id, ok: true, out: out.join('\\n') });
  } catch (err) {
    self.postMessage({ id, ok: false, out: '', error: String(err && err.message ? err.message : err) });
  }
};
`;

function fail(msg: string) {
  status = "error";
  errorMsg = msg;
  emit();
  readyResolvers.forEach((r) => r.rej(new Error(msg)));
  readyResolvers = [];
  worker?.terminate();
  worker = null;
}

export function loadPython(): Promise<void> {
  if (status === "ready") return Promise.resolve();
  return new Promise((res, rej) => {
    readyResolvers.push({ res, rej });
    if (status === "loading") return;
    status = "loading";
    errorMsg = "";
    emit();
    try {
      const blob = new Blob([WORKER_SRC], { type: "text/javascript" });
      worker = new Worker(URL.createObjectURL(blob));
    } catch (e) {
      return fail("Web Worker indisponible : " + String(e));
    }
    const timer = setTimeout(() => status === "loading" && fail("Délai dépassé pendant le chargement de Pyodide (connexion ?)."), 90000);
    worker.onerror = () => {
      clearTimeout(timer);
      fail("Impossible de charger Pyodide (hors-ligne ou réseau bloqué).");
    };
    worker.onmessage = (e) => {
      const d = e.data;
      if (d.ready) {
        clearTimeout(timer);
        status = "ready";
        emit();
        readyResolvers.forEach((r) => r.res());
        readyResolvers = [];
      } else if (d.fatal) {
        clearTimeout(timer);
        fail("Pyodide n'a pas pu démarrer : " + d.fatal);
      } else if (d.id !== undefined) {
        const p = pending.get(d.id);
        if (p) {
          clearTimeout(p.timer);
          pending.delete(d.id);
          p.res({ ok: d.ok, out: d.out, error: d.error });
        }
      }
    };
  });
}

/** Vérification statique (garde-fou en plus de l'isolation Worker). */
export function checkPythonSafety(code: string): string | null {
  if (code.length > 4000) return "Code trop long (4000 caractères maximum).";
  const imports = [...code.matchAll(/^\s*(?:import|from)\s+([\w.]+)/gm)].map((m) => m[1].split(".")[0]);
  const bad = imports.find((i) => !["math", "json"].includes(i));
  if (bad) return `Import interdit : « ${bad} ». Seuls math et json sont autorisés.`;
  const forbidden = /\b(open|exec|eval|compile|globals|locals|getattr|setattr|delattr|input|breakpoint|__\w+__|js|pyodide|os|sys|subprocess|socket)\b\s*[(.]|__/;
  if (forbidden.test(code)) return "Instruction non autorisée dans ce laboratoire (accès fichiers, réseau, système ou introspection).";
  if (/\d{7,}/.test(code) || /10\s*\*\*\s*\d{2,}/.test(code)) return "Nombre trop grand : le calcul serait trop long.";
  return null;
}

export async function runPython(code: string, timeoutMs = 8000): Promise<PyResult> {
  const unsafe = checkPythonSafety(code);
  if (unsafe) return { ok: false, out: "", error: unsafe };
  try {
    await loadPython();
  } catch (e) {
    return { ok: false, out: "", error: String((e as Error).message) };
  }
  return new Promise((res) => {
    const id = ++counter;
    const timer = setTimeout(() => {
      pending.delete(id);
      worker?.terminate();
      worker = null;
      status = "idle";
      emit();
      res({ ok: false, out: "", error: "Délai dépassé (8 s) : exécution interrompue. Vérifiez vos boucles." });
    }, timeoutMs);
    pending.set(id, { res, timer });
    worker!.postMessage({ id, code });
  });
}

export function usePython() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => snapshot
  );
}
