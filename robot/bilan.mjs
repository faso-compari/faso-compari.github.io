// bilan.mjs : fige les propositions avant l'arrêt des jeux, puis note ce qu'elles ont rendu.
import { lire, ecrire, ajouterLigne, iso, veille } from './outils.mjs';
import { partants, programme } from './pmu.mjs';
import { resultat } from './lonab.mjs';
import { calculer, encaisser, rapportsEstimes, REG } from '../site/moteur.js';

const SUIVI = 'donnees/suivi.json', BILAN = 'site/data/bilan.json';

export function figer(course, releve, plans) {
  const s = lire(SUIVI, {}); s[course.date] = { releve, course, plans }; ecrire(SUIVI, s);
}
const gains = r => ({ ordre: r.ordre?.gain || 0, desordre: r.desordre?.gain || 0, bonus: r.bonus?.gain || 0, gagnant: r.gagnant?.gain || 0, a: r.a?.gain || 0, b: r.b?.gain || 0, c: r.c?.gain || 0 });

// Cherche les arrivées et les gains des courses figées. La feuille de la LONAB remplace l'estimation dès qu'elle paraît.
export async function relever(maintenant) {
  const s = lire(SUIVI, {}), B = lire(BILAN, []), notes = [], jour = iso(maintenant); let change = false;
  for (const [d, x] of Object.entries(s)) {
    if (new Date(x.course.depart).getTime() + 9e5 > maintenant) continue; const m = REG.type[x.course.type].m; let r = null, arrivee = null, source = null, erreur = '', feuille = null;
    try { const l = await resultat(d); if (l) { r = gains(l); arrivee = l.arrivee; source = 'LONAB'; feuille = l; if (l.report) ecrire('donnees/reports.json', { ...lire('donnees/reports.json', {}), [l.report.date]: l.report.montant }); } } catch (e) { erreur = e.message; }
    if (!r && !B.some(b => b.date === d)) try { // pas encore de feuille : arrivée du PMU et gains estimés
      const c = (await programme(d)).find(c => c.R === x.course.R && c.C === x.course.C); if (c && c.finie) { const L = await partants(d, c.R, c.C); arrivee = c.arrivee || L.filter(p => p.place).sort((a, b) => a.place - b.place).map(p => p.num); const k = calculer(x.course, 'r'); // les cotes finales, gardées pour mesurer ce qui bouge après l'arrêt des jeux
      ajouterLigne('donnees/releves.ndjson', { date: d, finale: true, cotes: Object.fromEntries(L.filter(p => !p.np && p.cote).map(p => [p.num, p.cote])), ref: Object.fromEntries(L.filter(p => !p.np && p.ref).map(p => [p.num, p.ref])) }); r = k && rapportsEstimes(k, arrivee); source = 'estimation'; }
    } catch (e) { erreur = e.message; }
    if (r && arrivee && arrivee.length >= m) {
      const e = { date: d, nom: x.course.nom, type: x.course.type, arrivee: arrivee.slice(0, m), source, releve: x.releve, gains: r, plans: x.plans.map(p => ({ but: p.but, mise: p.mise, pGain: p.pGain, rendu: encaisser(p.jeux, arrivee, m, r) })) }, i = B.findIndex(b => b.date === d);
      if (i < 0) B.push(e); else B[i] = e; if (source === 'LONAB') { // tout ce qu'il faut pour recaler le calcul plus tard : cotes, presse et gains officiels
        ajouterLigne('donnees/historique.ndjson', { date: d, type: x.course.type, disc: x.course.disc, chevaux: x.course.chevaux.map(({ num, pmu, ref, journal, presse, rang, np }) => ({ num, pmu, ref, journal, presse, rang, np })), feuille }); delete s[d]; } change = true; notes.push(`${d} : ${source}`);
    } else if (d < veille(jour, 10)) { delete s[d]; change = true; notes.push(`${d} : abandonné, aucun résultat trouvé`); } else if (erreur) notes.push(`${d} : ${erreur}`);
  }
  if (change) { ecrire(SUIVI, s); ecrire(BILAN, B.sort((a, b) => a.date < b.date ? -1 : 1)); } return notes;
}
