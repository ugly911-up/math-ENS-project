# Primitives & équations différentielles — Laboratoire interactif SM

Site éducatif interactif pour les élèves de **2ᵉ Bac Sciences Mathématiques (Maroc)** et leurs enseignants.
Deux chapitres — **Primitives** et **Équations différentielles** — présentés par : intuition → formulation → preuve/méthode → exercices → applications.

- 12 leçons (6 + 6), chacune avec explication, énoncé, exemple résolu, visualisation interactive, erreur fréquente, question rapide, navigation précédent/suivant et progression locale.
- 7 activités guidées (parachutiste, effet Joule, atelier Euler Python, visualiseur de primitives Python, radioactivité, réponse thermique planétaire, lumière et poussière).
- 21 exercices avec retour immédiat et explications.
- Espace enseignant : séquence, planificateur de séances, fiches élèves + corrigés imprimables, mode « classe peu équipée », mode projecteur.
- Aucun compte, aucune base de données, aucune clé d'API. Le code Python d'élève ne s'exécute **jamais** sur un serveur.

## Pile technique

React 19 + TypeScript + Vite 7 · Tailwind CSS 4 · KaTeX (formules) · graphiques SVG maison (`src/components/Plot.tsx`) · Pyodide chargé à la demande (Web Worker) · Vitest pour les tests.

## Installation et développement

```bash
npm install
npm run dev        # serveur de développement (http://localhost:5173)
```

## Tests

```bash
npx vitest run     # 70 tests : mathématiques, rendu de toutes les pages, code Python
```

- `src/lib/solvers.test.ts` : vérification mathématique indépendante de l'interface (voir `QA_CHECKLIST.md`).
- `src/smoke.test.tsx` : rend chaque page (accueil, 12 leçons, 7 activités, exercices, enseignant, fiches imprimables), vérifie l'absence de formule KaTeX invalide, de `NaN`/`Infinity`, teste les curseurs en valeurs extrêmes, et **exécute réellement avec `python3`** le code Python affiché dans les activités 3 et 4 (nécessite `python3` dans le PATH).

## Build et déploiement

```bash
npm run build      # produit dist/index.html (fichier unique, JS + CSS inclus) + sw.js, manifest, icône
npm run preview    # prévisualiser le build
```

Le résultat (`dist/`) est un site statique : déposez-le tel quel sur n'importe quel hébergement statique (GitHub Pages, Netlify, serveur d'établissement, clé USB). Le routage utilise le `#` de l'URL : aucune configuration de serveur n'est nécessaire, et le site fonctionne en sous-dossier.

### Hors-ligne (PWA)

`public/sw.js` met en cache les pages et ressources de même origine (stratégie « réseau d'abord, cache en secours »). Après une première visite via **http(s)**, le cours, les simulations JavaScript et les exercices fonctionnent sans connexion. Le service worker n'est pas enregistré en `file://`.

### Python dans le navigateur

Les activités 3 et 4 chargent **Pyodide** (WebAssembly) depuis `cdn.jsdelivr.net` **uniquement quand l'élève clique** sur « Charger Python » ou « Exécuter ». Sans connexion, le site affiche une **simulation JavaScript clairement étiquetée** (« le code Python n'a pas été exécuté ») — il ne prétend jamais avoir exécuté Python. Pour un usage 100 % hors-ligne de Python, hébergez Pyodide localement et modifiez `PYODIDE_BASE` dans `src/lib/python.ts`.

## Structure

```
src/lib/solvers.ts        solveurs et modèles mathématiques (sans UI) + solvers.test.ts
src/lib/python.ts         chargement Pyodide, Worker isolé, garde-fous, délai max
src/lib/store.ts          progression locale, réglages, routeur par hash, impression
src/components/           Math (KaTeX), Plot (SVG), ui (curseurs, encadrés, quiz), Widgets (leçons)
src/content/              lessons.tsx, activityData.ts, exercises.ts
src/activities/           Sims.tsx (5 simulations), PythonSims.tsx (2 projets Python)
src/pages/                Home, Learn, Lab, Practice, Teacher, Worksheet (impression)
public/                   sw.js, manifest.webmanifest, icon.svg
```

Voir aussi `IMPLEMENTATION_NOTES.md` et `QA_CHECKLIST.md`.
