// caisses.mjs : où va l'argent des parieurs du PMU. Chaque pari a sa caisse : simple, placé, couplé, 2 sur 4, tiercé, quarté+, quinté+. Un cheval peut y être plus joué que sa cote ne le dit, et cela compte un peu à l'arrivée.
import { telecharger, jma } from './outils.mjs';

const BASES = { g: ['https://offline.turfinfo.api.pmu.fr/rest/client/7', 'OFFLINE'], w: ['https://online.turfinfo.api.pmu.fr/rest/client/61', 'INTERNET'] }; // guichets et site internet
// Familles de paris. place : 1 = le cheval écrit en premier sur les tickets, 0 = présent n'importe où
const LONGS = ['TIERCE', 'QUARTE_PLUS', 'QUINTE_PLUS'], FAMILLES = { sp: [['SIMPLE_PLACE'], 0], cg: [['COUPLE_GAGNANT'], 0], cp: [['COUPLE_PLACE'], 0], s4: [['DEUX_SUR_QUATRE'], 0], mu: [['MULTI', 'MINI_MULTI'], 0], tete: [LONGS, 1], corps: [LONGS, 0] };

// Mises par pari et par cheval, en centimes, place par place. {} quand la caisse n'a encore rien.
export function lireMises(j) {
  return Object.fromEntries((j?.listeCitations || []).map(l => [String(l.typePari).replace(/^E_/, ''), Object.fromEntries((l.participants || []).filter(p => p.statut === 'PARTANT').map(p => [p.numPmu, (p.citations || []).map(q => q.enjeu || 0)]))]).filter(([, p]) => Object.values(p).some(v => v.some(x => x > 0))));
}
export async function mises(jour, R, C) {
  const r = {}; for (const [k, [base, caisse]] of Object.entries(BASES)) r[k] = lireMises(await telecharger(`${base}/programme/${jma(jour)}/R${R}/C${C}/citations?specialisation=${caisse}`, 'json', 2)); return r;
}
// Part de chaque cheval dans chaque famille (logarithme, moyenne nulle). total : argent de la famille en euros.
export function familles(M, nums) {
  const F = {}; for (const k of ['g', 'w']) for (const [f, [paris, place]] of Object.entries(FAMILLES)) {
    const L = paris.map(p => M[k]?.[p]).filter(Boolean).map(P => nums.map(n => { const v = P[n] || []; return place ? v[place - 1] || 0 : v.reduce((a, b) => a + b, 0); })).filter(v => v.some(x => x > 0)); if (!L.length) continue;
    const logs = L.map(v => { const s = v.reduce((a, b) => a + b, 0), w = v.map(x => x + .0005 * s + 1), t = w.reduce((a, b) => a + b, 0); return w.map(x => Math.log(x / t)); }), m = nums.map((_, i) => logs.reduce((a, l) => a + l[i], 0) / logs.length), c = m.reduce((a, b) => a + b, 0) / m.length;
    F[`${f}_${k}`] = { part: m.map(x => x - c), total: Math.round(L.reduce((a, v) => a + v.reduce((x, y) => x + y, 0), 0) / 100) };
  }
  return F;
}

// Version courte pour les archives : total de chaque famille et part de chaque cheval (logarithme × 100)
export const resume = (F, L) => ({ num: L.filter(p => !p.np).map(p => p.num), caisses: Object.fromEntries(Object.entries(F).map(([k, f]) => [k, [f.total, f.part.map(x => Math.round(100 * x))]])) });

// Ce que ces caisses ajoutent à la cote. Coefficients appris sur 727 quintés de 2025 et 2026, avec les mises de la fin. gagnant : la cote du simple, guichets et internet.
// Lecture : l'argent du couplé gagnant, du placé et des tickets de tiercé, quarté+ et quinté+ joués aux guichets en dit plus que la cote ; celui du 2 sur 4 en dit moins.
export const COEF = { gagnant_g: -.607, gagnant_w: .009, tete_w: -.346, tete_g: .211, corps_w: -.244, corps_g: .695, sp_w: .245, sp_g: .221, s4_w: -.44, s4_g: -.421, cg_w: .459, cg_g: .7 };
// Correction de la chance de chaque cheval (en logarithme), { numéro: valeur }. null s'il manque une caisse : les coefficients ne valent qu'ensemble.
// Poids donné à cette correction selon le temps avant le départ. Zéro pour l'instant : le gain n'est prouvé qu'avec les mises de la fin, et l'on joue des heures avant.
// Le 02/01/2027, sur quatre courses françaises, ces caisses n'avaient reçu que 12 à 25 % de leur argent dans les vingt dernières minutes. Le robot les note (donnees/mises.ndjson) : à mesurer après une trentaine de courses.
export const poidsCaisses = minutes => 0;
export function correction(F, liste, poids = 1) {
  const L = liste.filter(p => !p.np), cote = k => { const o = L.map(p => p[k] || p.cote); if (!o.every(x => x > 1)) return null; const t = o.reduce((a, x) => a + 1 / x, 0), l = o.map(x => -Math.log(x * t)), m = l.reduce((a, b) => a + b, 0) / l.length; return { part: l.map(x => x - m) }; };
  const P = { ...F, gagnant_g: cote('cote'), gagnant_w: cote('web') }; if (!poids || !Object.keys(COEF).every(k => P[k]?.part.length === L.length)) return null;
  return Object.fromEntries(L.map((p, i) => [p.num, Math.round(1e3 * poids * Object.entries(COEF).reduce((a, [k, b]) => a + b * P[k].part[i], 0)) / 1e3]));
}
