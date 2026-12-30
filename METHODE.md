# Méthode, contrôles et limites

## 1. De la cote à la chance

- Chaque cheval reçoit une force pour chacune des cinq premières places. Elle dépend du logarithme de sa cote, par une courbe souple à neuf coudes (2,5 ; 4 ; 6 ; 9 ; 13 ; 19 ; 28 ; 42 et 65 contre 1).
- L'arrivée se tire place par place : la chance d'être premier est la force du cheval divisée par la somme des forces, puis on retire le premier et on recommence (modèle de Plackett-Luce).
- Au trot, la courbe tient compte de la force du favori, du nombre de partants et du départ : à l'autostart, la deuxième ligne et l'extérieur coûtent des chances ; en départ volté, le numéro compte aussi. En plat, un petit numéro vaut un peu mieux que sa cote.
- Au trot attelé, quatre informations s'ajoutent : niveau du cheval, valeur du driver par rapport à ses cotes, fautes récentes, repos de plus de 90 jours.
- Le niveau est un classement Elo : un cheval monte quand il devance des adversaires mieux classés que lui.
- Les coefficients sont appris sur 15 501 courses de 11 à 18 partants, de décembre 2024 à décembre 2026, avec les cotes de 30 minutes avant le départ. Entre 30 et 15 minutes avant le départ, les cotes bougent très peu (2 % en moyenne le 28 décembre 2026) : la même courbe sert jusqu'à l'arrêt des jeux.
- La cote imprimée dans le journal ajoute un peu à la cote PMU : poids 0,13 (± 0,04), mesuré sur 270 courses de 2026. Les listes de la presse n'ajoutent rien de mesurable.

**Deux caisses, deux cotes**

Le PMU tient deux caisses : celle de ses guichets et celle de son site internet. Chaque cheval a donc deux cotes. Depuis le 30 décembre 2026, le robot lit les deux.

- **Elles se ressemblent.** 30 minutes avant le départ, l'écart type entre les deux est de 0,19 (logarithme), et de 0,16 à la fin, sur 727 quintés de 2025 et 2026.
- **À la fin, la deuxième n'apporte presque rien.** Avec les cotes seules, un poids de 20 % améliore un peu la prévision de l'arrivée : + 0,006 (± 0,003) par course en logarithme de vraisemblance, dont + 0,010 au trot, + 0,012 en obstacle et rien en plat. Avec tout le calcul du site, le gain ne se voit plus : + 0,000 (± 0,003) sur 346 courses. Le site lui donne donc 20 % au trot et en obstacle, 0 % en plat.
- **Le matin, elle devrait aider davantage.** Les premières cotes reposent sur peu de paris et les deux caisses se trompent chacune de leur côté. Dans 56 petites courses sur 68, relevées vers 7 h 50 en décembre 2026, le mélange des deux était plus proche de la cote de 30 minutes avant le départ. Aucun quinté n'était dans ces relevés : le robot les garde maintenant, pour vérifier.
- **Le public burkinabè suit la cote des guichets.** Son jeu se calcule donc sans la deuxième.
- **Elle sert de secours.** Si les guichets ne donnent rien à quatre heures du départ ou moins, le calcul prend la cote du site du PMU.

ZEturf n'est pas lu : son fichier `robots.txt` interdit aux robots les adresses qui donnent ses cotes. CanalTurf, qui affiche plusieurs bookmakers, réserve l'usage de ses données.

**La veille et le matin**

La courbe attend la cote de 30 minutes avant le départ. Un joueur qui a de la route joue bien plus tôt : le site prévoit donc cette cote.

- **La veille, le PMU n'a pas encore de cotes.** Le site les prévoit avec quatre informations du journal : la cote imprimée, la place dans les listes de la presse, le fait de n'être cité nulle part, le numéro. L'erreur (écart type du logarithme) passe de 0,40 avec la cote du journal telle quelle à 0,30. Coefficients appris par discipline sur 270 courses de 2026, essayés sur des courses mises de côté.
- **Le matin, les premières cotes du PMU reposent sur peu de paris.** Le site les mélange à cette prévision. Plus une cote risque encore de bouger, moins elle pèse. Les deux cotes du PMU comptent ensemble pour 92 % jusqu'à quatre heures du départ, 81 % à cinq heures, 56 % à six heures et demie, presque rien au milieu de la nuit.
- **Le mouvement des cotes vient de deux journées.** Écart entre un relevé et la cote de 30 minutes (écart type du logarithme), le 29 décembre 2026 : 1,08 à 3 h 15, 0,45 à 4 h 45, 0,22 à 7 h 45, 0,11 à 9 h 15. Le 30 décembre : 0,10 à 8 h 45, 0,06 à 9 h 45.

Les mêmes 270 courses, jouées avec 1 500 F et la seule cote des guichets, selon ce que l'on sait à chaque moment. Chance de toucher un gain, calculée avec les cotes de 30 minutes avant le départ :

| Jeu choisi | Toucher souvent | Perdre le moins |
|---|---|---|
| 30 minutes avant le départ | 15,7 % | 15,5 % |
| Quatre heures avant l'arrêt des jeux | 15,5 % | 15,3 % |
| Six heures avant l'arrêt des jeux | 15,0 % | 14,8 % |
| La nuit, vers 5 h | 14,7 % | 14,5 % |
| La veille, avec le journal seul | 14,5 % | 14,2 % |

Le matin est simulé : aux cotes connues de 30 minutes avant le départ, on ajoute un mouvement tiré au sort, de 12 % à quatre heures de l'arrêt, 30 % à six heures, 55 % la nuit. La conclusion résiste à l'erreur : si les cotes de 9 h bougeaient deux fois et demie plus que mesuré, jouer à cette heure-là coûterait encore environ un point de chance seulement.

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
- « Perdre le moins » garde presque toutes les chances de « Toucher souvent » et préfère, à chances égales, les chevaux moins joués, qui paient mieux.
- Le retour affiché est ramené à ce qui se vérifie (voir « Ce que change la version du 30 décembre 2026 »).
- « Trouver le désordre » cherche tous les bons chevaux sur un même ticket (voir plus bas).
- Le site conseille parfois de miser moins que le montant saisi.

**Trouver le désordre**

Au 4+1, une grande combinaison contient souvent les cinq bons chevaux alors que les tickets proposés ne les réunissent pas. C'est une question de prix : une combinaison de huit chevaux, c'est 56 tickets, 16 800 F. Cinq tickets ne peuvent pas la remplacer. Ce but, ajouté le 30 décembre 2026, cherche les cinq bons chevaux pour moins cher.

- Il prend les groupes de chevaux les plus probables, un par ticket, jusqu'à 60 tickets. Note d'un groupe : sa chance multipliée par son gain à la puissance 0,3. Un cheval figure dans quatre tickets sur cinq au plus.
- Au même prix, 16 800 F, ces tickets trouvent le désordre plus souvent que la combinaison de huit chevaux : 28 % contre 19 % des 161 courses au 4+1 de 2026. Avec 9 900 F, ils en trouvent déjà autant qu'elle : 18 %.

Désordre trouvé au 4+1, 161 courses de 2026, réglages appris sur d'autres courses, moyenne de deux découpages :

| Mise | Trouver le désordre | Toucher souvent | Perdre le moins | Annoncé pour « Trouver le désordre » |
|---|---|---|---|---|
| 1 500 F | 5,9 % | 3,7 % | 4,0 % | 4,9 % |
| 3 000 F | 7,8 % | 4,7 % | 5,3 % | 7,9 % |
| 6 000 F | 12,7 % | 8,7 % | 9,0 % | 13,4 % |

- **Le prix à payer.** Avec 3 000 F, un gain quelconque tombe dans 21 % des courses, contre 29 % pour « Toucher souvent ». Le retour, lui, ne diffère pas de façon sûre.
- **Au quarté et au tiercé, ce but n'apporte rien.** Il n'y a pas de bonus : toucher, c'est déjà trouver le désordre.

**Tester son propre jeu**

- Le jeu saisi est calculé tel quel : aucun cheval n'est ajouté ni remplacé.
- Prix : nombre de combinaisons fois le prix du ticket. Un champ à plusieurs X se paie dans tous les sens, comme au guichet : 3 bases + 2X sur 4 chevaux font 12 combinaisons.
- La chance d'un gain est calculée directement, sans tirage au sort. La chance de récupérer la mise et les gains viennent de 20 000 arrivées tirées au sort.
- Après la course, le site compte ce que le jeu a rendu, avec les gains estimés puis ceux de la LONAB.
- **Garder.** Ce bouton met de côté le jeu vraiment joué. Il ne bouge plus quand la proposition change, et le haut de la page prévient si un de ses chevaux se retire.

**Un cheval retiré après l'achat**

- En 2026, la LONAB a compté un non-partant de dernière minute dans 73 courses sur 351, une sur cinq.
- Un ticket qui contient ce cheval paie un gain « venant » si ses autres chevaux sont exactement les premiers : quarté venant au 4+1, tiercé venant au quarté, couplé venant au tiercé. Gain du milieu en 2026 : 10 500 F, 18 500 F et 4 500 F. Un couplé est remboursé.
- Le robot lit ces gains sur la feuille officielle (relecture exacte des 350 feuilles de 2026 lisibles) et les ajoute au bilan et au jeu gardé. Ils ne sont pas dans les chances affichées avant la course.
- Le jeu saisi et le jeu gardé restent sur l'appareil du visiteur. Le site ne les reçoit pas.

## 4. Contrôles

### Les vrais gains de 2026

346 courses de la LONAB rejouées, avec les cotes du PMU 30 minutes avant le départ et les gains publiés. Chaque course est jouée avec des réglages appris sur d'autres courses. Les chiffres sont la moyenne de deux découpages : un semestre contre l'autre, et un jour sur deux. L'ordre exact est mis à part, car un seul change tout un total.

| Jeu | Misé | Courses avec un gain | Rendu pour 100 F, sans l'ordre exact | Ordres exacts trouvés |
|---|---|---|---|---|
| **Tickets, champs et combinaisons, 1 500 F au plus par course** | | | | |
| Perdre le moins | 500 400 F | 15 % | 54 F (± 20) | 8 000 F, 12 000 F |
| Toucher souvent | 500 500 F | 16 % | 48 F (± 18) | 8 000 F, 12 000 F |
| Trouver le désordre | 500 500 F | 15 % | 45 F (± 16) | 8 000 F, 12 000 F |
| Récupérer ma mise | 473 100 F | 13 % | 48 F (± 19) | 8 000 F, 12 000 F |
| Viser gros | 497 800 F | 8 % | 30 F (± 9) | 1 705 500 F, 24 000 F, 12 000 F, 355 500 F |
| **Un seul jeu, 1 500 F au plus (combinaison : 1 800 F au plus)** | | | | |
| Tickets simples | 499 000 F | 12 % | 35 F (± 12) | 8 000 F, 12 000 F |
| Champ réduit | 500 500 F | 15 % | 43 F (± 16) | 23 500 F, 24 000 F, 8 000 F, 318 500 F |
| Combinaison | 465 000 F | 10 % | 35 F (± 8) |  |
| **Couplés, 1 500 F au plus par course** | | | | |
| Perdre le moins | 519 000 F | 26 % | 66 F (± 13) |  |
| Toucher souvent | 519 000 F | 38 % | 48 F (± 4) |  |
| Récupérer ma mise | 469 500 F | 33 % | 51 F (± 5) |  |
| Viser gros | 504 500 F | 10 % | 89 F (± 19) |  |

Ce que cela dit :

- **Le calcul ne devine pas mieux les arrivées que les cotes.** Il choisit des jeux qui paient mieux quand ils touchent.
- **Toutes les propositions perdent sur la durée.** 346 courses ne suffisent pas à départager deux propositions : les marges se recouvrent. Un seul gros désordre déplace une ligne de 10 F.
- **Quand un jeu touche, il paie ce qui était prévu.** Somme des gains publiés divisée par la somme des gains prévus : 1,06 (± 0,06) pour « Perdre le moins », 1,10 (± 0,06) pour « Toucher souvent ».
- **Au jeu principal, l'ordre exact prend 40 % des gains.** Sans lui, un ticket ordinaire rend environ 33 F pour 100 F. Le trouver tient de la chance.
- **À prix égal, la combinaison et le champ à 2X touchent moins souvent.** Au 4+1, avec 1 800 F : un gain dans 12 % des courses pour une combinaison de six chevaux et 10 % pour un champ à 2X, contre 17 % pour six tickets et 24 % pour un champ réduit.

### Ce que change la version du 30 décembre 2026

**1. Le retour calculé était trop beau.** Les jeux que le calcul jugeait les plus rentables ne tenaient pas leurs promesses :

| Retour calculé pour 100 F | Obtenu sur 3 221 courses françaises (gains estimés) | Obtenu sur 346 courses de 2026 (vrais gains) |
|---|---|---|
| moins de 30 F | 24 F (± 2) | 16 F (± 3) |
| 30 à 40 F | 29 F (± 2) | 34 F (± 7) |
| 40 à 50 F | 35 F (± 4) | 33 F (± 6) |
| 50 à 60 F | 30 F (± 5) | 39 F (± 10) |
| 60 à 75 F | 39 F (± 10) | 48 F (± 19) |
| 75 à 100 F | 51 F (± 20) | 19 F (± 7) |
| plus de 100 F | 35 F (± 22) | 8 F (± 8) |

Raison : en cherchant ce qui paie le mieux parmi des milliers de groupes de chevaux, on tombe surtout sur ceux dont la chance ou le gain est surestimé. Le site ramène donc le retour : au-dessus de 30 F, il ne garde qu'un quart du surplus.

**2. « Perdre le moins » ne court plus après ces jeux.** Au quarté et au tiercé, ce but comptait aussi l'ordre exact en entier : une fois sur quatre, il proposait un ou deux tickets seulement, avec moins de 2 % de chances. Chance d'un gain et retour hors ordre exact, avec 1 500 F :

| Courses | Un gain, avant | Un gain, après | Rendu pour 100 F, avant | Rendu pour 100 F, après |
|---|---|---|---|---|
| Quarté et tiercé, courses françaises | 6 % | 15 % | 22 F (± 3) | 32 F (± 3) |
| 4+1, courses françaises | 15 % | 19 % | 38 F (± 8) | 31 F (± 4) |
| 346 courses de 2026, vrais gains | 10 % | 15 % | 49 F (± 19) | 54 F (± 20) |

Le gain sur les chances est net. Le retour ne change pas de façon sûre, sauf au quarté et au tiercé.

**3. La cote internet du PMU ne change presque rien au résultat.** Sur les 346 courses, à réglage égal, elle ajoute ou retire quelques gains au hasard (voir plus haut, « Deux caisses, deux cotes »).

**4. Un nouveau but, « Trouver le désordre »**, décrit plus haut.

### Ce que change la version du 29 décembre 2026

L'ancien et le nouveau calcul ont joué les mêmes 1 292 courses françaises, avec 1 800 F au plus. Les gains sont estimés par le modèle recalé.

| Jeu | Un gain, avant | Un gain, après | Retour sans l'ordre, avant | Retour sans l'ordre, après | Valeur de l'ordre exact, avant | Valeur de l'ordre exact, après |
|---|---|---|---|---|---|---|
| Tickets simples | 17,4 % | 18,4 % | 43 F | 48 F | 36 F | 90 F |
| Champ réduit | 17,8 % | 16,6 % | 39 F | 44 F | 28 F | 83 F |
| Combinaison | 13,4 % | 13,2 % | 33 F | 36 F | non comptée | non comptée |

Ces retours sont ceux du calcul d'alors, trop beaux (voir ci-dessus). La fréquence des gains ne change pas (marge : 1 point). Le retour hors ordre exact monte un peu. L'ordre exact, quand il tombe, vaut deux à trois fois plus, parce que les chevaux sont écrits là où le public les écrit peu.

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

- **Les cotes du matin.** Leur mouvement est mesuré sur deux courses, et la cote internet du matin sur de petites courses seulement. Le fichier `donnees/releves.ndjson` garde chaque relevé des deux cotes : après une trentaine de courses, il faudra refaire ces mesures (réglages `matin`, `web` et `prevision` dans `site/moteur.js`).
- **Les habitudes du public.** Si beaucoup de joueurs suivaient ces propositions, les jeux choisis ne seraient plus sous-joués et l'avantage disparaîtrait.
- **L'ordre exact.** Son gain repose sur peu de gagnants : en 2026, la moitié des 4+1 en ont eu sept ou moins, et 15 courses sur 162 aucun.
- **Sans journal lisible.** Le calcul ne connaît plus la presse : il suppose que le public suit seulement les cotes, et l'avantage de « Perdre le moins » se réduit.
- **L'avenir.** Le public et la LONAB peuvent changer. Le fichier `Archives`, dans l'onglet Actions, relit les feuilles de résultats, les journaux ou les deux cotes du PMU d'une année. Il faut ensuite refaire le calcul.
