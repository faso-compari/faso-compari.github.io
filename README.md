# Faso ComPari-DomClaude

Calculateur gratuit et indépendant pour la course du jour du PMU'B.

- Le visiteur choisit ses jeux (tickets, champs et combinaisons, ou couplés) et saisit un montant. Le site propose quoi jouer, avec les chances et la perte moyenne.
- Il peut tester son propre ticket, champ ou sa combinaison : prix, chances, puis gain après la course. Il peut aussi saisir ses propres cotes et composer sa grille.
- Un robot met le site à jour tout seul : programme, partants, cotes, analyse, puis résultats.

Le site n'a aucun lien avec la LONAB, le PMU ni Anthropic, l'éditeur de Claude. Il ne prend aucune mise.

## Mettre le site en ligne

Compte environ dix minutes. Tout est gratuit, à condition que le dépôt soit public.

Les noms ci-dessous donnent l'adresse https://faso-compari.github.io/. Si `faso-compari` est déjà pris, choisis un autre nom et remplace-le partout.

### 1. Créer l'organisation

Elle évite de mettre ton nom dans l'adresse. Elle éloigne le site de ton nom sans l'effacer tout à fait : GitHub affiche qui lance une tâche.

1. Sur GitHub, clique sur ta photo, puis **Settings**, puis **Organizations**, puis **New organization**.
2. Choisis l'offre **Free**.
3. Nom : `faso-compari`. Adresse de contact : la tienne. Propriétaire : ton compte personnel.
4. Ne rends pas ton appartenance publique : dans **People**, ta ligne doit rester sur **Private**.

### 2. Créer le dépôt

1. Dans l'organisation, clique sur **New repository**.
2. Nom : `faso-compari.github.io`, exactement.
3. Coche **Public**. N'ajoute ni README ni licence : le dépôt doit être vide.
4. Clique sur **Create repository**.

### 3. Envoyer les fichiers

Dézippe le dossier, ouvre un terminal dedans, puis lance ces lignes une par une.

| Commande | Ce qu'elle fait |
|---|---|
| `git init -b main` | transforme le dossier en dépôt |
| `git config user.name "faso-compari"` | nom affiché dans l'historique de ce dépôt |
| `git config user.email "faso-compari@example.com"` | adresse affichée, fictive, pour ne pas donner la tienne |
| `git add .` | prépare tous les fichiers, y compris le dossier caché `.github` |
| `git commit -m "Premier envoi"` | les enregistre |
| `git remote add origin https://github.com/faso-compari/faso-compari.github.io.git` | indique où envoyer |
| `git push -u origin main` | envoie |

N'utilise pas le glisser-déposer du site GitHub : il ignore les dossiers cachés, donc le robot (`.github`) ne serait pas envoyé.

### 4. Activer le site

1. Dans le dépôt : **Settings**, puis **Pages**.
2. Sous **Build and deployment**, choisis **Source : GitHub Actions**.

### 5. Lancer le robot une première fois

1. Onglet **Actions**, puis **Robot** à gauche.
2. L'envoi a déjà lancé un passage. Il est rouge si le site n'était pas encore activé : c'est normal.
3. Clique sur **Run workflow**, puis encore **Run workflow**.
4. Après deux ou trois minutes, le passage est vert et le site est en ligne.

## Changer le nom du site

Le nom affiché se trouve à deux endroits de `site/index.html` : entre `<title>` et `</title>`, et dans la ligne `class="marque"`. L'adresse, elle, vient du nom de l'organisation.

## Le seul réglage à la main : la cagnotte exceptionnelle

- **Report de l'ordre.** Quand personne ne trouve l'ordre, la LONAB remet la somme en jeu un autre jour. Le robot lit le montant et la date sur la feuille de résultats : rien à faire.
- **Cagnotte annoncée dans le journal.** Elle est imprimée en image, le robot ne peut pas la lire. Ouvre `donnees/reglages.json` sur GitHub, clique sur le crayon et ajoute une ligne, en millions de francs :

```json
"2026-12-27": [50, 25]
```

Le premier nombre est la part de l'ordre, le second celle du désordre. Sans cette ligne, le site calcule sans cagnotte : les gains annoncés sont alors trop bas.

## Ce que fait le robot

| Moment (heure du Burkina Faso) | Travail |
|---|---|
| Toutes les 30 minutes environ, jour et nuit | lit le journal de la LONAB, trouve la course, relève les deux cotes du PMU (guichets et site internet), note l'argent des autres paris, refait l'analyse |
| Premier passage du jour | ajoute les courses de trot de la veille au niveau des chevaux et des drivers |
| Une heure et demie avant l'arrêt des jeux | passe de plus en plus souvent, jusqu'à 6 minutes avant l'arrêt |
| Trois heures avant l'arrêt des jeux | fige un jeu de chaque sorte, à 1 500 F environ : tickets, champ réduit, combinaison, couplés. Le bilan suit donc un joueur qui n'attend pas la dernière minute |
| Après la course | note ce qu'elles ont rendu, d'abord avec des gains estimés, puis avec la feuille de la LONAB |
| Deux heures après la course | prépare la course du lendemain, dès que son programme et ses cotes sont publiés |

GitHub ne lance presque aucun des départs programmés : le matin du 28 décembre 2026, aucun des 21 départs prévus n'a eu lieu. Chaque passage lance donc lui-même le suivant, jour et nuit, toutes les 30 minutes environ.

Si la LONAB ne répond pas, le robot prend la course principale du programme et déduit le pari du jour de la semaine. Le site le signale. Un jour sans course de la LONAB, il le dit et passe à la course suivante.

### Réglage conseillé : la pause

Sans ce réglage, une machine de GitHub reste occupée à attendre entre deux passages, jour et nuit. C'est gratuit, mais les conditions de GitHub demandent de ne pas charger ses machines pour rien : à la longue, il pourrait bloquer le robot. Avec ce réglage, GitHub attend sans occuper de machine.

1. Dans le dépôt : **Settings**, puis **Environments**, puis **pause** (ou **New environment**, nom : `pause`).
2. Coche **Wait timer**, écris `30`, puis clique sur **Save protection rules**.

### Arrêter le robot

Onglet **Actions**, puis **Robot** à gauche, puis le bouton **...** à droite, puis **Disable workflow**. Pour le remettre en marche : **Enable workflow**, puis **Run workflow**.

## En cas de problème

| Ce que tu vois | Ce qu'il faut faire |
|---|---|
| À l'envoi : « refusing to allow a Personal Access Token... without `workflow` scope » | ton jeton GitHub n'a pas le droit d'envoyer le robot. Crée un jeton avec la case **workflow** cochée, ou connecte-toi par le navigateur quand git le propose |
| Page introuvable (404) | vérifie l'étape 4, puis relance le robot |
| Passage rouge à l'étape « configure-pages » | le site n'est pas activé : étape 4 |
| « Programme PMU : réponse 403 » ou « connexion impossible » en bas du site | le PMU refuse la collecte. Le site garde ses dernières données et la saisie à la main marche toujours |
| « Cotes PMU internet : indisponible » en bas du site | rien : le calcul continue avec la cote des guichets |
| « Autres paris du PMU : indisponible » en bas du site | rien : le robot les note pour une mesure, le calcul ne s'en sert pas encore |
| Cotes anciennes | l'enchaînement s'est arrêté. Lance le robot une fois à la main : il reprend ensuite tout seul |
| Passages gris « cancelled » | normal : un passage plus récent a pris la suite |

## Essayer sur ton ordinateur

Il faut Node 22 et `pdftotext` (paquet poppler).

- `npm test` rejoue une journée inventée, sans réseau.
- `npm run robot` fait un vrai passage.
- `npm run site` ouvre le site sur http://localhost:8080.

## Contenu

| Dossier | Rôle |
|---|---|
| `site/` | la page. `moteur.js` contient tous les calculs, utilisés aussi par le robot |
| `robot/` | la collecte, l'analyse et le bilan |
| `donnees/` | niveau des chevaux, réglages, relevés de cotes et de mises, propositions figées, résultats de la LONAB en 2026 |
| `tests/` | les essais |
| `.github/workflows/` | la programmation du robot |

La méthode, les contrôles et les limites sont dans [METHODE.md](METHODE.md).

## Limites et responsabilités

- Le robot ne lit pas ZEturf : son fichier `robots.txt` interdit aux robots les adresses qui donnent ses cotes (lu le 30 décembre 2026).
- Le flux du PMU est public mais non officiel. Le PMU peut le changer, le fermer ou s'opposer à la collecte. Le robot se présente sous son nom et fait une requête par seconde au plus.
- N'ajoute ni vente de pronostics, ni promesse de gain, ni prise de paris. Les paris relèvent de la loi sur les jeux, et GitHub Pages interdit les sites commerciaux et les promesses d'argent facile.
- Le jeu est interdit aux moins de 18 ans.

## Crédits

- Programme, cotes et arrivées : flux public du PMU. Pari du jour et gains : LONAB.
- Niveaux de départ des chevaux : calculés à partir du dépôt public `totolebouleboule-pixel/turf-data`, dont aucune donnée brute n'est reprise ici.
- Polices Barlow et Barlow Condensed, licence SIL Open Font.
