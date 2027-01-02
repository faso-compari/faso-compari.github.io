// Lancer : npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'grille-')); process.env.GRILLE_DOSSIER = dossier; process.env.GRILLE_PAUSE = '0'; // les essais n'écrivent jamais dans le dépôt
const { etat, fauxFetch, JOURNAL, FEUILLE, COTES, ARRIVEE, JOUR, DEPART } = await import('./faux.mjs'); globalThis.fetch = fauxFetch;
const M = await import('../site/moteur.js'), L = await import('../robot/lonab.mjs'), F = await import('../robot/forces.mjs'), A = await import('../robot/analyse.mjs'), O = await import('../robot/outils.mjs'), { passage, attenteAvant } = await import('../robot/principal.mjs'), { correction } = await import('../robot/caisses.mjs');
const lireF = f => JSON.parse(fs.readFileSync(path.join(dossier, f), 'utf8')), proche = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} au lieu de ${b}`);
const course = (type = '4+1', plus = {}) => ({ type, disc: 'trot', chevaux: COTES.map((pmu, i) => ({ num: i + 1, nom: 'C' + (i + 1), pmu, journal: pmu })), ...plus });

test('les chances s\'additionnent à 100 %', () => {
  for (const t of ['4+1', 'Quarté', 'Tiercé']) for (const disc of ['trot', 'plat', 'obstacle']) { const c = M.calculer(course(t, { disc })); let s = 0; for (const e of c.ens.values()) s += e.p; proche(s, 1); proche(c.couples.reduce((a, x) => a + x.pG, 0), 1); proche(c.couples.reduce((a, x) => a + x.pP, 0), 3); proche(c.top.reduce((a, b) => a + b, 0), c.m); }
});
test('le but conseillé change avec le pari du jour, et le bilan le suit', () => {
  for (const [t, but] of [['4+1', 'desordre'], ['Quarté', 'perdre'], ['Tiercé', 'desordre']]) { const co = { ...course(t), origine: 'pmu', depart: new Date(DEPART).toISOString() }, c = M.calculer(co, 'r'); assert.equal(M.butConseille(c), but); const p = A.plansReference(co, new Date(DEPART - 36e5).toISOString()).find(x => x.but === 'tickets'), q = M.parJeu(M.calculer(co, 'r'), 1500, but, 'principal').find(x => x.genre === 'tickets'); assert.deepEqual(p.jeux[0].combinaisons, M.enNumeros(c, q.bloc)); }
});
test('le partage du 4+1 redonne la feuille officielle du 23/12/2026', () => { const r = M.partage41(182958500, 0, 0, 1, 98, 3776); assert.equal(r.b, 14500); assert.equal(r.d, 560500); proche(r.o, 73277500, 500); });
test('jour de cagnotte : le partage approche la feuille officielle du 27/12/2026', () => { const r = M.partage41(231349000, 5e7, 2.5e7, 24, 5922, 35252); assert.equal(r.b, 500); assert.equal(r.d, 23500); proche(r.o / 6231500, 1, .01); });
test('personne ne trouve l\'ordre : le désordre monte et le report est lu', () => {
  const r = M.partage41(197047453, 0, 0, 0, 217, 3152); assert.equal(r.b, 15500); proche(r.d, 390500, 501);
  const f = L.lireResultat(FEUILLE.replace('ORDRE :     9 000 000                    8', 'ORDRE :     -                    0\n REPORT ORD. "4+1" DU DIMANCHE 10/01/2027:                    63 452 953'), JOUR); assert.deepEqual(f.report, { date: '2027-01-10', montant: 63452953 }); assert.equal(f.ordre, null); assert.equal(f.desordre.gain, 60000); assert.equal(L.lireResultat(FEUILLE, JOUR).report, null);
});
test('aucune proposition ne dépasse la mise demandée', () => {
  const c = M.calculer(course()); for (const b of [300, 500, 1500, 4000, 10000]) { for (const but of M.BUTS) { const p = M.proposer(c, b, but); assert.ok(p.choix.mise <= b); assert.equal(p.choix.mise, p.choix.blocs.reduce((s, x) => s + x.prix, 0)); } for (const j of M.parJeu(c, b, 'mise')) assert.ok(j.bloc ? j.bloc.prix <= b : j.mini > b, `${j.genre} à ${b}`); }
  assert.equal(M.proposer(c, 200, 'mise'), null);
});
test('le public joue la presse : à cotes égales, un couplé ignoré par les journaux rapporte plus', () => {
  const co = course(); co.chevaux[2].pmu = co.chevaux[2].journal = 9.3; co.chevaux.forEach((h, i) => { h.presse = [1, 12, 5, 9].includes(i) ? .8 : i === 4 ? .7 : 0; }); const c = M.calculer(co), g = (a, b) => c.couples.find(x => x.M === (1 << a | 1 << b)); // 3 et 5 : même cote, seul le 5 est cité
  proche(g(2, 5).pG, g(4, 5).pG, 1e-9); assert.ok(g(2, 5).gG > 1.3 * g(4, 5).gG); assert.ok(g(2, 5).gP > 1.3 * g(4, 5).gP);
});
test('« perdre le moins » : le meilleur retour moyen, en couplés seulement', () => {
  const co = course(); co.chevaux.forEach((h, i) => { h.presse = [.1, .9, .2, 0, .5, .95, 0, .4, 0, .6, 0, .2, .85, 0, 0, 0][i]; }); const c = M.calculer(co);
  for (const b of [500, 1500, 5000]) { const p = M.proposer(c, b, 'perdre').choix; assert.equal(p.mise, b); assert.ok(p.blocs.every(x => x.jeu !== 'principal')); assert.equal(new Set(p.blocs.flatMap(x => x.Ms.map(m => x.jeu + m))).size, b / 500); for (const but of ['souvent', 'mise']) { const q = M.proposer(c, b, but).choix; assert.ok(p.retour / p.mise >= q.retour / q.mise - .01, `${b} F, ${but}`); } }
});
test('« trouver le désordre » au 4+1, « trouver l\'ordre » ailleurs : plus de chances que les autres buts, sans couplé ni cheval dans tous les tickets', () => {
  for (const type of ['4+1', 'Quarté', 'Tiercé']) { const c = M.calculer(course(type)); for (const b of [600, 1500, 3000, 10000]) {
    const p = M.proposer(c, b, 'desordre', 'principal').choix, Ms = p.blocs.flatMap(x => x.Ms); assert.ok(p.mise <= b && p.blocs.every(x => x.jeu === 'principal')); proche(p.pDes, [...new Set(Ms)].reduce((a, m) => a + c.ens.get(m).p, 0));
    for (const but of ['souvent', 'perdre', 'gros']) { const q = M.proposer(c, b, but, 'principal').choix; if (type === '4+1') assert.ok(p.pDes >= q.pDes - 1e-9, `${type} ${b} ${but}`); else assert.ok(p.pOrdre >= (b < 10000 ? 1.4 : 1) * q.pOrdre && p.pDes >= .9 * q.pDes, `${type} ${b} ${but} : ordre ${p.pOrdre} contre ${q.pOrdre}, désordre ${p.pDes} contre ${q.pDes}`); } // au quarté et au tiercé, ce but cherche l'ordre exact
    if (p.blocs[0].genre === 'tickets' && Ms.length > 4) c.chevaux.forEach((_, i) => assert.ok(c.top[i] >= .75 || Ms.filter(m => m >> i & 1).length <= Math.ceil(.8 * Ms.length))); } }
  const c = M.calculer(course()), t = M.ticketsDesordre(c, 56), q = M.combinaison(c, 8), som = l => l.reduce((a, m) => a + c.ens.get(m).p, 0); assert.ok(som(t.map(s => s.M)) > som(q.Ms), 'au même prix, 56 tickets choisis un par un font mieux que la combinaison de 8');
  assert.ok(M.proposer(c, 3000, 'desordre', 'couples').choix.blocs.every(x => x.jeu !== 'principal')); assert.ok(M.proposer(c, 3000, 'desordre', 'tous').choix.blocs.every(x => x.jeu === 'principal'));
});
test('un même cheval ne figure dans tous les couplés que s\'il est très probable', () => {
  for (const cote of [3.8, 2.1]) { const co = course(); co.chevaux[5].pmu = co.chevaux[5].journal = cote; const c = M.calculer(co), fort = c.couples.filter(x => x.M >> 5 & 1).reduce((t, x) => t + x.pP, 0) / 2 >= .5; // le 6, favori puis très grand favori
  if (cote < 3) assert.ok(fort);
  for (const but of M.BUTS) for (const b of [1500, 2500, 5000]) for (const p of [M.proposer(c, b, but).choix, ...M.proposer(c, b, but).autres]) { const K = p.blocs.filter(x => x.jeu !== 'principal').flatMap(x => M.enNumeros(c, x)); if (K.length < 3) continue; const u = {}; K.flat().forEach(n => u[n] = (u[n] || 0) + 1); for (const [n, q] of Object.entries(u)) if (n !== '6' || !fort) assert.ok(q <= Math.ceil(2 / 3 * K.length), `${cote} ${but} ${b} : ${JSON.stringify(K)}`); } }
});
test('le jeu du public se partage entre toutes les combinaisons, bonus compris', () => {
  for (const avec of [true, false]) { const co = course(); if (avec) co.chevaux.forEach((h, i) => { h.presse = [.1, .9, .2, 0, .5, .95, 0, .4, 0, .6, 0, .2, .85, 0, 0, 0][i]; }); const c = M.calculer(co); let t = 0; for (const s of c.ens.values()) t += s.q; proche(t, 1);
    const Q = 0b1111, y = 9; let b = 0; for (let i = 4; i < c.n; i++) if (i !== y) b += c.ens.get(Q | 1 << i).q; proche(c.pp.qBonus(Q, y), b, 1e-12); }
});
test('les 120 ordres d\'une combinaison redonnent sa chance', () => { const c = M.calculer(course()), s = [...c.ens.values()].sort((a, b) => b.p - a.p)[3], l = M.ordres(c, s.idx, s.q); assert.equal(l.length, 120); proche(l.reduce((t, x) => t + x.pr, 0), s.p, 1e-12); assert.ok(l.every(x => x.gain > 0 && x.mu > 0)); });
test('« tickets, champs et combinaisons » : jamais de couplé, et pas le même cheval dans tous les tickets', () => {
  for (const type of ['4+1', 'Quarté', 'Tiercé']) { const c = M.calculer(course(type)); for (const b of [400, 1500, 3000, 10000]) for (const but of M.BUTS) for (const p of (r => [r.choix, ...r.autres])(M.proposer(c, b, but, 'principal'))) {
    assert.ok(p.mise > 0 && p.mise <= b); assert.ok(p.blocs.every(x => x.jeu === 'principal')); assert.ok(p.pOrdre >= 0 && p.pOrdre < .5);
    const k = p.blocs[0], K = M.enNumeros(c, k); assert.equal(K.length * c.R.prix, k.prix); assert.ok(K.every(t => new Set(t).size === c.m)); if (k.genre !== 'tickets') continue; assert.equal(new Set(k.Ms).size, k.Ms.length);
    if (K.length >= 5) { const u = {}; K.flat().forEach(n => u[n] = (u[n] || 0) + 1); for (const [n, q] of Object.entries(u)) assert.ok(q <= Math.ceil(.8 * K.length) || c.top[n - 1] >= .75, `${type} ${b} ${but} : le ${n} est dans ${q} tickets sur ${K.length}`); } } }
  assert.ok(M.proposer(M.calculer(course()), 1500, 'gros', 'couples').choix.blocs.every(x => x.jeu !== 'principal')); assert.equal(M.proposer(M.calculer(course()), 300, 'mise', 'couples'), null);
});
test('un champ garde ses bases à leur place et le X à la sienne', () => {
  const c = M.calculer(course()), L = M.parJeu(c, 3000, 'perdre', 'principal'), un = L.find(x => x.genre === 'champ').bloc, deux = L.find(x => x.genre === 'champ2').bloc; const K = M.enNumeros(c, un), x = un.motif.indexOf(-1);
  assert.equal(un.motif.filter(i => i < 0).length, 1); K.forEach((t, k) => t.forEach((n, j) => assert.equal(n, c.chevaux[j === x ? un.X[k] : un.motif[j]].num)));
  const D = M.enNumeros(c, deux), p = deux.motif.flatMap((i, j) => i < 0 ? [j] : []); assert.equal(p.length, 2); assert.equal(D.length, deux.X.length * (deux.X.length - 1)); for (const t of D) { const r = [...t]; [r[p[0]], r[p[1]]] = [r[p[1]], r[p[0]]]; assert.ok(D.some(y => y.join() === r.join())); }
});
test('un jeu écrit à la main se lit comme au guichet', () => {
  const P = Array.from({ length: 16 }, (_, i) => i + 1).filter(n => n !== 8), T = { 5: '4+1', 4: 'Quarté', 3: 'Tiercé' }, lu = (t, m = 5, tous = false) => { const r = M.lireJeu(t, m, P, tous, [8]); assert.deepEqual(r.erreurs, [], t); return [r.jeux.map(j => j.genre).join(), r.jeux.reduce((a, j) => a + j.combinaisons.length, 0), M.prixJeu(r.jeux, T[m])]; };
  for (const [t, m, tous, attendu] of [['5 4 11 2 9', 5, false, ['tickets', 1, 300]], ['1\n2\n4\n5\n6\n9\n10\n11', 5, false, ['combinaison', 56, 16800]], ['5-4-11-2-9\n4, 5, 11, 2, 6', 5, false, ['tickets,tickets', 2, 600]],
    ['6 – 9 – x – 7 – 13 / 1 – 2 – 5', 5, false, ['champ', 3, 900]], ['14 – x – 7 – x – 1 / 5 – 11 – 12 – 13', 5, false, ['champ', 12, 3600]], ['4 8 3'.replace('8', '9') + ' x x / 1 2 5 6 7 10', 5, false, ['champ', 30, 9000]], ['3 – x – x – x – 1 / 2 – 15 – 9 – 6 – 12', 5, false, ['champ', 60, 18000]],
    ['5 X 11 2 4', 5, false, ['total', 11, 3300]], ['5 4 11 2 / 9 6 12', 5, false, ['champ', 3, 900]], ['2-4-5-X-11, X = 9, 10, 6', 5, false, ['champ', 3, 900]], ['5-X-6-X-11, X parmi 4, 2, 9', 5, false, ['champ', 6, 1800]], ['2-4-5-X-11, X = tous les autres', 5, false, ['total', 11, 3300]],
    ['Prix du Jour 29/12/2026, 1 100 F\n2 tickets 4+1 (600 F) : 2-4-5-9-11, 5-4-6-10-11\nCouplé gagnant (500 F) : 5-4', 5, false, ['tickets,tickets,tickets', 3, 1100]], ['placé 5 4 11', 5, false, ['combinaison', 3, 1500]], ['gagnant 5 X / 4 11 2', 5, false, ['champ', 3, 1500]],
    ['10 – x – 9 – 7 / 4 - 12', 4, false, ['champ', 2, 400]], ['5 4 11', 3, true, ['tickets', 6, 1200]], ['5 4 11 2 9', 5, true, ['tickets', 120, 36000]]]) assert.deepEqual(lu(t, m, tous), attendu, t);
  assert.deepEqual(M.lireJeu('5 X 4 2 11 / 9 6', 5, P).jeux[0].combinaisons, [[5, 9, 4, 2, 11], [5, 6, 4, 2, 11]]);
  for (const [t, mot] of [['5 4 11', /manque 2/], ['5 4', /couplé/], ['5 4 11 2 5', /deux fois/], ['5 4 11 2 17', /ne court pas/], ['5 4 11 2 8', /Non-partant dans ton jeu : le 8.*gain spécial/], ['placé 5 8', /rembourse/], ['5 4 X 2 11 X / 1 3', /5 places/], ['X X X X 5 / 1 2 3 4', /3 X au plus/], ['bonjour', /aucun numéro/]]) { const r = M.lireJeu(t, 5, P, false, [8]); assert.equal(r.jeux.length, 0, t); assert.match(r.erreurs[0], mot); }
  const deux = M.lireJeu('5 4 11 2 9\n5 4 11', 5, P); assert.equal(deux.jeux.length, 1); assert.match(deux.erreurs[0], /« 5 4 11 » non comptée/);
});
test('un cheval se retire : le reste du jeu compte toujours', () => {
  const P = COTES.map((_, i) => i + 1).filter(n => n !== 8), l = t => M.lireJeu(t, 5, P, false, [8]);
  let r = l('5 4 X 2 11 / 9 8 10'); assert.equal(r.jeux[0].combinaisons.length, 2); assert.deepEqual(r.jeux[0].X, [9, 10]); assert.match(r.erreurs[0], /Non-partant/); assert.equal('note' in r.jeux[0], false);
  r = l('5 4 11 2 9 8'); assert.deepEqual(r.jeux[0].combinaisons, [[5, 4, 11, 2, 9]]); r = l('5 4 11 2 9\n5 4 11 2 8'); assert.equal(r.jeux.length, 1); assert.match(r.erreurs[0], /^Ligne « 5 4 11 2 8 » non comptée/);
  const c = M.calculer(course('4+1', { chevaux: course().chevaux.map(h => ({ ...h, np: h.num === 8 })) })); assert.equal(M.detail(c, M.blocsSaisis(c, l('5 4 X 2 11 / 9 8 10').jeux)).mise, 600);
});
test('un jeu saisi a les mêmes chances que le même jeu proposé, et rend ce que dit la feuille', () => {
  const c = M.calculer(course()), P = c.chevaux.map(h => h.num), b = M.parJeu(c, 1500, 'perdre', 'principal').find(x => x.genre === 'champ').bloc, t = b.motif.map(i => i < 0 ? 'X' : c.chevaux[i].num).join(' ') + ' / ' + b.X.map(i => c.chevaux[i].num).join(' '), d = M.detail(c, M.blocsSaisis(c, M.lireJeu(t, 5, P).jeux)), e = M.evaluer(c, [b], 1e12, M.controle(c));
  proche(d.pGain, M.chance(c, b.Ms)); proche(d.retour, e.retour, 1e-6); proche(d.pOrdre, e.pOrdre, 1e-12); assert.equal(d.mise, b.prix); assert.deepEqual(d.cas.map(x => x.quoi), ['ordre', 'plein', 'bonus']); proche(d.cas.reduce((a, x) => a + x.p, 0), d.pGain, 1e-9);
  assert.deepEqual(M.detail(c, M.blocsSaisis(c, M.lireJeu('6 2 13 5 3', 5, P, true).jeux)).cas.map(x => x.quoi), ['complet', 'bonus']);
  const g = { ordre: 112000, desordre: 2000, bonus: 500, gagnant: 3500, a: 1500, b: 500, c: 3500 }, rend = (t, tous) => M.encaisser(M.lireJeu(t, 5, P, tous).jeux, [5, 2, 11, 1, 9], 5, g); // feuille officielle du 29/12/2026
  assert.equal(rend('1 2 4 5 6 9 10 11'), 3500); assert.equal(rend('5 2 11 1 9'), 112000); assert.equal(rend('2 5 11 1 9'), 2000); assert.equal(rend('5 X 11 X 2 / 1 4 9 6'), 6000); assert.equal(rend('5 2 11 1 9', true), 112000 + 119 * 2000); assert.equal(rend('placé 5 2 11'), 5500);
});
test('un champ total couvre tous les autres chevaux', () => { const c = M.calculer(course()), t = M.parJeu(c, 10000, 'mise').find(x => x.genre === 'total').bloc; assert.equal(t.X.length, 12); assert.equal(t.prix, 3600); proche(M.chance(c, t.Ms), M.chance(c, [...t.Ms, ...t.Ms])); });
test('la grille variée respecte ses règles', () => { const c = M.calculer(course()), g = M.choisir(c, 5, 'mixte', true), n = {}; g.forEach(s => s.idx.forEach(i => n[i] = (n[i] || 0) + 1)); assert.equal(g.length, 5); assert.ok(Math.max(...Object.values(n)) <= 3); });
test('les gains sont comptés comme au guichet', () => {
  const r = { ordre: 1e6, desordre: 1e5, bonus: 5000, gagnant: 9000, a: 2500, b: 3000, c: 4000 }, a = [6, 13, 5, 2, 12], t = (jeu, k) => M.encaisser([{ jeu, combinaisons: [k] }], a, 5, r);
  assert.equal(t('principal', [6, 13, 5, 2, 12]), 1e6); assert.equal(t('principal', [13, 6, 5, 2, 12]), 1e5); assert.equal(t('principal', [6, 13, 5, 2, 9]), 5000); assert.equal(t('principal', [6, 13, 5, 12, 9]), 0);
  assert.equal(M.encaisser([{ jeu: 'principal', genre: 'combinaison', combinaisons: [[6, 13, 5, 2, 12]] }], a, 5, r), 1e5); // une combinaison simple compte en désordre
  assert.equal(t('gagnant', [13, 6]), 9000); assert.equal(t('gagnant', [6, 5]), 0); assert.equal(t('place', [6, 13]), 2500); assert.equal(t('place', [5, 6]), 3000); assert.equal(t('place', [5, 13]), 4000);
});
test('un cheval retiré au dernier moment : gains « venants » et couplés remboursés', () => {
  const r = L.lireResultat(FEUILLE.replace('NP:00', 'NP: 8 - 14').replace('    DESORDRE :', '    QUARTE V. :        18 500                    4\n    TIERCE V. :         3 000                    7\n    DESORDRE :'), JOUR); assert.deepEqual(r.np, [8, 14]); assert.deepEqual(r.venants, { 3: 3000, 4: 18500 }); assert.equal(r.desordre.gain, 60000);
  const g = { np: r.np, venants: r.venants, ordre: 9e6, desordre: 6e4, bonus: 3000, gagnant: 9000, a: 2500, b: 3000, c: 4000 }, t = (k, jeu = 'principal') => M.encaisser([{ jeu, combinaisons: [k] }], ARRIVEE, 5, g); // arrivée 6 - 13 - 5 - 2 - 12
  assert.equal(t([2, 13, 8, 5, 6]), 18500); assert.equal(t([6, 13, 5, 12, 8]), 0); assert.equal(t([8, 6, 14, 13, 5]), 3000); assert.equal(t([6, 13, 5, 2, 9]), 3000); assert.equal(t([6, 13, 5, 2, 12]), 9e6); assert.equal(t([8, 6], 'place'), 500);
  assert.deepEqual(L.lireResultat(FEUILLE, JOUR).np, []);
});
test('« perdre le moins » garde presque toutes les chances de « toucher souvent », même au quarté et au tiercé', () => {
  for (const type of ['4+1', 'Quarté', 'Tiercé']) for (const etale of [1, 1.6]) { const co = course(type); co.chevaux.forEach(h => { h.pmu = Math.max(1.5, h.pmu ** etale / 3 ** (etale - 1)); h.journal = h.pmu; }); const c = M.calculer(co);
    for (const b of [600, 1500, 3000, 6000]) { const p = M.proposer(c, b, 'perdre', 'principal').choix, q = M.proposer(c, b, 'souvent', 'principal').choix; assert.ok(p.pGain >= .8 * q.pGain, `${type} ${b} ${etale} : ${p.pGain} contre ${q.pGain}`); assert.ok(p.mise >= .8 * q.mise); } }
  const c = M.calculer(course()), s = [...c.ens.values()].filter(x => x.p > 0).sort((a, b) => b.ev - a.ev), e = x => M.evaluer(c, [M.bloc(c, 'tickets', [x])], 1e12).retour / 300, { seuil, part } = M.REG.retour; M.ticketsGloutons(c, 1);
  const [haut, bas] = [s[0], s.findLast(x => x.ev / 300 < .2 && x.ev / 300 > .1)]; assert.ok(haut.ev / 300 > seuil); assert.ok(e(haut) < seuil + part * (haut.ev / 300 - seuil) + 1e-9 && e(haut) >= seuil); assert.ok(e(bas) <= .2); // au-dessus du seuil, seul un quart du surplus reste
});
test('la cote du site du PMU corrige un peu les chances, au trot et en obstacle seulement', () => {
  const w = f => ({ chevaux: course().chevaux.map((h, i) => ({ ...h, web: f(h, i) })) }), p = (x, k = 5) => M.calculer(x, 'r').top[k], seul = p(course()); proche(p(course('4+1', w(h => 1.3 * h.pmu))), seul, 1e-6); // même avis, autre niveau : rien ne change
  assert.ok(p(course('4+1', w((h, i) => i === 5 ? h.pmu / 2 : h.pmu))) > seul + .005); assert.ok(p(course('4+1', w((h, i) => i === 5 ? 2 * h.pmu : h.pmu))) < seul - .005); proche(p(course('4+1', w((h, i) => i < 4 ? h.pmu / 2 : undefined))), seul); // trop peu de cotes : ignorées
  const plat = x => course('4+1', { disc: 'plat', ...x }); proche(p(plat(w((h, i) => i === 5 ? h.pmu / 2 : h.pmu))), p(plat({})));
  const H = COTES.map((x, i) => ({ num: i + 1, journal: x, presse: i < 9 ? .5 : 0, pmu: x })), v = (min, k) => M.prevoirCotes(H.map(h => ({ ...h, web: h.num === 1 ? k * h.pmu : h.pmu })), 'plat', min)[1]; assert.ok(v(200, .5) < v(200, 1) && v(200, 1) < v(200, 2)); assert.ok(v(200, .5) > .8 * v(200, 1), 'le matin, elle pèse moins que celle des guichets');
  assert.ok(M.prevoirCotes(H.map(h => ({ ...h, pmu: undefined, web: h.num === 1 ? 5 : h.pmu })), 'plat', 200)[1] < 12, 'sans les guichets, elle suffit');
});
test('courses sages et courses folles : les groupes de favoris sortent un peu plus souvent, les sommes restent justes', () => {
  const sd = M.REG.sagesse; try { for (const type of ['4+1', 'Quarté', 'Tiercé']) { const c = M.calculer(course(type)); M.REG.sagesse = {}; const d = M.calculer(course(type)); M.REG.sagesse = sd; const som = l => l.reduce((a, b) => a + b, 0), E = [...c.ens.values()], h = E.reduce((a, s) => s.p > a.p ? s : a), m = { '4+1': 5, 'Quarté': 4, 'Tiercé': 3 }[type];
    proche(som(E.map(s => s.p)), 1); proche(som(c.top), m); proche(som(c.couples.map(x => x.pG)), 1); proche(som(c.couples.map(x => x.pP)), 3); proche(som(M.ordres(c, h.idx, h.q).map(x => x.pr)), h.p); assert.ok(h.p > 1.02 * d.ens.get(h.M).p); c.top.forEach((p, i) => proche(p, d.top[i], .04)); } } finally { M.REG.sagesse = sd; }
});
test('la veille et le matin, la cote de la fin est prévue avec le journal puis avec le PMU', () => {
  const H = COTES.map((x, i) => ({ num: i + 1, journal: x, presse: [5, 12].includes(i) ? .9 : i === 9 ? .5 : 0 })), P = M.prevoirCotes(H, 'trot', 1200), s = o => Object.values(o).reduce((a, x) => a + 1 / x, 0); proche(s(P), M.REG.prevision.total);
  assert.ok(P[10] < P[2] * COTES[9] / COTES[1], 'à cote de journal comparable, un cheval cité par la presse part plus bas'); assert.ok(P[11] > P[6]);
  const pmu = COTES.map(x => 1.5 * x), avec = min => M.prevoirCotes(H.map((h, i) => ({ ...h, pmu: i === 1 ? 30 : pmu[i] })), 'trot', min), r = min => avec(min)[2] / avec(min)[8]; assert.ok(r(200) > r(420) && r(420) > P[2] / P[8], 'plus l\'arrêt approche, plus la cote du PMU compte'); proche(s(avec(200)), M.REG.prevision.total);
  assert.equal(M.prevoirCotes(H.map(h => ({ ...h, presse: 0 })), 'trot', 1200), null); assert.equal(M.prevoirCotes(H.map((h, i) => ({ ...h, journal: i ? h.journal : null })), 'trot', 1200), null); assert.equal(M.prevoirCotes(H.map((h, i) => ({ ...h, np: !i, journal: i ? h.journal : null })), 'trot', 1200)[1], undefined);
  const co = plus => course('4+1', { chevaux: course().chevaux.map((h, i) => ({ ...h, ...(plus ? { prevue: i === 5 ? 9 : h.pmu } : {}) })) }), top = (x, st) => M.calculer(x, st).top[5]; proche(top(co(true), 'r'), top(co(false), 'r')); assert.ok(top(co(true), 'a') < top(co(false), 'r') - .05);
});
test('le journal et la feuille de résultats se lisent', () => {
  const j = L.lireJournal(JOURNAL, JOUR); assert.equal(j.type, '4+1'); assert.equal(j.partants, 16); assert.equal(j.C, 4); assert.equal(j.nom, 'PRIX DES ESSAIS'); assert.equal(j.arret, '14:05'); assert.equal(j.journaux.length, 2); assert.equal(j.journaux[1][5], 4); assert.equal(L.lireJournal(JOURNAL, '2027-01-09'), null);
  const r = L.lireResultat(FEUILLE, JOUR); assert.deepEqual(r.arrivee, ARRIVEE); assert.equal(r.ordre.gain, 9000000); assert.equal(r.ordre.gagnants, 8); assert.equal(r.c.gain, 4000); assert.equal(L.lireResultat(FEUILLE, '2027-01-07'), null);
  assert.deepEqual(j.classement.favoris, [6, 13, 2, 10, 5, 8, 12]); assert.deepEqual(j.classement.secondes, [3, 1]); assert.deepEqual(j.classement.outsiders, [9, 15, 14]); assert.deepEqual(j.classement.gros, [4, 7, 11]); assert.equal(j.classement.presse.length, 2); assert.deepEqual(j.classement.presse[1], [6, 13, 5, 2, 8, 10, 12, 1, 7]);
  assert.equal(L.lireJournal(JOURNAL.replace('DU VENDREDI', 'SPECIAL DU VENDREDI'), JOUR).type, '4+1');
  assert.match(L.liensDuJour('<a href="/f/JH_PMU_DU_06-12-2026.pdf">', '2026-12-06', 'JH_PMU')[0], /lonab\.bf\/f\/JH_PMU_DU/);
});
// Ce que la LONAB a vraiment mis en ligne au Nouvel An 2027 : le journal du 2 janvier porte 2026 dans son nom, et il n'y en a pas pour le 1er
const NOUVEL_AN = `<a href="/sites/default/files/2027-01/JH_PMUB_DU_03-01-2027.pdf">journal hippique PMU'B du 03 JANVIER 2027</a> <a class="x" href="/sites/default/files/2026-12/JH_PMUB_DU_02-01-2026.pdf"><span>journal hippique PMU'B du 02&nbsp;JANVIER 2027</span></a>
  <a href="/sites/default/files/2026-12/JH_PMUB_DU_31-12-2026.pdf">journal hippique PMU'B du 31 DÉCEMBRE 2026</a> <a href="/autre.pdf">règlement</a>`;
test('un journal mal daté est retrouvé, un jour sans course est reconnu', async () => {
  assert.deepEqual(L.liensDuJour(NOUVEL_AN, '2027-01-02', 'JH_PMU'), ['https://lonab.bf/sites/default/files/2026-12/JH_PMUB_DU_02-01-2026.pdf']); assert.deepEqual(L.liensDuJour(NOUVEL_AN, '2026-12-31', 'JH_PMU').length, 1); assert.deepEqual(L.liensDuJour(NOUVEL_AN, '2027-01-01', 'JH_PMU'), []);
  assert.deepEqual(L.liensDuJour(NOUVEL_AN, '2026-01-02', 'JH_PMU').length, 1); assert.deepEqual(L.documents(NOUVEL_AN, 'JH_PMU').map(d => d.texte), ['2027-01-03', '2027-01-02', '2026-12-31']); // le nom seul ne suffit pas : c'est la date écrite dans le journal qui décide
  etat.page = NOUVEL_AN; try { assert.deepEqual(await L.journal('2027-01-01'), { relache: true, suivant: '2027-01-02' }); assert.equal(await L.journal('2027-01-04'), null, 'pas encore publié, rien ne dit que la course n\'a pas lieu'); assert.equal(await L.journal('2027-01-02'), null, 'un lien existe mais le document est illisible : on ne conclut rien'); } finally { etat.page = null; }
});
test('les noms en capitales deviennent lisibles', () => { assert.equal(O.titre('PRIX TEKIDE (PRIX GEORGES PASTRE)'), 'Prix Tekide (Prix Georges Pastre)'); assert.equal(O.titre("PRIX DE L'ELEVAGE"), "Prix de l'Elevage"); assert.equal(O.titre('CAGNES-SUR-MER'), 'Cagnes-sur-Mer'); });
test('un gagnant monte, un dernier descend', () => {
  const f = { chevaux: {}, drivers: {}, att: new Map() }; F.apprendre(f, [1, 2, 3, 4].map(k => ({ nom: 'C' + k, place: k, cote: 5, driver: 'D' })), JOUR); assert.ok(f.chevaux.C1[0] > 0 && f.chevaux.C4[0] < 0); assert.deepEqual(F.musique('1aDa(26)0a2m'), ['1', 'D', '0', '2']);
});

test('le relais tourne jour et nuit et se resserre avant l\'arrêt des jeux', () => {
  let m = 1200, n = 0, dernier; while (m > 0) { const a = attenteAvant(m); assert.ok(a >= 3 && a <= 34, `attente de ${a} min à ${m} min`); dernier = m; m -= a + 1.5; assert.ok(++n < 60); } // 1 min 30 pour démarrer
  assert.ok(dernier < 7, `dernier passage à ${dernier} min`); for (const x of [0, -5, -300, NaN, 5000]) assert.equal(attenteAvant(x), 30);
});
test('une journée entière du robot', async t => {
  let pdftotext = true; try { execFileSync('pdftotext', ['-v'], { stdio: 'ignore' }); } catch { pdftotext = false; } if (!pdftotext) return t.skip('pdftotext n\'est pas installé');
  O.ecrire('donnees/forces.json', { maj: '2027-01-06', note: '', attente: [[4, 0, .6], [6, 0, .5]], chevaux: { 'ALPHA TEST': [1, 10, '260901'] }, drivers: {} }); O.ecrire('donnees/reglages.json', { cagnotte: { [JOUR]: [50, 25] } });
  etat.web = COTES.map(x => 1.2 * x); etat.mises = 8; const matin = await passage(DEPART - 5 * 36e5), j = lireF('site/data/jour.json'); assert.ok(j.course.chevaux.every((h, i) => h.web === 1.2 * COTES[i])); assert.ok(matin.sources.every(s => s.ok), JSON.stringify(matin.sources)); assert.equal(matin.attente, 20 * 60);
  assert.equal(j.course.nom, 'Prix des Essais'); assert.equal(j.course.type, '4+1'); assert.equal(j.course.arret, '14:05'); assert.equal(j.course.cagO, 5e7); assert.equal(j.course.chevaux.length, 16); assert.ok(j.course.chevaux.every(h => h.niveau != null && h.journal > 1 && h.prevue > 1)); assert.equal(j.course.chevaux[5].pmu, COTES[5]); assert.equal(lireF('donnees/suivi.json')[JOUR].pris, undefined); assert.match(j.course.chevaux[0].fiche, /4 fois dans les 5 premiers sur ses 5 dernières courses\. 1 faute\./);
  assert.equal(j.course.chevaux[5].presse, .95); assert.equal(j.course.chevaux[15].presse, 0); assert.equal(j.course.chevaux[2].rang, 'seconde');
  assert.equal(lireF('donnees/forces.json').maj, '2027-01-07'); assert.equal(lireF('donnees/forces.json').chevaux['ALPHA TEST'][1], 11);
  const releve = fs.readFileSync(path.join(dossier, 'donnees/releves.ndjson'), 'utf8').trim().split('\n').map(l => JSON.parse(l)).at(-1); assert.equal(releve.cotes[6], COTES[5]); assert.equal(releve.web[6], 1.2 * COTES[5]);
  const caisses = () => fs.readFileSync(path.join(dossier, 'donnees/mises.ndjson'), 'utf8').trim().split('\n').map(l => JSON.parse(l)), m0 = caisses().at(-1); assert.equal(Object.keys(m0.caisses).length, 14); assert.equal(m0.num.length, 16); assert.equal(m0.minutes, 300); assert.ok(m0.caisses.cg_g[1][7] > m0.caisses.s4_g[1][7] + 50, 'le 8 est deux fois plus joué au couplé');
  const F0 = Object.fromEntries(Object.entries(m0.caisses).map(([k, [total, part]]) => [k, { total, part: part.map(x => x / 100) }])), L0 = m0.num.map((n, i) => ({ num: n, cote: COTES[i], web: 1.2 * COTES[i] })), d0 = correction(F0, L0); assert.ok(d0[8] > .1 && d0[8] === Math.max(...Object.values(d0))); assert.equal(correction(F0, L0, 0), null);
  // une des deux caisses du PMU ne répond pas : le robot continue avec l'autre
  etat.mises = 'panne'; etat.web = 'panne'; let u = await passage(DEPART - 4.5 * 36e5); assert.equal(u.sources.find(x => x.nom === 'Cotes PMU internet').ok, false); assert.equal(u.sources.find(x => x.nom === 'Cotes PMU').ok, true); assert.equal(u.sources.find(x => x.nom === 'Autres paris du PMU').ok, false); etat.mises = 8; assert.ok(lireF('site/data/jour.json').course.chevaux.every(h => h.web === undefined && h.pmu > 1));
  etat.web = COTES.map(x => 1.2 * x); etat.guichets = false; u = await passage(DEPART - 3.5 * 36e5); const secours = lireF('site/data/jour.json').course; assert.equal(secours.origine, 'pmu'); assert.equal(secours.chevaux[5].pmu, 1.2 * COTES[5]); assert.equal(secours.chevaux[0].nom, 'Alpha Test'); etat.guichets = true;
  // trois heures avant l'arrêt des jeux, les jeux suivis dans le bilan sont pris et ne changent plus
  await passage(DEPART - 3 * 36e5); const plans = lireF('donnees/suivi.json')[JOUR].plans, pris = lireF('donnees/suivi.json')[JOUR].pris; assert.equal(pris, new Date(DEPART - 3 * 36e5).toISOString()); assert.equal(plans.length, 4); assert.deepEqual(plans.map(p => p.but), ['tickets', 'champ', 'combinaison', 'couples']); assert.ok(plans.every(p => p.mise <= (p.but === 'combinaison' ? 1800 : 1500)));
  // vingt minutes avant l'arrêt des jeux : une cote bouge, un cheval se retire, le relais s'enclenche
  etat.cotes = COTES.map((x, i) => i === 5 ? 2.9 : x); etat.np = [16]; const tard = await passage(DEPART - 30 * 6e4), k = lireF('site/data/jour.json'); assert.equal(tard.attente, 8 * 60); assert.equal(tard.pause, false); assert.equal(k.course.chevaux[5].pmu, 2.9); assert.equal(k.course.chevaux[15].np, true); assert.ok(k.course.chevaux.every(h => h.argent === undefined), 'les autres paris sont notés, pas encore utilisés'); { const sans = M.calculer(k.course, 'r'), avec = M.calculer({ ...k.course, chevaux: k.course.chevaux.map((x, i) => i === 7 ? { ...x, argent: .3 } : x) }, 'r'); assert.ok(avec.top[7] > sans.top[7] + .01); }
  assert.ok(k.course.chevaux.every(h => h.prevue === undefined)); assert.equal(k.course.auto, true); const suivi = lireF('donnees/suivi.json')[JOUR]; assert.deepEqual(suivi.plans, plans); assert.equal(suivi.pris, pris); assert.equal(suivi.course.chevaux[5].pmu, 2.9); // les jeux restent, les cotes suivent
  // après l'arrêt des jeux, plus rien ne change
  etat.cotes = COTES.map(() => 10); await passage(DEPART - 5 * 6e4); assert.deepEqual(lireF('donnees/suivi.json')[JOUR].plans, plans);
  // arrivée connue, gains estimés, puis feuille officielle
  etat.finie = true; await passage(DEPART + 40 * 6e4); let b = lireF('site/data/bilan.json'); assert.equal(b[0].source, 'estimation'); assert.equal(b[0].releve, pris); assert.deepEqual(lireF('site/data/jour.json').arrivee, ARRIVEE);
  etat.feuille = true; await passage(DEPART + 5 * 36e5); b = lireF('site/data/bilan.json'); assert.equal(b.length, 1); assert.equal(b[0].source, 'LONAB'); assert.equal(b[0].gains.ordre, 9e6); assert.equal(b[0].gains.c, 4000); assert.deepEqual(lireF('donnees/suivi.json'), {}); const h = JSON.parse(fs.readFileSync(path.join(dossier, 'donnees/historique.ndjson'), 'utf8').trim()); assert.equal(h.feuille.gagnant.gain, 9000); assert.equal(h.feuille.gagnant.gagnants, 2000); assert.equal(h.chevaux[5].presse, .95);
  const r = { ordre: 9e6, desordre: 6e4, bonus: 3000, gagnant: 9000, a: 2500, b: 3000, c: 4000 }; b[0].plans.forEach((p, i) => assert.equal(p.rendu, M.encaisser(plans[i].jeux, ARRIVEE, 5, r)));
});
test('le soir, le site prépare la course du lendemain et garde le bilan', async () => {
  etat.demain = true; const r = await passage(DEPART + 5.5 * 36e5), j = lireF('site/data/jour.json'); etat.demain = false;
  assert.equal(j.course.date, '2027-01-09'); assert.equal(j.course.nom, 'Prix du Lendemain'); assert.equal(j.course.type, 'Tiercé'); assert.equal(j.course.typeSur, false); assert.ok(r.attente >= 3 * 60 && r.attente <= 34 * 60);
  assert.equal(lireF('donnees/forces.json').maj, '2027-01-07'); assert.equal(lireF('site/data/bilan.json').length, 1); assert.deepEqual(Object.keys(lireF('donnees/suivi.json')), ['2027-01-09']);
});
test('le robot passe un jour férié, corrige un journal mal daté et ne compte pas une course supposée', async () => {
  const garde = ['site/data/jour.json', 'site/data/bilan.json', 'donnees/suivi.json', 'donnees/journal.json'].map(f => [f, fs.existsSync(path.join(dossier, f)) ? lireF(f) : null]), veilleDeCourse = DEPART - 30 * 36e5; // le 7 janvier au matin
  fs.rmSync(path.join(dossier, 'donnees/journal.json'), { force: true }); fs.rmSync(path.join(dossier, 'site/data/jour.json')); etat.finie = false; etat.np = []; etat.cotes = COTES;
  etat.page = `<a href="/sites/default/files/2026-12/JH_PMUB_DU_08-01-2026.pdf">journal hippique PMU'B du 08 JANVIER 2027</a>`; const faux = { releve: '2027-01-07T09:00:00Z', course: { ...lireF('donnees/suivi.json')['2027-01-09'].course, date: '2027-01-07', typeSur: false, depart: '2027-01-06T12:00:00.000Z' }, plans: [] };
  O.ecrire('donnees/suivi.json', { '2027-01-07': faux }); O.ecrire('site/data/bilan.json', [{ date: '2027-01-07', source: 'estimation', arrivee: [1, 2, 3, 4, 5], plans: [] }]);
  const r = await passage(veilleDeCourse), j = lireF('site/data/jour.json'); etat.page = null; assert.equal(r.sources[0].ok, true, JSON.stringify(r.sources)); assert.equal(j.course.date, JOUR); assert.equal(j.course.typeSur, true); assert.equal(j.relache, '2027-01-07'); assert.equal(j.course.nom, 'Prix des Essais');
  assert.deepEqual(lireF('site/data/bilan.json'), [], 'la course supposée du jour férié sort du bilan'); assert.equal(lireF('donnees/suivi.json')['2027-01-07'], undefined); for (const [f, x] of garde) x ? O.ecrire(f, x) : fs.rmSync(path.join(dossier, f), { force: true });
});
test('sources en panne : le site garde ses dernières données', async () => { const avant = lireF('site/data/jour.json'); etat.panne = true; const r = await passage(DEPART + 6 * 36e5); etat.panne = false; assert.ok(r.sources.some(s => !s.ok)); assert.deepEqual(lireF('site/data/jour.json'), avant); });
test('sans journal : course principale et pari du jour de la semaine', async () => {
  fs.rmSync(path.join(dossier, 'donnees/journal.json'), { force: true }); fs.rmSync(path.join(dossier, 'site/data/jour.json')); etat.journal = false; etat.finie = false; etat.np = []; etat.cotes = COTES; const r = await passage(DEPART - 3 * 36e5), j = lireF('site/data/jour.json'); etat.journal = true;
  assert.equal(r.sources[0].ok, false); assert.equal(j.course.type, '4+1'); assert.equal(j.course.typeSur, false); assert.equal(j.course.nom, 'Prix des Essais'); assert.equal(j.course.arret, '14:05'); assert.ok(j.course.chevaux.every(h => h.journal > 1));
});
test('sans cotes PMU : le site les prévoit avec le journal', async () => { etat.cotes = COTES.map(() => 0); fs.rmSync(path.join(dossier, 'donnees/journal.json'), { force: true }); await passage(DEPART - 6 * 36e5); const j = lireF('site/data/jour.json'); etat.cotes = COTES; assert.equal(j.course.origine, 'journal'); const h = j.course.chevaux[5]; proche(h.journal, 4.5, .05); proche(h.pmu, h.prevue, .05); assert.ok(h.pmu < h.journal && h.pmu > 2, 'cité en tête par la presse : prévu plus bas que le journal'); });
