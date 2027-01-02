# Méthode, contrôles et limites

## 1. De la cote à la chance

- Chaque cheval reçoit une force pour chacune des cinq premières places. Elle dépend du logarithme de sa cote, par une courbe souple à neuf coudes (2,5 ; 4 ; 6 ; 9 ; 13 ; 19 ; 28 ; 42 et 65 contre 1).
- L'arrivée se tire place par place : la chance d'être premier est la force du cheval divisée par la somme des forces, puis on retire le premier et on recommence (modèle de Plackett-Luce).
- Au trot, la courbe tient compte de la force du favori, du nombre de partants et du départ : à l'autostart, la deuxième ligne et l'extérieur coûtent des chances ; en départ volté, le numéro compte aussi. En plat, un petit numéro vaut un peu mieux que sa cote.
- Au trot attelé, quatre informations s'ajoutent : niveau du cheval, valeur du driver par rapport à ses cotes, fautes récentes, repos de plus de 90 jours.
- Le niveau est un classement Elo : un cheval monte quand il devance des adversaires mieux classés que lui.
- Les coefficients sont appris sur 15 501 courses de 11 à 18 partants, de décembre 2024 à décembre 2026, avec les cotes de 30 minutes avant le départ. Entre 30 et 15 minutes avant le départ, les cotes bougent très peu (2 % en moyenne le 28 décembre 2026) : la même courbe sert jusqu'à l'arrêt des jeux.
- La cote imprimée dans le journal ajoute un peu à la cote PMU : poids 0,13 (± 0,04), mesuré sur 270 courses de 2026. Les listes de la presse n'ajoutent rien de mesurable.
- **Courses sages, courses folles.** Dans certaines courses les favoris se suivent à l'arrivée, dans d'autres tout se mélange, et rien ne dit d'avance lesquelles. Une seule courbe annonce alors des groupes de favoris trop rares. Depuis le 2 janvier 2027, les chances sont la moyenne de trois courses possibles : une folle (poids 1/6), une ordinaire (2/3), une sage (1/6). Réglage appris sur les 15 501 courses. La prévision s'améliore un peu : + 0,0041 (± 0,0010) par course au trot, + 0,0013 (± 0,0007) en plat, + 0,0019 (± 0,0027) en obstacle, en logarithme de vraisemblance. Au trot, les cinq groupes les plus probables sortaient 1,33 fois plus souvent qu'annoncé au 4+1, 1,14 fois au quarté et 1,07 fois au tiercé. Ce réglage ne trouve pas plus de gagnants : il annonce des chances plus justes.

**Deux caisses, deux cotes**

Le PMU tient deux caisses : celle de ses guichets et celle de son site internet. Chaque cheval a donc deux cotes. Depuis le 30 décembre 2026, le robot lit les deux.

- **Elles se ressemblent.** 30 minutes avant le départ, l'écart type entre les deux est de 0,19 (logarithme), et de 0,16 à la fin, sur 727 quintés de 2025 et 2026.
- **À la fin, la deuxième n'apporte presque rien.** Avec les cotes seules, un poids de 20 % améliore un peu la prévision de l'arrivée : + 0,006 (± 0,003) par course en logarithme de vraisemblance, dont + 0,010 au trot, + 0,012 en obstacle et rien en plat. Avec tout le calcul du site, le gain ne se voit plus : + 0,000 (± 0,003) sur 346 courses. Le site lui donne donc 20 % au trot et en obstacle, 0 % en plat.
- **Le matin, elle aide.** Les premières cotes reposent sur peu de paris, surtout aux guichets. Neuf heures avant le départ, la cote internet se trompe de 0,6 et celle des guichets de 1,1 (écart type du logarithme avec la cote de 30 minutes, cinq journées relevées par le robot du 29 décembre 2026 au 2 janvier 2027). Le site s'appuie donc davantage sur la première à ces heures-là.
- **Le public burkinabè suit la cote des guichets.** Son jeu se calcule donc sans la deuxième.
- **Elle sert de secours.** Si les guichets ne donnent rien à quatre heures du départ ou moins, le calcul prend la cote du site du PMU.

ZEturf n'est pas lu : son fichier `robots.txt` interdit aux robots les adresses qui donnent ses cotes. CanalTurf, qui affiche plusieurs bookmakers, réserve l'usage de ses données.

**La veille et le matin**

La courbe attend la cote de 30 minutes avant le départ. Un joueur qui a de la route joue bien plus tôt : le site prévoit donc cette cote.

- **La veille, le PMU n'a pas encore de cotes.** Le site les prévoit avec quatre informations du journal : la cote imprimée, la place dans les listes de la presse, le fait de n'être cité nulle part, le numéro. L'erreur (écart type du logarithme) passe de 0,40 avec la cote du journal telle quelle à 0,30. Coefficients appris par discipline sur 270 courses de 2026, essayés sur des courses mises de côté.
- **Le matin, les premières cotes du PMU reposent sur peu de paris.** Le site les mélange à cette prévision. Plus une cote risque encore de bouger, moins elle pèse. Les deux cotes du PMU comptent ensemble pour 90 % à quatre heures du départ, 81 % à cinq heures, 60 % à six heures et demie, 24 % à neuf heures.
- **Le mouvement des cotes vient de cinq journées.** Erreur de la cote prévue par le site, comparée à celle de 30 minutes (écart type du logarithme), du 29 décembre 2026 au 2 janvier 2027 : 0,27 dix heures avant le départ, 0,23 sept heures avant, 0,16 cinq heures avant, 0,10 quatre heures avant, 0,08 deux heures avant.
- **Sans journal lisible**, le site part de chevaux tous égaux et laisse parler les deux cotes du PMU. Dix heures avant le départ, l'erreur est de 0,47, contre 1,14 avant le 2 janvier 2027.

Les mêmes 270 courses, jouées avec 1 500 F et la seule cote des guichets, selon ce que l'on sait à chaque moment. Chance de toucher un gain, calculée avec les cotes de 30 minutes avant le départ :

| Jeu choisi | Toucher souvent | Perdre le moins |
|---|---|---|
| 30 minutes avant le départ | 16,6 % | 16,4 % |
| Quatre heures avant l'arrêt des jeux | 16,3 % | 16,1 % |
| Six heures avant l'arrêt des jeux | 15,8 % | 15,6 % |
| La nuit, vers 5 h | 15,5 % | 15,2 % |
| La veille, avec le journal seul | 15,2 % | 15,0 % |

Le matin est simulé : aux cotes connues de 30 minutes avant le départ, on ajoute un mouvement tiré au sort, de 12 % à quatre heures de l'arrêt, 30 % à six heures, 55 % la nuit. La conclusion résiste à l'erreur : si les cotes de 9 h bougeaient deux fois et demie plus que mesuré, jouer à cette heure-là coûterait encore environ un point de chance seulement.

**Corrigé le 29 décembre 2026.** L'ancienne courbe n'avait que deux coudes et faisait des bosses. Au trot, elle donnait 64 % de chances de finir dans les cinq premiers aux chevaux entre 5 et 6,5 contre 1 ; ils y finissent 58 fois sur 100. En cherchant les tickets « qui paient bien », le site tombait justement sur ces erreurs : ses combinaisons préférées sortaient 0,54 à 0,79 fois ce qui était prévu. Avec la nouvelle courbe, contrôlée sur des courses qui n'ont pas servi à l'apprendre, ce rapport est de 1,02 (± 0,07).

**Essayé et écarté le 28 décembre 2026.** Le passé des chevaux en plat et en obstacle (niveau, forme, jockey, entraîneur, repos, poids, place à la corde, gains par course) a été testé sur toutes les courses de 2026, avec un calcul appris sur 2025. Il ne fait pas toucher plus souvent : 37,9 % contre 38,0 % avec trois couplés placés en plat. Au trot, ajouter encore des informations n'apporte rien non plus. Le moment du relevé compte bien plus : en plat, 33 % avec les cotes de 30 minutes avant le départ, 39 % avec les cotes finales, qui arrivent après l'arrêt des jeux de la LONAB.

**Mesuré le 2 janvier 2027, pas encore utilisé : les autres paris du PMU.** Le PMU publie aussi l'argent misé sur chaque cheval au placé, au couplé, au 2 sur 4, au tiercé, au quarté+ et au quinté+.

- Sur 727 quintés de 2025 et 2026, aucune de ces caisses n'apporte rien seule. Ensemble, elles améliorent la prévision des cinq premiers : + 0,054 (± 0,011) par course, confirmé sur la moitié des courses mise de côté.
- Avec sept tickets, le bon tiercé sortirait dans 18,6 % des courses au lieu de 16,6 % (écart : 1,9 point, ± 0,8).
- Mais ce gain est mesuré avec l'argent de la fin. Dans les vingt dernières minutes avant le départ, ces caisses n'en ont encore reçu que 12 à 25 % (quatre courses françaises du 2 janvier 2027). Plus tôt, leur avis est trop incertain, et il peut faire plus de mal que de bien.
- Le robot les note donc sans s'en servir (`donnees/mises.ndjson`). Après une trentaine de courses, on saura à partir de quelle heure elles aident.

**Essayé et écarté le 2 janvier 2027 : un calcul plus souple.** Un apprentissage automatique (arbres de décision) avec le passé des chevaux, réappris mois après mois sur 11 186 courses, prévoit mieux les petites courses : + 0,033 au trot, + 0,096 en plat, + 0,035 en obstacle. Au quinté, presque rien : + 0,025 (± 0,014). Surtout, il n'y trouve pas plus de bons groupes de chevaux : entre 3,3 points de moins et 0,6 point de plus sur 521 quintés.

**La limite.** Passer des cotes de 30 minutes aux cotes finales vaut + 0,18 par course, plus que tous ces essais réunis. C'est l'argent des dernières minutes, et il arrive après l'arrêt des jeux de la LONAB.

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
- « Trouver le désordre » cherche tous les bons chevaux sur un même ticket. Au quarté et au tiercé, ce but devient « Trouver l'ordre » (voir plus bas).
- Le but conseillé est « Trouver le désordre » au 4+1, « Trouver l'ordre » au tiercé et « Perdre le moins » au quarté. Le site le choisit tant que le visiteur n'en a pas pris un autre.
- Le site conseille parfois de miser moins que le montant saisi.

**Trouver le désordre**

Au 4+1, une grande combinaison contient souvent les cinq bons chevaux alors que les tickets proposés ne les réunissent pas. C'est une question de prix : une combinaison de huit chevaux, c'est 56 tickets, 16 800 F. Cinq tickets ne peuvent pas la remplacer. Ce but, ajouté le 30 décembre 2026, cherche les cinq bons chevaux pour moins cher.

- Il prend les groupes de chevaux les plus probables, un par ticket, jusqu'à 60 tickets. Note d'un groupe : sa chance multipliée par son gain à la puissance 0,3. Un cheval figure dans quatre tickets sur cinq au plus.
- Mesuré avec la version du 30 décembre 2026 : au même prix, 16 800 F, ces tickets trouvent le désordre plus souvent que la combinaison de huit chevaux : 28 % contre 19 % des 161 courses au 4+1 de 2026. Avec 9 900 F, ils en trouvent déjà autant qu'elle : 18 %.

Désordre trouvé au 4+1, 161 courses de 2026, réglages appris sur d'autres courses, moyenne de deux découpages :

| Mise | Trouver le désordre | Toucher souvent | Perdre le moins | Annoncé pour « Trouver le désordre » |
|---|---|---|---|---|
| 1 500 F | 6,2 % | 3,4 % | 2,8 % | 5,4 % |
| 3 000 F | 7,5 % | 4,3 % | 5,6 % | 8,7 % |
| 6 000 F | 12,1 % | 9,0 % | 9,3 % | 14,4 % |

- **Le prix à payer.** Avec 3 000 F, un gain quelconque tombe dans 21 % des courses, contre 26 % pour « Toucher souvent ». Le retour, lui, ne diffère pas de façon sûre.

**Trouver l'ordre**

Au quarté et au tiercé, toucher c'est déjà trouver le désordre. Depuis le 2 janvier 2027, ce but y cherche donc l'ordre exact : mêmes groupes de chevaux, mais chaque ticket est écrit dans l'ordre le plus probable, au lieu de l'ordre qui paie le mieux.

Ordre exact trouvé avec sept tickets, 6 270 courses françaises jouées en tiercé puis en quarté, réglages appris sur d'autres jours :

| Pari | Ordre le plus probable | Ordre qui paie le mieux |
|---|---|---|
| Tiercé | 5,5 % (annoncé : 5,4 %) | 2,6 % (annoncé : 2,8 %) |
| Quarté | 1,1 % (annoncé : 1,1 %) | 0,5 % (annoncé : 0,5 %) |

- **Deux fois plus d'ordres, mais moins payés :** ce sont ceux des favoris. Avec 1 500 F, sur 3 221 courses françaises et avec des gains estimés, un ordre trouvé vaut en moyenne 9 500 F au lieu de 17 000 F au tiercé, et 56 000 F au lieu de 168 000 F au quarté.
- **Au tiercé, le retour est le même**, ordre compris : 63 F (± 9) pour 100 F, contre 59 F (± 8) pour « Perdre le moins ». Le site y conseille ce but.
- **Au quarté, il est sans doute plus faible :** 58 F (± 20) contre 94 F (± 32). Le site y conseille « Perdre le moins ».

Chances moyennes avec ce but, ou avec « Trouver le désordre » au 4+1, courses de 2026 :

| Pari | Mise | Désordre | Ordre exact |
|---|---|---|---|
| Tiercé | 1 500 F | 19 % | 1 sur 19 |
| Tiercé | 3 000 F | 31 % | 1 sur 12 |
| Tiercé | 6 000 F | 38 % | 1 sur 7 |
| Quarté | 1 500 F | 9 % | 1 sur 140 |
| Quarté | 3 000 F | 15 % | 1 sur 80 |
| Quarté | 6 000 F | 24 % | 1 sur 50 |
| 4+1 | 1 500 F | 5 % | 1 sur 1 700 |
| 4+1 | 3 000 F | 9 % | 1 sur 1 100 |
| 4+1 | 6 000 F | 14 % | 1 sur 700 |

**Choisir ses jours**

Un bon jour pour le désordre donne au moins 1 chance sur 10 de le trouver avec 1 500 F. En 2026, c'était le cas de 98 courses sur 346 : 44 tiercés sur 49, 42 quartés sur 136, 12 courses au 4+1 sur 161.

| 1 500 F par course, courses de 2026 | Misé | Désordres trouvés (prévus) | Ordres trouvés (prévus) | Rendu pour 100 F, ordre compris |
|---|---|---|---|---|
| Tous les jours, 346 courses | 500 200 F | 31,5 (30,3) | 4 (3,6) | 61 F |
| Les bons jours, 98 courses | 138 900 F | 17,5 (16,8) | 3 (3,1) | 52 F |
| Tiercés à 3 000 F et autres bons jours à 1 500 F, 104 courses | 223 700 F | 26 (23,1) | 7 (4,7) | 108 F |

- Les bons jours donnent plus de la moitié des désordres pour un peu plus d'un quart de la mise. Le retour pour 100 F ne monte pas : on perd moins parce que l'on joue moins.
- Le 108 F de la dernière ligne est un coup de chance : 7 ordres au lieu des 4 ou 5 prévus. Sans l'ordre, cette ligne rend 48 F.
- Sur 3 221 courses françaises, les jours annoncés à 1 chance sur 10 ou plus promettaient 17,5 % de désordres ; 17,0 % (± 1,1) sont sortis.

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
| Perdre le moins | 500 500 F | 15 % | 39 F (± 13) | 405 500 F, 12 000 F |
| Toucher souvent | 500 500 F | 15 % | 44 F (± 17) | 12 000 F |
| Trouver le désordre ou l'ordre | 500 200 F | 17 % | 53 F (± 17) | 27 500 F, 5 000 F, 5 000 F, 12 500 F |
| Récupérer ma mise | 469 400 F | 13 % | 47 F (± 18) | 12 000 F |
| Viser gros | 497 200 F | 9 % | 36 F (± 11) | 23 500 F, 24 000 F, 12 000 F, 355 500 F |
| **Un seul jeu, 1 500 F au plus (combinaison : 1 800 F au plus)** | | | | |
| Tickets simples | 498 600 F | 13 % | 31 F (± 9) | 405 500 F, 12 000 F |
| Champ réduit | 500 500 F | 16 % | 53 F (± 18) | 23 500 F, 24 000 F, 8 000 F, 318 500 F |
| Combinaison | 465 000 F | 9 % | 32 F (± 8) |  |
| **Couplés, 1 500 F au plus par course** | | | | |
| Perdre le moins | 519 000 F | 25 % | 56 F (± 9) |  |
| Toucher souvent | 519 000 F | 38 % | 48 F (± 4) |  |
| Récupérer ma mise | 470 000 F | 33 % | 51 F (± 5) |  |
| Viser gros | 501 300 F | 11 % | 77 F (± 16) |  |

Ce que cela dit :

- **Le calcul ne devine pas mieux les arrivées que les cotes.** Il choisit des jeux qui paient mieux quand ils touchent.
- **Toutes les propositions perdent sur la durée.** 346 courses ne suffisent pas à départager deux propositions : les marges se recouvrent. Un seul gros désordre déplace une ligne de 10 F.
- **Quand un jeu touche, il paie ce qui était prévu** (version du 30 décembre 2026). Somme des gains publiés divisée par la somme des gains prévus : 1,06 (± 0,06) pour « Perdre le moins », 1,10 (± 0,06) pour « Toucher souvent ».
- **Au jeu principal, l'ordre exact prend 40 % des gains.** Sans lui, un ticket ordinaire rend environ 33 F pour 100 F. Le trouver tient de la chance.
- **À prix égal, la combinaison et le champ à 2X touchent moins souvent.** Au 4+1, avec 1 800 F : un gain dans 12 % des courses pour une combinaison de six chevaux et 10 % pour un champ à 2X, contre 17 % pour six tickets et 24 % pour un champ réduit.

### Ce que change la version du 2 janvier 2027

- **Des chances mieux annoncées**, avec le mélange de courses sages et folles (première partie).
- **« Trouver l'ordre »** au quarté et au tiercé, et un but conseillé qui dépend du pari du jour.
- **Bon jour ou mauvais jour pour le désordre**, affiché en haut de la page.
- **Des cotes de la nuit et du matin plus sûres**, surtout sans journal lisible.
- **Un journal mal daté est retrouvé.** Le 2 janvier 2027, la LONAB a mis la mauvaise année dans le nom du fichier. Un jour sans course est maintenant reconnu : celui du 1er janvier avait été compté comme joué.
- Le bilan suit désormais les tickets du but conseillé. Le champ, la combinaison et les couplés gardent « Perdre le moins ».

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

Chances annoncées et observées sur 3 221 courses françaises, avec des réglages appris sur d'autres jours (version du 2 janvier 2027) :

| Jeu | Un gain, annoncé | Un gain, observé | Désordre, annoncé | Désordre, observé | Ordres exacts, attendus | Ordres exacts, trouvés |
|---|---|---|---|---|---|---|
| Perdre le moins, 1 500 F | 15,4 % | 15,6 % (± 0,6) | 10,3 % | 10,9 % | 31 | 33 |
| Toucher souvent, 1 500 F | 15,5 % | 16,1 % (± 0,6) | 10,5 % | 11,3 % | 32 | 38 |
| Trouver le désordre ou l'ordre, 1 500 F | 15,1 % | 15,4 % (± 0,6) | 10,4 % | 11,0 % | 60 | 61 |
| Trouver le désordre ou l'ordre, 3 000 F | 23,0 % | 23,6 % (± 0,7) | 17,2 % | 17,7 % | 101 | 95 |

- **Jour facile, jour difficile.** Le site mesure la chance de toucher un gain avec 1 500 F au jeu choisi. Pour les tickets et les champs, les trois tiers de l'année 2026 annonçaient 7, 15 et 28 % ; 7, 14 et 24 % ont été observés. Pour les couplés : 30, 41 et 52 % annoncés ; 28, 39 et 47 % observés.
- Par tranche de cotes, les chances annoncées et observées de finir dans les cinq premiers se tiennent à 3 points près sur 15 501 courses.

### Les gains prévus

- Le gain publié tombe huit fois sur dix entre 0,65 et 1,9 fois le gain prévu au jeu principal, et entre 0,65 et 1,5 fois au couplé.

## 5. Ce qui reste fragile

- **Les cotes du matin.** Leur mouvement est mesuré sur cinq journées seulement. Le fichier `donnees/releves.ndjson` garde chaque relevé des deux cotes : après une trentaine de courses, il faudra refaire ces mesures (réglages `matin`, `web` et `prevision` dans `site/moteur.js`).
- **Les habitudes du public.** Si beaucoup de joueurs suivaient ces propositions, les jeux choisis ne seraient plus sous-joués et l'avantage disparaîtrait.
- **L'ordre exact.** Son gain repose sur peu de gagnants : en 2026, la moitié des 4+1 en ont eu sept ou moins, et 15 courses sur 162 aucun.
- **Sans journal lisible.** Le calcul ne connaît plus la presse : il suppose que le public suit seulement les cotes, et l'avantage de « Perdre le moins » se réduit.
- **L'avenir.** Le public et la LONAB peuvent changer. Le fichier `Archives`, dans l'onglet Actions, relit les feuilles de résultats, les journaux ou les deux cotes du PMU d'une année. Il faut ensuite refaire le calcul.
