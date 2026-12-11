# Liste de contrôle qualité

## A. Automatisé (`npx vitest run`) — tout doit passer

- [x] Chaque primitive de référence se dérive en f (n ∈ {−4…5}, hors n = −1).
- [x] n = −1 refusé pour x^n ; domaines de ln et 1/x (x > 0) appliqués ; x^n, n ≤ −2 : x ≠ 0.
- [x] (F + C)′ = f pour les 5 familles de l'activité 4.
- [x] (e^(x²+1))′ = 2x·e^(x²+1).
- [x] C déterminé par un point ; intégrale définie indépendante de C.
- [x] y′ = ay + b : solution, condition initiale, équilibre −b/a, cas a = 0 (y = bx + C).
- [x] Exemple : y′ = 0,5y − 4, y(0) = 12 → 4e^(x/2) + 8.
- [x] Euler (h = 0,25) : 1 ; 1,25 ; 1,5625 ; 1,953125 ; 2,44140625 ; l'erreur diminue avec h ; h ≤ 0 refusé.
- [x] Parachutiste : v(0) = 0, v → mg/k, v′ = g − (k/m)v.
- [x] Joule : cθ′ = P − K(θ − θamb), θ(0) = θ0, θeq = θamb + P/K, P = U²/R.
- [x] Radioactivité : N(T½) = N0/2, N′ = −λN. Thermique : T′ = r(Teq − T) ≡ −rT + rTeq. Lumière : I′ = −κI, x½ = ln2/κ.
- [x] Toutes les pages se rendent sans erreur, sans formule KaTeX invalide, sans NaN/Infinity.
- [x] Curseurs des 7 activités et 12 leçons aux valeurs min/max sans erreur.
- [x] Code Python des activités 3 et 4 accepté par le garde-fou et exécuté avec python3 (résultats exacts).
- [x] Fiches imprimables (élève/corrigé) et exercices rendus sans erreur.

## B. Manuel — à parcourir avant utilisation en classe

### Responsive (téléphone 360 px, tablette 768 px, portable 1280 px, projecteur 1024×768)
- [ ] Aucune barre de défilement horizontale de page (seuls tableaux et formules larges défilent localement).
- [ ] Les graphiques occupent la largeur disponible, textes d'axes lisibles ; les curseurs sont utilisables au doigt.
- [ ] Les 7 activités : contrôles → graphique → questions, sans chevauchement.
- [ ] Mode projecteur (Enseignant) : texte agrandi, tout reste lisible.

### Accessibilité
- [ ] Navigation entière au clavier (Tab / Maj+Tab), focus visible partout ; « Aller au contenu » fonctionne.
- [ ] Graphique focalisable : flèches ←/→ affichent les valeurs, Échap les masque.
- [ ] Boutons radio des quiz : résultat annoncé (zone `role="status"`).
- [ ] Contraste suffisant (texte slate-700 ou plus foncé sur fond clair).
- [ ] Avec « réduire les animations » activé dans le système : le bouton Lecture est désactivé, un message l'explique, le curseur de temps reste utilisable.
- [ ] Les animations se mettent en pause avec le bouton « Pause ».

### Mathématiques / pédagogie
- [ ] Les 12 leçons : intuition → énoncé → preuve/méthode → exemple → visualisation → erreur → quiz.
- [ ] A3 : le deuxième graphique montre bien que deux constantes différentes sur ]−∞,0[ et ]0,+∞[ sont possibles.
- [ ] A4 : choisir n = −1 affiche l'avertissement ; x₀ ≤ 0 pour ln/1/x affiche l'erreur de domaine.
- [ ] B4 : les valeurs a = 0 affichent la droite y = bx + C et aucun équilibre.
- [ ] B6 / activité 3 : h = 0,25 donne le tableau attendu ; h = 1 avec y′ = −2y montre l'instabilité.
- [ ] Les sept activités ont : question, phénomène, modèle, prédiction, contrôles, graphique/simulation, questions, indices, solution masquée, bilan, hypothèses, fiche imprimable.
- [ ] Les activités 5, 6, 7 sont bien étiquetées « application complémentaire ».
- [ ] Aucune mention d'un parcours PC ou de sujets d'examen.

### Python
- [ ] Avec connexion : « Charger Python » → « Exécuter » affiche « Résultats calculés par Python ».
- [ ] Sans connexion : message d'erreur + simulation JavaScript étiquetée comme telle.
- [ ] Modifier le code : `import os`, `open(...)`, `while True` suivi d'un import interdit → refusé/limité ; boucle trop longue → interrompue au bout de 8 s.

### Impression
- [ ] « Imprimer la fiche élève » : une activité par page A4, repère quadrillé, lignes de réponse.
- [ ] « Imprimer le corrigé » : tableau de valeurs rempli et solutions affichées.
- [ ] Le menu et les boutons n'apparaissent pas sur l'impression.

### Hors-ligne
- [ ] Après une visite en http(s), couper le réseau puis recharger : cours, simulations JS et exercices fonctionnent.
