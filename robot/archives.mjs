// archives.mjs : lit les feuilles de résultats encore en ligne à la LONAB, pour recaler les gains prévus par le site.
// Lancé à la main seulement (.github/workflows/archives.yml). Il n'écrit rien : chaque feuille est affichée sur une ligne « @@ » du journal d'exécution.
import { telecharger } from './outils.mjs';
import { texteDuPdf } from './lonab.mjs';

const SITE = 'https://lonab.bf', PAGE = '/resultats-gains-pmub', annee = process.argv[2] || '2026', vus = new Map();
const nom = u => decodeURIComponent(u.split('/').pop()), date = n => { const x = n.match(/(\d{1,2})[-_. ]+(\d{1,2})[-_. ]+(20\d\d)/); return x ? `${x[3]}-${x[2].padStart(2, '0')}-${x[1].padStart(2, '0')}` : null; };

for (let p = 0; p < 80; p++) { // la liste peut tenir sur plusieurs pages : on s'arrête quand une page n'apporte plus rien
  const html = await telecharger(SITE + PAGE + (p ? `?page=${p}` : ''), 'texte'); if (!html) break;
  const L = [...html.matchAll(/href="([^"]+\.pdf)[^"]*"/gi)].map(x => new URL(x[1].replace(/&amp;/g, '&'), SITE).href), neufs = L.filter(u => !vus.has(u)); neufs.forEach(u => vus.set(u, date(nom(u))));
  console.log(`page ${p} : ${L.length} liens, ${neufs.length} nouveaux${p ? '' : ' ; autres pages : ' + [...new Set([...html.matchAll(/[?&]page=(\d+)/g)].map(x => x[1]))].join(',')}`); if (!neufs.length) break;
}
const choix = [...vus].filter(([u, d]) => d ? d.startsWith(annee) : /res/i.test(nom(u))); console.log(`${vus.size} fichiers trouvés, ${choix.length} retenus pour ${annee}`);
let lus = 0; for (const [u, d] of choix) {
  try { const x = await telecharger(u, 'octets', 2); if (!x) { console.log(`absent ${nom(u)}`); continue; } console.log('@@' + JSON.stringify({ f: nom(u), d, t: texteDuPdf(x).split('\n').map(l => l.trim().replace(/\s{2,}/g, '  ')).filter(Boolean).join('\n') })); lus++; } catch (e) { console.log(`échec ${nom(u)} : ${String(e.message).split('\n')[0].slice(0, 100)}`); }
}
console.log(`${lus} feuilles lues`);
