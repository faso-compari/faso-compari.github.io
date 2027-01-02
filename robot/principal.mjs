// principal.mjs : un passage du robot. Lancé par GitHub Actions (.github/workflows/robot.yml) ou à la main : node robot/principal.mjs
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { lire, ecrire, ajouterLigne, iso, veille, jma } from './outils.mjs';
import { programme, partants } from './pmu.mjs';
import { journal } from './lonab.mjs';
import { mises, familles, resume } from './caisses.mjs';
import { lireForces, rattraper } from './forces.mjs';
import { trouverCourse, construireCourse, plansReference } from './analyse.mjs';
import { figer, relever } from './bilan.mjs';

// Attente avant le passage suivant, en minutes : une demi-heure, puis de plus en plus serré avant l'arrêt des jeux
const ETAPES = [90, 65, 45, 30, 20, 12, 6];
export function attenteAvant(minutes) { // minutes = temps qui reste avant l'arrêt des jeux, négatif ensuite
  if (!(minutes > 0) || minutes > 1440) return 30; const suite = minutes > 123 ? 30 * Math.floor((minutes - 3) / 30) : ETAPES.find(e => e < minutes - 3); return suite ? minutes - suite : 30;
}
// Deux heures après la course, le site prépare celle du lendemain
export function jourATraiter(ancien, maintenant) {
  const auj = iso(maintenant), d = ancien?.course?.date; return d > auj || (d === auj && maintenant > Date.parse(ancien.course.depart) + 72e5) ? veille(auj, -1) : auj;
}

export async function passage(maintenant = Date.now()) {
  const ancien = lire('site/data/jour.json'), aujourdhui = iso(maintenant), sources = []; let jour = jourATraiter(ancien, maintenant), relache = ancien?.relache >= aujourdhui ? ancien.relache : null; const noter = (nom, ok, detail = '') => { detail = String(detail).split('\n')[0].slice(0, 110); sources.push({ nom, ok, detail }); console.log(`${ok ? 'ok ' : 'NON'} ${nom}${detail ? ' : ' + detail : ''}`); };
  // 1. Le journal du jour, lu une seule fois
  let J = lire('donnees/journal.json'); if (J?.date !== jour || !J.classement) { J = null; try {
    let x = await journal(jour); if (x?.relache) { console.log(`    pas de course de la LONAB le ${jma(jour, '/')}, la suivante est le ${jma(x.suivant, '/')}`); relache = jour; jour = x.suivant; x = await journal(jour); } if (x?.relache) x = null; // jour férié : le site passe à la course suivante
    if (x) { J = { date: jour, ...x }; ecrire('donnees/journal.json', J); } noter('Journal LONAB', !!x, x ? `${x.type}, ${x.partants} partants` : 'pas encore publié ou illisible');
  } catch (e) { noter('Journal LONAB', false, e.message); } } else noter('Journal LONAB', true, `${J.type}, ${J.partants} partants`);
  // 2. La course du jour
  let prog = [], c = null, course = null; try { prog = await programme(jour); c = trouverCourse(prog, J); noter('Programme PMU', !!c, c ? `R${c.R}C${c.C}, ${prog.length} courses au programme` : prog.length ? 'course du jour introuvable' : 'programme vide'); const T = prog.filter(x => /ATTELE|MONTE/.test(x.discipline)); if (T.length) console.log(`    trot : ${T.filter(x => x.auto === true).length} départs à l'autostart, ${T.filter(x => x.auto === false).length} voltés, ${T.filter(x => x.auto == null).length} sans indication`); } catch (e) { noter('Programme PMU', false, e.message); }
  const heure = c && (J?.arret || new Date(c.depart - 6e5).toISOString().slice(11, 16)), minutes = c ? (Date.parse(`${jour}T${heure}:00Z`) - maintenant) / 6e4 : 0; // temps avant l'arrêt des jeux
  // 3. Le niveau des trotteurs, avec les courses de la veille (sauf si l'arrêt des jeux est proche)
  let forces = lireForces(); if (forces && forces.maj < veille(aujourdhui) && !(minutes > 0 && minutes < 40)) try { const r = await rattraper(forces, aujourdhui); noter('Courses passées', true, `${r.courses} courses de trot ajoutées, à jour au ${jma(forces.maj, '/')}`); } catch (e) { noter('Courses passées', false, e.message); forces = lireForces(); }
  // 4. Partants, cotes et analyse
  if (c && minutes > 0) try {
    // Les deux caisses du PMU : ses guichets et son site internet. Si l'une ne répond pas, le calcul continue avec l'autre.
    let L = [], W = [], refus = null, nw = 0; try { L = await partants(jour, c.R, c.C); } catch (e) { refus = e; } try { W = await partants(jour, c.R, c.C, 'INTERNET'); } catch (e) { noter('Cotes PMU internet', false, e.message); W = null; }
    if (!L.length && W?.length) L = W.map(p => ({ ...p, cote: null, ref: null })); if (!L.length) throw refus || new Error('aucun partant reçu');
    if (W) { for (const p of L) { const w = W.find(x => x.num === p.num); if (w && !w.np && !p.np && w.cote) { p.web = w.cote; p.webRef = w.ref; nw++; } } noter('Cotes PMU internet', nw > 0, nw ? `${nw} cotes` : 'pas encore ouvertes'); }
    // L'argent des autres paris du PMU. Si ces caisses ne répondent pas, le calcul se contente des cotes.
    let F = null; if (nw || L.some(p => p.cote)) try { F = familles(await mises(jour, c.R, c.C), L.filter(p => !p.np).map(p => p.num)); const t = Object.entries(F).reduce((a, [k, f]) => a + (/^(tete|mu|cp)/.test(k) ? 0 : f.total), 0); noter('Autres paris du PMU', Object.keys(F).length > 0, Object.keys(F).length ? `${Object.keys(F).length} caisses, ${Math.round(t / 1e3)} 000 €` : 'pas encore ouverts'); } catch (e) { noter('Autres paris du PMU', false, e.message); }
    course = construireCourse(jour, c, L, J, forces, maintenant, F); const releve = new Date(maintenant).toISOString(), nc = L.filter(p => p.cote && !p.np).length;
    if (F && Object.keys(F).length && (minutes <= 90 || minutes <= 720 && new Date(maintenant).getUTCMinutes() < 30)) ajouterLigne('donnees/mises.ndjson', { date: jour, releve, minutes: Math.round((c.depart - maintenant) / 6e4), ...resume(F, L) }); // une fois par heure, puis à chaque passage à la fin
    const plans = plansReference(course, releve); if (!plans) throw new Error('pas assez de cotes'); if (course.origine === 'pmu' || JSON.stringify(course) !== JSON.stringify(ancien?.course)) { ecrire('site/data/jour.json', { genere: releve, releve, ...(relache ? { relache } : {}), course }); figer(course, releve, plans, minutes); } // rien de neuf la nuit : rien à enregistrer
    if (nc || nw) ajouterLigne('donnees/releves.ndjson', { date: jour, releve, minutes: Math.round((c.depart - maintenant) / 6e4), cotes: Object.fromEntries(L.filter(p => !p.np && p.cote).map(p => [p.num, p.cote])), ...(L.some(p => p.ref) ? { ref: Object.fromEntries(L.filter(p => !p.np && p.ref).map(p => [p.num, p.ref])) } : {}), ...(nw ? { web: Object.fromEntries(L.filter(p => p.web).map(p => [p.num, p.web])) } : {}), ...(L.some(p => p.webRef) ? { webRef: Object.fromEntries(L.filter(p => p.webRef).map(p => [p.num, p.webRef])) } : {}) }); noter('Cotes PMU', course.origine === 'pmu', course.origine === 'pmu' ? `${nc} cotes` : 'pas encore ouvertes, cotes prévues avec le journal');
  } catch (e) { noter('Cotes PMU', false, e.message); }
  // 5. Les résultats
  try { const n = await relever(maintenant); if (n.length) noter('Résultats', !n.some(x => !/LONAB|estimation|abandonné/.test(x)), n.join(' ; ')); } catch (e) { noter('Résultats', false, e.message); }
  const fini = lire('site/data/bilan.json', []).find(b => b.date === ancien?.course?.date); if (!course && ancien && fini && String(ancien.arrivee) !== String(fini.arrivee)) ecrire('site/data/jour.json', { ...ancien, genere: new Date(maintenant).toISOString(), arrivee: fini.arrivee });
  ecrire('site/data/etat.json', { passage: new Date(maintenant).toISOString(), sources });
  const attente = Math.round(60 * attenteAvant(minutes)); return { sources, minutes, attente, pause: attente >= 1500 && !(minutes > 0 && minutes <= 130) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = await passage(); if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `attente=${r.attente}\npause=${r.pause ? 'oui' : 'non'}\n`); console.log(`Prochain passage dans ${Math.round(r.attente / 60)} min`);
}
