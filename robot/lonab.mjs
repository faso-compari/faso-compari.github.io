// lonab.mjs : journal hippique (pari du jour, course, cotes imprimées) et feuilles de résultats (gains réels).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { telecharger, sansAccent, jma } from './outils.mjs';

const SITE = 'https://lonab.bf', MOIS = ['JANVIER', 'FEVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOUT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DECEMBRE'], TYPES = { '4+1': '4+1', QUARTE: 'Quarté', TIERCE: 'Tiercé' };

// Le PDF est lu par pdftotext (paquet poppler-utils), qui garde la mise en page.
export function texteDuPdf(octets) {
  if (octets.subarray(0, 5).toString('latin1') !== '%PDF-') throw new Error('document reçu illisible');
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'lonab-')), f = path.join(d, 'x.pdf');
  try { fs.writeFileSync(f, octets); return execFileSync('pdftotext', ['-layout', f, '-'], { encoding: 'utf8', maxBuffer: 2e7, stdio: ['ignore', 'pipe', 'ignore'] }); } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
// Les documents d'une page de la LONAB : adresse, date lue dans le nom du fichier, date lue dans le texte du lien.
export function documents(html, debut) {
  const deux = x => String(x).padStart(2, '0');
  return String(html || '').split(/href=(?=["'])/i).slice(1).map(x => { const u = x.slice(1).split(x[0])[0].split(/[?#]/)[0], nom = decodeURIComponent(u.split('/').pop()); if (!/\.pdf$/i.test(nom) || !nom.toLowerCase().startsWith(debut.toLowerCase())) return null;
    const t = sansAccent(x.slice(x.indexOf('>') + 1).split(/<\/a>/i)[0].slice(0, 500).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ')).toUpperCase(), n = nom.match(/(\d{1,2})[-_. ]+(\d{1,2})[-_. ]+(20\d\d)/), e = [...t.matchAll(/(\d{1,2})\s*(?:ER)?\s+([A-Z]+)\s+(20\d\d)/g)].find(y => MOIS.includes(y[2]));
    return { lien: new URL(u.replace(/&amp;/g, '&'), SITE).href, nom: n ? `${n[3]}-${deux(n[2])}-${deux(n[1])}` : null, texte: e ? `${e[3]}-${deux(MOIS.indexOf(e[2]) + 1)}-${deux(e[1])}` : null }; }).filter(Boolean);
}
// Ceux du jour, du plus sûr au moins sûr. Début janvier, la LONAB se trompe parfois d'année dans le nom du fichier (JH_PMUB_DU_02-01-2026.pdf pour le 2 janvier 2027) : la date du texte, puis le jour et le mois seuls, rattrapent l'erreur.
export function liensDuJour(html, jour, debut) {
  const note = d => d.nom === jour ? 3 : d.texte === jour ? 2 : !d.texte && d.nom?.slice(5) === jour.slice(5) ? 1 : 0;
  return [...new Set(documents(html, debut).filter(note).sort((a, b) => note(b) - note(a)).map(d => d.lien))].slice(0, 3);
}
async function premier(liens, lire) { for (const l of liens) { const pdf = await telecharger(l, 'octets', 2), x = pdf && lire(texteDuPdf(pdf)); if (x) return x; } return null; }
// Rend le journal lu, { relache, suivant } si la LONAB n'a pas de course ce jour-là (aucun journal pour ce jour alors que le suivant est en ligne), ou null
export async function journal(jour) {
  const html = await telecharger(SITE + '/programme-pmub', 'texte', 2), L = liensDuJour(html, jour, 'JH_PMU'), j = await premier([...new Set([...L, `${SITE}/sites/default/files/${jour.slice(0, 7)}/JH_PMUB_DU_${jma(jour, '-')}.pdf`])], t => lireJournal(t, jour)); if (j) return j;
  const suivant = L.length ? null : documents(html, 'JH_PMU').map(d => d.texte || d.nom).filter(d => d > jour).sort()[0]; return suivant ? { relache: true, suivant } : null;
}
// arrivee : celle du PMU, si elle est connue. Elle permet d'accepter une feuille qui porte la mauvaise année.
export async function resultat(jour, arrivee = null) {
  const html = await telecharger(SITE + '/resultats-gains-pmub', 'texte', 2), avant = `${jour.slice(0, 4) - 1}${jour.slice(4)}`, pareil = r => r && arrivee && r.arrivee.every((x, i) => x === arrivee[i]) ? r : null;
  return premier(liensDuJour(html, jour, 'Res'), t => lireResultat(t, jour) || pareil(lireResultat(t, avant)));
}

/* ---------- lecture du journal ---------- */
export function lireJournal(texte, jour) {
  const t = sansAccent(texte).replace(/[“”«»]/g, '"').replace(/[’‘]/g, "'"), [a, m, j] = jour.split('-').map(Number); let type = null, fin = 0;
  for (const x of t.matchAll(/"\s*(4\s*\+\s*1|QUARTE|TIERCE)\s*"\s*(?:SPECIAL\s+)?DU\s+[A-Z]+\s+(\d{1,2})(?:ER)?\s+([A-Z]+)\s+(\d{4})/g)) if (+x[2] === j && MOIS.indexOf(x[3]) + 1 === m && +x[4] === a) { type = TYPES[x[1].replace(/\s/g, '')]; fin = x.index + x[0].length; break; }
  const n = t.match(/(\d{1,2})\s+CONCURRENTS/), c = t.match(/CONCURRENTS[^\n]*?(\d{1,2})\s*(?:ERE|EME|E)\s+COURSE/i); if (!type || !n) return null;
  const tete = t.slice(fin, fin + 2500), nom = tete.match(/-\s*((?:GRAND )?PRIX [A-Z0-9' .()-]+?|CRITERIUM [A-Z0-9' .()-]+?)(?:\s+-\s+(?:ATTELE|MONTE|PLAT|HAIES?|STEEPLE|CROSS)|\s{2,}|\n)/), h = t.match(/ARRET DES JEUX EST FIXE\s*:\s*(\d{1,2})\s*H\s*(\d{2})/i);
  const lignes = t.split('\n').map(l => [...l.matchAll(/(\d+)\/1\b|N\.\s?P\.?/g)].map(x => x[1] ? +x[1] : null)).filter(l => l.length >= 10).map(l => l.slice(-n[1])).filter(l => l.length === +n[1]);
  return { type, partants: +n[1], C: c ? +c[1] : null, nom: nom ? nom[1].trim() : '', entete: tete.slice(0, 1200), arret: h ? `${h[1].padStart(2, '0')}:${h[2]}` : null, journaux: lignes.slice(0, 2), classement: lireClassement(texte, +n[1]) };
}

// Ce que le journal conseille à ses lecteurs : favoris, secondes chances, outsiders, gros outsiders, listes de la presse. Le public de la LONAB joue avec cette page sous les yeux.
export function lireClassement(texte, n) {
  const L = sansAccent(texte).replace(/[–—−]/g, '-').split('\n'), bons = l => l.map(Number).filter(x => x >= 1 && x <= n), i = L.findIndex(l => /SECONDES\s+CHANCES/.test(l) && /OUTSIDERS/.test(l)), r = { favoris: [], secondes: [], outsiders: [], gros: [], presse: [], aptitudes: {} };
  const fav = L.map(l => l.match(/FAVORIS\s*:\s*((?:\d{1,2}\s*-?\s*)+)/)).find(Boolean); if (fav) r.favoris = bons(fav[1].match(/\d+/g));
  if (i >= 0) {
    const t = L[i], g = t.search(/GROS\s+OUTSIDERS/), o = t.search(/OUTSIDERS/), col = [['secondes', t.search(/SECONDES/)], ['outsiders', o === g + 5 ? -1 : o], ['gros', g]].filter(c => c[1] >= 0);
    for (const l of L.slice(i + 1, i + 18)) { for (const x of l.matchAll(/(?:^|\s{2,})(\d{1,2})\s*-\s*(?=[A-Z])/g)) { const pos = x.index + x[0].search(/\d/), c = col.reduce((a, b) => Math.abs(b[1] - pos) < Math.abs(a[1] - pos) ? b : a); if (Math.abs(c[1] - pos) < 30) r[c[0]].push(...bons([x[1]])); } }
  }
  for (const l of L) { const a = l.match(/(FORME|CLASSE|PROGRES|REGULARITE)\s*:\s*((?:\d{1,2}\s*-\s*){2,}\d{1,2})/); if (a) r.aptitudes[a[1].toLowerCase()] = bons(a[2].match(/\d+/g)); if (/FAVORIS|FORME|CLASSE|PROGRES|REGULARITE|ARRIVEE|NPO/.test(l)) continue; for (const x of l.matchAll(/(?<![\d/])((?:\d{1,2}\s*-\s*){5,}\d{1,2})(?![\d/])/g)) { const v = x[1].match(/\d+/g).map(Number); if (v.every(k => k >= 1 && k <= n) && new Set(v).size === v.length) r.presse.push(v); } }
  return r;
}

/* ---------- lecture d'une feuille de résultats ---------- */
export function lireResultat(texte, jour) {
  const t = sansAccent(texte).toUpperCase(), nb = s => +s.replace(/\D/g, ''), [a, m, j] = jour.split('-'), arr = t.match(/((?:\d{1,2}\s*[-/]\s*)+\d{1,2})[^\n]*?\s*NPO/); if (!arr || !t.includes(`${j}/${m}/${a}`)) return null;
  const ligne = nom => { const x = t.match(new RegExp(`${nom}\\s*:\\s*(\\d[\\d ]*?)(?:\\s{2,}-?(\\d[\\d -]*))?\\s*$`, 'm')); return x ? { gain: nb(x[1]), gagnants: x[2] ? nb(x[2]) : 0 } : null; };
  // sur les feuilles du tiercé, la ligne « PLACE C » est souvent mal imprimée : « PLACE C 5: 000   1 -084 » veut dire 5 000 F et 1 084 gagnants
  const coupe = () => { const x = t.match(/PLACE C\s*(\d{1,3})\s*:\s*([\d ]*?)\s{2,}([\d -]+?)\s*$/m); return x ? { gain: nb(x[1] + x[2]), gagnants: nb(x[3]) } : null; }, egal = t.match(/PLACE B\s*=\s*PLACE C\s*:?\s*(\d[\d ]*?)\s{2,}(\d[\d ]*?)\s*$/m), bc = egal && { gain: nb(egal[1]), gagnants: nb(egal[2]) };
  const q = t.match(/REPORT ORD[\s\S]{0,60}?(\d\d)\/(\d\d)\/(\d{4})\s*:?\s*(\d[\d ]{7,})/), report = q ? { date: `${q[3]}-${q[2]}-${q[1]}`, montant: nb(q[4]) } : null; // ordre introuvable : somme remise en jeu plus tard
  // Chevaux retirés au dernier moment (NP) et gains « venants » : le ticket paie si ses autres chevaux sont exactement les premiers. Clé : nombre de chevaux trouvés.
  const np = (t.match(/(?<!N)NP\s*:\s*([\d][\d \-\/,]*)/)?.[1].match(/\d+/g) || []).map(Number).filter(Boolean), venants = Object.fromEntries([[4, 'QUARTE'], [3, 'TIERCE'], [2, 'COUPLE'], [1, 'SIMPLE']].map(([k, n]) => [k, ligne(n + ' V\\.?')?.gain || 0]).filter(x => x[1]));
  const r = { report, np, venants, arrivee: arr[1].split(/\s\/\s/)[0].match(/\d+/g).map(Number), ordre: ligne('(?:^|\\s)ORDRE'), desordre: ligne('DESORDRE'), bonus: ligne('BONUS'), gagnant: ligne('GAGNANT'), a: ligne('PLACE A'), b: bc || ligne('PLACE B'), c: bc || ligne('PLACE C') || coupe() };
  return r.arrivee.length >= 3 && r.desordre && r.gagnant ? r : null;
}
