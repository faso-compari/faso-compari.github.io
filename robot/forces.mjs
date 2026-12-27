// forces.mjs : niveau des trotteurs et valeur des drivers, mis à jour chaque jour avec les courses de la veille.
import { ecrire, lire, veille } from './outils.mjs';
import { programme, partants } from './pmu.mjs';

const FICHIER = 'donnees/forces.json', SEUILS = [8, 10, 12, 14, 16, 20];
export const cleDriver = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '');
const court = jour => jour.slice(2).replace(/-/g, '');

export function lireForces() { const f = lire(FICHIER); if (!f) return null; f.att = new Map(f.attente.map(([a, b, p]) => [a + '_' + b, p])); return f; }
// Une ligne par cheval : le dépôt grossit peu d'un jour à l'autre.
export function ecrireForces(f) {
  const bloc = o => '{\n' + Object.keys(o).sort().map(k => JSON.stringify(k) + ':' + JSON.stringify(o[k])).join(',\n') + '\n}';
  ecrire(FICHIER, `{"maj":${JSON.stringify(f.maj)},\n"note":${JSON.stringify(f.note)},\n"attente":${JSON.stringify(f.attente)},\n"chevaux":${bloc(f.chevaux)},\n"drivers":${bloc(f.drivers)}}\n`);
}
export function musique(m) { return [...String(m || '').replace(/\(\d+\)/g, '').matchAll(/([0-9]{1,2}|D|T|A|R)[a-z]/g)].map(x => x[1]).slice(0, 10); }

// Ce que l'on savait du cheval avant la course
export function passe(f, p, jour) {
  const h = f.chevaux[p.nom], d = f.drivers[cleDriver(p.driver)], r = musique(p.musique), vu = h && Date.parse(`20${h[2].slice(0, 2)}-${h[2].slice(2, 4)}-${h[2].slice(4)}T12:00:00Z`);
  const v = (x, k = 3) => Math.round(x * 10 ** k) / 10 ** k;
  return { niveau: h ? h[0] : 0, driver: d ? v(d[0] / (d[1] + 60)) : 0, faute: v((r.filter(x => !/\d/.test(x)).length + .45) / (r.length + 3)), repos: vu ? (Date.parse(jour + 'T12:00:00Z') - vu) / 864e5 > 90 : false };
}
// Une course courue : chaque cheval gagne ou perd du niveau selon les adversaires devancés, son driver selon les cotes
export function apprendre(f, liste, jour) {
  const L = liste.filter(p => !p.np), ok = L.filter(p => p.place > 0), n = L.length; if (n < 2) return;
  if (ok.length >= 3) {
    const a = L.map(p => (f.chevaux[p.nom] || [0, 0])[0]), rang = L.map(p => p.place > 0 ? p.place : 1e3);
    L.forEach((p, i) => {
      let g = 0; for (let k = 0; k < n; k++) if (k !== i) g += (rang[i] < rang[k] ? 1 : rang[i] === rang[k] ? .5 : 0) - 1 / (1 + Math.exp(a[k] - a[i]));
      const c = (f.chevaux[p.nom] || [0, 0])[1]; f.chevaux[p.nom] = [Math.round(100 * (a[i] + (c < 5 ? 1.6 : .9) * g / (n - 1))) / 100, c + 1, court(jour)];
    });
  }
  for (const p of L) {
    const e = p.cote > 1 ? f.att.get(Math.floor(4 * Math.log(p.cote)) + '_' + SEUILS.filter(s => s < n).length) : null, k = cleDriver(p.driver); if (e == null || !k) continue;
    const d = f.drivers[k] || [0, 0]; f.drivers[k] = [Math.round(100 * (d[0] + (p.place > 0 && p.place <= 5 ? 1 : 0) - e)) / 100, d[1] + 1];
  }
}
// Rattrape les jours manqués (sept au plus). Environ une minute par jour, à une requête par seconde.
export async function rattraper(f, jour) {
  const jours = []; for (let k = 7; k >= 1; k--) { const d = veille(jour, k); if (d > f.maj) jours.push(d); }
  let courses = 0; for (const d of jours) {
    const T = (await programme(d)).filter(c => c.discipline === 'ATTELE' && !c.annulee), L = T.filter(c => c.finie).sort((a, b) => a.depart - b.depart); if (T.length && !L.length) break; // arrivées pas encore publiées
    for (const c of L) { const p = await partants(d, c.R, c.C); if (p.length) { apprendre(f, p, d); courses++; } }
    f.maj = d; ecrireForces(f);
  }
  return { jours: jours.length, courses };
}
