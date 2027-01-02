// analyse.mjs : retrouve la course du jour, réunit les informations et écrit site/data/jour.json.
import { cle, titre, lire } from './outils.mjs';
import { passe, musique } from './forces.mjs';
import { correction, poidsCaisses } from './caisses.mjs';
import { butConseille, calculer, proposer, parJeu, enNumeros, stadeSelon, prevoirCotes } from '../site/moteur.js';

const DISC = { ATTELE: 'trot', MONTE: 'trot', PLAT: 'plat', HAIE: 'obstacle', STEEPLECHASE: 'obstacle', CROSS: 'obstacle' };
// Sans journal, le pari se déduit du jour de la semaine (habitude observée en décembre 2026, dimanche en premier)
const SEMAINE = ['4+1', 'Quarté', 'Quarté', '4+1', 'Quarté', '4+1', 'Tiercé'];

export function trouverCourse(prog, journal) {
  const L = prog.filter(c => DISC[c.discipline] && !c.annulee); if (!L.length) return null; if (!journal) return L.find(c => c.quinte) || null;
  const entete = ' ' + cle(journal.entete) + ' ', mots = new Set(cle(journal.nom).split(' ').filter(x => x.length > 2 && !['PRIX', 'GRAND', 'DES', 'LES'].includes(x)));
  const note = c => { // nom, hippodrome, numéro de course, nombre de partants, course principale
    const N = cle(c.nom).split(' ').filter(x => x.length > 2 && !['PRIX', 'GRAND', 'DES', 'LES'].includes(x)), communs = N.filter(x => mots.has(x)).length;
    return 4 * communs / Math.max(1, Math.min(N.length, mots.size)) + (cle(c.hippodrome).split(' ').some(x => x.length > 3 && entete.includes(' ' + x + ' ')) ? 2 : 0) + (c.C === journal.C ? 1.5 : 0) + (Math.abs(c.partants - journal.partants) <= 1 ? 1 : 0) + (c.quinte ? 1.5 : 0);
  };
  const [a] = L.map(c => ({ c, s: note(c) })).sort((x, y) => y.s - x.s); return a.s >= 5 ? a.c : null;
}

const DEFERRE = { DEFERRE_ANTERIEURS_POSTERIEURS: 'Pieds nus', DEFERRE_ANTERIEURS: 'Déferré devant', DEFERRE_POSTERIEURS: 'Déferré derrière' };
export function fiche(p, disc, forme) { // quelques faits, sans avis
  const r = musique(p.musique).slice(0, 8), top = r.filter(x => +x >= 1 && +x <= 5).length, f = r.filter(x => !/\d/.test(x)).length, T = [], s = n => n > 1 ? 's' : '';
  if (r.length) T.push(`${top} fois dans les 5 premiers sur ${r.length > 1 ? `ses ${r.length} dernières courses` : 'sa dernière course'}`); if (f) T.push(disc === 'trot' ? `${f} faute${s(f)}` : `${f} fois sans terminer`);
  if (p.courses) T.push(`${p.victoires || 0} victoire${s(p.victoires)} en ${p.courses} course${s(p.courses)}`); if (disc === 'trot' && DEFERRE[p.deferre]) T.push(DEFERRE[p.deferre]);
  if (forme && forme.driver > .03) T.push('Driver qui fait mieux que ses cotes'); if (forme && forme.driver < -.03) T.push('Driver qui fait moins bien que ses cotes'); if (forme && forme.repos) T.push('Reprend après plus de 90 jours');
  if (p.avis === 'POSITIF') T.push('Entourage confiant'); if (p.avis === 'NEGATIF') T.push('Entourage réservé'); return T.length ? T.join('. ') + '.' : '';
}

export function construireCourse(jour, c, liste, journal, forces, maintenant = Date.now(), caisses = null) {
  const disc = DISC[c.discipline], monte = c.discipline === 'MONTE', cag = lire('donnees/reglages.json', {}).cagnotte?.[jour] || [(lire('donnees/reports.json', {})[jour] || 0) / 1e6, 0], // réglage à la main, sinon report lu sur la dernière feuille
     avecPasse = disc === 'trot' && !monte && !!forces, minutes = (c.depart - maintenant) / 6e4;
  const J = journal && journal.journaux.length ? journal.journaux : null, dep = new Date(c.depart);
  const cj = num => { const x = J ? J.map(l => l[num - 1]).filter(v => v > 0) : []; return x.length ? Math.exp(x.reduce((s, v) => s + Math.log(v), 0) / x.length) : null; };
  // Ce que le journal conseille : note de presse de 0 (cité nulle part) à 1 (premier de toutes les listes), et groupe du classement
  const K = journal && journal.classement, note = num => K && K.presse.length ? Math.round(1e3 * K.presse.reduce((s, l) => { const k = l.slice(0, 9).indexOf(num); return s + (k < 0 ? 0 : (10 - k) / 10); }, 0) / K.presse.length) / 1e3 : null, rang = num => K ? ['favoris', 'secondes', 'outsiders', 'gros'].find(g => K[g].includes(num)) : null, GROUPE = { favoris: 'favori', secondes: 'seconde', outsiders: 'outsider', gros: 'gros' };
  // Si les guichets ne donnent rien à quatre heures du départ ou moins, la cote du site du PMU prend leur place
  const N = liste.filter(p => !p.np), part = k => N.filter(p => p[k]).length / Math.max(1, N.length); if (part('cote') < .8 && part('web') >= .8 && minutes <= 240) liste = liste.map(p => ({ ...p, cote: p.cote || p.web }));
  const vus = liste.filter(p => !p.np && p.cote).map(p => Math.log(p.cote)), moy = vus.length ? vus.reduce((a, b) => a + b, 0) / vus.length : 0, sansPmu = vus.length < .8 * liste.filter(p => !p.np).length;
  const argent = caisses && !sansPmu ? correction(caisses, liste, poidsCaisses(minutes)) : null, avisCaisses = x => x >= .1 ? ' Les autres paris du PMU le voient mieux que sa cote.' : x <= -.1 ? ' Les autres paris du PMU le voient moins bien que sa cote.' : '';
  const chevaux = liste.map(p => {
    const f = avecPasse ? passe(forces, p, jour) : null, jn = cj(p.num), x = (v, d) => Math.round(v * 10 ** d) / 10 ** d;
    // sans journal, on devine ses cotes : le journal imprime des écarts plus serrés que le PMU
    return { num: p.num, nom: titre(p.nom), pmu: sansPmu ? jn && x(jn, 1) : p.cote, journal: jn ? x(jn, 1) : p.cote && !sansPmu ? x(Math.exp(.73 * (Math.log(p.cote) - moy) + 2.9), 1) : null, ...(p.ref && !sansPmu && minutes <= 31 ? { ref: p.ref } : {}), ...(p.web && !p.np ? { web: p.web } : {}), ...(note(p.num) != null ? { presse: note(p.num) } : {}), ...(rang(p.num) ? { rang: GROUPE[rang(p.num)] } : {}), ...(p.np ? { np: true } : {}), ...(f || {}), ...(argent?.[p.num] ? { argent: argent[p.num] } : {}), fiche: (fiche(p, disc, f) + avisCaisses(argent?.[p.num] || 0)).trim() };
  });
  // La veille et le matin, le calcul se sert de la cote prévue pour la fin, pas de la cote affichée
  const prevues = sansPmu || minutes > 75 ? prevoirCotes(chevaux.map((h, i) => ({ ...h, pmu: liste[i].cote })), disc, minutes) : null;
  if (prevues) for (const h of chevaux) if (prevues[h.num]) { h.prevue = Math.round(100 * prevues[h.num]) / 100; if (sansPmu) h.pmu = Math.round(10 * prevues[h.num]) / 10; }
  return { date: jour, type: journal ? journal.type : SEMAINE[new Date(jour + 'T12:00:00Z').getUTCDay()], typeSur: !!journal, R: c.R, C: c.C, nom: titre(c.nom), hippodrome: titre(c.hippodrome), distance: c.distance, disc, monte, ...(c.auto != null ? { auto: c.auto } : {}),
    depart: dep.toISOString(), arret: journal?.arret || new Date(dep - 6e5).toISOString().slice(11, 16), cagO: (cag[0] || 0) * 1e6, cagD: (cag[1] || 0) * 1e6, origine: sansPmu ? 'journal' : 'pmu', ...(J ? { journaux: J } : {}), chevaux };
}

// Un jeu de chaque sorte, écrit en numéros pour être vérifié après la course : 1 500 F au plus, ou la plus petite combinaison quand elle coûte davantage
export function plansReference(course, releve, budget = 1500) {
  const c = calculer(course, course.origine === 'journal' ? 'a' : stadeSelon((new Date(course.depart) - new Date(releve)) / 6e4)); if (!c) return null;
  const J = parJeu(c, budget, 'perdre', 'principal').map(x => x.genre === 'tickets' ? parJeu(c, budget, butConseille(c), 'principal').find(y => y.genre === 'tickets') : x), un = g => { const x = J.find(x => x.genre === g); return x.bloc ? x : parJeu(c, x.mini, 'perdre', 'principal').find(x => x.genre === g); };
  const k = proposer(c, budget, 'perdre', 'couples')?.choix, L = [...['tickets', 'champ', 'combinaison'].map(g => [g, un(g)]).filter(x => x[1].bloc).map(([g, x]) => [g, { ...x, blocs: [x.bloc] }]), ...(k ? [['couples', k]] : [])];
  return L.map(([but, p]) => ({ but, mise: p.mise, pGain: Math.round(1e3 * p.pGain) / 1e3, pMise: Math.round(1e3 * p.pMise) / 1e3, retour: Math.round(p.retour), jeux: p.blocs.map(b => ({ jeu: b.jeu, genre: b.genre, combinaisons: enNumeros(c, b) })) }));
}
