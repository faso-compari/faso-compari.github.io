// archives.mjs : relit une année entière de documents encore en ligne à la LONAB, pour recaler le site.
// Lancé à la main seulement (.github/workflows/archives.yml). Il n'écrit rien : chaque document donne une ligne « @@ » dans le journal d'exécution.
//   resultats : les feuilles de gains, ligne à ligne.
//   journaux  : seulement les chiffres du journal hippique (cotes imprimées, classement, listes de la presse), pas ses textes.
//   cotes     : pour chaque quinté de l'année, les cotes du PMU dans ses deux caisses (guichets et internet), 30 minutes avant le départ et à la fin, avec l'arrivée.
import { telecharger, veille, iso } from './outils.mjs';
import { programme, partants } from './pmu.mjs';
import { texteDuPdf, lireJournal, lireClassement } from './lonab.mjs';

const annee = process.argv[2] || '2026', quoi = process.argv[3] || 'resultats';
if (quoi === 'mises') { // où va l'argent des parieurs du PMU : par cheval et par place pour chaque pari (citations), et les groupes les plus joués (combinaisons), dans les deux caisses
  const B = { g: ['https://offline.turfinfo.api.pmu.fr/rest/client/7', 'OFFLINE'], w: ['https://online.turfinfo.api.pmu.fr/rest/client/61', 'INTERNET'] }, fin = iso(Date.now()), court = x => String(x).replace(/^E_/, ''); let n = 0;
  for (let d = `${annee}-01-01`; d < fin && d.startsWith(annee); d = veille(d, -1)) try {
    for (const c of (await programme(d)).filter(c => c.quinte && !c.annulee)) { const [a, m, j] = d.split('-'), x = { d, R: c.R, C: c.C, disc: c.discipline, auto: c.auto, arr: c.arrivee };
      for (const [k, [base, caisse]] of Object.entries(B)) { const lireR = async r => { try { return await telecharger(`${base}/programme/${j}${m}${a}/R${c.R}/C${c.C}/${r}?specialisation=${caisse}`, 'json', 2); } catch (e) { return null; } }, cit = await lireR('citations'), com = await lireR('combinaisons');
        x[k] = { cit: Object.fromEntries((cit?.listeCitations || []).map(l => [court(l.typePari), { maj: l.updatetime, p: Object.fromEntries((l.participants || []).filter(p => p.statut === 'PARTANT').map(p => [p.numPmu, (p.citations || []).map(q => q.enjeu)])) }])), com: Object.fromEntries((com?.combinaisons || []).map(l => [court(l.pariType), { t: l.totalEnjeu, l: (l.listeCombinaisons || []).map(q => [q.combinaison.join('-'), q.totalEnjeu]) }])) }; }
      console.log('@@' + JSON.stringify(x)); n++; }
  } catch (e) { console.log(`échec ${d} : ${String(e.message).split('\n')[0].slice(0, 100)}`); }
  console.log(`${n} courses lues`); process.exit(0);
}
if (quoi === 'suivi') { // suit l'argent de chaque caisse, course par course, jusqu'au départ : dit à partir de quelle heure ces chiffres valent quelque chose. annee = durée en minutes
  const B = { g: ['https://offline.turfinfo.api.pmu.fr/rest/client/7', 'OFFLINE'], w: ['https://online.turfinfo.api.pmu.fr/rest/client/61', 'INTERNET'] }, court = x => String(x).replace(/^E_/, ''), d = iso(Date.now()), [a, m, j] = d.split('-'), fin = Date.now() + 6e4 * Math.min(330, +annee || 60), P = (await programme(d)).filter(c => c.pays === 'FRA' && !c.annulee), finis = new Set(); console.log(`${P.length} courses en France aujourd'hui`);
  while (Date.now() < fin) { const t0 = Date.now(); for (const c of P) { const min = (c.depart - Date.now()) / 6e4, cle = `R${c.R}C${c.C}`; if (finis.has(cle) || min > 215 || min < -25) continue; if (min < -14) finis.add(cle); else if (min < 0) continue; // un dernier relevé un quart d'heure après le départ : les masses finales
      const x = { t: Date.now(), d, R: c.R, C: c.C, q: c.quinte ? 1 : 0, disc: c.discipline, n: c.partants, min: Math.round(min) }; for (const [k, [base, caisse]] of Object.entries(B)) { let cit = null; try { cit = await telecharger(`${base}/programme/${j}${m}${a}/${cle.replace('C', '/C')}/citations?specialisation=${caisse}`, 'json', 2); } catch {} x[k] = Object.fromEntries((cit?.listeCitations || []).map(l => [court(l.typePari), Object.fromEntries((l.participants || []).filter(p => p.statut === 'PARTANT').map(p => [p.numPmu, (p.citations || []).map(q => q.enjeu)]))])); }
      console.log('@@' + JSON.stringify(x)); } await new Promise(r => setTimeout(r, Math.max(1000, 6e5 - (Date.now() - t0)))); } // un tour toutes les dix minutes
  process.exit(0);
}
if (quoi === 'sonde') { // regarde ce que le flux du PMU donne en plus des cotes, sur quelques courses passées et sur celle du jour
  const B = ['https://offline.turfinfo.api.pmu.fr/rest/client/7', 'https://online.turfinfo.api.pmu.fr/rest/client/61'];
  const J = [iso(Date.now()), '2026-12-29', '2026-03-10'];
  for (const d of J) { const c = (await programme(d)).filter(c => c.quinte)[0]; if (!c) { console.log('pas de quinté', d); continue; } console.log(`=== ${d} R${c.R}C${c.C} ${c.discipline} ${c.partants} arrivée ${c.arrivee}`);
    for (const [k, caisse] of [[0, 'OFFLINE'], [1, 'INTERNET']]) { const e = k ? 'E_' : ''; for (const r of ['combinaisons', 'citations', 'masse-enjeu-v2', ...['SIMPLE_GAGNANT', 'SIMPLE_PLACE', 'COUPLE_GAGNANT', 'COUPLE_PLACE', 'DEUX_SUR_QUATRE', 'TRIO', 'TIERCE', 'QUARTE_PLUS', 'QUINTE_PLUS'].map(x => 'rapports/' + e + x)]) { if (d === J[2] && /rapports/.test(r) && !/PLACE|QUINTE/.test(r)) continue;
      try { const [a, m, j] = d.split('-'), x = await telecharger(`${B[k]}/programme/${j}${m}${a}/R${c.R}/C${c.C}/${r}?specialisation=${caisse}`, 'json', 2), t = JSON.stringify(x); console.log(`@@ ${caisse} ${r} ${t.length} : ${t.slice(0, 2600)}`); } catch (e) { console.log(`   ${caisse} ${r} : ${e.message}`); } } } }
  process.exit(0);
}
if (quoi === 'cotes') {
  const fin = iso(Date.now()), net = L => Object.fromEntries(L.filter(p => !p.np && (p.ref || p.cote)).map(p => [p.num, [p.ref, p.cote]])); let n = 0;
  for (let d = `${annee}-01-01`; d < fin && d.startsWith(annee); d = veille(d, -1)) try {
    for (const c of (await programme(d)).filter(c => c.quinte && !c.annulee)) { const g = await partants(d, c.R, c.C), w = await partants(d, c.R, c.C, 'INTERNET'); console.log('@@' + JSON.stringify({ d, R: c.R, C: c.C, disc: c.discipline, dist: c.distance, auto: c.auto, arr: c.arrivee, g: net(g), w: net(w) })); n++; }
  } catch (e) { console.log(`échec ${d} : ${String(e.message).split('\n')[0].slice(0, 100)}`); }
  console.log(`${n} courses lues`); process.exit(0);
}
const SITE = 'https://lonab.bf', PAGE = quoi === 'journaux' ? '/programme-pmub' : '/resultats-gains-pmub', vus = new Map();
const nom = u => decodeURIComponent(u.split('/').pop()), date = n => { const x = n.match(/(\d{1,2})[-_. ]+(\d{1,2})[-_. ]+(20\d\d)/); return x ? `${x[3]}-${x[2].padStart(2, '0')}-${x[1].padStart(2, '0')}` : null; };

for (let p = 0; p < 80; p++) { // la liste peut tenir sur plusieurs pages : on s'arrête quand une page n'apporte plus rien
  const html = await telecharger(SITE + PAGE + (p ? `?page=${p}` : ''), 'texte'); if (!html) break;
  const L = [...html.matchAll(/href="([^"]+\.pdf)[^"]*"/gi)].map(x => new URL(x[1].replace(/&amp;/g, '&'), SITE).href), neufs = L.filter(u => !vus.has(u)); neufs.forEach(u => vus.set(u, date(nom(u))));
  console.log(`page ${p} : ${L.length} liens, ${neufs.length} nouveaux${p ? '' : ' ; autres pages : ' + [...new Set([...html.matchAll(/[?&]page=(\d+)/g)].map(x => x[1]))].join(',')}`); if (!neufs.length) break;
}
let choix = [...vus].filter(([u, d]) => d ? d.startsWith(annee) : quoi === 'resultats' && /res/i.test(nom(u)));
if (quoi === 'journaux') { // jours absents de la liste : on essaie le nom habituel, rangé dans le mois du jour ou de la veille
  const connus = new Set(choix.map(x => x[1])), fin = new Date().toISOString().slice(0, 10); let d = `${annee}-01-01`; const plus = [];
  while (d <= fin && d.startsWith(annee)) { if (!connus.has(d)) for (const m of new Set([d.slice(0, 7), veille(d).slice(0, 7)])) plus.push([`${SITE}/sites/default/files/${m}/JH_PMUB_DU_${d.split('-').reverse().join('-')}.pdf`, d]); d = veille(d, -1); }
  console.log(`${plus.length} adresses à essayer en plus`); if (connus.size > 5) choix = choix.concat(plus);
}
console.log(`${vus.size} fichiers trouvés, ${choix.length} retenus pour ${annee}`);

const faits = new Set(); let lus = 0;
for (const [u, d] of choix) {
  if (quoi === 'journaux' && faits.has(d)) continue;
  try {
    const x = await telecharger(u, 'octets', 2); if (!x) { console.log(`absent ${nom(u)}`); continue; } const t = texteDuPdf(x); lus++; faits.add(d);
    if (quoi !== 'journaux') { console.log('@@' + JSON.stringify({ f: nom(u), d, t: t.split('\n').map(l => l.trim().replace(/\s{2,}/g, '  ')).filter(Boolean).join('\n') })); continue; }
    const j = lireJournal(t, d), n = j ? j.partants : +(t.match(/(\d{1,2})\s+CONCURRENTS/) || [0, 20])[1], c = lireClassement(t, n);
    console.log('@@' + JSON.stringify({ f: nom(u), d, ...(j ? { type: j.type, n, C: j.C, nom: j.nom, cotes: j.journaux } : { illisible: true, n, titre: (t.match(/.{0,12}(?:4\s*\+\s*1|QUART|TIERC).{0,60}/i) || [''])[0].trim() }), ...c }));
  } catch (e) { console.log(`échec ${nom(u)} : ${String(e.message).split('\n')[0].slice(0, 100)}`); }
}
console.log(`${lus} documents lus`);
