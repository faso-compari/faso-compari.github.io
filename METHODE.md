# Méthode, contrôles et limites

## 1. De la cote à la chance

- Chaque cheval reçoit une force pour chacune des cinq premières places. Elle dépend du logarithme de sa cote, avec une correction pour les grands favoris et pour les très gros outsiders.
- L'arrivée se tire place par place : la chance d'être premier est la force du cheval divisée par la somme des forces, puis on retire le premier et on recommence (modèle de Plackett-Luce).
- Au trot attelé, quatre informations s'ajoutent : niveau du cheval, valeur du driver par rapport à ses cotes, fautes récentes, repos de plus de 90 jours.
- Le niveau est un classement Elo : un cheval monte quand il devance des adversaires mieux classés que lui.
- Les coefficients sont appris sur deux ans de courses françaises, à deux moments : environ 30 minutes avant le départ, puis 10 à 15 minutes avant.

## 2. De la chance au gain

- Les règles de partage de la LONAB ont été déduites de ses feuilles de résultats. Elles redonnent les gains publiés au franc près sur 14 courses.
- Le jeu du public est estimé avec les cotes du journal et celles du PMU, sur 21 courses de la LONAB.
- Un jour de cagnotte, plus de gens jouent. Le 27 décembre 2026 (75 millions), la masse dépassait d'environ 28 % celle d'un jour normal. Le calcul en tient compte, à partir de cette seule feuille.
- Gain prévu = part de la masse divisée par le nombre de gagnants attendus.

## 3. Les propositions

- Pour un montant donné, le site compare les couplés, les tickets, les champs, les combinaisons et leurs mélanges sur 5 000 arrivées tirées au sort.
- Il garde la meilleure selon le but choisi, puis recalcule ses chances sur 20 000 nouveaux tirages. Les chances affichées ne profitent donc pas du tri.
- Il conseille parfois de miser moins que le montant saisi.

## 4. Contrôles

Pour 1 500 F par course, sur 1 400 courses de trot et 1 400 courses de plat depuis septembre 2025, avec les règles du 4+1 et sans cagnotte :

| Proposition | Un gain, annoncé | Un gain, observé | Mise récupérée, annoncé | Mise récupérée, observé | Retour annoncé | Retour observé |
|---|---|---|---|---|---|---|
| Trot, toucher souvent | 43,9 % | 41,6 % | 27,4 % | 26,5 % | 64 % | 58 % (± 3) |
| Trot, récupérer ma mise | 36,9 % | 34,2 % | 35,3 % | 34,1 % | 64 % | 57 % (± 3) |
| Trot, viser gros | 13,4 % | 14,6 % | 10,6 % | 11,8 % | 97 % | 103 % (± 11) |
| Plat, toucher souvent | 31,9 % | 30,1 % | 27,6 % | 28,5 % | 70 % | 67 % (± 4) |
| Plat, récupérer ma mise | 30,6 % | 28,7 % | 28,6 % | 28,7 % | 71 % | 67 % (± 4) |
| Plat, viser gros | 12,4 % | 13,4 % | 10,5 % | 12,0 % | 86 % | 103 % (± 13) |

Comment lire ce tableau :

- Les chances annoncées et observées se tiennent à 3 points près.
- Le retour observé utilise de vraies arrivées, mais des gains estimés, car la LONAB n'a pas joué ces courses. Il ne prouve pas un bénéfice.
- Une partie de ces courses a servi à apprendre les coefficients. Sur 1 113 courses jamais vues, dix tickets annonçaient 320 courses payantes, et 331 l'ont été.
- Sur huit vraies courses de la LONAB rejouées avec ses vrais gains (17 au 24 décembre 2026), les trois propositions ont rendu 5 000 F pour 34 300 F joués. Le calcul en attendait environ 30 000. Huit courses ne suffisent pas pour juger, mais c'est une perte.

## 5. Ce qui reste fragile

- **Les gains.** Sur une course donnée, le gain réel peut être deux à trois fois plus haut ou plus bas que le gain prévu. Exemple : le 27 décembre 2026, le désordre était prévu à 56 500 F et a payé 23 500 F, car les favoris sont arrivés et 5 922 joueurs l'avaient trouvé.
- **Le jeu du public.** Il est estimé sur 21 courses seulement. Le bilan du site montrera s'il faut le corriger.
- **Les cotes du matin.** Elles annoncent mal les cotes finales. Le calcul resserre les écarts de 10 %, une estimation. Le fichier `donnees/releves.ndjson` garde chaque relevé pour mesurer cette correction après quelques semaines (réglage `matin` dans `site/moteur.js`).
- **Le plat et l'obstacle.** Seules les cotes comptent, le passé des chevaux n'est pas utilisé.
- **L'avantage.** La LONAB garde une part des mises. Aucune méthode ne garantit un gain, celle-ci non plus.
