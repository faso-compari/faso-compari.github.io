// pmu.mjs : programme, partants, cotes et arrivées. Flux public du PMU, non officiel : il peut changer ou fermer sans prévenir.
import { telecharger, jma } from './outils.mjs';

// Points de vente d'abord (les cotes du jeu en agence), internet ensuite si le premier ne répond pas.
const BASES = ['https://offline.turfinfo.api.pmu.fr/rest/client/7', 'https://online.turfinfo.api.pmu.fr/rest/client/61'];
async function demander(suite) {
  let erreur = null;
  for (const b of BASES) { try { const j = await telecharger(`${b}/programme/${suite}`, 'json', 2); if (j) return j; } catch (e) { erreur = e; } }
  if (erreur) throw erreur; return null;
}
export const programme = async jour => lireProgramme(await demander(jma(jour)));
// Le PMU tient deux caisses, donc deux cotes par cheval : OFFLINE (ses guichets) et INTERNET (son site)
export const partants = async (jour, R, C, caisse = 'OFFLINE') => lirePartants(await demander(`${jma(jour)}/R${R}/C${C}/participants?specialisation=${caisse}`));

// Au trot, le départ à l'autostart avantage certains numéros. null si le programme n'en dit rien.
const autostart = c => { const t = [c.conditions, c.categorieParticularite, c.typeDepart].filter(x => typeof x === 'string').join(' '); return /ATTELE|MONTE/.test(c.discipline || '') && t ? /AUTO.?START/i.test(t) : null; };
export function lireProgramme(j) {
  return (j?.programme?.reunions || []).flatMap(r => (r.courses || []).map(c => ({
    R: r.numOfficiel, C: c.numOrdre, nom: c.libelle || '', hippodrome: r.hippodrome?.libelleCourt || '', pays: r.pays?.code || '', depart: c.heureDepart, distance: c.distance || null,
    discipline: c.discipline || '', partants: c.nombreDeclaresPartants || 0, auto: autostart(c), finie: !!(c.arriveeDefinitive || c.isArriveeDefinitive), annulee: /ANNUL/.test(c.statut || ''),
    arrivee: Array.isArray(c.ordreArrivee) ? c.ordreArrivee.flat() : null, quinte: (c.paris || []).some(p => /QUINTE_PLUS/.test(p.codePari || p.typePari || ''))
  })));
}
const prix = x => x && x.rapport > 1 ? x.rapport : null;
export function lirePartants(j) {
  return (j?.participants || []).map(p => ({
    num: p.numPmu, nom: p.nom || '', driver: p.driver || '', musique: p.musique || '', np: p.statut !== 'PARTANT', cote: prix(p.dernierRapportDirect) || prix(p.dernierRapportReference), ref: prix(p.dernierRapportReference), // ref : cote de 30 minutes avant le départ, celle que suit le public de la LONAB
   
    place: p.ordreArrivee || null, courses: p.nombreCourses ?? null, victoires: p.nombreVictoires ?? null, deferre: p.deferre || '', avis: p.avisEntraineur || ''
  })).sort((a, b) => a.num - b.num);
}
