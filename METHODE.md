# Méthode, contrôles et limites

## 1. De la cote à la chance

- Chaque cheval reçoit une force pour chacune des cinq premières places. Elle dépend du logarithme de sa cote, par une courbe souple à neuf coudes (2,5 ; 4 ; 6 ; 9 ; 13 ; 19 ; 28 ; 42 et 65 contre 1).
- L'arrivée se tire place par place : la chance d'être premier est la force du cheval divisée par la somme des forces, puis on retire le premier et on recommence (modèle de Plackett-Luce).
- Au trot, la courbe tient compte de la force du favori, du nombre de partants et du départ : à l'autostart, la deuxième ligne et l'extérieur coûtent des chances ; en départ volté, le numéro compte aussi. En plat, un petit numéro vaut un peu mieux que sa cote.
- Au trot attelé, quatre informations s'ajoutent : niveau du cheval, valeur du driver par rapport à ses cotes, fautes récentes, repos de plus de 90 jours.
- Le niveau est un classement Elo : un cheval monte quand il devance des adversaires mieux classés que lui.
- Les coefficients sont appris sur 15 501 courses de 11 à 18 partants, de décembre 2024 à décembre 2026, avec les cotes de 30 minutes avant le départ. Entre 30 et 15 minutes avant le départ, les cotes bougent très peu (2 % en moyenne le 28 décembre 2026) : la même courbe sert jusqu'à l'arrêt des jeux.
- La cote imprimée dans le journal ajoute un peu à la cote PMU : poids 0,13 (± 0,04), mesuré sur 270 courses de 2026. Les listes de la presse n'ajoutent rien de mesurable.

**Corrigé le 29 décembre 2026.** L'ancienne courbe n'avait que deux coudes et faisait des bosses. Au trot, elle donnait 64 % de chances de finir dans les cinq premiers aux chevaux entre 5 et 6,5 contre 1 ; ils y finissent 58 fois sur 100. En cherchant les tickets « qui paient bien », le site tombait justement sur ces erreurs : ses combinaisons préférées sortaient 0,54 à 0,79 fois ce qui était prévu. Avec la nouvelle courbe, contrôlée sur des courses qui n'ont pas servi à l'apprendre, ce rapport est de 1,02 (± 0,07).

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

- **Au jeu principal, trois sortes de joueurs.** 67 % suivent les cotes (PMU de 30 minutes avant le départ, un peu celle du journal). 20 % copient les listes de la presse. 13 % jouent au hasard. Ce mélange, trouvé le 29 décembre 2026, fait passer l'erreur sur le nombre de gagnants de 0,46 à 0,38 (écart type du logarithme, courses de contrôle). Sans les joueurs au hasard, le calcul annonçait 25 à 30 % de trop sur les très gros gains.
- **L'ordre écrit.** Ceux qui choisissent leurs chevaux les écrivent plutôt du favori vers l'outsider, mais un tiers environ les écrit sans ordre particulier. Un favori placé en fin de ticket est donc sous-joué : l'ordre exact y paie mieux.
- Au couplé, à cotes égales, un cheval premier de toutes les listes est joué environ deux fois plus qu'un cheval que la presse ne cite pas. Le public joue aussi trop les « secondes chances » du journal : environ 24 % de plus que leurs cotes ne le justifient.
- Un jour de cagnotte, les mises montent : environ 39 % de plus pour 100 millions.
- Gain prévu = part de la masse divisée par le nombre de gagnants attendus.

Ces mesures tiennent quand on les apprend sur un semestre et qu'on les essaie sur l'autre. L'erreur sur le nombre de gagnants d'un couplé passe de 0,41 à 0,32 (écart type du logarithme).

## 3. Les propositions

- Le visiteur choisit ses jeux : tickets, champs et combinaisons, ou couplés, ou tout. Pour un montant donné, le site compare les façons de le placer sur 5 000 arrivées tirées au sort, garde la meilleure selon le but choisi, puis recalcule ses chances sur 20 000 nouveaux tirages. Les chances affichées ne profitent donc pas du tri.
- **Tickets.** Ils sont ajoutés un par un, puis revus deux fois. Chacun doit apporter des chances nouvelles et un bon retour. Plusieurs dosages sont essayés ; le but choisi tranche.
- **Un cheval ne porte plus tout.** Dès cinq tickets, un même cheval figure dans quatre tickets sur cinq au plus, sauf s'il finit dans les premiers plus de trois fois sur quatre. Cela coûte environ un point : 15 % de chances de toucher au lieu de 16 % à 1 500 F. Dès trois couplés, la limite est de deux sur trois.
- **Champs.** La LONAB laisse placer le X n'importe où. Le site écrit les bases et le X à la place où l'ordre exact paie le mieux.
- **Combinaisons.** Elles sont comptées en désordre seulement, par prudence.
- **Ordre exact.** Ses chances et son gain sont affichés à part. Au 4+1, il est si rare qu'il ne compte que pour 30 % de sa valeur dans le choix des tickets.
- « Perdre le moins » cherche le meilleur retour moyen, sans trop baisser les chances de toucher.
- Le site conseille parfois de miser moins que le montant saisi.

**Tester son propre jeu**

- Le jeu saisi est calculé tel quel : aucun cheval n'est ajouté ni remplacé.
- Prix : nombre de combinaisons fois le prix du ticket. Un champ à plusieurs X se paie dans tous les sens, comme au guichet : 3 bases + 2X sur 4 chevaux font 12 combinaisons.
- La chance d'un gain est calculée directement, sans tirage au sort. La chance de récupérer la mise et les gains viennent de 20 000 arrivées tirées au sort.
- Après la course, le site compte ce que le jeu a rendu, avec les gains estimés puis ceux de la LONAB. Les gains spéciaux des chevaux retirés au dernier moment ne sont pas comptés.
- Le jeu saisi reste sur l'appareil du visiteur. Le site ne le reçoit pas.

## 4. Contrôles

### Les vrais gains de 2026

346 courses de la LONAB rejouées, avec les cotes du PMU 30 minutes avant le départ et les gains publiés. Chaque course est jouée avec des réglages appris sur d'autres courses. Les chiffres sont la moyenne de deux découpages : un semestre contre l'autre, et un jour sur deux. L'ordre exact est mis à part, car un seul change tout un total.

| Jeu | Misé | Courses avec un gain | Rendu pour 100 F, sans l'ordre exact | Ordres exacts trouvés |
|---|---|---|---|---|
| **Tickets, champs et combinaisons, 1 500 F au plus par course** | | | | |
| Perdre le moins | 420 200 F | 10 % | 49 F (± 19) | 24 000 F, 12 000 F, 355 500 F |
| Toucher souvent | 500 500 F | 15 % | 43 F (± 17) | 8 000 F, 12 000 F |
| Récupérer ma mise | 428 500 F | 9 % | 57 F (± 23) | 1 705 500 F, 24 000 F, 12 000 F, 355 500 F |
| Viser gros | 496 700 F | 7 % | 32 F (± 11) | 1 705 500 F, 24 000 F, 12 000 F, 355 500 F |
| **Un seul jeu, 1 500 F au plus (combinaison : 1 800 F au plus)** | | | | |
| Tickets simples | 499 200 F | 10 % | 32 F (± 10) | 24 000 F, 12 000 F, 355 500 F |
| Champ réduit | 500 500 F | 12 % | 51 F (± 19) | 23 500 F, 1 705 500 F, 24 000 F, 8 000 F, 355 500 F |
| Combinaison | 465 000 F | 9 % | 35 F (± 9) |  |
| **Couplés, 1 500 F au plus par course** | | | | |
| Perdre le moins | 519 000 F | 25 % | 60 F (± 11) |  |
| Toucher souvent | 519 000 F | 38 % | 48 F (± 4) |  |
| Récupérer ma mise | 469 300 F | 34 % | 52 F (± 5) |  |
| Viser gros | 506 500 F | 10 % | 91 F (± 20) |  |

Ce que cela dit :

- **Le calcul ne devine pas mieux les arrivées que les cotes.** Il choisit des jeux qui paient mieux quand ils touchent.
- **Toutes les propositions perdent sur la durée.** 346 courses ne suffisent pas à départager deux propositions : les marges se recouvrent.
- **Au jeu principal, l'ordre exact prend 40 % des gains.** Sans lui, un ticket ordinaire rend environ 33 F pour 100 F. Le trouver tient de la chance.
- **À prix égal, la combinaison est le plus mauvais achat.** Au 4+1, avec 1 800 F : un gain dans 11 % des courses pour une combinaison de six chevaux, 17 % pour six tickets, 24 % pour un champ.

### Ce que change la version du 29 décembre 2026

L'ancien et le nouveau calcul ont joué les mêmes 1 292 courses françaises, avec 1 800 F au plus. Les gains sont estimés par le modèle recalé.

| Jeu | Un gain, avant | Un gain, après | Retour sans l'ordre, avant | Retour sans l'ordre, après | Valeur de l'ordre exact, avant | Valeur de l'ordre exact, après |
|---|---|---|---|---|---|---|
| Tickets simples | 17,4 % | 18,4 % | 43 F | 48 F | 36 F | 90 F |
| Champ réduit | 17,8 % | 16,6 % | 39 F | 44 F | 28 F | 83 F |
| Combinaison | 13,4 % | 13,2 % | 33 F | 36 F | non comptée | non comptée |

La fréquence des gains ne change pas (marge : 1 point). Le retour hors ordre exact monte un peu. L'ordre exact, quand il tombe, vaut deux à trois fois plus, parce que les chevaux sont écrits là où le public les écrit peu.

### Les chances

Chances annoncées et observées sur 5 168 courses françaises, avec des réglages appris sur d'autres jours :

| Jeu | Annoncé | Observé |
|---|---|---|
| Tickets simples | 16,3 % | 17,2 % (± 0,5) |
| Champ réduit | 14,4 % | 15,1 % (± 0,5) |
| Combinaison | 12,1 % | 13,1 % (± 0,5) |
| Ordres exacts, tickets | 54 | 70 |

- **Jour facile, jour difficile.** Le site mesure la chance de toucher un gain avec 1 500 F au jeu choisi. Pour les tickets et les champs, les trois tiers de l'année 2026 annonçaient 6, 14 et 26 % ; 6, 13 et 25 % ont été observés. Pour les couplés : 29, 40 et 51 % annoncés ; 28, 39 et 48 % observés.
- Par tranche de cotes, les chances annoncées et observées de finir dans les cinq premiers se tiennent à 3 points près sur 15 501 courses.

### Les gains prévus

- Le gain publié tombe huit fois sur dix entre 0,65 et 1,9 fois le gain prévu au jeu principal, et entre 0,65 et 1,5 fois au couplé.

## 5. Ce qui reste fragile

- **Les cotes du matin.** Elles annoncent mal les cotes finales. Le calcul resserre les écarts de 10 %, une estimation. Le fichier `donnees/releves.ndjson` garde chaque relevé pour mesurer cette correction après quelques semaines (réglage `matin` dans `site/moteur.js`).
- **Les habitudes du public.** Si beaucoup de joueurs suivaient ces propositions, les jeux choisis ne seraient plus sous-joués et l'avantage disparaîtrait.
- **L'ordre exact.** Son gain repose sur peu de gagnants : en 2026, la moitié des 4+1 en ont eu sept ou moins, et 15 courses sur 162 aucun.
- **Sans journal lisible.** Le calcul ne connaît plus la presse : il suppose que le public suit seulement les cotes, et l'avantage de « Perdre le moins » se réduit.
- **L'avenir.** Le public et la LONAB peuvent changer. Le fichier `Archives`, dans l'onglet Actions, relit les feuilles de résultats ou les journaux d'une année. Il faut ensuite refaire le calcul.
