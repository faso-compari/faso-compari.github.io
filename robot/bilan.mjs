// bilan.mjs : fige les propositions trois heures avant l'arrêt des jeux, puis note ce qu'elles ont rendu.
import { lire, ecrire, ajouterLigne, iso, veille } from './outils.mjs';
import { partants, programme } from './pmu.mjs';
import { resultat, journal } from './lonab.mjs';
import { mises, familles, resume } from './caisses.mjs';
import { calculer, encaisser, rapportsEstimes, REG } from '../site/moteur.js';

const SUIVI = 'donnees/suivi.json', BILAN = 'site/data/bilan.json';

// Le jeu suivi est celui d'un joueur qui a de la route : pris au premier passage à moins de trois heures de l'arrêt des jeux, il ne change plus.
// La course, elle, garde les dernières cotes : elles servent à recaler le calcul. minutes : temps avant l'arrêt des jeux.
export function figer(course, releve, plans, minutes) {
  const s = lire(SUIVI, {}), x = s[course.date]; s[course.date] = { releve, course, ...(x?.pris ? { pris: x.pris, plans: x.plans } : { ...(minutes <= 180 ? { pris: releve } : {}), plans }) }; ecrire(SUIVI, s);
}
const gains = r => ({ ...(r.np?.length ? { np: r.np, venants: r.venants } : {}), ordre: r.ordre?.gain || 0, desordre: r.desordre?.gain || 0, bonus: r.bonus?.gain || 0, gagnant: r.gagnant?.gain || 0, a: r.a?.gain || 0, b: r.b?.gain || 0, c: r.c?.gain || 0 });

// Cherche les arrivées et les gains des courses figées. La feuille de la LONAB remplace l'estimation dès qu'elle paraît.
export async function relever(maintenant) {
  const s = lire(SUIVI, {}), B = lire(BILAN, []), notes = [], jour = iso(maintenant); let change = false;
  for (const [d, x] of Object.entries(s)) {
    if (new Date(x.course.depart).getTime() + 9e5 > maintenant) continue; const m = REG.type[x.course.type].m; let r = null, arrivee = null, source = null, erreur = '', feuille = null;
    const i0 = B.findIndex(b => b.date === d); try { const l = await resultat(d, B[i0]?.arrivee); if (l) { r = gains(l); arrivee = l.arrivee; source = 'LONAB'; feuille = l; if (l.report) ecrire('donnees/reports.json', { ...lire('donnees/reports.json', {}), [l.report.date]: l.report.montant }); } } catch (e) { erreur = e.message; }
    // Sans journal, la course et le pari étaient supposés : ils n'entrent dans le bilan que si la LONAB les confirme
    if (!r && x.course.typeSur === false) { let j = null; try { j = await journal(d); } catch (e) { erreur = e.message; }
      if (j && !j.relache && j.type === x.course.type && Math.abs(j.partants - x.course.chevaux.length) <= 2 && (!j.C || j.C === x.course.C)) { x.course.typeSur = true; change = true; }
      else { if (i0 >= 0 && B[i0].source !== 'LONAB') { B.splice(i0, 1); change = true; } if (j || d < veille(jour, 10)) { delete s[d]; change = true; notes.push(`${d} : abandonné, ${j?.relache ? 'pas de course de la LONAB ce jour-là' : j ? 'la LONAB jouait une autre course' : 'aucune course confirmée'}`); } continue; } }
    if (!r && !B.some(b => b.date === d)) try { // pas encore de feuille : arrivée du PMU et gains estimés
      const c = (await programme(d)).find(c => c.R === x.course.R && c.C === x.course.C); if (c && c.finie) { const L = await partants(d, c.R, c.C); arrivee = c.arrivee || L.filter(p => p.place).sort((a, b) => a.place - b.place).map(p => p.num); const k = calculer(x.course, 'r'); // les cotes finales, gardées pour mesurer ce qui bouge après l'arrêt des jeux
      ajouterLigne('donnees/releves.ndjson', { date: d, finale: true, cotes: Object.fromEntries(L.filter(p => !p.np && p.cote).map(p => [p.num, p.cote])), ref: Object.fromEntries(L.filter(p => !p.np && p.ref).map(p => [p.num, p.ref])) }); r = k && rapportsEstimes(k, arrivee); source = 'estimation';
      try { const F = familles(await mises(d, c.R, c.C), L.filter(p => !p.np).map(p => p.num)); if (Object.keys(F).length) ajouterLigne('donnees/mises.ndjson', { date: d, finale: true, arrivee: arrivee.slice(0, 7), ...resume(F, L) }); } catch {} }
    } catch (e) { erreur = e.message; }
    if (r && arrivee && arrivee.length >= m) {
      const e = { date: d, nom: x.course.nom, type: x.course.type, arrivee: arrivee.slice(0, m), source, releve: x.pris || x.releve, gains: r, plans: x.plans.map(p => ({ but: p.but, mise: p.mise, pGain: p.pGain, rendu: encaisser(p.jeux, arrivee, m, r) })) }, i = B.findIndex(b => b.date === d);
      if (i < 0) B.push(e); else B[i] = e; if (source === 'LONAB') { // tout ce qu'il faut pour recaler le calcul plus tard : cotes, presse et gains officiels
        ajouterLigne('donnees/historique.ndjson', { date: d, type: x.course.type, disc: x.course.disc, chevaux: x.course.chevaux.map(({ num, pmu, ref, journal, presse, rang, np }) => ({ num, pmu, ref, journal, presse, rang, np })), feuille }); delete s[d]; } change = true; notes.push(`${d} : ${source}`);
    } else if (d < veille(jour, 10)) { delete s[d]; change = true; notes.push(`${d} : abandonné, aucun résultat trouvé`); } else if (erreur) notes.push(`${d} : ${erreur}`);
  }
  if (change) { ecrire(SUIVI, s); ecrire(BILAN, B.sort((a, b) => a.date < b.date ? -1 : 1)); } return notes;
}
