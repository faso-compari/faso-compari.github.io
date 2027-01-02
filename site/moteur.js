// moteur.js : chances, gains et propositions. Aucun accès réseau.
// Le même fichier tourne dans le navigateur et dans le robot (GitHub Actions).

export const REG = {
  // Chance de chaque cheval à chaque place selon sa cote. Une ligne par place : [force de la cote, changement de force à chaque coude, effets propres à la discipline].
  // Effets. trot : force du favori, taille du champ, départ à l'autostart (deuxième ligne, rang dans la ligne), numéro en départ volté. plat : numéro.
  // trotPasse = trot attelé dont on connaît le passé : en plus, fautes, niveau, driver, repos de plus de 90 jours.
  // r = cotes de 30 minutes avant le départ, m = dernières minutes. Appris sur 15 501 courses françaises de 11 à 18 partants (décembre 2024 à décembre 2026).
  coudes: [2.5, 4, 6, 9, 13, 19, 28, 42, 65],
  courbe: {
    trot: {
      r: [[0.566, -0.207, -0.149, -0.249, -0.16, 0.034, -0.142, -0.086, -0.082, -0.039, 0.12, -0.029, -0.128, -0.005, -0.114],
        [0.151, -0.162, -0.153, -0.272, -0.264, -0.138, -0.085, -0.114, 0.006, 0.085, 0.093, 0.061, -0.036, -0.151, 0.059],
        [-0.014, -0.138, -0.097, -0.178, -0.264, -0.13, -0.088, -0.195, -0.123, 0.019, 0.104, 0.042, 0.006, -0.325, 0.068],
        [-0.337, -0.102, -0.171, -0.162, -0.259, -0.257, -0.148, -0.073, -0.272, -0.154, 0.137, 0.05, -0.027, -0.222, 0.183],
        [-0.35, -0.05, -0.137, -0.121, -0.204, -0.198, -0.179, -0.21, -0.128, 0.018, 0.134, 0.121, 0.057, -0.095, 0.158]],
      m: [[0.758, -0.129, -0.125, -0.201, -0.025, 0.05, -0.15, -0.182, -0.142, -0.14, 0.004, -0.065, -0.09, 0.045, -0.132],
        [0.219, -0.113, -0.175, -0.239, -0.23, -0.078, 0.004, -0.155, -0.212, -0.148, 0.02, 0.039, -0.002, -0.114, 0.048],
        [0.025, -0.126, -0.044, -0.207, -0.238, -0.021, -0.065, -0.185, -0.342, -0.274, 0.101, 0.007, 0.035, -0.299, 0.06],
        [-0.328, -0.076, -0.168, -0.163, -0.237, -0.123, -0.169, -0.123, -0.354, -0.426, 0.132, 0.005, -0.002, -0.205, 0.181],
        [-0.388, -0.034, -0.156, -0.149, -0.132, -0.137, -0.181, -0.192, -0.225, -0.341, 0.143, 0.083, 0.076, -0.087, 0.162]] },
    trotPasse: {
      r: [[0.678, -0.126, -0.104, -0.195, -0.15, -0.015, -0.179, -0.086, -0.082, -0.05, 0.142, -0.035, -0.138, -0.075, -0.153, 0.73, 0.092, 0.645, 0.013],
        [0.226, -0.104, -0.094, -0.246, -0.226, -0.138, -0.135, -0.095, 0.042, 0.087, 0.123, 0.054, -0.002, -0.102, 0.019, 0.112, 0.219, 1.866, -0.094],
        [0.04, -0.1, -0.041, -0.19, -0.217, -0.109, -0.082, -0.154, -0.111, 0.038, 0.125, 0.061, 0.042, -0.362, -0.048, -0.28, 0.252, 2.079, -0.092],
        [-0.357, -0.087, -0.157, -0.202, -0.168, -0.168, -0.179, -0.125, -0.225, -0.158, 0.167, 0.037, -0.076, -0.202, 0.161, -0.374, 0.255, 2.371, -0.239],
        [-0.249, -0.029, -0.07, -0.064, -0.199, -0.164, -0.166, -0.216, -0.102, 0.089, 0.146, 0.129, 0.009, -0.059, 0.1, -0.884, 0.177, 2.275, -0.293]],
      m: [[0.879, -0.065, -0.103, -0.128, -0.025, -0.014, -0.182, -0.198, -0.138, -0.124, 0.028, -0.081, -0.093, -0.02, -0.154, 0.364, -0.043, 0.902, 0.028],
        [0.311, -0.06, -0.128, -0.202, -0.215, -0.08, -0.065, -0.125, -0.155, -0.108, 0.054, 0.031, 0.037, -0.06, 0.017, -0.158, 0.112, 1.989, -0.074],
        [0.064, -0.103, -0.025, -0.193, -0.19, -0.066, -0.035, -0.164, -0.294, -0.177, 0.085, 0.033, 0.073, -0.333, -0.048, -0.471, 0.172, 2.126, -0.072],
        [-0.317, -0.072, -0.159, -0.151, -0.145, -0.089, -0.188, -0.167, -0.338, -0.386, 0.192, -0.01, -0.052, -0.182, 0.164, -0.503, 0.199, 2.369, -0.224],
        [-0.302, -0.02, -0.078, -0.122, -0.166, -0.082, -0.125, -0.242, -0.247, -0.192, 0.146, 0.092, 0.027, -0.05, 0.106, -0.959, 0.141, 2.261, -0.284]] },
    plat: {
      r: [[0.855, 0.023, -0.09, -0.152, -0.176, -0.057, 0.108, 0.127, 0.058, 0.043, -0.192],
        [0.596, 0.002, -0.082, -0.113, -0.241, -0.201, -0.051, 0.158, 0.107, 0.035, -0.095],
        [0.471, -0.009, -0.051, -0.217, -0.219, -0.069, -0.076, 0.026, -0.003, 0.001, -0.14],
        [0.42, -0.036, -0.061, -0.114, -0.171, -0.074, -0.083, -0.079, -0.024, -0.04, -0.075],
        [0.328, -0.037, -0.098, -0.089, -0.114, -0.146, -0.05, -0.046, 0.004, 0.002, -0.109]],
      m: [[1.097, 0.02, -0.002, -0.079, -0.101, -0.031, -0.035, 0.018, 0.043, 0.016, -0.074],
        [0.761, 0.004, -0.064, -0.079, -0.091, -0.183, -0.076, -0.001, 0.003, -0.001, 0.005],
        [0.566, -0.024, -0.065, -0.121, -0.159, -0.093, -0.024, -0.139, -0.127, -0.031, -0.053],
        [0.444, -0.016, -0.054, -0.107, -0.188, -0.054, -0.057, -0.166, -0.106, -0.065, 0],
        [0.426, -0.023, -0.042, -0.044, -0.162, -0.023, -0.084, -0.151, -0.104, -0.018, -0.045]] },
    obstacle: {
      r: [[0.997, -0.006, -0.036, -0.038, -0.066, -0.035, -0.001, 0.018, 0.006, 0.001],
        [0.822, -0.009, -0.001, -0.015, -0.02, -0.059, -0.092, -0.039, -0.019, -0.004],
        [0.627, -0.006, -0.027, -0.038, -0.046, -0.034, -0.025, -0.021, 0.006, 0.009],
        [0.482, 0.005, 0.005, -0.052, -0.116, -0.072, -0.001, 0.013, 0.011, -0.011],
        [0.396, 0, -0.015, -0.047, -0.063, -0.065, -0.058, -0.033, 0.002, 0.012]],
      m: [[1.125, 0.009, -0.005, -0.005, -0.033, -0.021, -0.02, 0.004, 0.013, 0.005],
        [0.916, -0.002, 0.001, 0.012, 0.02, -0.067, -0.099, -0.041, -0.021, -0.01],
        [0.669, -0.006, -0.014, -0.019, -0.027, -0.022, -0.053, -0.063, -0.036, -0.005],
        [0.461, 0.004, 0.004, -0.043, -0.108, -0.088, -0.041, -0.02, -0.009, -0.002],
        [0.377, -0.002, -0.017, -0.038, -0.069, -0.077, -0.071, -0.054, -0.025, 0.003]] }
  },
  // La veille, on prévoit la cote PMU de 30 minutes avant le départ avec le journal : [cote du journal, note de presse, cheval cité par personne, numéro / 10].
  // Appris sur 270 courses de 2026. ecart : erreur de cette prévision (écart type du logarithme). total : somme des 1 / cote, stable au PMU.
  // etire : une prévision est toujours trop sage. Sans aucune cote du PMU, on élargit ses écarts de 10 % : les chances annoncées la veille sont alors les bonnes.
  prevision: { trot: [.471, -1.504, .254, -.012], plat: [.398, -1.085, .134, -.148], obstacle: [.397, -1.02, .222, -.067], ecart: .3, total: 1.186, etire: 1.1 },
  // Le PMU tient une deuxième caisse, celle de son site internet, donc une deuxième cote. part : son poids dans les chances d'arrivée à la fin.
  // Mesuré sur 727 quintés de 2025 et 2026 : petit gain au trot et en obstacle, aucun en plat. ecart : différence habituelle entre les deux cotes au même moment (écart type du logarithme).
  // bouge, des, pas : de combien elle bouge encore avant les 30 dernières minutes, comme ci-dessous. La nuit, elle est bien plus fiable que celle des guichets, qui n'ont pas encore reçu beaucoup de paris
  // (écart avec la cote de la fin à neuf heures du départ : 0,6 contre 1,1). Mesuré par le robot sur trois journées, du 31/12/2026 au 02/01/2027.
  web: { part: { trot: .2, plat: 0, obstacle: .2 }, ecart: .2, bouge: .1, des: 170, pas: 210 },
  // De combien une cote des guichets bouge encore avant les 30 dernières minutes : 10 % jusqu'à quatre heures du départ, puis de plus en plus en remontant vers la nuit (17 % à cinq heures, 35 % à six heures et demie, 110 % à neuf heures).
  // Mesuré par le robot sur cinq journées, du 29/12/2026 au 02/01/2027.
  matin: { bouge: .1, des: 230, pas: 130, resserre: .9 }, // resserre : sans prévision, on rapproche les cotes du matin de leur moyenne
  // masse = gains distribués un jour ordinaire ; semaine et couples = la même chose selon le jour (0 = dimanche). parTicket = part distribuée d'une combinaison.
  // Tout vient des 351 feuilles de résultats de la LONAB de 2026 : elle reverse environ 55 % des mises (163 F sur 300 au 4+1).
  type: {
    '4+1':    { m: 5, prix: 300, masse: 165e6, semaine: { 0: 180e6, 2: 157e6, 3: 161e6, 5: 215e6 }, parTicket: 163, ratio: 50, pMin: .0006, partOrdre: .018, commun: 3, masseCouple: 43e6 },
    'Quarté': { m: 4, prix: 200, masse: 130e6, semaine: { 1: 120e6, 2: 131e6, 4: 137e6 }, parTicket: 114, ratio: 12, pMin: .002,  partOrdre: .05, commun: 2, masseCouple: 38e6 },
    'Tiercé': { m: 3, prix: 200, masse: 112e6, semaine: {}, parTicket: 110, ratio: 5,  pMin: .006,  partOrdre: .2,  commun: 1, masseCouple: 24e6 }
  },
  couplesSemaine: { 0: 44e6, 1: 36e6, 2: 41e6, 3: 37e6, 4: 39e6, 5: 47e6, 6: 24e6 },
  couple: { prix: 500, mini: 500 },
  // Le jeu du public de la LONAB, mesuré sur 270 courses de 2026 (cotes, journal et nombre de gagnants). Il suit la cote PMU de 30 minutes avant le départ,
  // un peu la cote du journal, beaucoup les listes de la presse imprimées dans le journal, et il joue trop les « secondes chances ».
  // poids : [cote PMU, courbure autour de 12/1, cote du journal, numéro, presse, seconde chance]. presse = avec le journal du jour, cotes = sans lui.
  public: {
    // Au jeu principal, deux joueurs sur trois suivent les cotes, un sur cinq copie les listes de la presse, le reste joue au hasard. k : dispersion du nombre de gagnants.
    // ordre : comment ils écrivent leurs chevaux (gamma = force de la cote, hasard = part écrite sans ordre, k = dispersion).
    principal: {
      presse: { groupes: [{ part: .668, poids: [.615, .221, .312, .194, 0, 0] }, { part: .202, poids: [1.091, 0, 0, 0, 3.335, 0] }], hasard: .13, parTicket: { 5: 147.5, 4: 99.5, 3: 102.2 }, k: 7.89, ordre: { gamma: 1.212, hasard: .308, k: 3.3 } },
      cotes: { groupes: [{ part: .79, poids: [1.231, .185, 0, .208, 0, 0] }], hasard: .21, parTicket: { 5: 140.5, 4: 96.2, 3: 93.5 }, k: 4.92, ordre: { gamma: 1.248, hasard: .242, k: 2.31 } }
    },
    gagnant: { presse: { poids: [.684, -.338, .119, 0, .761, .218], parTicket: 739 }, cotes: { poids: [1.038, -.326, 0, 0, 0, 0], parTicket: 746 } },
    place: { presse: { poids: [.567, -.193, 0, 0, .877, .222], parTicket: 395 }, cotes: { poids: [.844, -.154, 0, 0, 0, 0], parTicket: 398 } }
  },
  // Toutes les courses ne sont pas aussi sages : dans certaines les favoris se suivent à l'arrivée, dans d'autres tout se mélange. Écart type (logarithme) de cette sagesse d'une course à l'autre.
  // Appris sur 15 501 courses françaises. Sans lui, les groupes de favoris étaient annoncés trop rares : au trot, les cinq groupes les plus probables sortent 1,33 fois plus que prévu au 4+1, 1,14 au quarté, 1,07 au tiercé.
  sagesse: { trot: .24, plat: .18, obstacle: .24 },
  paires: [-.06, .07],       // correction des paires, mesurée sur les mêmes 270 courses
  journalChance: .13,        // la cote du journal ajoute un peu à la cote PMU pour prévoir l'arrivée (270 courses de 2026) ; la presse, rien de mesurable
  plafond: 2 / 3, sur: .5,   // dès trois couplés, un même cheval figure dans deux couplés sur trois au plus, sauf s'il a plus d'une chance sur deux de finir dans les trois premiers
  perdre: 1,                 // « Perdre le moins » : poids du retour moyen face à la chance de toucher
  hausseCagnotte: .33,       // une cagnotte de 100 millions fait monter les mises de 39 % (seize jours de 2026)
  report: .08,               // quand personne ne trouve l'ordre, le désordre reçoit 8 % de la masse et 32 % sont reportés
  poidsOrdre: .3,            // 4+1 : part de la valeur de l'ordre exact qui compte dans le choix des tickets
  plafondTicket: .8, sur5: .75, // dès cinq tickets, un cheval figure dans quatre tickets sur cinq au plus, sauf s'il finit dans les premiers plus de trois fois sur quatre
  // Le calcul est trop beau pour les jeux qu'il juge très rentables : au-dessus de 30 F pour 100 F, seul un quart du surplus se vérifie (3 221 courses françaises et les 346 courses de 2026).
  // Raison : en cherchant ce qui paie le mieux, on tombe sur les groupes de chevaux dont la chance ou le gain est surestimé.
  retour: { seuil: .3, part: .25 },
  chancePerdre: .6,          // « Perdre le moins » : poids des chances d'un gain face au retour
  desordre: .3,              // but « Trouver le désordre » : note = chance × gain^0,3. La chance baisse à peine (7,7 % au lieu de 7,9 % avec 3 000 F au 4+1), le retour monte de 38 à 44 F pour 100 F
  bruitCouple: .95,          // calage : sur 346 courses, les couplés rendent un peu moins que le calcul brut (partants retirés tard, choix trop optimistes)
  poids: { frequence: 1, mixte: .6, valeur: .15 }
};

const fl500 = x => 500 * Math.floor(x / 500 + 1e-9), pr500 = x => 500 * Math.floor(x / 500 + .5); // arrondi en dessous, arrondi au plus proche
const somme = l => l.reduce((a, b) => a + b, 0);
export const bits = M => { const r = []; for (let i = 0; M; i++, M >>= 1) if (M & 1) r.push(i); return r; };
export const nbBits = M => { let c = 0; while (M) { M &= M - 1; c++; } return c; };
const masque = l => l.reduce((m, i) => m | 1 << i, 0);
const permutations = a => a.length < 2 ? [a] : a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
const hasard = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- partage de la masse par la LONAB (règles déduites des résultats publiés) ---------- */

// Vérifié sur 113 feuilles de 2026 : bonus exact partout, désordre exact 100 fois et à 500 F près sinon.
// vide = chance que personne n'ait trouvé l'ordre (1 ou 0 quand le nombre de gagnants est connu)
export function partage41(T, cO, cD, No, Nd, Nb, vide = No > 0 ? 0 : 1) {
  Nd = Math.max(Nd, 1e-9); Nb = Math.max(Nb, 1e-9);
  // Les écarts minimaux (désordre = 20 bonus, ordre = 50 désordres) se calculent sans la cagnotte, ajoutée ensuite : feuille du 27/12/2026
  let b = .3 * T / Nb, d = .3 * T / Nd, o = .4 * T / (No > 0 ? No : 1);
  if (d < 20 * b) { b = .6 * T / (Nb + 20 * Nd); d = 20 * b; }
  if (No > 0 && o < 50 * d) { b = T / (Nb + 20 * Nd + 1000 * No); d = 20 * b; o = 50 * d; }
  const fb = Math.max(500, fl500(b)), fd = pr500(d + (cD + REG.report * T * vide + (b - fb) * Nb * 3 / 7) / Nd);
  if (No > 0) o = (T + cO + cD - fb * Nb - fd * Nd) / No;
  return { o, d: fd, b: fb };
}
export function partageQT(T, cO, cD, No, Nd, k) {
  let d = (.6 * T + cD) / Nd; const o = (.4 * T + cO) / Math.max(No, 1e-9);
  if (o < k * d) d = (T + cO + cD) / (Nd + k * No);
  return Math.max(500, fl500(d));
}
const payeCouple = (M, part, N) => Math.max(REG.couple.mini, pr500(part * M / Math.max(N, 1)));
// La cote que suit le public : celle de 30 minutes avant le départ. Lue par le robot en fin de matinée (ref), prévue avant (prevue).
const suivie = h => h.prevue > 1 ? h.prevue : h.ref > 1 ? h.ref : h.pmu;
// Part de chaque cheval dans le jeu du public (somme 1)
function partsPublic(chevaux, jeu) {
  const { poids: p, parTicket } = REG.public[jeu][chevaux.some(c => c.presse > 0) ? 'presse' : 'cotes'], v = chevaux.map(c => { const l = Math.log(suivie(c)); return Math.exp(-p[0] * l - p[1] * (l - Math.log(12)) ** 2 / 2 - p[2] * Math.log(c.journal) - p[3] * c.num / 10 + p[4] * (c.presse || 0) + p[5] * (c.rang === 'seconde' ? 1 : 0)); }), t = somme(v), u = v.map(x => x / t);
  return { v: u, z: (1 - somme(u.map(x => x * x))) / 2, parTicket };
}

// Jeu principal : groupes de joueurs. qDe = part du jeu sur un ensemble de m chevaux, qBonus = part qui a les quatre premiers mais pas le cinquième
const appel = (h, p) => { const l = Math.log(suivie(h)); return Math.exp(-p[0] * l - p[1] * (l - Math.log(12)) ** 2 / 2 - p[2] * Math.log(h.journal) - p[3] * h.num / 10 + p[4] * (h.presse || 0) + p[5] * (h.rang === 'seconde' ? 1 : 0)); };
function publicPrincipal(chevaux, m) {
  const R = REG.public.principal[chevaux.some(c => c.presse > 0) ? 'presse' : 'cotes'], n = chevaux.length; let CB = 1; for (let i = 0; i < m; i++) CB = CB * (n - i) / (i + 1);
  const G = R.groupes.map(g => { const a = chevaux.map(h => appel(h, g.poids)), t = somme(a), v = a.map(x => x / t), e = [1, 0, 0, 0, 0, 0]; v.forEach(x => { for (let k = 5; k > 0; k--) e[k] += x * e[k - 1]; }); return { part: g.part, v, Z: e[m] }; }), h = R.hasard / CB;
  const qDe = M => { let q = h; for (const g of G) { let p = g.part / g.Z; for (let i = 0, x = M; x; i++, x >>= 1) if (x & 1) p *= g.v[i]; q += p; } return q; };
  const qBonus = (Q, y) => { let q = h * (n - 5); for (const g of G) { let p = g.part / g.Z, t = 1 - g.v[y]; for (let i = 0, x = Q; x; i++, x >>= 1) if (x & 1) { p *= g.v[i]; t -= g.v[i]; } q += p * Math.max(t, 0); } return q; };
  return { R, G, h, qDe, qBonus, ecrit: chevaux.map(x => Math.exp(-R.ordre.gamma * Math.log(suivie(x)))), bruit: R.k / (R.k - 1) };
}
// Part moyenne de la masse par gagnant quand on attend mu autres gagnants, avec un nombre de gagnants dispersé (loi binomiale négative)
const partGagnant = (mu, k) => mu < 1e-6 ? 1 : k * (1 - (k / (k + mu)) ** (k - 1)) / (mu * (k - 1));

/* ---------- cotes de la veille et du matin ---------- */

// La cote que le PMU affichera 30 minutes avant le départ, vue d'avance. La veille, le journal et la presse la prévoient ; le matin, les cotes du PMU prennent le relais à mesure qu'elles se fixent.
// Chaque source pèse selon sa précision : le journal, la cote des guichets (pmu) et celle du site du PMU (web), présentes ou non.
// Sans journal complet, on part de chevaux tous égaux (écart type habituel des cotes : 1) et les deux cotes du PMU font le reste.
// chevaux : [{ num, journal, presse, pmu, web, np }]. minutes : temps avant le départ. Rend { numéro: cote }, ou null sans journal ni cotes.
export function prevoirCotes(chevaux, disc, minutes) {
  const P = REG.prevision, b = P[disc], V = chevaux.filter(h => !h.np), n = V.length; if (!b || !n) return null;
  const lu = V.every(h => h.journal > 1 && h.presse != null) && V.some(h => h.presse > 0); if (!lu && Math.max(...['pmu', 'web'].map(k => V.filter(h => h[k] > 1).length)) < .8 * n) return null;
  const centrer = l => { const m = somme(l) / n; return l.map(x => x - m); }, niveler = l => { const d = Math.log(somme(l.map(x => Math.exp(-x))) / P.total); return l.map(x => x + d); };
  const X = lu ? [V.map(h => Math.log(h.journal)), V.map(h => h.presse), V.map(h => h.presse > 0 ? 0 : 1), V.map(h => h.num / 10)].map(centrer) : [], brut = V.map((h, i) => somme(X.map((x, k) => b[k] * x[i])));
  const bouge = r => r.bouge * Math.exp(Math.max(0, minutes - r.des) / r.pas), pj = lu ? 1 / P.ecart ** 2 : 1, pg = 1 / bouge(REG.matin) ** 2, pw = 1 / (REG.web.ecart ** 2 + bouge(REG.web) ** 2);
  const seul = somme(V.map(h => pj / (pj + (h.pmu > 1 ? pg : 0) + (h.web > 1 ? pw : 0)))) / n > .95, prevu = niveler(brut.map(x => (seul ? P.etire : 1) * x)); // seul : le PMU ne pèse presque rien encore
  const caler = k => { const T = V.map((h, i) => [h[k], prevu[i]]).filter(x => x[0] > 1), d = T.length ? Math.log(somme(T.map(x => 1 / x[0])) / somme(T.map(x => Math.exp(-x[1])))) : 0; return h => Math.log(h[k]) + d; }, cg = caler('pmu'), cw = caler('web'); // une cote connue pour quelques chevaux seulement est ramenée à leur part prévue
  const l = niveler(V.map((h, i) => { let t = pj * prevu[i], p = pj; if (h.pmu > 1) { t += pg * cg(h); p += pg; } if (h.web > 1) { t += pw * cw(h); p += pw; } return t / p; }));
  return Object.fromEntries(V.map((h, i) => [h.num, Math.exp(l[i])]));
}

/* ---------- chances d'arrivée ---------- */

// course : { type, disc, monte, cagO, cagD, chevaux: [{ num, nom, pmu, prevue, journal, np, faute, niveau, driver, repos }] }
// stade : 'a' = la veille et le matin (cotes prévues par prevoirCotes), 'r' = environ 30 minutes avant le départ, 'm' = 10 à 15 minutes avant
export function calculer(course, stade = 'm') {
  const R = REG.type[course.type], m = R.m, cO = course.cagO || 0, cD = course.cagD || 0, js = course.date ? new Date(course.date + 'T12:00:00Z').getUTCDay() : -1, T = (R.semaine[js] || R.masse) * Math.exp(REG.hausseCagnotte * (cO + cD) / 1e8), MC = REG.couplesSemaine[js] || R.masseCouple;
  const chevaux = course.chevaux.filter(c => !c.np && c.pmu > 1).map(c => ({ ...c, journal: c.journal > 1 ? c.journal : c.pmu, prevue: stade === 'a' ? c.prevue : undefined })), n = chevaux.length;
  if (n < m + 3) return null;
  const st = stade === 'm' ? 'm' : 'r', passe = course.disc === 'trot' && !course.monte && !course.sansPasse && chevaux.every(c => c.niveau != null);
  const B = REG.courbe[passe ? 'trotPasse' : course.disc][st], lc = REG.coudes.map(Math.log);
  const prevues = chevaux.every(c => c.prevue > 1); let L = chevaux.map(c => Math.log(prevues ? c.prevue : c.pmu)); if (stade === 'a' && !prevues) { const moy = somme(L) / n; L = L.map(x => moy + REG.matin.resserre * (x - moy)); }
  const pw = REG.web.part[course.disc]; if (!prevues && pw && chevaux.filter(c => c.web > 1).length >= .9 * n) { const T = chevaux.filter(c => c.web > 1), d = Math.log(somme(T.map(c => 1 / c.web)) / somme(T.map(c => 1 / c.pmu))); L = L.map((x, i) => chevaux[i].web > 1 ? (1 - pw) * x + pw * (Math.log(chevaux[i].web) + d) : x); }
  const niv = passe ? somme(chevaux.map(c => c.niveau)) / n : 0, w = [], kj = course.journaux && course.journaux.length && course.origine !== 'journal' ? REG.journalChance : 0;
  const auto = course.auto === true, volte = course.auto === false, f0 = Math.min(...L) - 1, tn = (n - 14) / 4;
  const X = chevaux.map((h, i) => { const l = L[i], x = [-l, ...lc.map(a => Math.max(0, l - a))]; // une ligne de variables par cheval
    if (course.disc === 'trot') x.push(-l * f0, -l * tn, auto && h.num > 9 ? 1 : 0, auto ? Math.min(h.num, 9) / 9 : 0, volte ? h.num / 10 : 0); if (course.disc === 'plat') x.push(h.num / 10);
    if (passe) x.push(h.faute, h.niveau - niv, h.driver, h.repos ? 1 : 0); return x; });
  for (let k = 0; k < 5; k++) {
    const u = chevaux.map((h, i) => { let t = (h.argent || 0) - kj * Math.log(h.journal); // argent : ce que les autres paris du PMU ajoutent à la cote (robot/caisses.mjs)
      for (let j = 0; j < X[i].length; j++) t += B[k][j] * X[i][j]; return t; });
    const mx = Math.max(...u); w.push(u.map(x => Math.exp(x - mx)));
  }
  // Trois courses types : folle, ordinaire, sage (loi normale résumée en trois points). Les chances sont la moyenne des trois.
  const sd = REG.sagesse[course.disc] || 0, types = (sd ? [[1 / 6, Math.exp(-sd * Math.sqrt(3))], [2 / 3, 1], [1 / 6, Math.exp(sd * Math.sqrt(3))]] : [[1, 1]]).map(([part, t]) => { const v = t === 1 ? w : w.map(l => l.map(x => x ** t)); return { part, w: v, S: v.map(somme), P: new Float64Array(1 << n) }; });
  const pp = publicPrincipal(chevaux, m), pubG = partsPublic(chevaux, 'gagnant'), pubP = partsPublic(chevaux, 'place');
  // P[M] : chance que les |M| premiers soient exactement l'ensemble M, dans n'importe quel ordre
  const P = new Float64Array(1 << n), niveaux = [[0]]; for (let k = 0; k < m; k++) { const vus = new Set(); for (const M of niveaux[k]) for (let i = 0; i < n; i++) if (!(M >> i & 1)) vus.add(M | 1 << i); niveaux.push([...vus]); }
  const reste = (t, k, M) => { let z = t.S[k]; for (let i = 0; i < n; i++) if (M >> i & 1) z -= t.w[k][i]; return z; };
  for (const t of types) { t.P[0] = 1; for (let k = 0; k < m; k++) for (const M of niveaux[k]) { const z = reste(t, k, M); for (let i = 0; i < n; i++) if (!(M >> i & 1)) t.P[M | 1 << i] += t.P[M] * t.w[k][i] / z; } for (const l of niveaux) for (const M of l) P[M] += t.part * t.P[M]; }
  const N = T / pp.R.parTicket[m], ens = new Map(niveaux[m].map(M => [M, { M, p: P[M], q: pp.qDe(M), evD: 0, evB: 0, pB: 0 }]));
  if (m === 5) for (const Q of niveaux[4]) {
    const f = types.map(t => t.part * t.P[Q] / reste(t, 4, Q));
    for (let y = 0; y < n; y++) if (!(Q >> y & 1)) {
      let p = 0; for (let t = 0; t < f.length; t++) p += f[t] * types[t].w[4][y]; const Nd = N * ens.get(Q | 1 << y).q, Nb = N * pp.qBonus(Q, y), g = partage41(T, cO, cD, Nd * R.partOrdre, Nd * (1 - R.partOrdre) + 1, Nb + 1, Math.exp(-Nd * R.partOrdre));
      ens.get(Q | 1 << y).evD += p * g.d;
      for (let x = 0; x < n; x++) if (x !== y && !(Q >> x & 1)) { const s = ens.get(Q | 1 << x); s.evB += p * g.b; s.pB += p; }
    }
  } else for (const s of ens.values()) { const Nt = N * s.q; s.evD = s.p * partageQT(T, cO, cD, Nt * R.partOrdre, Nt * (1 - R.partOrdre) + 1, R.ratio); }
  for (const s of ens.values()) { s.ev = (s.evD + s.evB) * pp.bruit; s.gainD = s.p ? s.evD / s.p : 0; s.idx = bits(s.M); }
  const top = chevaux.map(() => 0), pub = chevaux.map(() => 0); for (const s of ens.values()) s.idx.forEach(i => { top[i] += s.p; pub[i] += s.q; });
  const c = { course, chevaux, R, m, n, types, pp, pubG, pubP, N, T, MC, cO, cD, P, ens, niveaux, top, pub, stade, passe };
  c.couples = couples(c); return c;
}

/* ---------- couplés ---------- */

// Nombre de tickets que le public met sur une paire. Les paires de favoris et les paires d'outsiders sont un peu plus jouées que chaque cheval pris à part ne le dit.
const joueurs = (M, u, i, j) => { const q = u.v[i] * u.v[j] / u.z; return M / u.parTicket * q * Math.exp(REG.paires[0] + REG.paires[1] * Math.min(3, Math.log(q / .015) ** 2)); };

function couples(c) {
  const { n } = c, M = c.MC, o12 = [], o13 = [], o23 = [], L = [];
  for (let i = 0; i < n; i++) { o12.push(new Float64Array(n)); o13.push(new Float64Array(n)); o23.push(new Float64Array(n)); }
  for (const { part, w, S } of c.types) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (j !== i) {
    const p = part * w[0][i] / S[0] * w[1][j] / (S[1] - w[1][i]), z = S[2] - w[2][i] - w[2][j]; o12[i][j] += p;
    for (let k = 0; k < n; k++) if (k !== i && k !== j) { const q = p * w[2][k] / z; o13[i][k] += q; o23[j][k] += q; }
  }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const p12 = o12[i][j] + o12[j][i], p13 = o13[i][j] + o13[j][i], p23 = o23[i][j] + o23[j][i];
    const gG = payeCouple(M, .4, joueurs(M, c.pubG, i, j) + 1), gP = payeCouple(M, .2, joueurs(M, c.pubP, i, j) + 1);
    L.push({ i, j, M: 1 << i | 1 << j, pG: p12, pP: p12 + p13 + p23, gG, gP, evG: p12 * gG * REG.bruitCouple, evP: (p12 + p13 + p23) * gP * REG.bruitCouple });
  }
  return L;
}

/* ---------- 4+1, quarté, tiercé : valeur de chaque combinaison ---------- */

// Ce qui fait gagner une combinaison : ses quatuors au 4+1 (bonus ou désordre), elle-même au quarté et au tiercé
const cles = (c, M) => c.m === 5 ? bits(M).map(i => M & ~(1 << i)) : [M];
export const chance = (c, Ms) => { const u = new Set(); Ms.forEach(M => cles(c, M).forEach(q => u.add(q))); let p = 0; u.forEach(q => p += c.P[q]); return p; };
const sousEnsembles = (n, k) => { const L = []; const rec = (M, d, r) => { if (!r) return void L.push(M); for (let i = d; i <= n - r; i++) rec(M | 1 << i, i + 1, r - 1); }; rec(0, 0, k); return L; };

// Un ordre écrit : chance (pr), autres gagnants attendus (mu), gain et valeur moyenne
function unOrdre(c, p, q, e = 1) {
  const x = c.pp.ecrit, O = c.pp.R.ordre, hs = Math.min(1, c.pp.h / q), fact = [1, 1, 2, 6, 24, 120][p.length]; let pr = 0, pu = 1, zu = 0; for (const i of p) zu += x[i];
  for (const t of c.types) { let y = t.part; for (let k = 0; k < p.length; k++) { let z = t.S[k]; for (let j = 0; j < k; j++) z -= t.w[k][p[j]]; y *= t.w[k][p[k]] / z; } pr += y; }
  for (const i of p) { pu *= x[i] / zu; zu -= x[i]; }
  const mu = c.N * q * e * ((1 - hs) * ((1 - O.hasard) * pu + O.hasard / fact) + hs / fact), Nt = c.N * q * e, base = (.4 * c.T + c.cO) * partGagnant(mu, O.k);
  const gain = c.m === 5 ? base : Math.max(base, c.R.ratio * (c.T + c.cO + c.cD) / (Math.max(0, Nt - mu) + c.R.ratio * (mu + 1))); // au quarté et au tiercé, l'ordre paie au moins 12 et 5 fois le désordre
  return { p, pr, mu, gain, ev: pr * gain };
}
export const ordres = (c, idx, q) => permutations(idx).map(p => unOrdre(c, p, q));
// g = chance d'un gain, ev = retour moyen sans l'ordre exact, b = ordre qui vaut le plus, evS = ce qui sert à choisir (au 4+1, l'ordre exact est trop rare pour compter en entier)
function valeurs(c) {
  if (c.U) return c; const E = [...c.ens.values()], ko = c.m === 5 ? REG.poidsOrdre : 1; let gM = 0, eM = 0; for (const s of E) { s.g = s.p + s.pB; gM = Math.max(gM, s.g); eM = Math.max(eM, s.ev); }
  const note = s => s.g / gM + 2 * s.ev / eM; c.U = E.sort((a, b) => note(b) - note(a)).slice(0, 900); c.gM = gM; c.sM = 0;
  for (const s of c.U) { s.b = ordres(c, s.idx, s.q).reduce((a, x) => x.ev > a.ev ? x : a); s.evS = s.ev + ko * s.b.ev; c.sM = Math.max(c.sM, s.evS); s.cles = cles(c, s.M); } return c;
}
const evS = (c, M) => { const s = c.ens.get(M); return s.evS ?? s.ev; };

// K tickets ajoutés un par un, puis revus deux fois. Chacun apporte des chances nouvelles (poids wf) et du retour (poids 1 - wf).
// Dès cinq tickets, un cheval figure dans quatre tickets sur cinq au plus, sauf s'il finit dans les premiers plus de trois fois sur quatre.
export function ticketsGloutons(c, K, wf = .6, deja = []) {
  valeurs(c); const vu = new Map(), n = new Array(c.n).fill(0), max = K < 5 ? K : Math.ceil(REG.plafondTicket * K - 1e-9), T = [], cand = c.U.filter(s => s.p >= c.R.pMin / 4 && !deja.includes(s.M));
  const compter = (s, d) => { s.cles.forEach(q => vu.set(q, (vu.get(q) || 0) + d)); s.idx.forEach(i => n[i] += d); }; deja.forEach(M => cles(c, M).forEach(q => vu.set(q, 1)));
  const meilleur = () => { let b = null; for (const s of cand) { if (T.includes(s) || s.idx.some(i => n[i] >= max && c.top[i] < REG.sur5)) continue; let g = 0; for (const q of s.cles) if (!vu.get(q)) g += c.P[q]; const v = wf * g / c.gM + (1 - wf) * s.evS / c.sM; if (!b || v > b[0]) b = [v, s]; } return b && b[1]; };
  while (T.length < K) { const s = meilleur(); if (!s) break; T.push(s); compter(s, 1); }
  for (let tour = 0; tour < 2; tour++) for (let k = 0; k < T.length; k++) { const [s] = T.splice(k, 1); compter(s, -1); const x = meilleur() || s; T.splice(k, 0, x); compter(x, 1); }
  return T;
}
// « Trouver le désordre » : les ensembles les plus probables, un par ticket, avec une petite préférence pour ceux qui paient mieux. Même plafond par cheval que ci-dessus.
export function ticketsDesordre(c, K) {
  const n = new Array(c.n).fill(0), max = K < 5 ? K : Math.ceil(REG.plafondTicket * K - 1e-9), T = [], note = s => s.p * (s.ev / s.p) ** REG.desordre;
  for (const s of [...c.ens.values()].filter(s => s.p > 0 && s.ev > 0).sort((a, b) => note(b) - note(a))) { if (T.length === K) break; if (s.idx.some(i => n[i] >= max && c.top[i] < REG.sur5)) continue; s.idx.forEach(i => n[i]++); T.push(s); }
  return T;
}
// Où écrire les bases et les X : le placement qui vaut le plus pour l'ordre exact. -1 marque la place d'un X.
export function placer(c, B, Ms, eviter = -1) {
  const tot = new Map(); for (const M of new Set(Ms)) for (const x of ordres(c, bits(M), c.ens.get(M).q)) { const mo = x.p.map(i => B >> i & 1 ? i : -1); if (mo[0] === eviter) continue; const k = mo.join(), t = tot.get(k) || tot.set(k, { motif: mo, ev: 0 }).get(k); t.ev += x.ev; }
  return [...tot.values()].reduce((a, x) => x.ev > a.ev ? x : a).motif;
}
// Champs à m - 1 bases et 1X. taille = nombre de chevaux pour X ; Infinity = champ total
export function champs(c, nb, taille = 5, wf = .6) {
  if (!nb) return []; valeurs(c); const b = c.m - 1, fav = c.chevaux.reduce((a, x, i) => x.pmu < c.chevaux[a].pmu ? i : a, 0), L = []; let mE = 0, mP = 0; c.bases = c.bases || sousEnsembles(c.n, b).filter(B => c.P[B] >= .002);
  for (const B of c.bases) { const X = []; for (let i = 0; i < c.n; i++) if (!(B >> i & 1)) X.push([wf * c.ens.get(B | 1 << i).g / c.gM + (1 - wf) * evS(c, B | 1 << i) / c.sM, i]); X.sort((p, q) => q[0] - p[0]); const K = X.slice(0, taille).map(z => z[1]), Ms = K.map(i => B | 1 << i), g = chance(c, Ms), ev = somme(Ms.map(M => evS(c, M))); mE = Math.max(mE, ev); mP = Math.max(mP, g); L.push({ B, X: K, Ms, g, ev }); }
  if (!L.length) return []; const v = z => wf * z.g / mP + (1 - wf) * z.ev / mE; const r = [L.reduce((a, z) => v(z) > v(a) ? z : a)]; r[0].motif = placer(c, r[0].B, r[0].Ms);
  if (nb > 1) { // le second champ se passe du favori et partage deux bases au plus avec le premier
    const reste = L.filter(z => !(z.B >> fav & 1) && nbBits(z.B & r[0].B) <= Math.min(2, b - 1)).map(z => ({ ...z, u: chance(c, [...r[0].Ms, ...z.Ms]) }));
    if (reste.length) { const mU = Math.max(...reste.map(z => z.u)), mV = Math.max(...reste.map(z => z.ev)), z = reste.reduce((a, z) => z.u / mU + .5 * z.ev / mV > a.u / mU + .5 * a.ev / mV ? z : a); z.motif = placer(c, z.B, z.Ms, r[0].motif[0]); r.push(z); }
  }
  return r;
}
// Champ à m - 2 bases et 2X : au guichet, chaque paire de X se paie dans les deux sens
export function champ2X(c, taille, wf = .6) {
  valeurs(c); let best = null;
  for (const B of sousEnsembles(c.n, c.m - 2)) {
    const x = []; for (let i = 0; i < c.n; i++) if (!(B >> i & 1)) x.push([c.top[i] / Math.sqrt(c.pub[i] + .02), i]);
    const X = x.sort((p, q) => q[0] - p[0]).slice(0, taille).map(z => z[1]), Ms = []; for (let a = 0; a < X.length; a++) for (let d = a + 1; d < X.length; d++) Ms.push(B | 1 << X[a] | 1 << X[d]);
    let g = 0, ev = 0; for (const M of Ms) { g += c.ens.get(M).p; ev += evS(c, M); } const sc = wf * g / c.gM + (1 - wf) * ev / c.sM; if (!best || sc > best.sc) best = { sc, B, X, Ms };
  }
  return { ...best, motif: placer(c, best.B, best.Ms), Ms: [...best.Ms, ...best.Ms] };
}
// Combinaison simple : toutes les combinaisons de q chevaux. On cherche parmi les q + 5 chevaux les plus utiles.
export function combinaison(c, q, wf = .6) {
  valeurs(c); const H = c.top.map((p, i) => [p * (1 + .15 / Math.sqrt(c.pub[i] + .02)), i]).sort((a, b) => b[0] - a[0]).slice(0, Math.min(c.n, q + 5)).map(z => z[1]), sub = sousEnsembles(q, c.m).map(bits), L = []; let mE = 0, mP = 0;
  for (const S of sousEnsembles(H.length, q)) { const X = bits(S).map(i => H[i]), Ms = sub.map(l => masque(l.map(i => X[i]))), g = chance(c, Ms), ev = somme(Ms.map(M => c.ens.get(M).ev)); mE = Math.max(mE, ev); mP = Math.max(mP, g); L.push({ X, Ms, g, ev }); }
  const v = z => wf * z.g / mP + (1 - wf) * z.ev / mE, z = L.reduce((a, x) => v(x) > v(a) ? x : a); return { X: z.X.sort((a, b) => c.chevaux[a].pmu - c.chevaux[b].pmu), Ms: z.Ms };
}

/* ---------- grille variée (règles de diversité) ---------- */

// Le meilleur ordre d'un ensemble, sans mettre toujours le même cheval en tête
export function meilleurOrdre(c, M, interdits = () => false) { const s = c.ens.get(M), l = ordres(c, s.idx, s.q), libres = l.filter(x => !interdits(x.p[0])); return (libres.length ? libres : l).reduce((a, x) => x.ev > a.ev ? x : a); }

export function choisir(c, K, mode, regles, dejaPris = []) {
  // Recuit simulé avec tirages fixes : mêmes cotes, même grille
  const R = c.R, wf = REG.poids[mode], pris = new Set(dejaPris.flatMap(M => cles(c, M)));
  const rang = c.chevaux.map((x, i) => i).sort((a, b) => c.chevaux[a].pmu - c.chevaux[b].pmu), f234 = masque(rang.slice(1, 4));
  let gM = 0, eM = 0; const tous = [...c.ens.values()]; for (const s of tous) { s.gi = somme(cles(c, s.M).map(q => pris.has(q) ? 0 : c.P[q])); gM = Math.max(gM, s.gi); if (s.p >= R.pMin) eM = Math.max(eM, s.ev); }
  for (const s of tous) s.sc = wf * s.gi / gM + (1 - wf) * (s.p >= R.pMin ? s.ev / eM : 0);
  let deja = 0; dejaPris.forEach(M => deja |= M); const utiles = regles && K >= 5 ? c.top.map((p, i) => p >= .2 && !(deja >> i & 1) ? i : -1).filter(i => i >= 0) : [];
  let cand = tous.sort((a, b) => b.sc - a.sc); const sansF = cand.filter(s => !(s.M & f234)).slice(0, 60), rares = utiles.flatMap(i => cand.filter(s => s.M >> i & 1).slice(0, 25)); cand = [...new Set([...cand.slice(0, 900), ...sansF, ...rares])];
  const cap = regles ? Math.max(1, Math.floor(.6 * K)) : K, com = regles ? R.commun : R.m - 1, besoin = regles && K >= 3; let best = null, secours = null;
  const cout = L => {
    let s = 0, p = 0; const cn = new Int8Array(c.n); for (const x of L) { s += x.sc; for (const i of x.idx) cn[i]++; } for (const k of cn) if (k > cap) p += (k - cap) * .6;
    if (regles) {
      for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) { const z = nbBits(L[a].M & L[b].M); if (z > com) p += (z - com) * .6; }
      if (besoin) { const vt = somme(L.map(x => x.ev)), vh = new Float64Array(c.n); for (const x of L) for (const i of x.idx) vh[i] += x.ev; for (const y of vh) if (y / vt > .65) p += .05 + 2 * (y / vt - .65); }
    } else { const u = new Set(); let g = 0; for (const x of L) for (const q of cles(c, x.M)) if (!pris.has(q) && !u.has(q)) { u.add(q); g += c.P[q]; } s = somme(L.map(x => x.sc - wf * x.gi / gM)) + wf * g / gM; }
    for (const i of utiles) if (!cn[i]) p += .5;
    if (besoin && !L.some(x => !(x.M & f234))) p += 1; return [s - p, p];
  };
  const it = regles ? 26000 : 9000;
  for (let r = 0; r < 4; r++) {
    const rnd = hasard(20261227 + r * 7919), L = []; while (L.length < K && L.length < cand.length) { const x = cand[Math.floor(rnd() * Math.min(cand.length, 60 + 12 * K))]; if (!L.includes(x)) L.push(x); }
    let [s0, p0] = cout(L); for (let i = 0; i < it; i++) {
      const t = .12 * (1 - i / it) ** 2 + .0008, a = Math.floor(rnd() * L.length), x = cand[Math.min(cand.length - 1, Math.floor(-Math.log(1 - rnd()) * 110))]; if (L.includes(x)) continue; const y = L[a]; L[a] = x; const [s1, p1] = cout(L);
      if (s1 > s0 || rnd() < Math.exp((s1 - s0) / t)) { s0 = s1; p0 = p1; if (p0 === 0 && (!best || s0 > best[0])) best = [s0, L.slice()]; if (!secours || s0 > secours[0]) secours = [s0, L.slice()]; } else L[a] = y;
    }
  }
  const G = (best || secours)[1].sort((a, b) => b.sc - a.sc), tetes = {}, capT = regles ? Math.max(1, Math.floor(.3 * K)) : K;
  return G.map(s => { const o = meilleurOrdre(c, s.M, i => (tetes[i] || 0) >= capT); tetes[o.p[0]] = (tetes[o.p[0]] || 0) + 1; return { ...s, ordre: o.p, pO: o.pr }; });
}

/* ---------- simulation de la course et évaluation d'une mise ---------- */

// Deux tirages : le premier sert à chercher, le second (neuf et plus long) à annoncer les chances de la proposition retenue
export const recherche = c => c.sim = c.sim || simuler(c, 5000, 7);
export const controle = c => c.sim2 = c.sim2 || simuler(c, 20000, 2027);
const coder = p => p.reduce((t, i) => 32 * t + i, 1), ranger = (o, k, z) => { const l = o.get(k); if (l) l.push(z); else o.set(k, [z]); };
function simuler(c, nb, graine) {
  const rnd = hasard(graine), { n, types, pp, N, T, MC, cO, cD, R, m, pubG, pubP } = c, sb = Math.sqrt(Math.log(pp.bruit));
  const normale = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()), F = () => new Float64Array(nb), M_ = () => new Map();
  const s = { nb, plein: new Int32Array(nb), code: new Int32Array(nb), o: F(), d: F(), b: F(), g: F(), a: F(), B: F(), C: F(), parPlein: M_(), parQuatre: M_(), par12: M_(), par13: M_(), par23: M_() };
  for (let z = 0; z < nb; z++) {
    const a = []; let M = 0, M4 = 0, u = rnd(), { w, S } = types.find(t => (u -= t.part) <= 0) || types[0]; // d'abord le type de course, puis l'arrivée
    for (let k = 0; k < m; k++) { let r = S[k]; for (const i of a) r -= w[k][i]; r *= rnd(); let x = -1; for (let i = 0; i < n; i++) if (!(M >> i & 1)) { x = i; r -= w[k][i]; if (r <= 0) break; } a.push(x); M |= 1 << x; if (k === 3) M4 = M; }
    const e = Math.exp(sb * normale() - sb * sb / 2), e2 = Math.exp(.32 * normale()), e3 = Math.exp(.31 * normale()), q = c.ens.get(M).q, Nt = N * q * e; s.plein[z] = M; s.code[z] = coder(a);
    if (m === 5) { const g = partage41(T, cO, cD, Nt * R.partOrdre, Nt * (1 - R.partOrdre) + 1, N * pp.qBonus(M4, a[4]) * e + 1, Math.exp(-Nt * R.partOrdre)); s.d[z] = g.d; s.b[z] = g.b; ranger(s.parQuatre, M4, z); }
    else s.d[z] = partageQT(T, cO, cD, Nt * R.partOrdre, Nt * (1 - R.partOrdre) + 1, R.ratio);
    s.o[z] = Math.max(unOrdre(c, a, q, e).gain, s.d[z]);
    const f = (x, y, u, part, ee) => payeCouple(MC, part, joueurs(MC, u, x, y) * ee + 1); const [x, y, t] = a; ranger(s.parPlein, M, z);
    ranger(s.par12, 1 << x | 1 << y, z); ranger(s.par13, 1 << x | 1 << t, z); ranger(s.par23, 1 << y | 1 << t, z);
    s.g[z] = f(x, y, pubG, .4, e2); s.a[z] = f(x, y, pubP, .2, e3); s.B[z] = f(x, t, pubP, .2, e3); s.C[z] = f(y, t, pubP, .2, e3);
  }
  return s;
}
// plan : liste de blocs { jeu: 'principal' | 'gagnant' | 'place', genre, Ms: [ensembles], T: [ordres écrits, un par ticket ; absent en combinaison], prix }
const gainBloc = (c, s, bl) => {
  bl.gains = bl.gains || new Map(); if (bl.gains.has(s)) return bl.gains.get(s); const g = new Float64Array(s.nb), L = (o, M) => o.get(M) || [];
  bl.Ms.forEach((M, k) => {
    if (bl.jeu === 'principal') { const code = bl.T ? coder(bl.T[k]) : -1; for (const z of L(s.parPlein, M)) g[z] += s.code[z] === code ? s.o[z] : s.d[z]; if (c.m === 5) for (const q of cles(c, M)) for (const z of L(s.parQuatre, q)) if (s.plein[z] !== M) g[z] += s.b[z]; }
    else if (bl.jeu === 'gagnant') for (const z of L(s.par12, M)) g[z] += s.g[z];
    else { for (const z of L(s.par12, M)) g[z] += s.a[z]; for (const z of L(s.par13, M)) g[z] += s.B[z]; for (const z of L(s.par23, M)) g[z] += s.C[z]; }
  });
  bl.gains.set(s, g); return g;
};
// Retour moyen d'un bloc : sans l'ordre exact d'un côté, l'ordre exact de l'autre (chance pO, valeur evO)
function espere(c, bl) {
  if (bl.espere) return bl.espere; const e = { sans: 0, pO: 0, evO: 0 };
  if (bl.jeu !== 'principal') e.sans = somme(bl.Ms.map(M => { const p = c.couples.find(x => x.M === M); return bl.jeu === 'gagnant' ? p.evG : p.evP; }));
  else bl.Ms.forEach((M, k) => { const s = c.ens.get(M), x = bl.T && unOrdre(c, bl.T[k], s.q), d = s.evD * c.pp.bruit; e.sans += s.ev - (x && s.p ? d * Math.min(1, x.pr / s.p) : 0); if (x) { e.pO += x.pr; e.evO += x.ev; } });
  return bl.espere = e;
}
const calerRetour = (b, x) => { const r = x / b.prix, { seuil, part } = REG.retour; return b.jeu !== 'principal' || r <= seuil ? x : b.prix * (seuil + part * (r - seuil)); };
export function evaluer(c, blocs, seuilGros, s = recherche(c)) {
  const mise = somme(blocs.map(b => b.prix)), G = blocs.map(b => gainBloc(c, s, b)), hits = []; let pM = 0, pX = 0;
  for (let z = 0; z < s.nb; z++) { let g = 0; for (const x of G) g += x[z]; if (g > 0) hits.push(g); if (g >= mise) pM++; if (g >= seuilGros) pX++; }
  const E = blocs.map(b => espere(c, b)), pDes = somme([...new Set(blocs.filter(b => b.jeu === 'principal').flatMap(b => b.Ms))].map(M => c.ens.get(M).p)), retour = somme(E.map((e, k) => calerRetour(blocs[k], e.sans))), pOrdre = somme(E.map(e => e.pO)), evO = somme(E.map(e => e.evO));
  hits.sort((a, b) => a - b); return { mise, pGain: hits.length / s.nb, pMise: pM / s.nb, pGros: pX / s.nb, pDes, median: hits.length ? hits[hits.length >> 1] : 0, haut: hits.length ? hits[Math.floor(hits.length * .9)] : 0, retour, pOrdre, gainOrdre: pOrdre ? evO / pOrdre : 0, total: retour + evO };
}

/* ---------- blocs jouables ---------- */

// Un bloc à partir de ce que rendent ticketsGloutons (liste d'ensembles), champs, champ2X et combinaison
// probable : écrire chaque ticket dans l'ordre le plus probable, au lieu de l'ordre qui paie le mieux
export function bloc(c, genre, z, probable = false) {
  let T = null, Ms = z.Ms;
  if (genre === 'tickets') { const n = {}, cap = Math.max(1, Math.ceil(.34 * z.length)); T = z.map(s => { if (probable) return ordres(c, s.idx, s.q).reduce((a, x) => x.pr > a.pr ? x : a).p; const o = meilleurOrdre(c, s.M, i => (n[i] || 0) >= cap).p; n[o[0]] = (n[o[0]] || 0) + 1; return o; }); Ms = z.map(s => s.M); }
  else if (genre === 'champ' || genre === 'total') T = z.X.map(x => z.motif.map(i => i < 0 ? x : i));
  else if (genre === 'champ2') { T = z.X.flatMap(x => z.X.filter(y => y !== x).map(y => { let k = 0; return z.motif.map(i => i < 0 ? [x, y][k++] : i); })); Ms = T.map(masque); }
  return { jeu: 'principal', genre, Ms, prix: Ms.length * c.R.prix, ...(T ? { T } : {}), ...(z.motif ? { motif: z.motif, B: z.B } : {}), ...(z.X ? { X: z.X } : {}) };
}
const POIDS = [1, .8, .6, .4]; // plusieurs dosages entre la chance de toucher et le retour ; le but choisi tranche
export function blocsPrincipaux(c, budget = Infinity, W = POIDS) {
  const L = [], max = Math.floor(budget / c.R.prix), nX = c.n - c.m + 1, garder = (cle, n, f) => { if (n < 1 || n > max) return; c.memo = c.memo || {}; if (!(cle in c.memo)) c.memo[cle] = f(); if (c.memo[cle]) L.push(c.memo[cle]); };
  const pas = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50]; if (max < 50 && !pas.includes(max)) pas.push(max);
  for (const w of W) {
    for (const k of pas) garder(`t${k}/${w}`, k, () => bloc(c, 'tickets', ticketsGloutons(c, k, w)));
    for (const t of new Set([2, 3, 4, 5, 6, 7, 8, nX])) if (t <= nX) garder(`c${t}/${w}`, t, () => { const z = champs(c, 1, t, w)[0]; return z && bloc(c, t === nX ? 'total' : 'champ', z); });
  }
  for (const w of W.filter(w => W.length < 3 || w === 1 || w === .6)) { for (const t of [3, 4, 5, 6]) garder(`x${t}/${w}`, t * (t - 1), () => bloc(c, 'champ2', champ2X(c, t, w))); for (const q of [c.m + 1, c.m + 2, c.m + 3]) garder(`q${q}/${w}`, combien(q, c.m), () => bloc(c, 'combinaison', combinaison(c, q, w))); }
  return L;
}
const combien = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
// Chance de chaque cheval de finir dans les trois premiers
const troisPremiers = c => c.top3 = c.top3 || c.chevaux.map((h, i) => somme(c.couples.filter(x => x.M >> i & 1).map(x => x.pP)) / 2);
// Vrai si aucun cheval ne dépasse le plafond parmi ces couplés, sur un total de k. Un cheval très probable en est dispensé.
function reparti(c, Ms, k = Ms.length) {
  if (k < 3) return true; const max = Math.ceil(REG.plafond * k - 1e-9), t = troisPremiers(c), u = {}; return Ms.every(M => bits(M).every(i => (u[i] = (u[i] || 0) + 1) <= max || t[i] >= REG.sur));
}
export function blocsCouples(c, jeu, budget = Infinity, parValeur = false) {
  const p = jeu === 'gagnant' ? 'pG' : 'pP', ev = jeu === 'gagnant' ? 'evG' : 'evP', mp = Math.max(...c.couples.map(x => x[p])), me = Math.max(...c.couples.map(x => x[ev])), wf = parValeur ? .25 : .75;
  const T = [...c.couples].filter(x => x[p] > .012).sort((a, b) => wf * b[p] / mp + (1 - wf) * b[ev] / me - wf * a[p] / mp - (1 - wf) * a[ev] / me), L = [];
  const tete = k => { const R = []; for (const x of T) if (R.length < k && reparti(c, [...R, x.M], k)) R.push(x.M); return R.length === k ? R : T.slice(0, k).map(x => x.M); };
  for (const k of [1, 2, 3, 4, 5, 6]) if (k * REG.couple.prix <= budget && k <= T.length) L.push({ jeu, genre: jeu, Ms: tete(k), prix: k * REG.couple.prix });
  return L;
}

/* ---------- « je saisis ma mise » ---------- */

export const BUTS = ['perdre', 'souvent', 'desordre', 'mise', 'gros'];
// But conseillé. « Trouver l'ordre » trouve deux fois plus d'ordres exacts, mais ce sont ceux des favoris : au tiercé le retour est le même, au quarté ils paient trois à cinq fois moins (3 221 courses françaises).
export const butConseille = c => c.m === 4 ? 'perdre' : 'desordre';
// « Perdre le moins » : des couplés ajoutés un par un, selon leur retour moyen et les chances nouvelles qu'ils apportent. Le public joue la presse, ces couplés s'en écartent.
function couplesRentables(c, budget, jeu, poids = REG.perdre) {
  const s = recherche(c), k = Math.floor(budget / REG.couple.prix), lam = poids / Math.max(1, k), cand = c.couples.flatMap(x => [{ jeu: 'gagnant', M: x.M, p: x.pG, ev: x.evG / 500 }, { jeu: 'place', M: x.M, p: x.pP, ev: x.evP / 500 }]).filter(x => x.p > .004 && (!jeu || x.jeu === jeu)).sort((a, b) => b.p + poids * b.ev / 3 - a.p - poids * a.ev / 3).slice(0, 24 + k);
  for (const x of cand) x.g = gainBloc(c, s, { jeu: x.jeu, Ms: [x.M] }); const vu = new Int16Array(s.nb), pris = [], libre = x => reparti(c, [...pris.map(y => y.M), x.M], k);
  const apport = x => { let q = 0; for (let z = 0; z < s.nb; z++) if (x.g[z] > 0 && !vu[z]) q++; return q / s.nb + lam * x.ev; }, compter = (x, d) => { for (let z = 0; z < s.nb; z++) if (x.g[z] > 0) vu[z] += d; }, meilleur = () => cand.filter(x => !pris.includes(x) && libre(x)).reduce((a, x) => { const v = apport(x); return !a || v > a[0] ? [v, x] : a; }, null);
  while (pris.length < k) { const b = meilleur(); if (!b) break; pris.push(b[1]); compter(b[1], 1); }
  for (let tour = 0; tour < 2; tour++) for (let i = 0; i < pris.length; i++) { const [x] = pris.splice(i, 1); compter(x, -1); const b = meilleur() || [0, x]; pris.splice(i, 0, b[1]); compter(b[1], 1); } // un choix peut être remplacé par un meilleur
  if (!jeu && poids > .3) { let q = 0; for (let z = 0; z < s.nb; z++) if (vu[z]) q++; if (q / s.nb < Math.min(.15, .05 * k)) return couplesRentables(c, budget, jeu, poids - .2); } // jamais moins de 15 % de chances de toucher dès 1 500 F
  return ['gagnant', 'place'].map(j => pris.filter(x => x.jeu === j).sort((a, b) => b.p - a.p)).filter(l => l.length).map(l => ({ jeu: l[0].jeu, genre: l[0].jeu, Ms: l.map(x => x.M), prix: l.length * REG.couple.prix }));
}
// Ce que chaque but cherche. L'ordre exact est trop rare pour entrer dans la note : au quarté et au tiercé, il poussait à jouer un seul ticket qui n'a presque aucune chance.
// haut : la meilleure chance d'un gain parmi les jeux comparés. « Perdre le moins » s'y compare : à petite mise comme à grande, il garde presque toutes les chances.
const noter = (c, but, r, budget, principal, haut = 1) => {
  const plein = .02 * r.mise / budget, utile = r.retour / r.mise;
  return { desordre: c.m < 5 ? r.pOrdre + .1 * r.pDes : r.pDes + 1e-3 * utile, souvent: r.pGain + .15 * r.pMise + plein, mise: r.pMise + .1 * utile, gros: 3 * r.pGros + .04 * utile + plein, perdre: utile + (principal ? REG.chancePerdre * r.pGain / (haut || 1) + .15 * r.mise / budget : r.pGain + plein) }[but];
};
// Jusqu'à 60 tickets : autant que la plus grande combinaison du 4+1, qui trouve moins souvent le désordre pour le même prix.
// Au quarté et au tiercé, toucher c'est déjà trouver le désordre : ce but y cherche l'ordre exact. Mêmes groupes, écrits dans l'ordre le plus probable.
const blocDesordre = (c, budget) => { const K = Math.min(60, Math.floor(budget / c.R.prix)), T = K > 0 ? ticketsDesordre(c, K) : []; return T.length ? [bloc(c, 'tickets', T, c.m < 5)] : []; };
// Cherche la meilleure façon de placer un montant, selon le but et les jeux choisis. Peut conseiller de miser moins.
// jeux : 'principal' = tickets, champs et combinaisons du 4+1, du quarté ou du tiercé ; 'couples' ; 'tous'
export const JEUX = ['principal', 'couples', 'tous'];
export function proposer(c, budget, but, jeux = 'tous') {
  if (but === 'desordre') { if (jeux === 'couples') but = 'souvent'; else jeux = 'principal'; } // le désordre ne concerne pas les couplés
  if (but === 'perdre' && jeux !== 'principal' && budget >= REG.couple.prix) {
    const seuil = Math.max(20000, 10 * budget), net = b => { const e = evaluer(c, b, seuil, controle(c)); return { blocs: b, ...e, reste: budget - e.mise }; }, L = [couplesRentables(c, budget), couplesRentables(c, budget, 'gagnant'), couplesRentables(c, budget, 'place')].filter(b => b.length), signe = b => b.map(x => x.genre).join('+');
    return L.length ? { but, budget, gros: seuil, choix: net(L[0]), autres: L.slice(1).filter(b => signe(b) !== signe(L[0])).map(net) } : null;
  }
  const gros = Math.max(20000, 10 * budget), seul = jeux === 'principal', P = jeux === 'couples' ? [null] : [null, ...(but === 'desordre' ? blocDesordre(c, budget) : []), ...blocsPrincipaux(c, budget, seul ? POIDS : [.8])], val = but === 'gros', G = seul ? [null] : [null, ...blocsCouples(c, 'gagnant', budget, val)], L = seul ? [null] : [null, ...blocsCouples(c, 'place', budget, val)], R = [];
  for (const p of P) for (const g of G) for (const l of L) {
    const b = [p, g, l].filter(Boolean), mise = somme(b.map(x => x.prix)); if (!b.length || mise > budget || (p && g && l && mise < .8 * budget) || (g && l && !reparti(c, [...g.Ms, ...l.Ms]))) continue;
    const e = evaluer(c, b, gros); R.push({ blocs: b, ...e, reste: budget - e.mise });
  }
  if (!R.length) return null;
  const haut = Math.max(...R.map(r => r.pGain)), note = r => r.note ??= noter(c, but, r, budget, seul, haut);
  R.sort((a, b) => note(b) - note(a)); const premier = R[0], signe = r => r.blocs.map(b => b.genre).join('+'), autres = []; for (const r of R) { if (autres.length === 2) break; if ([premier, ...autres].every(x => signe(x) !== signe(r))) autres.push(r); }
  const net = r => ({ ...r, ...evaluer(c, r.blocs, gros, controle(c)) }); return { but, budget, gros, choix: net(premier), autres: autres.map(net) };
}
// Le même budget placé dans chaque jeu, du ticket simple au champ total. mini = prix d'entrée quand le budget ne suffit pas
export function parJeu(c, budget, but, jeux = 'tous') {
  const pr = c.R.prix, nX = c.n - c.m + 1, P = jeux === 'couples' ? [] : [...(but === 'desordre' ? blocDesordre(c, budget) : []), ...blocsPrincipaux(c, budget)], val = but === 'gros' || but === 'perdre', gros = Math.max(20000, 10 * budget);
  const plus = g => { const L = P.filter(b => b.genre === g), mx = Math.max(...L.map(b => b.prix)), E = L.filter(b => b.prix === mx).map(b => [b, evaluer(c, [b], gros)]), haut = Math.max(...E.map(x => x[1].pGain)); let r = null; for (const [b, e] of E) { const v = noter(c, but, e, budget, true, haut); if (!r || v > r[0]) r = [v, b]; } return r && r[1]; }, couple = j => { const l = blocsCouples(c, j, budget, val); return l[l.length - 1] || null; };
  const L = [...(jeux === 'couples' ? [] : [['tickets', plus('tickets'), pr], ['champ', plus('champ'), 2 * pr], ['champ2', plus('champ2'), 6 * pr], ['total', plus('total'), nX * pr], ['combinaison', plus('combinaison'), combien(c.m + 1, c.m) * pr]]), ...(jeux === 'principal' ? [] : [['gagnant', couple('gagnant'), 500], ['place', couple('place'), 500]])];
  return L.map(([genre, bloc, mini]) => ({ genre, bloc, mini, ...(bloc ? evaluer(c, [bloc], gros, controle(c)) : {}) }));
}

/* ---------- un jeu écrit à la main ---------- */

const X_MAXI = { 5: 3, 4: 3, 3: 2, 2: 1 }, arrangements = (L, k) => k ? L.flatMap((x, i) => arrangements([...L.slice(0, i), ...L.slice(i + 1)], k - 1).map(r => [x, ...r])) : [[]];
// Lit des jeux écrits à la main, un par ligne, sans rien y changer. m : nombre de chevaux à trouver. partants : numéros qui courent.
// retires : non-partants. Les combinaisons qui en contiennent un ne sont pas comptées, et un message le dit.
// « 5 4 11 2 9 » : un ticket. Plus de m numéros : une combinaison. « 5 4 X 2 11 / 9 6 10 » : un champ (sans rien après la barre : champ total). « gagnant 5 4 » ou « placé 5 4 » : des couplés.
export function lireJeu(texte, m, partants, tous = false, retires = []) {
  const nom = { 5: 'Au 4+1', 4: 'Au quarté', 3: 'Au tiercé' }[m], jeux = [], erreurs = [], permis = new Set(partants);
  const un = (t, jeu) => {
    const mj = jeu === 'principal' ? m : 2, ici = jeu === 'principal' ? nom : 'En couplé', [a, b, ...plus] = t.split('/'), A = (a.match(/\d+|x/gi) || []).map(y => /x/i.test(y) ? 'X' : +y), B = ((b || '').match(/\d+/g) || []).map(Number), bases = A.filter(y => y !== 'X'), N = [...bases, ...B];
    if (plus.length) return 'Une seule barre « / » par jeu.'; if (!A.length) return 'Je ne vois aucun numéro.';
    const np = N.filter(y => retires.includes(y) && !permis.has(y)), absent = N.find(y => !permis.has(y) && !np.includes(y)), double = N.find((y, i) => N.indexOf(y) !== i); if (absent != null) return `Le ${absent} ne court pas.`; if (double != null) return `Le ${double} est écrit deux fois.`;
    if (!bases.length) return 'Un champ a besoin d\'au moins une base.'; if (b != null && bases.length === A.length) while (A.length < mj) A.push('X'); // bases puis « / » : les X vont à la fin
    const nx = A.length - bases.length; let K, X = null, genre;
    if (nx) {
      if (nx > X_MAXI[mj]) return `${ici}, un champ a ${X_MAXI[mj]} X au plus.`; if (A.length !== mj) return `${ici}, un champ compte ${mj} places, X compris : j'en lis ${A.length}.`;
      X = B.length ? B : partants.filter(y => !bases.includes(y)); if (X.length < nx) return `Il faut au moins ${nx} chevaux pour les X.`;
      genre = B.length ? 'champ' : 'total'; K = arrangements(X, nx).map(r => { let k = 0; return A.map(y => y === 'X' ? r[k++] : y); });
    } else if (b != null) return 'Pour un champ, mets un X à la place du cheval à remplacer.';
    else if (A.length < mj) return `${ici}, il faut ${mj} chevaux : il en manque ${mj - A.length}.${A.length === 2 ? ` Pour un couplé, écris « gagnant ${A.join(' ')} » ou « placé ${A.join(' ')} ».` : ''}`;
    else if (A.length === mj) { genre = 'tickets'; K = [A]; }
    else { const mx = jeu === 'principal' ? 12 : 6; if (A.length > mx) return `Une combinaison a ${mx} chevaux au plus : j'en lis ${A.length}.`; genre = 'combinaison'; X = A; K = sousEnsembles(A.length, mj).map(M => bits(M).map(i => A[i])); }
    let note = '';
    if (np.length) { // un cheval retiré : le reste du jeu continue de compter
      const s = np.length > 1 ? 's' : ''; note = `Non-partant${s} dans ton jeu : le ${np.join(' et le ')}. ` + (jeu === 'principal' ? 'Je ne compte plus les combinaisons touchées. Si tu as déjà joué, garde ton ticket : elles paient un gain spécial quand leurs autres chevaux sont exactement les premiers.' : 'Si tu as déjà joué, garde ton ticket : la LONAB rembourse ces couplés.');
      K = K.filter(k => !k.some(y => np.includes(y))); if (X) X = X.filter(y => !np.includes(y)); if (!K.length) return note;
    }
    if (tous && jeu === 'principal') { const vus = new Map(K.map(k => [[...k].sort((x, y) => x - y).join(), k])); if (vus.size * [1, 1, 2, 6, 24, 120][mj] > 12e3) return 'Ce jeu est trop grand pour être calculé dans tous les ordres.'; K = [...vus.values()].flatMap(permutations); }
    return { jeu, genre, tous: tous && jeu === 'principal', motif: nx ? A : null, X, combinaisons: K, note };
  };
  let L = String(texte || '').replace(/\u00a0/g, ' ').split('\n').map(l => l.trim()).filter(Boolean);
  if (L.length > 1 && L.every(l => /^(\d{1,2}|x|\/)[\s.,;:-]*$/i.test(l))) L = [L.join(' ')]; // un numéro par ligne : c'est un seul jeu
  if (L.length > 1 && /\sF$/.test(L[0]) && L.slice(1).every(l => /F\) : /.test(l))) L.shift(); // texte du bouton Copier
  for (const l of L) {
    const jeu = /gagnant/i.test(l) ? 'gagnant' : /plac[ée]/i.test(l) ? 'place' : 'principal', mj = jeu === 'principal' ? m : 2;
    const t = l.replace(/^.*F\) : /, '').replace(/\([^)]*\)/g, ' ').replace(/4\s*\+\s*1/g, ' ').replace(/,\s*x\s*parmi|,?\s*x\s*=|parmi|=/gi, ' / ').replace(/[a-zà-ÿ]{2,}/gi, w => /^x+$/i.test(w) ? w : ' ');
    const P = t.split(/[,;]/), seuls = P.length > 1 && P.every(p => !p.includes('/') && (p.match(/\d+|x/gi) || []).length === mj); // plusieurs tickets sur une ligne
    for (const p of seuls ? P : [t]) { const r = un(p, jeu); if (typeof r === 'string') erreurs.push(L.length > 1 ? `Ligne « ${l.length > 34 ? l.slice(0, 32) + '...' : l} » non comptée. ${r}` : r); else { const { note, ...x } = r; jeux.push(x); if (note) erreurs.push(note); } }
  }
  return { jeux, erreurs };
}
const prixDe = (jeu, prix) => jeu === 'principal' ? prix : REG.couple.prix;
export const prixJeu = (jeux, type) => somme(jeux.map(j => j.combinaisons.length * prixDe(j.jeu, REG.type[type].prix)));
// Ces jeux en blocs calculables. Les tickets simples sont réunis en un seul bloc.
export function blocsSaisis(c, jeux) {
  const ix = new Map(c.chevaux.map((h, i) => [h.num, i])), i_ = l => l.map(n => ix.get(n)), simples = jeux.filter(j => j.genre === 'tickets' && j.jeu === 'principal' && !j.tous), autres = jeux.filter(j => !simples.includes(j));
  const faire = (jeu, genre, K, plus = {}) => { const T = K.map(i_), avecOrdre = jeu === 'principal' && (genre !== 'combinaison' || plus.tous); return { jeu, genre: jeu === 'principal' ? genre : jeu, Ms: T.map(masque), prix: T.length * prixDe(jeu, c.R.prix), ...(avecOrdre ? { T } : {}), ...plus }; };
  return [...(simples.length ? [faire('principal', 'tickets', simples.flatMap(j => j.combinaisons))] : []), ...autres.map(j => faire(j.jeu, j.genre, j.combinaisons, { tous: j.tous, ...(j.motif && j.jeu === 'principal' ? { motif: j.motif.map(y => y === 'X' ? -1 : ix.get(y)) } : {}), ...(j.X && j.jeu === 'principal' ? { X: i_(j.X) } : {}) }))];
}
// Ce qu'un jeu peut rapporter, cas par cas, sur 20 000 arrivées tirées au sort. Les gains sont ceux du jeu entier. appui : le cheval sans lequel il ne reste presque rien.
export function detail(c, blocs) {
  const s = controle(c), e = evaluer(c, blocs, 1e12, s), G = blocs.map(b => [b.jeu === 'principal', gainBloc(c, s, b)]), P = blocs.filter(b => b.jeu === 'principal'), Ms = P.flatMap(b => b.Ms), plein = new Set(Ms), cas = { plein: [], bonus: [], couple: [] }, rate = new Array(c.n).fill(0), sauve = new Array(c.n).fill(0);
  for (let z = 0; z < s.nb; z++) { let g = 0, gp = 0; for (const [p, x] of G) { g += x[z]; if (p) gp += x[z]; } for (let i = 0; i < c.n; i++) if (!(s.plein[z] >> i & 1)) { rate[i]++; if (g > 0) sauve[i]++; } if (g > 0) cas[plein.has(s.plein[z]) ? 'plein' : gp > 0 ? 'bonus' : 'couple'].push(g); }
  const seul = P.length === blocs.length, exact = seul ? chance(c, Ms) : e.pGain, pPlein = somme([...plein].map(M => c.ens.get(M).p)), milieu = l => l.sort((a, b) => a - b)[l.length >> 1], E = [...plein].map(M => c.ens.get(M));
  const moyen = (a, b) => { const t = somme(E.map(x => x[b])); return t ? somme(E.map(x => x[a])) * c.pp.bruit / t : 0; }, L = [];
  if (P.length) { const complet = e.pOrdre > .98 * pPlein; if (e.pOrdre && !complet) L.push({ quoi: 'ordre', p: e.pOrdre, gain: e.gainOrdre }); L.push({ quoi: complet ? 'complet' : 'plein', p: complet ? pPlein : Math.max(0, pPlein - e.pOrdre), gain: cas.plein.length > 14 ? milieu(cas.plein) : moyen('evD', 'p') }); if (c.m === 5) L.push({ quoi: 'bonus', p: seul ? Math.max(0, exact - pPlein) : cas.bonus.length / s.nb, gain: cas.bonus.length > 14 ? milieu(cas.bonus) : moyen('evB', 'pB') }); }
  if (!seul && cas.couple.length) L.push({ quoi: 'couple', p: cas.couple.length / s.nb, gain: milieu(cas.couple) });
  let appui = null, joues = 0; Ms.forEach(M => joues |= M); if (seul && e.pGain * s.nb > 100) for (const i of bits(joues)) { const q = rate[i] ? sauve[i] / rate[i] : 1; if (q < .5 * exact && (!appui || q < appui.reste)) appui = { i, reste: q }; }
  return { ...e, pGain: exact, pMise: seul ? (e.pGain ? exact * e.pMise / e.pGain : exact) : e.pMise, cas: L, appui };
}

/* ---------- après la course ---------- */

// Gains attendus pour une arrivée connue, en attendant la feuille officielle de la LONAB
export function rapportsEstimes(c, arrivee) {
  const a = arrivee.slice(0, c.m).map(n => c.chevaux.findIndex(h => h.num === n)); if (a.length < c.m || a.includes(-1)) return null;
  const { pp, N, T, MC, cO, cD, R, m } = c, part = R.partOrdre, q = pp.qDe(masque(a)), g = (x, y) => payeCouple(MC, .4, joueurs(MC, c.pubG, x, y) + 1), l = (x, y) => payeCouple(MC, .2, joueurs(MC, c.pubP, x, y) + 1);
  const r = { gagnant: g(a[0], a[1]), a: l(a[0], a[1]), b: l(a[0], a[2]), c: l(a[1], a[2]), bonus: 0 }, Nt = N * q, No = Math.max(1, Nt * part), Nd = Nt * (1 - part) + 1;
  if (m === 5) { const x = partage41(T, cO, cD, No, Nd, N * pp.qBonus(masque(a.slice(0, 4)), a[4]) + 1, Math.exp(-Nt * part)); r.ordre = fl500(Math.max((.4 * T + cO) / Math.max(1, unOrdre(c, a, q).mu), 50 * x.d)); r.desordre = x.d; r.bonus = x.b; }
  else { r.desordre = partageQT(T, cO, cD, No, Nd, R.ratio); r.ordre = fl500(Math.max(R.ratio * r.desordre, (.4 * T + cO) / Math.max(1, unOrdre(c, a, q).mu))); }
  return r;
}
// Ce que rend une mise écrite en numéros. r : gains par combinaison { ordre, desordre, bonus, gagnant, a, b, c }, et, si des chevaux ont été retirés au dernier moment, { np, venants }
export function encaisser(jeux, arrivee, m, r) {
  const A = arrivee.slice(0, m), quatre = A.slice(0, 4), np = r.np || [], paire = (p, x, y) => p.includes(x) && p.includes(y); let t = 0;
  for (const j of jeux) for (const k of j.combinaisons) {
    const q = np.length ? k.filter(x => np.includes(x)).length : 0; // q chevaux de ce ticket retirés : couplé remboursé, sinon gain « venant » si les autres sont exactement les premiers
    if (q) { t += j.jeu !== 'principal' ? REG.couple.prix : A.slice(0, m - q).every(x => k.includes(x)) ? r.venants?.[m - q] || 0 : 0; continue; }
    if (j.jeu === 'gagnant') t += paire(k, A[0], A[1]) ? r.gagnant : 0;
    else if (j.jeu === 'place') t += paire(k, A[0], A[1]) ? r.a : paire(k, A[0], A[2]) ? r.b : paire(k, A[1], A[2]) ? r.c : 0;
    else if (A.every(x => k.includes(x))) t += j.genre !== 'combinaison' && k.every((x, i) => x === A[i]) ? r.ordre : r.desordre; // une combinaison simple est comptée en désordre, par prudence
    else if (m === 5 && quatre.every(x => k.includes(x))) t += r.bonus;
  }
  return t;
}
// Écrit un bloc en numéros, dans l'ordre à jouer
export function enNumeros(c, b) {
  const num = i => c.chevaux[i].num, parCote = M => bits(M).sort((x, y) => c.chevaux[x].pmu - c.chevaux[y].pmu);
  return b.T ? b.T.map(p => p.map(num)) : b.genre === 'combinaison' ? b.Ms.map(M => b.X.filter(i => M >> i & 1).map(num)) : b.Ms.map(M => parCote(M).map(num));
}
// Stade des cotes selon le temps qui reste avant le départ. Le 28/12/2026, les cotes ont bougé de 2 % entre 30 et 15 minutes avant le départ : même courbe.
export const stadeSelon = minutes => minutes > 75 ? 'a' : minutes > 8 ? 'r' : 'm';
