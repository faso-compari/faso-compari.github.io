// outils.mjs : lecture et écriture des fichiers, dates, appels réseau polis.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RACINE = process.env.GRILLE_DOSSIER || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const chemin = f => path.join(RACINE, f);

export function lire(f, defaut = null) { try { return JSON.parse(fs.readFileSync(chemin(f), 'utf8')); } catch { return defaut; } }
export function ecrire(f, x) { fs.mkdirSync(path.dirname(chemin(f)), { recursive: true }); fs.writeFileSync(chemin(f), typeof x === 'string' ? x : JSON.stringify(x, null, 1) + '\n'); }
export function ajouterLigne(f, x) { fs.mkdirSync(path.dirname(chemin(f)), { recursive: true }); fs.appendFileSync(chemin(f), JSON.stringify(x) + '\n'); }

// Le Burkina Faso est à l'heure GMT : une date « du jour » est donc une date UTC.
export const iso = d => new Date(d).toISOString().slice(0, 10);
export const veille = (jour, n = 1) => iso(Date.parse(jour + 'T12:00:00Z') - n * 864e5);
export const jma = (jour, sep = '') => jour.split('-').reverse().join(sep);
export const sansAccent = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const cle = s => sansAccent(s).toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const PETITS = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'et', 'en', 'sur', 'au', 'aux']);
export const titre = s => String(s || '').toLowerCase().split(/(\s+|-|'|\()/).map((m, i) => i && PETITS.has(m) || i && /^[dl]$/.test(m) ? m : m.charAt(0).toUpperCase() + m.slice(1)).join('');

// Une requête à la fois, une par seconde au plus, trois essais, 20 secondes de patience.
const AGENT = `faso-compari/1.0 (site gratuit${process.env.GITHUB_REPOSITORY ? '; https://github.com/' + process.env.GITHUB_REPOSITORY : ''})`;
const PAUSE = +(process.env.GRILLE_PAUSE ?? 1000); let dernier = 0;
export const attendre = ms => new Promise(r => setTimeout(r, ms));
export async function telecharger(url, forme = 'json', essais = 3) {
  let erreur;
  for (let k = 0; k < essais; k++) {
    await attendre(Math.max(0, dernier + PAUSE * (1 + 2 * k) - Date.now())); dernier = Date.now();
    try {
      const r = await fetch(url, { headers: { 'User-Agent': AGENT, Accept: forme === 'json' ? 'application/json' : '*/*' }, signal: AbortSignal.timeout(20000) });
      if (r.status === 204 || r.status === 404) return null; // rien à cette adresse pour l'instant
      if (!r.ok) { erreur = new Error(`réponse ${r.status}`); if (r.status === 403 || r.status === 401) break; continue; }
      return forme === 'json' ? await r.json() : forme === 'texte' ? await r.text() : Buffer.from(await r.arrayBuffer());
    } catch (e) { erreur = new Error(e.name === 'TimeoutError' ? 'pas de réponse' : `connexion impossible (${e.cause?.code || e.name})`); }
  }
  throw erreur;
}
