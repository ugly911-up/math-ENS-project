// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import App from "./App";
import { lessons } from "./content/lessons";
import { activities } from "./content/activityData";

beforeAll(() => {
  (globalThis as any).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.matchMedia = window.matchMedia || ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false, onchange: null }) as any);
  window.scrollTo = (() => {}) as any;
});
afterEach(cleanup);

const routes = ["/", "/learn", "/lab", "/practice", "/teacher", ...lessons.map((l) => `/learn/${l.id}`), ...activities.map((a) => `/lab/${a.id}`)];

describe("Rendu de toutes les pages (smoke test)", () => {
  for (const r of routes) {
    it(`page ${r} : aucune erreur, aucune formule KaTeX invalide`, () => {
      window.location.hash = r;
      const { container } = render(<App />);
      expect(container.querySelector("h1")).not.toBeNull();
      const bad = container.querySelectorAll(".katex-error");
      expect(Array.from(bad).map((b) => b.getAttribute("title") ?? b.textContent)).toEqual([]);
      expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
    });
  }
});

import { execFileSync } from "node:child_process";
import { checkPythonSafety } from "./lib/python";
import { ExercisesSheet, Worksheet } from "./pages/Worksheet";

describe("Fiches imprimables", () => {
  it("les 7 fiches (élève et corrigé) et les exercices se rendent sans formule invalide", () => {
    for (const a of activities) {
      for (const key of [false, true]) {
        const { container, unmount } = render(<Worksheet id={a.id} withKey={key} />);
        expect(container.querySelectorAll(".katex-error")).toHaveLength(0);
        expect(container.textContent).toContain(a.title);
        unmount();
      }
    }
    const { container } = render(<ExercisesSheet />);
    expect(container.querySelectorAll(".katex-error")).toHaveLength(0);
  });
});

describe("Code Python affiché", () => {
  for (const id of ["3", "4"]) {
    it(`activité ${id} : le code est accepté par le garde-fou et s'exécute réellement avec python3`, () => {
      window.location.hash = `/lab/${id}`;
      const { container } = render(<App />);
      const code = container.querySelector("pre[aria-label='Code Python'] code")!.textContent!;
      expect(checkPythonSafety(code)).toBeNull();
      const out = execFileSync("python3", ["-c", code], { encoding: "utf8" }).trim();
      const j = JSON.parse(out);
      if (id === "3") {
        expect(j.map((r: any) => r.euler)).toEqual([1, 1.25, 1.5625, 1.953125, 2.44140625]);
      } else {
        expect(j.rows.length).toBe(121);
        expect(Math.abs(j.slope - j.slope_exact)).toBeLessThan(1e-4);
      }
    });
  }
  it("le garde-fou refuse les codes dangereux", () => {
    for (const bad of ["import os", "open('x')", "import sys", "exec('1')", "x = __import__('os')", "while True: pass\nimport subprocess", "print(10**9999)", "import js"]) {
      expect(checkPythonSafety(bad), bad).not.toBeNull();
    }
    expect(checkPythonSafety("import math, json\nprint(json.dumps([math.pi]))")).toBeNull();
  });
});

import { fireEvent } from "@testing-library/react";

describe("Robustesse : curseurs aux valeurs extrêmes", () => {
  for (const a of activities) {
    it(`activité ${a.id} : tous les curseurs à min puis max sans NaN ni erreur`, () => {
      window.location.hash = `/lab/${a.id}`;
      const { container } = render(<App />);
      const ranges = Array.from(container.querySelectorAll<HTMLInputElement>("input[type=range]"));
      expect(ranges.length).toBeGreaterThanOrEqual(2);
      for (const pick of ["min", "max", "min"] as const) {
        for (const r of ranges) fireEvent.change(r, { target: { value: r[pick] } });
        expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
        expect(container.querySelectorAll(".katex-error")).toHaveLength(0);
      }
    });
  }
  for (const l of lessons) {
    it(`leçon ${l.id} : curseurs extrêmes`, () => {
      window.location.hash = `/learn/${l.id}`;
      const { container } = render(<App />);
      const ranges = Array.from(container.querySelectorAll<HTMLInputElement>("input[type=range]"));
      for (const pick of ["min", "max"] as const) {
        for (const r of ranges) fireEvent.change(r, { target: { value: r[pick] } });
        expect(container.textContent).not.toMatch(/NaN|undefined|Infinity/);
        expect(container.querySelectorAll(".katex-error")).toHaveLength(0);
      }
    });
  }
});
