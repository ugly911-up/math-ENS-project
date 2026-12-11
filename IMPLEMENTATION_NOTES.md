# Notes d'implémentation

## Fonctionnalités réalisées

**Navigation et parcours** — Accueil (titre demandé, introduction, 2 entrées de chapitre, entrée vers les 7 activités, parcours dérivées → primitives → équations différentielles → applications, progression), Cours, Laboratoire, Exercices, Espace enseignant. Routage par hash, lien d'évitement, focus visible, `aria-current`.

**Chapitre A — Primitives (6 leçons)** : A1 relation avec la dérivation et vérification ; A2 constante C et famille F+C (curseur C) ; A3 théorème des deux primitives (preuve H = F₂ − F₁, H′ = 0) et rôle de l'intervalle (exemple 1/x sur ℝ*) ; A4 tableau interactif des primitives avec domaines (n ≠ −1, ln sur ]0,+∞[) ; A5 composées (v′∘u)×u′ avec 2x·e^(x²+1) ; A6 primitive (fonction) vs intégrale définie (nombre), traitée brièvement.

**Chapitre B — Équations différentielles (6 leçons)** : B1 inconnue = fonction, champ de pentes ; B2 y′ = f(x) ; B3 y′ = ay (preuve par φ = y·e^(−ax)) ; B4 y′ = ay + b (y* = −b/a, z = y − y*, cas a = 0, exemple y′ = 0,5y − 4) ; B5 comparaison graphique (trois familles côte à côte) ; B6 Euler (pas de tangente, comparaison exact/numérique, effet de h, distinction avec les rectangles).

**7 activités** (même structure : question réelle, phénomène, modèle, prédiction, simulation, questions guidées avec indices progressifs et solution masquée, bilan, hypothèses/limites, fiche imprimable) :
1 parachutiste (points d'Euler optionnels) · 2 effet Joule (option P = U²/R) · 3 atelier Euler Python · 4 visualiseur de primitives Python · 5 radioactivité (+ estimation guidée, comparaison de deux isotopes) · 6 réponse thermique planétaire · 7 lumière/poussière (comparaison de deux milieux). Les activités 5, 6 et 7 sont étiquetées « application complémentaire — hors programme exigible ».

**Exercices** : 21 exercices (vérification de primitives, constante C, correspondance dérivée/primitive/graphe, y′ = ay et y′ = ay + b, équilibre, pas d'Euler à la main) avec indice, retour immédiat, explication et score local.

**Enseignant** : aperçu de séquence, planificateur de séances (durée de séance réglable, activités au choix), 7 fiches élèves + 7 corrigés + corrigé des exercices imprimables (CSS `print`), mode peu équipé (tableaux « version papier »), mode projecteur.

**Interaction** — Tous les curseurs mettent à jour les graphiques immédiatement ; boutons « Réinitialiser » ; saisie numérique validée et bornée ; lecture des valeurs au pointeur ou aux flèches ←/→ sur le graphique ; légendes ; axes avec unités ; courbes exactes (trait plein) distinguées des approximations (points/pointillés) ; animations lancées par l'utilisateur, pausables, désactivées sous `prefers-reduced-motion`.

**Sécurité de Python** — Exécution uniquement dans le navigateur (Pyodide dans un Web Worker, sans accès au DOM), délai maximal de 8 s (le Worker est détruit au-delà), vérification statique (imports limités à `math`/`json`, pas de fichiers/réseau/système/introspection, taille limitée, grands nombres refusés).

## Vérifications automatisées

70 tests Vitest : primitives de référence (dérivation numérique), domaines, composée, constante C, ODE (équation + condition initiale), équilibre −b/a, cas a = 0, Euler (1 ; 1,25 ; 1,5625 ; 1,953125 ; 2,44140625), diminution de l'erreur avec h, parachutiste, Joule, demi-vie N(T½) = N₀/2, réponse thermique, atténuation, validation des paramètres, rendu de chaque page, formules KaTeX, curseurs extrêmes, exécution réelle du code Python affiché avec `python3`.

## Limites connues

- **Pas de test visuel en navigateur réel** dans l'environnement de construction (pas de navigateur disponible) : la mise en page responsive a été conçue (SVG adaptatif, tableaux défilants, formules défilantes) et testée en jsdom, mais la liste manuelle `QA_CHECKLIST.md` doit être parcourue sur téléphone, tablette et projecteur.
- **Pyodide** est chargé depuis un CDN (≈ 10 Mo) ; sans réseau, le site affiche la simulation JavaScript étiquetée. L'usage hors-ligne de Python exige d'héberger Pyodide localement. La stratégie PWA ne met pas Pyodide en cache.
- Le fichier `dist/index.html` est volumineux (≈ 2 Mo) car JS, CSS et polices KaTeX sont incorporés en un seul fichier.
- Les dérivées affichées dans les widgets sont numériques (illustration) ; les preuves restent à écrire à la main.
- Les champs de pentes sont tracés sur des fenêtres fixes (valeurs trop grandes sortent du cadre).
- Les paramètres des activités 5, 6, 7 sont pédagogiques (unités Ma, ans, pc) et non réalistes.
- Le rendu d'impression n'a pas été inspecté dans un navigateur (structure vérifiée par tests de rendu).
- Les textes d'élèves (programme officiel exact) n'ont pas été fournis : la terminologie suit l'énoncé du projet.
