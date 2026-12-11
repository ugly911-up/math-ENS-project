import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

/* ---------------- Mini-stores persistés (localStorage, navigateur uniquement) ---------------- */
function createStore<T extends object>(key: string, initial: T) {
  let state: T = initial;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
    if (raw) state = { ...initial, ...JSON.parse(raw) };
  } catch {
    /* stockage indisponible : on garde la mémoire */
  }
  const subs = new Set<() => void>();
  return {
    get: () => state,
    set(patch: Partial<T> | ((s: T) => Partial<T>)) {
      state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) };
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch {
        /* ignore */
      }
      subs.forEach((f) => f());
    },
    subscribe(f: () => void) {
      subs.add(f);
      return () => subs.delete(f);
    },
  };
}

export interface Progress {
  lessons: Record<string, boolean>;
  quizzes: Record<string, boolean>;
  exercises: Record<string, "ok" | "ko">;
  activities: Record<string, boolean>;
}
const progressStore = createStore<Progress>("sm-lab-progress-v1", { lessons: {}, quizzes: {}, exercises: {}, activities: {} });

export function useProgress() {
  const p = useSyncExternalStore(progressStore.subscribe, progressStore.get);
  return {
    p,
    mark: (kind: keyof Progress, id: string, v: any = true) => progressStore.set((s) => ({ [kind]: { ...(s[kind] as object), [id]: v } }) as Partial<Progress>),
    unmark: (kind: keyof Progress, id: string) =>
      progressStore.set((s) => {
        const c = { ...(s[kind] as Record<string, unknown>) };
        delete c[id];
        return { [kind]: c } as Partial<Progress>;
      }),
    reset: () => progressStore.set({ lessons: {}, quizzes: {}, exercises: {}, activities: {} }),
  };
}

export interface Settings {
  projector: boolean;
  lowEquip: boolean;
}
const settingsStore = createStore<Settings>("sm-lab-settings-v1", { projector: false, lowEquip: false });
export function useSettings() {
  const s = useSyncExternalStore(settingsStore.subscribe, settingsStore.get);
  return { s, set: settingsStore.set };
}

/* ---------------- Routage par hash (fonctionne hors serveur et hors-ligne) ---------------- */
function currentPath() {
  const h = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
  return h || "/";
}
export function useRoute() {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    const h = () => {
      setPath(currentPath());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);
  return path.split("/").filter(Boolean);
}
export const navigate = (to: string) => {
  window.location.hash = to;
};

/* ---------------- Impression ---------------- */
export type PrintJob = { kind: "activity"; id: string; key: boolean } | { kind: "exercises" } | { kind: "all"; key: boolean } | null;
const printStore = createStore<{ job: PrintJob }>("sm-lab-print-tmp", { job: null });
// pas de persistance utile : on remet à zéro au chargement
printStore.set({ job: null });
export function usePrintJob() {
  return useSyncExternalStore(printStore.subscribe, printStore.get).job;
}
export function requestPrint(job: PrintJob) {
  printStore.set({ job });
  setTimeout(() => window.print(), 250);
}

/** Petit hook de reset : renvoie [état, setter, reset]. */
export function useResettable<T>(initial: T) {
  const [v, setV] = useState<T>(initial);
  const reset = useCallback(() => setV(initial), [initial]);
  return [v, setV, reset] as const;
}
