# Méthode, contrôles et limites

## 1. De la cote à la chance

- Chaque cheval reçoit une force pour chacune des cinq premières places. Elle dépend du logarithme de sa cote, avec une correction pour les grands favoris et pour les très gros outsiders.
- L'arrivée se tire place par place : la chance d'être premier est la force du cheval divisée par la somme des forces, puis on retire le premier et on recommence (modèle de Plackett-Luce).
- Au trot attelé, quatre informations s'ajoutent : niveau du cheval, valeur du driver par rapport à ses cotes, fautes récentes, repos de plus de 90 jours.
- Le niveau est un classement Elo : un cheval monte quand il devance des adversaires mieux classés que lui.
- Les coefficients sont appris sur deux ans de courses françaises, avec les cotes de 30 minutes avant le départ. Entre 30 et 15 minutes avant le départ, les cotes bougent très peu (2 % en moyenne le 28 décembre 2026) : la même courbe sert jusqu'à l'arrêt des jeux.
- La cote imprimée dans le journal ajoute un peu à la cote PMU : poids 0,13 (± 0,04), mesuré sur 270 courses de 2026. Les listes de la presse n'ajoutent rien de mesurable.

**Essayé et écarté le 28 décembre 2026.** Le passé des chevaux en plat et en obstacle (niveau, forme, jockey, entraîneur, repos, poids, place à la corde, gains par course) a été testé sur toutes les courses de 2026, avec un calcul appris sur 2025. Il ne fait pas toucher plus souvent : 37,9 % contre 38,0 % avec trois couplés placés en plat. Au trot, ajouter encore des informations n'apporte rien non plus. Le moment du relevé compte bien plus : en plat, 33 % avec les cotes de 30 minutes avant le départ, 39 % avec les cotes finales, qui arrivent après l'arrêt des jeux de la LONAB.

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

Il est mesuré sur 270 courses de 2026, en comparant le nombre de gagnants publié aux cotes, au classement et aux listes de presse imprimés dans le journal du jour. Les courses avec des rapports spéciaux de non-partants sont écartées.

- Le public suit la cote PMU de 30 minutes avant le départ. Les mouvements de dernière minute ne changent presque rien à son jeu.
- Il suit beaucoup les listes de la presse. À cotes égales, un cheval premier de toutes les listes est joué environ deux fois plus au couplé qu'un cheval que la presse ne cite pas.
- Il joue trop les « secondes chances » du journal : environ 24 % de plus que leurs cotes ne le justifient.
- Un jour de cagnotte, les mises montent : environ 39 % de plus pour 100 millions.
- Gain prévu = part de la masse divisée par le nombre de gagnants attendus.

Ces mesures tiennent quand on les apprend sur un semestre et qu'on les essaie sur l'autre. L'erreur sur le nombre de gagnants d'un couplé passe de 0,41 à 0,32 (écart type du logarithme).

## 3. Les propositions

- Pour un montant donné, le site compare les couplés, les tickets, les champs, les combinaisons et leurs mélanges sur 5 000 arrivées tirées au sort.
- « Perdre le moins » cherche les couplés qui paient bien par rapport à leurs chances, donc ceux que le public oublie. Dès 1 500 F, il garde au moins 15 % de chances de toucher un gain.
- Dès trois couplés, un même cheval figure dans deux couplés sur trois au plus, sauf s'il a plus d'une chance sur deux de finir dans les trois premiers. Sur 2026, cette règle ne change ni les gains ni la fréquence, mais une proposition dépend moins souvent d'un seul cheval. Aux tickets simples, la même limite ferait baisser la chance de toucher de 15 % à 9 % : elle n'y est pas appliquée.
- Il garde la meilleure selon le but choisi, puis recalcule ses chances sur 20 000 nouveaux tirages. Les chances affichées ne profitent donc pas du tri.
- Il conseille parfois de miser moins que le montant saisi.

## 4. Contrôles

### Les vrais gains de 2026

346 courses de la LONAB rejouées, avec les cotes du PMU 30 minutes avant le départ et les gains publiés. Chaque course est jouée avec des réglages appris sur d'autres courses. Les chiffres sont la moyenne de deux découpages : un semestre contre l'autre, et un jour sur deux.

| Jeu | Misé | Rendu | Pour 100 F joués | Un gain |
|---|---|---|---|---|
| Proposition « Perdre le moins » | 518 800 F | 413 000 F | 80 F (± 15) | 25 % |
| Proposition « Récupérer ma mise » | 463 500 F | 282 300 F | 61 F (± 6) | 36 % |
| Proposition « Toucher souvent » | 519 000 F | 286 000 F | 55 F (± 5) | 41 % |
| Proposition « Viser gros » | 504 500 F | 420 300 F | 83 F (± 18) | 11 % |
| Couplé gagnant | 519 000 F | 376 300 F | 73 F (± 9) | 21 % |
| Couplé placé | 519 000 F | 286 000 F | 55 F (± 5) | 41 % |
| Tickets simples | 585 800 F | 575 300 F | 98 F (± 51), 48 F sans un seul ordre exact | 14 % |
| Champ réduit | 585 800 F | 262 000 F | 45 F (± 15) | 16 % |
| Combinaison | 465 000 F | 158 500 F | 34 F (± 12) | 9 % |
| Champ à 2X | 511 800 F | 138 500 F | 27 F (± 10) | 6 % |

« Perdre le moins » avec une mise plus forte : 74 F pour 100 F (± 9) à 3 000 F, avec un gain dans 47 % des courses ; 67 F (± 6) à 5 000 F, avec un gain dans 62 % des courses.

Ce que cela dit :

- **Le calcul ne devine pas mieux les arrivées que les cotes.** Il gagne sur le prix : il choisit des couplés que le public joue trop peu.
- **Toutes les propositions perdent sur la durée.** La meilleure perd environ 20 à 30 F pour 100 F, au lieu de 45 F pour le joueur moyen.
- **Avant le 28 décembre 2026**, les mêmes courses rendaient 54 F (« Récupérer ma mise »), 51 F (« Toucher souvent ») et 64 F (« Viser gros »).
- **Au 4+1, jouer sans viser l'ordre coûte cher.** 40 % de la masse va à ceux qui trouvent l'ordre exact.
- Les cotes PMU de ces 346 courses ne sont pas redistribuées ici. Les coefficients d'arrivée ont été appris en partie sur la même période.

### Les chances

- Sur ces 346 courses, « Récupérer ma mise » annonçait 32 % de mises récupérées, et 30 % l'ont été. « Toucher souvent » : 40 % de gains annoncés, 41 % observés. « Perdre le moins » : 30 % annoncés, 25 % observés.
- **Jour facile, jour difficile.** Le site mesure la chance de toucher un gain avec 1 500 F. En 2026, quand elle était sous 33 %, un gain est tombé 33 fois sur 100 ; au-dessus de 47 %, 56 fois sur 100. Le retour moyen, lui, ne dépend pas clairement du jour.
- Sur 2 800 courses françaises passées, les chances annoncées et observées se tiennent à 3 points près.

### Les gains prévus

- Au couplé, le gain publié tombe huit fois sur dix entre 0,65 et 1,5 fois le gain prévu. Au jeu principal, entre 0,55 et 1,6 fois.

## 5. Ce qui reste fragile

- **Les cotes du matin.** Elles annoncent mal les cotes finales. Le calcul resserre les écarts de 10 %, une estimation. Le fichier `donnees/releves.ndjson` garde chaque relevé pour mesurer cette correction après quelques semaines (réglage `matin` dans `site/moteur.js`).
- **Les habitudes du public.** Si beaucoup de joueurs suivaient ces propositions, les couplés choisis ne seraient plus sous-joués et l'avantage disparaîtrait.
- **Sans journal lisible.** Le calcul ne connaît plus la presse : il suppose que le public suit seulement les cotes, et l'avantage de « Perdre le moins » se réduit.
- **L'avenir.** Le public et la LONAB peuvent changer. Le fichier `Archives`, dans l'onglet Actions, relit les feuilles de résultats ou les journaux d'une année. Il faut ensuite refaire le calcul.
