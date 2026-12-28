# Méthode, contrôles et limites

## 1. De la cote à la chance

- Chaque cheval reçoit une force pour chacune des cinq premières places. Elle dépend du logarithme de sa cote, avec une correction pour les grands favoris et pour les très gros outsiders.
- L'arrivée se tire place par place : la chance d'être premier est la force du cheval divisée par la somme des forces, puis on retire le premier et on recommence (modèle de Plackett-Luce).
- Au trot attelé, quatre informations s'ajoutent : niveau du cheval, valeur du driver par rapport à ses cotes, fautes récentes, repos de plus de 90 jours.
- Le niveau est un classement Elo : un cheval monte quand il devance des adversaires mieux classés que lui.
- Les coefficients sont appris sur deux ans de courses françaises, à deux moments : environ 30 minutes avant le départ, puis 10 à 15 minutes avant.

## 2. De la chance au gain

Tout vient des 351 feuilles de résultats publiées par la LONAB en 2026, réunies dans `donnees/lonab_2026.json`.

**Le partage**

- 4+1 : 40 % pour l'ordre, 30 % pour le désordre, 30 % pour le bonus. Le désordre vaut au moins 20 bonus et l'ordre au moins 50 désordres. La règle redonne le bonus exact sur 134 feuilles sur 135, et le désordre exact sur 100 feuilles sur 113, à 500 F près sinon.
- Quand personne ne trouve l'ordre, 32 % de la masse sont remis en jeu un autre jour et 8 % vont au désordre.
- Quarté : 40 % pour l'ordre, 60 % pour le désordre, l'ordre vaut au moins 12 désordres. Exact sur 97 feuilles sur 97.
- Tiercé : même partage, l'ordre vaut au moins 5 désordres. Exact sur 34 feuilles sur 47.
- Couplés : 40 % pour le gagnant, 20 % pour chacun des trois placés.
- En tout, la LONAB reverse environ 55 % des mises.

**Le jeu du public**

- Il est mesuré sur 275 courses, en comparant le nombre de gagnants publié aux cotes du PMU. Les courses avec des rapports spéciaux de non-partants sont écartées.
- Le public suit presque exactement les cotes (puissance 1,03, entre 0,99 et 1,06), avec une préférence pour les petits numéros.
- Un jour de cagnotte, les mises montent : environ 39 % de plus pour 100 millions.
- Gain prévu = part de la masse divisée par le nombre de gagnants attendus.

## 3. Les propositions

- Pour un montant donné, le site compare les couplés, les tickets, les champs, les combinaisons et leurs mélanges sur 5 000 arrivées tirées au sort.
- Il garde la meilleure selon le but choisi, puis recalcule ses chances sur 20 000 nouveaux tirages. Les chances affichées ne profitent donc pas du tri.
- Il conseille parfois de miser moins que le montant saisi.

## 4. Contrôles

### Les vrais gains de 2026

346 courses de la LONAB rejouées, avec les cotes du PMU 30 minutes avant le départ et les gains publiés :

| Jeu | Misé | Rendu | Pour 100 F joués |
|---|---|---|---|
| Proposition « Récupérer ma mise » | 478 000 F | 260 000 F | 54 F (± 5) |
| Proposition « Toucher souvent » | 519 000 F | 265 500 F | 51 F (± 4) |
| Proposition « Viser gros » | 500 200 F | 320 500 F | 64 F (± 14) |
| Couplé gagnant | 519 000 F | 344 000 F | 66 F (± 9) |
| Couplé placé | 519 000 F | 265 500 F | 51 F (± 4) |
| Tickets simples | 585 800 F | 488 500 F | 83 F (± 50), 33 F sans un seul ordre exact |
| Champ réduit | 585 800 F | 172 000 F | 29 F (± 8) |
| Combinaison | 465 000 F | 125 000 F | 27 F (± 7) |
| Champ à 2X | 511 800 F | 114 500 F | 22 F (± 7) |

Ce que cela dit :

- **Les propositions ne battent pas le joueur moyen**, qui récupère environ 55 F pour 100 F.
- **Le tri a quand même une valeur sur le couplé gagnant.** Acheter tous les couplés gagnants rend 48 F pour 100 F. Ceux que le calcul juge les meilleurs rendent 76 F (± 7). C'est mieux, et c'est toujours une perte.
- **Au 4+1, jouer sans viser l'ordre coûte cher.** 40 % de la masse va à ceux qui trouvent l'ordre exact.
- Les cotes PMU de ces 346 courses ne sont pas redistribuées ici. Les coefficients d'arrivée ont été appris en partie sur la même période.

### Les chances

- Sur ces 346 courses, « Récupérer ma mise » annonçait 29 % de mises récupérées, et 29 % l'ont été. « Toucher souvent » : 28 % annoncés, 27 % observés. « Viser gros » : 9 % annoncés, 11 % observés.
- Sur 2 800 courses françaises passées, les chances annoncées et observées se tiennent à 3 points près.

### Les gains prévus

- Le gain publié tombe huit fois sur dix entre 0,6 et 1,7 fois le gain prévu.
- Avant ce recalage du 27 décembre 2026, les gains du 4+1 étaient prévus environ 25 % trop haut.

## 5. Ce qui reste fragile

- **Les cotes du matin.** Elles annoncent mal les cotes finales. Le calcul resserre les écarts de 10 %, une estimation. Le fichier `donnees/releves.ndjson` garde chaque relevé pour mesurer cette correction après quelques semaines (réglage `matin` dans `site/moteur.js`).
- **Les cotes du journal.** Leur poids dans le jeu du public est estimé sur dix courses seulement, et l'année rejouée ne le vérifie pas : les journaux de ces courses manquaient. Un cheval bien coté par le PMU et mal coté par le journal peut donc faire annoncer un retour au-dessus de 100 %, qui n'est pas prouvé. Exemple du 28 décembre 2026, « Viser gros » : 115 % annoncés, 69 % si le journal ne pèse rien.
- **Le plat et l'obstacle.** Seules les cotes comptent, le passé des chevaux n'est pas utilisé.
- **L'avenir.** Le public et la LONAB peuvent changer. Relancer le fichier `Archives` dans l'onglet Actions relit les feuilles, puis il faut refaire le calcul.
