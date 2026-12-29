// moteur.js : chances, gains et propositions. Aucun accès réseau.
// Le même fichier tourne dans le navigateur et dans le robot (GitHub Actions).

export const REG = {
  // Chance de chaque cheval à chaque place selon sa cote : [puissance, correction au-delà de 40/1, correction sous 5/1].
  // r = cotes relevées 30 minutes avant le départ (elles bougent très peu jusqu'à l'arrêt des jeux), m = dans les dernières minutes. Appris sur deux ans de courses françaises.
  courbe: {
    trot: { r: [[1.337, -0.656, -0.796], [1.046, -0.651, -1.01], [0.733, -0.837, -0.973], [0.556, -0.933, -1.308], [0.369, -0.834, -1.138]],
      m: [[1.239, -0.635, -0.403], [0.942, -0.838, -0.732], [0.626, -0.961, -0.753], [0.435, -1.007, -1.039], [0.251, -0.942, -0.978]] },
    plat: { r: [[1.245, 0.127, -0.53], [1.08, 0.372, -0.87], [0.983, -0.135, -0.681], [0.84, -0.658, -0.441], [0.737, -0.703, -0.468]],
      m: [[1.266, -0.038, -0.35], [1.065, -0.18, -0.615], [0.941, -0.667, -0.489], [0.801, -0.877, -0.427], [0.692, -0.853, -0.453]] },
    obstacle: { r: [[1.199, -0.018, -0.404], [0.944, -0.324, -0.191], [0.788, -0.075, -0.564], [0.655, 0.021, -0.339], [0.569, -0.056, -0.641]],
      m: [[1.187, -0.127, -0.11], [0.959, -0.314, -0.045], [0.732, -0.685, -0.259], [0.64, -0.218, -0.347], [0.533, -0.416, -0.533]] }
  },
  // Même chose au trot attelé quand on connaît le passé : [fautes, niveau, driver, repos de plus de 90 jours].
  courbePasse: {
    r: { courbe: [[1.311, -0.996, -0.741], [0.969, -0.598, -0.928], [0.647, -0.747, -0.813], [0.422, -0.934, -1.15], [0.284, -0.763, -0.874]],
      passe: [[0.759, 0.048, 0.587, 0.035], [0.032, 0.191, 1.904, -0.09], [-0.324, 0.225, 2.011, -0.077], [-0.482, 0.259, 1.945, -0.21], [-0.745, 0.198, 2.119, -0.331]] },
    m: { courbe: [[1.246, -0.872, -0.35], [0.898, -0.827, -0.664], [0.572, -0.902, -0.635], [0.331, -1.009, -0.924], [0.19, -0.882, -0.782]],
      passe: [[0.413, -0.061, 0.868, 0.04], [-0.215, 0.103, 2.043, -0.069], [-0.496, 0.158, 2.07, -0.056], [-0.591, 0.214, 1.972, -0.201], [-0.806, 0.17, 2.115, -0.321]] }
  },
  matin: .9, // une cote du matin annonce mal la cote finale : on resserre les écarts (estimation, à recalibrer avec les relevés du robot)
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
    principal: { presse: { poids: [.645, 0, .212, .114, .536, 0] }, cotes: { poids: [1.029, 0, 0, .195, 0, 0] } },
    gagnant: { presse: { poids: [.684, -.338, .119, 0, .761, .218], parTicket: 739 }, cotes: { poids: [1.038, -.326, 0, 0, 0, 0], parTicket: 746 } },
    place: { presse: { poids: [.567, -.193, 0, 0, .877, .222], parTicket: 395 }, cotes: { poids: [.844, -.154, 0, 0, 0, 0], parTicket: 398 } }
  },
  paires: [-.06, .07],       // correction des paires, mesurée sur les mêmes 270 courses
  journalChance: .13,        // la cote du journal ajoute un peu à la cote PMU pour prévoir l'arrivée (270 courses de 2026) ; la presse, rien de mesurable
  plafond: 2 / 3, sur: .5,   // dès trois couplés, un même cheval figure dans deux couplés sur trois au plus, sauf s'il a plus d'une chance sur deux de finir dans les trois premiers
  perdre: 1,                 // « Perdre le moins » : poids du retour moyen face à la chance de toucher
  hausseCagnotte: .33,       // une cagnotte de 100 millions fait monter les mises de 39 % (seize jours de 2026)
  report: .08,               // quand personne ne trouve l'ordre, le désordre reçoit 8 % de la masse et 32 % sont reportés
  bruit: Math.exp(.43 ** 2 / 2), // le jeu réel s'écarte du jeu prévu, ce qui augmente un peu le gain moyen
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
// Part de chaque cheval dans le jeu du public (somme 1). ref : cote PMU de 30 minutes avant le départ, si le robot l'a lue
function partsPublic(chevaux, jeu) {
  const { poids: p, parTicket } = REG.public[jeu][chevaux.some(c => c.presse > 0) ? 'presse' : 'cotes'], v = chevaux.map(c => { const l = Math.log(c.ref > 1 ? c.ref : c.pmu); return Math.exp(-p[0] * l - p[1] * (l - Math.log(12)) ** 2 / 2 - p[2] * Math.log(c.journal) - p[3] * c.num / 10 + p[4] * (c.presse || 0) + p[5] * (c.rang === 'seconde' ? 1 : 0)); }), t = somme(v), u = v.map(x => x / t);
  return { v: u, z: (1 - somme(u.map(x => x * x))) / 2, parTicket };
}

/* ---------- chances d'arrivée ---------- */

// course : { type, disc, monte, cagO, cagD, chevaux: [{ num, nom, pmu, journal, np, faute, niveau, driver, repos }] }
// stade : 'a' = matin, 'r' = environ 30 minutes avant le départ, 'm' = 10 à 15 minutes avant
export function calculer(course, stade = 'm') {
  const R = REG.type[course.type], m = R.m, cO = course.cagO || 0, cD = course.cagD || 0, js = course.date ? new Date(course.date + 'T12:00:00Z').getUTCDay() : -1, T = (R.semaine[js] || R.masse) * Math.exp(REG.hausseCagnotte * (cO + cD) / 1e8), MC = REG.couplesSemaine[js] || R.masseCouple;
  const chevaux = course.chevaux.filter(c => !c.np && c.pmu > 1).map(c => ({ ...c, journal: c.journal > 1 ? c.journal : c.pmu })), n = chevaux.length;
  if (n < m + 3) return null;
  const st = stade === 'm' ? 'm' : 'r', passe = course.disc === 'trot' && !course.monte && !course.sansPasse && chevaux.every(c => c.niveau != null);
  const B = passe ? REG.courbePasse[st].courbe : REG.courbe[course.disc][st], H = passe && REG.courbePasse[st].passe;
  let L = chevaux.map(c => Math.log(c.pmu)); if (stade === 'a') { const moy = somme(L) / n; L = L.map(x => moy + REG.matin * (x - moy)); }
  const niv = passe ? somme(chevaux.map(c => c.niveau)) / n : 0, w = [], kj = course.journaux && course.journaux.length && course.origine !== 'journal' ? REG.journalChance : 0;
  for (let k = 0; k < 5; k++) {
    const u = chevaux.map((c, i) => -B[k][0] * L[i] + B[k][1] * Math.max(0, L[i] - Math.log(40)) + B[k][2] * Math.max(0, Math.log(5) - L[i])
      + (H ? H[k][0] * c.faute + H[k][1] * (c.niveau - niv) + H[k][2] * c.driver + H[k][3] * (c.repos ? 1 : 0) : 0) - kj * Math.log(c.journal));
    const mx = Math.max(...u); w.push(u.map(x => Math.exp(x - mx)));
  }
  const S = w.map(somme), v = partsPublic(chevaux, 'principal').v, V = 1, vo = v, pubG = partsPublic(chevaux, 'gagnant'), pubP = partsPublic(chevaux, 'place');
  // P[M] : chance que les |M| premiers soient exactement l'ensemble M, dans n'importe quel ordre
  const P = new Float64Array(1 << n), niveaux = [[0]]; P[0] = 1;
  for (let k = 0; k < m; k++) {
    const vus = new Set();
    for (const M of niveaux[k]) {
      let z = S[k]; for (let i = 0; i < n; i++) if (M >> i & 1) z -= w[k][i];
      for (let i = 0; i < n; i++) if (!(M >> i & 1)) { P[M | 1 << i] += P[M] * w[k][i] / z; vus.add(M | 1 << i); }
    }
    niveaux.push([...vus]);
  }
  const e = [1, 0, 0, 0, 0, 0]; v.forEach(x => { for (let k = 5; k > 0; k--) e[k] += x * e[k - 1]; });
  const Z = e[m], N = T / R.parTicket, prod = M => { let p = 1; for (let i = 0; i < n; i++) if (M >> i & 1) p *= v[i]; return p; };
  const ens = new Map(niveaux[m].map(M => [M, { M, p: P[M], q: prod(M) / Z, evD: 0, evB: 0, pB: 0 }]));
  if (m === 5) for (const Q of niveaux[4]) {
    let z = S[4], sv = 0; const vq = prod(Q); for (let i = 0; i < n; i++) if (Q >> i & 1) { z -= w[4][i]; sv += v[i]; }
    for (let y = 0; y < n; y++) if (!(Q >> y & 1)) {
      const p = P[Q] * w[4][y] / z, Nd = N * vq * v[y] / Z, Nb = N * vq * (V - sv - v[y]) / Z, g = partage41(T, cO, cD, Nd * R.partOrdre, Nd * (1 - R.partOrdre) + 1, Nb + 1, Math.exp(-Nd * R.partOrdre));
      ens.get(Q | 1 << y).evD += p * g.d;
      for (let x = 0; x < n; x++) if (x !== y && !(Q >> x & 1)) { const s = ens.get(Q | 1 << x); s.evB += p * g.b; s.pB += p; }
    }
  } else for (const s of ens.values()) { const Nt = N * s.q; s.evD = s.p * partageQT(T, cO, cD, Nt * R.partOrdre, Nt * (1 - R.partOrdre) + 1, R.ratio); }
  for (const s of ens.values()) { s.ev = (s.evD + s.evB) * REG.bruit; s.gainD = s.p ? s.evD / s.p : 0; s.idx = bits(s.M); }
  const top = chevaux.map(() => 0), pub = chevaux.map(() => 0); for (const s of ens.values()) s.idx.forEach(i => { top[i] += s.p; pub[i] += s.q; });
  const c = { course, chevaux, R, m, n, w, S, v, V, vo, pubG, pubP, Z, N, T, MC, cO, cD, P, ens, niveaux, top, pub, stade, passe };
  c.couples = couples(c); return c;
}

/* ---------- couplés ---------- */

// Nombre de tickets que le public met sur une paire. Les paires de favoris et les paires d'outsiders sont un peu plus jouées que chaque cheval pris à part ne le dit.
const joueurs = (M, u, i, j) => { const q = u.v[i] * u.v[j] / u.z; return M / u.parTicket * q * Math.exp(REG.paires[0] + REG.paires[1] * Math.min(3, Math.log(q / .015) ** 2)); };

function couples(c) {
  const { n, w, S } = c, M = c.MC, p1 = w[0].map(x => x / S[0]), o12 = [], o13 = [], o23 = [], L = [];
  for (let i = 0; i < n; i++) { o12.push(new Float64Array(n)); o13.push(new Float64Array(n)); o23.push(new Float64Array(n)); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (j !== i) {
    const p = p1[i] * w[1][j] / (S[1] - w[1][i]), z = S[2] - w[2][i] - w[2][j]; o12[i][j] += p;
    for (let k = 0; k < n; k++) if (k !== i && k !== j) { const q = p * w[2][k] / z; o13[i][k] += q; o23[j][k] += q; }
  }
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const p12 = o12[i][j] + o12[j][i], p13 = o13[i][j] + o13[j][i], p23 = o23[i][j] + o23[j][i];
    const gG = payeCouple(M, .4, joueurs(M, c.pubG, i, j) + 1), gP = payeCouple(M, .2, joueurs(M, c.pubP, i, j) + 1);
    L.push({ i, j, M: 1 << i | 1 << j, pG: p12, pP: p12 + p13 + p23, gG, gP, evG: p12 * gG * REG.bruitCouple, evP: (p12 + p13 + p23) * gP * REG.bruitCouple });
  }
  return L;
}

/* ---------- 4+1, quarté, tiercé : couverture ---------- */

// Ce qui fait gagner une combinaison : ses quatuors au 4+1 (bonus ou désordre), elle-même au quarté et au tiercé
const cles = (c, M) => c.m === 5 ? bits(M).map(i => M & ~(1 << i)) : [M];
export const chance = (c, Ms) => { const u = new Set(); Ms.forEach(M => cles(c, M).forEach(q => u.add(q))); let p = 0; u.forEach(q => p += c.P[q]); return p; };
const sousEnsembles = (n, k) => { const L = []; const rec = (M, d, r) => { if (!r) return void L.push(M); for (let i = d; i <= n - r; i++) rec(M | 1 << i, i + 1, r - 1); }; rec(0, 0, k); return L; };
function maxima(c) { if (!c.eM) { c.eM = 0; c.gM = 0; for (const s of c.ens.values()) { s.g = s.p + s.pB; c.eM = Math.max(c.eM, s.ev); c.gM = Math.max(c.gM, s.g); } } return c; }

// Champs (m-1) bases + 1X. taille = nombre de chevaux pour X ; Infinity = champ total
export function champs(c, nb, taille = 5) {
  if (!nb) return []; maxima(c); const b = c.m - 1, fav = c.chevaux.reduce((a, x, i) => x.pmu < c.chevaux[a].pmu ? i : a, 0), L = []; let mE = 0, mP = 0;
  c.nivBases = c.nivBases || sousEnsembles(c.n, b).filter(B => c.P[B] >= .002).map(B => { const x = []; for (let i = 0; i < c.n; i++) if (!(B >> i & 1)) { const s = c.ens.get(B | 1 << i); x.push([s.ev / c.eM + s.g / c.gM, i]); } return { B, x: x.sort((p, q) => q[0] - p[0]).map(z => z[1]) }; });
  for (const { B, x } of c.nivBases) { const X = x.slice(0, taille), Ms = X.map(i => B | 1 << i), g = chance(c, Ms), ev = somme(Ms.map(M => c.ens.get(M).ev)); mE = Math.max(mE, ev); mP = Math.max(mP, g); L.push({ B, X, Ms, g, ev }); }
  if (!L.length) return []; L.sort((p, q) => q.g / mP + q.ev / mE - p.g / mP - p.ev / mE); const r = [L[0]];
  if (nb > 1) { // le second champ se passe du favori et partage deux bases au plus avec le premier
    const reste = L.filter(z => !(z.B >> fav & 1) && nbBits(z.B & L[0].B) <= Math.min(2, b - 1)).map(z => ({ ...z, u: chance(c, [...L[0].Ms, ...z.Ms]) }));
    if (reste.length) { const mU = Math.max(...reste.map(z => z.u)), mV = Math.max(...reste.map(z => z.ev)); reste.sort((p, q) => q.u / mU + .5 * q.ev / mV - p.u / mU - .5 * p.ev / mV); r.push(reste[0]); }
  }
  return r;
}
// Champ (m-2) bases + 2X : au guichet, chaque paire de X se paie dans les deux sens
export function champ2X(c, taille) {
  maxima(c); let best = null;
  for (const B of sousEnsembles(c.n, c.m - 2)) {
    const x = []; for (let i = 0; i < c.n; i++) if (!(B >> i & 1)) x.push([c.top[i] / Math.sqrt(c.pub[i] + .02), i]);
    const X = x.sort((p, q) => q[0] - p[0]).slice(0, taille).map(z => z[1]), Ms = []; for (let a = 0; a < X.length; a++) for (let d = a + 1; d < X.length; d++) Ms.push(B | 1 << X[a] | 1 << X[d]);
    let g = 0, ev = 0; for (const M of Ms) { const s = c.ens.get(M); g += s.p; ev += s.ev; } const sc = g / c.gM + ev / c.eM; if (!best || sc > best.sc) best = { sc, B, X, Ms: [...Ms, ...Ms] };
  }
  return best;
}
// Combinaison simple : toutes les combinaisons de q chevaux choisis
export function combinaison(c, q) {
  const X = c.top.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]).slice(0, q).map(z => z[1]).sort((a, b) => a - b), Ms = sousEnsembles(q, c.m).map(s => masque(bits(s).map(i => X[i])));
  return { X, Ms };
}
// Tickets ajoutés un par un : chacun apporte le plus de chances nouvelles et de gain espéré
export function ticketsGloutons(c, K, wf = .5, deja = []) {
  maxima(c); const pris = new Set(deja.flatMap(M => cles(c, M))), T = []; let cand = [...c.ens.values()].filter(s => s.p >= c.R.pMin).sort((a, b) => b.g / c.gM + b.ev / c.eM - a.g / c.gM - a.ev / c.eM).slice(0, 700);
  while (T.length < K && cand.length) { let best = null; for (const s of cand) { if (T.includes(s) || deja.includes(s.M)) continue; const gi = somme(cles(c, s.M).map(q => pris.has(q) ? 0 : c.P[q])), sc = wf * gi / c.gM + (1 - wf) * s.ev / c.eM; if (!best || sc > best[0]) best = [sc, s]; } if (!best) break; T.push(best[1]); cles(c, best[1].M).forEach(q => pris.add(q)); }
  return T;
}

/* ---------- ordre d'écriture ---------- */

function ordres(c, idx, q) {
  const perms = permutations(idx), Vo = somme(c.vo); let tot = 0;
  const l = perms.map(p => { let pr = 1, pu = 1, zu = Vo; p.forEach((i, k) => { let z = c.S[k]; for (let j = 0; j < k; j++) z -= c.w[k][p[j]]; pr *= c.w[k][i] / z; pu *= c.vo[i] / zu; zu -= c.vo[i]; }); tot += pu; return { p, pr, pu }; });
  l.forEach(x => { const mu = Math.max(1e-9, c.N * q * x.pu / tot); x.gain = (.4 * c.T + c.cO) * (1 - Math.exp(-mu)) / mu; }); return l;
}
export function meilleurOrdre(c, M, interdits = () => false) {
  const s = c.ens.get(M); let l = ordres(c, s.idx, s.q); const libres = l.filter(x => !interdits(x.p[0])); if (libres.length) l = libres;
  const mx = Math.max(...l.map(x => x.pr)); return l.filter(x => x.pr >= .85 * mx).sort((a, b) => b.pr * b.gain - a.pr * a.gain)[0];
}
export function ordreBases(c, B, X, eviter = -1) { // bases dans un ordre fixe, X en dernière place
  let best = null; for (const p of permutations(bits(B))) { if (p[0] === eviter) continue; let t = 0; for (const x of X) { let pr = 1; [...p, x].forEach((i, k) => { let z = c.S[k]; for (let j = 0; j < k; j++) z -= c.w[k][p[j]]; pr *= c.w[k][i] / z; }); t += pr; } if (!best || t > best.pO) best = { bases: p, pO: t }; }
  return best;
}

/* ---------- grille variée (règles de diversité) ---------- */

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
function simuler(c, nb, graine) {
  const rnd = hasard(graine), { n, w, S, v, V, Z, N, T, MC, cO, cD, R, m, pubG, pubP } = c;
  const normale = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const s = { nb, plein: new Int32Array(nb), quatre: new Int32Array(nb), d: new Float64Array(nb), b: new Float64Array(nb), p12: new Int32Array(nb), p13: new Int32Array(nb), p23: new Int32Array(nb), g: new Float64Array(nb), a: new Float64Array(nb), B: new Float64Array(nb), C: new Float64Array(nb) };
  for (let z = 0; z < nb; z++) {
    const a = []; let M = 0, M4 = 0;
    for (let k = 0; k < m; k++) { let r = S[k]; for (const i of a) r -= w[k][i]; r *= rnd(); let x = -1; for (let i = 0; i < n; i++) if (!(M >> i & 1)) { x = i; r -= w[k][i]; if (r <= 0) break; } a.push(x); M |= 1 << x; if (k === 3) M4 = M; }
    const e = Math.exp(.43 * normale()), e2 = Math.exp(.32 * normale()), e3 = Math.exp(.31 * normale()); s.plein[z] = M; s.quatre[z] = M4;
    if (m === 5) { let vq = 1, sv = 0; for (let k = 0; k < 4; k++) { vq *= v[a[k]]; sv += v[a[k]]; } const y = v[a[4]], Nd = N * vq * y / Z * e, g = partage41(T, cO, cD, Nd * R.partOrdre, Nd * (1 - R.partOrdre) + 1, N * vq * (V - sv - y) / Z * e + 1, Math.exp(-Nd * R.partOrdre)); s.d[z] = g.d; s.b[z] = g.b; }
    else { let q = 1; for (const i of a) q *= v[i]; const Nt = N * q / Z * e; s.d[z] = partageQT(T, cO, cD, Nt * R.partOrdre, Nt * (1 - R.partOrdre) + 1, R.ratio); }
    const f = (x, y, u, part, ee) => payeCouple(MC, part, joueurs(MC, u, x, y) * ee + 1); const [x, y, t] = a;
    s.p12[z] = 1 << x | 1 << y; s.p13[z] = 1 << x | 1 << t; s.p23[z] = 1 << y | 1 << t;
    s.g[z] = f(x, y, pubG, .4, e2); s.a[z] = f(x, y, pubP, .2, e3); s.B[z] = f(x, t, pubP, .2, e3); s.C[z] = f(y, t, pubP, .2, e3);
  }
  return s;
}
// plan : liste de blocs { jeu: 'principal' | 'gagnant' | 'place', Ms: [masques], prix }
const gainBloc = (c, s, bl) => {
  bl.gains = bl.gains || new Map(); if (bl.gains.has(s)) return bl.gains.get(s); const g = new Float64Array(s.nb), cinq = c.m === 5;
  for (const M of bl.Ms) for (let z = 0; z < s.nb; z++) {
    if (bl.jeu === 'principal') { if (s.plein[z] === M) g[z] += s.d[z]; else if (cinq && (s.quatre[z] & ~M) === 0) g[z] += s.b[z]; }
    else if (bl.jeu === 'gagnant') { if (s.p12[z] === M) g[z] += s.g[z]; }
    else if (s.p12[z] === M) g[z] += s.a[z]; else if (s.p13[z] === M) g[z] += s.B[z]; else if (s.p23[z] === M) g[z] += s.C[z];
  }
  bl.gains.set(s, g); return g;
};
const espere = (c, bl) => bl.ev != null ? bl.ev : bl.ev = bl.jeu === 'principal' ? somme(bl.Ms.map(M => c.ens.get(M).ev)) : somme(bl.Ms.map(M => { const p = c.couples.find(x => x.M === M); return bl.jeu === 'gagnant' ? p.evG : p.evP; }));
export function evaluer(c, blocs, seuilGros, s = recherche(c)) {
  const mise = somme(blocs.map(b => b.prix)), G = blocs.map(b => gainBloc(c, s, b)), hits = []; let pM = 0, pX = 0;
  for (let z = 0; z < s.nb; z++) { let g = 0; for (const x of G) g += x[z]; if (g > 0) hits.push(g); if (g >= mise) pM++; if (g >= seuilGros) pX++; }
  hits.sort((a, b) => a - b); return { mise, pGain: hits.length / s.nb, pMise: pM / s.nb, pGros: pX / s.nb, median: hits.length ? hits[hits.length >> 1] : 0, haut: hits.length ? hits[Math.floor(hits.length * .9)] : 0, retour: somme(blocs.map(b => espere(c, b))) };
}

/* ---------- blocs jouables ---------- */

export function blocsPrincipaux(c, budget = Infinity) {
  const prix = c.R.prix, L = [], ajoute = b => { if (b && b.Ms.length && (b.prix = b.Ms.length * prix) <= budget) L.push({ jeu: 'principal', ...b }); }, max = Math.floor(budget / prix);
  const T = c.gloutons = c.gloutons || ticketsGloutons(c, 20); for (const k of [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]) if (k <= max && k <= T.length) ajoute({ genre: 'tickets', Ms: T.slice(0, k).map(s => s.M) });
  c.lesChamps = c.lesChamps || {}; const nX = c.n - c.m + 1;
  for (const t of [2, 3, 4, 5, 6, 7, 8, nX]) if (t <= max && t <= nX) { const z = c.lesChamps[t] = c.lesChamps[t] || champs(c, 1, t)[0]; if (z) ajoute({ genre: t === nX ? 'total' : 'champ', B: z.B, X: z.X, Ms: z.Ms }); }
  c.les2X = c.les2X || {}; for (const t of [3, 4, 5, 6]) if (t * (t - 1) <= max) { const z = c.les2X[t] = c.les2X[t] || champ2X(c, t); if (z) ajoute({ genre: 'champ2', B: z.B, X: z.X, Ms: z.Ms }); }
  for (const q of [c.m + 1, c.m + 2, c.m + 3]) { const k = combinaison(c, q); ajoute({ genre: 'combinaison', X: k.X, Ms: k.Ms }); }
  return L;
}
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

export const BUTS = ['perdre', 'souvent', 'mise', 'gros'];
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
// Cherche la meilleure façon de placer un montant, selon le but choisi. Peut conseiller de miser moins.
export function proposer(c, budget, but) {
  if (but === 'perdre' && budget >= REG.couple.prix) {
    const seuil = Math.max(20000, 10 * budget), net = b => { const e = evaluer(c, b, seuil, controle(c)); return { blocs: b, ...e, reste: budget - e.mise }; }, L = [couplesRentables(c, budget), couplesRentables(c, budget, 'gagnant'), couplesRentables(c, budget, 'place')].filter(b => b.length), signe = b => b.map(x => x.genre).join('+');
    return L.length ? { but, budget, gros: seuil, choix: net(L[0]), autres: L.slice(1).filter(b => signe(b) !== signe(L[0])).map(net) } : null;
  }
  const gros = Math.max(20000, 10 * budget), P = [null, ...blocsPrincipaux(c, budget)], val = but === 'gros', G = [null, ...blocsCouples(c, 'gagnant', budget, val)], L = [null, ...blocsCouples(c, 'place', budget, val)], R = [];
  for (const p of P) for (const g of G) for (const l of L) {
    const b = [p, g, l].filter(Boolean), mise = somme(b.map(x => x.prix)); if (!b.length || mise > budget || (p && g && l && mise < .8 * budget) || (g && l && !reparti(c, [...g.Ms, ...l.Ms]))) continue;
    const e = evaluer(c, b, gros); R.push({ blocs: b, ...e, reste: budget - e.mise });
  }
  if (!R.length) return null;
  const plein = r => r.mise / budget, note = { souvent: r => r.pGain + .15 * r.pMise + .02 * plein(r), mise: r => r.pMise + .1 * r.retour / r.mise, gros: r => 3 * r.pGros + .04 * r.retour / r.mise + .02 * plein(r), perdre: r => r.retour / r.mise + r.pGain }[but];
  R.sort((a, b) => note(b) - note(a)); const premier = R[0], signe = r => r.blocs.map(b => b.genre).join('+'), autres = []; for (const r of R) { if (autres.length === 2) break; if ([premier, ...autres].every(x => signe(x) !== signe(r))) autres.push(r); }
  const net = r => ({ ...r, ...evaluer(c, r.blocs, gros, controle(c)) }); return { but, budget, gros, choix: net(premier), autres: autres.map(net) };
}
// Le même budget placé dans chaque jeu, du ticket simple au champ total. mini = prix d'entrée quand le budget ne suffit pas
export function parJeu(c, budget, but) {
  const pr = c.R.prix, nX = c.n - c.m + 1, P = blocsPrincipaux(c, budget), val = but === 'gros' || but === 'perdre', dernier = l => l[l.length - 1] || null, plus = g => dernier(P.filter(b => b.genre === g).sort((a, b) => a.prix - b.prix));
  const L = [['gagnant', dernier(blocsCouples(c, 'gagnant', budget, val)), 500], ['place', dernier(blocsCouples(c, 'place', budget, val)), 500], ['tickets', plus('tickets'), pr], ['champ', plus('champ'), 2 * pr],
    ['champ2', plus('champ2'), 6 * pr], ['total', plus('total'), nX * pr], ['combinaison', plus('combinaison'), combinaison(c, c.m + 1).Ms.length * pr]];
  return L.map(([genre, bloc, mini]) => ({ genre, bloc, mini, ...(bloc ? evaluer(c, [bloc], 1e12, controle(c)) : {}) }));
}

/* ---------- après la course ---------- */

// Gains attendus pour une arrivée connue, en attendant la feuille officielle de la LONAB
export function rapportsEstimes(c, arrivee) {
  const a = arrivee.slice(0, c.m).map(n => c.chevaux.findIndex(h => h.num === n)); if (a.length < c.m || a.includes(-1)) return null;
  const { v, V, Z, N, T, MC, cO, cD, R, m } = c, part = R.partOrdre, q = a.reduce((x, i) => x * v[i], 1) / Z, g = (x, y) => payeCouple(MC, .4, joueurs(MC, c.pubG, x, y) + 1), l = (x, y) => payeCouple(MC, .2, joueurs(MC, c.pubP, x, y) + 1);
  const r = { gagnant: g(a[0], a[1]), a: l(a[0], a[1]), b: l(a[0], a[2]), c: l(a[1], a[2]), bonus: 0 }, Nt = N * q, No = Math.max(1, Nt * part), Nd = Nt * (1 - part) + 1;
  if (m === 5) { const vq = a.slice(0, 4).reduce((x, i) => x * v[i], 1), sv = somme(a.map(i => v[i])), x = partage41(T, cO, cD, No, Nd, N * vq * (V - sv) / Z + 1, Math.exp(-Nt * part)); r.ordre = fl500(x.o); r.desordre = x.d; r.bonus = x.b; }
  else { r.desordre = partageQT(T, cO, cD, No, Nd, R.ratio); r.ordre = Math.max(R.ratio * r.desordre, fl500((.4 * T + cO) / No)); }
  return r;
}
// Ce que rend une mise écrite en numéros. r : gains par combinaison { ordre, desordre, bonus, gagnant, a, b, c }
export function encaisser(jeux, arrivee, m, r) {
  const A = arrivee.slice(0, m), quatre = A.slice(0, 4), paire = (p, x, y) => p.includes(x) && p.includes(y); let t = 0;
  for (const j of jeux) for (const k of j.combinaisons) {
    if (j.jeu === 'gagnant') t += paire(k, A[0], A[1]) ? r.gagnant : 0;
    else if (j.jeu === 'place') t += paire(k, A[0], A[1]) ? r.a : paire(k, A[0], A[2]) ? r.b : paire(k, A[1], A[2]) ? r.c : 0;
    else if (A.every(x => k.includes(x))) t += k.every((x, i) => x === A[i]) ? r.ordre : r.desordre;
    else if (m === 5 && quatre.every(x => k.includes(x))) t += r.bonus;
  }
  return t;
}
// Écrit un bloc en numéros, dans l'ordre à jouer
export function enNumeros(c, b) {
  const num = i => c.chevaux[i].num, parCote = M => bits(M).sort((x, y) => c.chevaux[x].pmu - c.chevaux[y].pmu);
  if (b.genre === 'gagnant' || b.genre === 'place') return b.Ms.map(M => parCote(M).map(num));
  if (b.genre === 'tickets') { const t = {}, cap = Math.max(1, Math.ceil(.34 * b.Ms.length)); return b.Ms.map(M => { const o = meilleurOrdre(c, M, i => (t[i] || 0) >= cap).p; t[o[0]] = (t[o[0]] || 0) + 1; return o.map(num); }); }
  if (b.genre === 'combinaison') return b.Ms.map(M => bits(M).map(num));
  if (b.genre === 'champ2') { const o = parCote(b.B).map(num), X = b.X.map(num); return X.flatMap(x => X.filter(y => y !== x).map(y => [...o, x, y])); }
  const o = ordreBases(c, b.B, b.X).bases.map(num); return b.X.map(x => [...o, num(x)]);
}
// Stade des cotes selon le temps qui reste avant le départ. Le 28/12/2026, les cotes ont bougé de 2 % entre 30 et 15 minutes avant le départ : même courbe.
export const stadeSelon = minutes => minutes > 75 ? 'a' : minutes > 8 ? 'r' : 'm';
