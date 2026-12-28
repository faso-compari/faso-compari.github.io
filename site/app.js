// app.js : affichage. Tous les calculs sont dans moteur.js, toutes les données dans data/*.json (écrites par le robot).
import { REG, calculer, proposer, parJeu, champs, champ2X, combinaison, choisir, ticketsGloutons, evaluer, enNumeros, controle, ordreBases, chance, bits, stadeSelon } from './moteur.js';

const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]);
const nf = (x, d = 0) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }), F = x => nf(Math.round(x / 100) * 100) + '\u00a0F', pc = x => (x > 0 && x < .0095 ? nf(100 * x, 1) : nf(100 * x)) + '\u00a0%', un = p => p > 0 ? '1 sur ' + nf(Math.max(1, Math.round(1 / p))) : 'jamais';
const JEUX = { gagnant: 'Couplé gagnant', place: 'Couplé placé', tickets: 'Tickets simples', champ: 'Champ réduit', champ2: 'Champ à 2X', total: 'Champ total', combinaison: 'Combinaison' };
const CLE = 'grille-du-jour', MAXI = 10000, PUCES = [500, 1000, 1500, 2500, 5000];
let jour = null, bilan = [], etat = null, c = null, manuel = false, onglet = 'gagnant', dernier = '', journalSaisi = false;

/* ---------- données ---------- */
async function lire(nom, defaut) { try { const r = await fetch(`data/${nom}.json`, { cache: 'no-cache' }); return r.ok ? await r.json() : defaut; } catch (e) { return defaut; } }
const nombres = t => (t.match(/n\.?\s?p\.?|\d+(?:[.,]\d+)?(?:\s*\/\s*1\b)?/gi) || []).map(x => /n/i.test(x) ? null : parseFloat(x.replace(',', '.')));
const depart = () => jour ? new Date(jour.course.depart).getTime() : 0, arret = () => jour && jour.course.arret ? new Date(`${jour.course.date}T${jour.course.arret}:00Z`).getTime() : depart() - 6e5;
function remplirChamps() {
  const co = jour.course, n = Math.max(...co.chevaux.map(h => h.num)), l = f => Array.from({ length: n }, (_, i) => { const h = co.chevaux.find(x => x.num === i + 1); return h ? f(h) : 'NP'; }).join(' ');
  $('pmu').value = l(h => h.np || !h.pmu ? 'NP' : String(h.pmu).replace('.', ',')); $('journal').value = co.journaux ? co.journaux.map(j => j.map(x => x ? x + '/1' : 'NP').join(' ')).join('\n') : l(h => h.journal ? Math.round(h.journal) + '/1' : 'NP');
  $('type').value = co.type; $('disc').value = co.disc; $('cagO').value = (co.cagO || 0) / 1e6; $('cagD').value = (co.cagD || 0) / 1e6;
}
function courseActive() {
  if (!manuel) return { co: jour.course, stade: jour.course.origine === 'journal' ? 'a' : stadeSelon((depart() - new Date(jour.releve).getTime()) / 6e4) };
  const pm = nombres($('pmu').value), lj = $('journal').value.split('\n').map(nombres).filter(x => x.length), jo = lj.length === 2 && lj[0].length === lj[1].length ? lj[0].map((x, i) => x && lj[1][i] ? Math.sqrt(x * lj[1][i]) : null) : lj.flat();
  let err = ''; if (!pm.length) err = 'Colle au moins les cotes PMU.'; else if (jo.length && jo.length !== pm.length) err = `${pm.length} cotes PMU pour ${jo.length} cotes du journal : il en faut le même nombre.`; else if (pm.length > 20) err = `${pm.length} cotes lues : 20 partants au maximum.`;
  if (err) return { err };
  const base = jour && jour.course.chevaux.length === pm.length ? jour.course.chevaux : [], co = { ...(jour ? jour.course : {}), type: $('type').value, disc: $('disc').value, cagO: Math.max(0, +$('cagO').value || 0) * 1e6, cagD: Math.max(0, +$('cagD').value || 0) * 1e6, origine: 'main', journaux: jo.length && (journalSaisi || jour?.course.journaux) ? [jo] : null, chevaux: pm.map((x, i) => ({ ...(base[i] || {}), num: i + 1, pmu: x, np: !x, journal: jo[i] || x })) };
  const reste = (depart() - Date.now()) / 6e4; return { co, stade: reste > 0 && reste < 1440 ? stadeSelon(reste) : 'm' };
}

/* ---------- écriture d'une combinaison ---------- */
const favoris = () => new Set([...c.chevaux].sort((a, b) => a.pmu - b.pmu).slice(0, 7).map(h => h.num)); let fav = new Set();
const num = i => c.chevaux[i].num, tapis = (i, s = '') => `<div class="cloth ${s}${fav.has(num(i)) ? '' : ' o'}" title="${esc(c.chevaux[i].nom || '')}">${num(i)}</div>`, X = '<div class="cloth x">X</div>';
const indice = n => c.chevaux.findIndex(h => h.num === n), rangee = L => `<div class="nums">${L.map(n => tapis(indice(n))).join('')}</div>`;
function decrire(b) { // { titre, html, texte }
  const T = c.course.type, m = c.m, q = b.Ms.length, K = enNumeros(c, b), s = n => n > 1 ? 's' : '', listeX = l => l.map(num).join(', ');
  if (b.genre === 'gagnant' || b.genre === 'place') return { titre: b.genre === 'gagnant' ? 'Couplé gagnant' : 'Couplé placé', html: `<div class="paires">${K.map(rangee).join('')}</div>`, texte: K.map(p => p.join('-')).join(', ') };
  if (b.genre === 'tickets') return { titre: `${q} ticket${s(q)} ${T}`, html: `<div class="lignes">${K.map(rangee).join('')}</div>`, texte: K.map(p => p.join('-')).join(', ') };
  if (b.genre === 'combinaison') return { titre: `Combinaison simple ${T} de ${b.X.length} chevaux`, html: `<div class="nums">${b.X.map(i => tapis(i)).join('')}</div>`, texte: `${listeX(b.X)} (${q} combinaisons)` };
  if (b.genre === 'champ2') { const o = K[0].slice(0, m - 2); return { titre: `Champ réduit ${T}, ${m - 2} base${s(m - 2)} + 2X`, html: `<div class="nums">${o.map(n => tapis(indice(n))).join('')}${X}${X}<span class="fin">X parmi <b>${listeX(b.X)}</b></span></div>`, texte: `${o.join('-')}-X-X, X parmi ${listeX(b.X)}` }; }
  const o = K[0].slice(0, m - 1), tot = b.genre === 'total'; return { titre: `${tot ? 'Champ total' : 'Champ réduit'} ${T}, ${m - 1} bases + 1X`, html: `<div class="nums">${o.map(n => tapis(indice(n))).join('')}${X}<span class="fin">${tot ? 'X = <b>tous les autres</b>' : `X = <b>${listeX(b.X)}</b>`}</span></div>`, texte: `${o.join('-')}-X, X = ${tot ? 'tous les autres' : listeX(b.X)}` };
}

/* ---------- blocs de la page ---------- */
function entete() {
  const co = jour ? jour.course : null; if (!co) return; $('titre').textContent = `${co.type}, ${co.nom}`;
  const j = Math.round((Date.parse(co.date) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5), quand = !co.date ? '' : j === 0 ? 'Aujourd\'hui' : j === 1 ? 'Demain' : `Le ${co.date.split('-').reverse().slice(0, 2).join('/')}`;
  $('resume').textContent = [quand, co.hippodrome, co.distance ? nf(co.distance) + ' m' : '', { trot: 'trot', plat: 'plat', obstacle: 'obstacle' }[co.disc], c ? `${c.n} partants` : '', co.cagO || co.cagD ? `cagnotte de ${nf(((co.cagO || 0) + (co.cagD || 0)) / 1e6)} millions F` : ''].filter(Boolean).join(', '); temps();
}
function temps() {
  if (!jour) return; const r = arret() - Date.now(), min = Math.round(r / 6e4), h = Math.floor(min / 60), d = new Date(jour.releve), hh = x => `${String(x.getUTCHours()).padStart(2, '0')} h ${String(x.getUTCMinutes()).padStart(2, '0')}`;
  const passee = jour.course.date < new Date().toISOString().slice(0, 10);
  const silence = etat && !manuel && (r > 0 || passee) ? Math.round((Date.now() - Date.parse(etat.passage)) / 6e4) : 0; // minutes depuis le dernier passage du robot, qui repasse au moins toutes les 34 minutes
  $('horloge').innerHTML = passee && !jour.arrivee ? `<b>Course du ${jour.course.date.split('-').reverse().join('/')}</b>` : r > 0 ? min < 2880 ? `Arrêt des jeux dans <b>${h ? h + ' h ' + String(min % 60).padStart(2, '0') : min + ' min'}</b>` : '' : jour.arrivee ? `Arrivée : <b>${esc(jour.arrivee.join(' - '))}</b>` : '<b>Jeux arrêtés pour cette course</b>';
  $('fraicheur').textContent = manuel ? 'Cotes saisies par toi' : passee ? 'La course du jour paraîtra au prochain passage du robot' : (jour.course.origine === 'journal' ? 'Cotes du journal, en attendant celles du PMU' : `Cotes de ${hh(d)}`) + (r > 45 * 6e4 ? ', provisoires : reviens 15 minutes avant l\'arrêt' : '') + (jour.course.typeSur === false ? '. Pari déduit du jour, à vérifier dans le journal' : '')
    + (silence > 75 ? `. Attention : le robot n'est pas passé depuis ${silence < 120 ? silence + ' minutes' : Math.floor(silence / 60) + ' heures'}${passee ? '' : ', vérifie les cotes et saisis-les plus bas'}` : '');
}
// La course est-elle facile ou difficile ? Même calcul chaque jour : la chance de toucher un gain avec 1 500 F. Seuils et résultats réels : 346 courses de 2026.
const DIFFICULTE = [[.33, 'Course difficile', 33], [.47, 'Course moyenne', 37], [2, 'Course favorable', 56]], MOYENNE = 40;
const pertes = x => [[4, 5], [3, 4], [2, 3], [3, 5], [1, 2], [2, 5], [1, 3]].reduce((a, b) => Math.abs(b[0] / b[1] - x) < Math.abs(a[0] / a[1] - x) ? b : a);
function difficulte() {
  const p = proposer(c, 1500, 'souvent'), e = $('difficulte'); e.hidden = !p; if (!p) return; const x = p.choix.pGain, [, nom, touche] = DIFFICULTE.find(d => x < d[0]), [a, b] = pertes(1 - x);
  e.innerHTML = `<b>${nom}.</b> Avec 1 500\u00a0F, ${pc(x)} de chances de toucher un gain, même petit. La moyenne de 2026 est de ${MOYENNE}\u00a0%. Attends-toi à perdre environ ${a} fois sur ${b}. `
    + (touche === 33 ? 'Mise peu, ou garde ton argent pour une autre course.' : touche === 56 ? 'On gagne plus souvent un jour comme celui-ci, mais moins gros : à la longue, on perd autant.' : '');
}
const budget = () => Math.min(MAXI, Math.floor(+$('montant').value || 0)), but = () => document.querySelector('[name=but]:checked').value;
function carte(e, p) { // e : { blocs, mise, pGain, pMise, median, retour, reste } ; p : la recherche d'où vient la proposition, ou null si la ligne est choisie à la main
  const L = e.blocs.map(b => ({ ...decrire(b), prix: b.prix })), perte = e.mise - e.retour;
  $('bon').innerHTML = `<div class="haut"><h2>${nf(e.mise)}\u00a0F à jouer</h2><button type="button" id="copier">Copier</button></div>${L.map(l => `<div class="bloc"><div class="tt"><span>${l.titre}</span><span>${nf(l.prix)}\u00a0F</span></div>${l.html}</div>`).join('')}
<div class="keys"><div><b>${pc(e.pGain)}</b><span>chance d'un gain</span></div><div><b>${pc(e.pMise)}</b><span>chance de récupérer la mise</span></div><div><b>${F(e.median)}</b><span>gain habituel quand ça touche</span></div></div>
<p class="avis">${perte > 0 ? `En moyenne, il revient ${F(e.retour)} sur ${nf(e.mise)}\u00a0F : <b>${F(perte)} de perte</b>.` : `Sur le papier, il revient ${F(e.retour)} en moyenne. <b>Ne t'y fie pas :</b> sur les 346 courses de 2026, aucun des jeux testés n'a rendu sa mise, et ${pc(1 - e.pMise)} du temps tu perds de l'argent.`}${p && p.but === 'gros' ? ` ${pc(e.pGros)} de chances de toucher ${F(p.gros)} ou plus.` : ''}${p && e.reste >= 500 ? ` <b>Garde les ${nf(e.reste)}\u00a0F qui restent :</b> les ajouter n'améliore pas ce but.` : ''}</p>${p ? '' : '<p style="margin-top:12px"><button type="button" class="lien" id="revenir">Revenir à la proposition du site</button></p>'}`;
  dernier = `${c.course.nom || ''} ${(c.course.date || '').split('-').reverse().join('/')}, ${nf(e.mise)} F\n` + L.map(l => `${l.titre} (${nf(l.prix)} F) : ${l.texte}`).join('\n'); $('copier').onclick = copier; if (!p) $('revenir').onclick = bon;
}
function bon() {
  const B = budget(), prix = Math.min(c.R.prix, REG.couple.prix); $('aideMontant').textContent = +$('montant').value > MAXI ? `Limité à ${nf(MAXI)} F : au-delà, miser plus n'améliore plus rien.` : '';
  $('titreJeux').textContent = B >= prix ? `${nf(B)}\u00a0F, jeu par jeu` : 'Ta mise, jeu par jeu';
  if (B < prix) { $('bon').innerHTML = `<p>La plus petite mise du jour est de ${prix} F.</p>`; $('autres').innerHTML = $('parJeu').innerHTML = ''; return; }
  const p = proposer(c, B, but()); carte(p.choix, p);
  $('autres').innerHTML = p.autres.map(a => { const d = a.blocs.map(decrire); return `<details><summary><span><b>${d.map(x => x.titre).join(' et ')}</b>, ${nf(a.mise)}\u00a0F : ${pc(a.pGain)} de chances d'un gain, ${pc(a.pMise)} de récupérer la mise</span></summary><p>${d.map(x => `${x.titre} : ${esc(x.texte)}`).join('<br>')}</p></details>`; }).join('');
  const J = parJeu(c, B, but()); $('parJeu').innerHTML = `<table><thead><tr><th scope="col">Jeu</th><th scope="col">Prix</th><th scope="col">Un gain</th><th scope="col">Récupérer la mise</th><th scope="col">Retour moyen</th><th scope="col"></th></tr></thead><tbody>${J.map((j, k) => j.bloc ? `<tr><td><b>${JEUX[j.genre]}</b><span>${esc(decrire(j.bloc).texte)}</span></td><td data-l="Prix">${nf(j.bloc.prix)}\u00a0F</td><td data-l="Un gain">${pc(j.pGain)}</td><td data-l="Récupérer">${pc(j.pMise)}</td><td data-l="Retour">${pc(j.retour / j.mise)}</td><td><button type="button" data-k="${k}">Choisir</button></td></tr>` : `<tr class="trop"><td><b>${JEUX[j.genre]}</b><span>À partir de ${nf(j.mini)}\u00a0F</span></td><td data-l="Prix"></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>`;
  $('parJeu').querySelectorAll('button').forEach(b => b.onclick = () => { const j = J[b.dataset.k]; carte({ ...j, blocs: [j.bloc], reste: 0 }, null); $('bon').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
}
async function copier(ev) { const o = ev.target; try { await navigator.clipboard.writeText(dernier); o.textContent = 'Copié'; } catch (x) { o.textContent = 'Copie refusée'; } setTimeout(() => o.textContent = 'Copier', 1800); }
const AIDE = { gagnant: 'Trouver les deux premiers, dans n\'importe quel ordre. 500 F la combinaison.', place: 'Trouver deux des trois premiers. 500 F la combinaison.', tickets: 'Une seule combinaison par ticket, écrite dans l\'ordre conseillé.', champ: 'Des bases fixes et un X remplacé tour à tour par chaque cheval choisi.', champ2: 'Deux X : au guichet, chaque paire se paie dans les deux sens. Moins de chances pour le même prix.', total: 'Des bases fixes et un X remplacé par tous les autres partants.', combinaison: 'Toutes les combinaisons possibles entre les chevaux choisis.' };
function jeux() {
  $('onglets').innerHTML = Object.entries(JEUX).map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === onglet}">${t}</button>`).join(''); $('onglets').querySelectorAll('button').forEach(b => b.onclick = () => { onglet = b.dataset.k; jeux(); });
  let B = []; const pr = c.R.prix, P = (genre, z) => z && z.Ms.length ? B.push({ jeu: 'principal', genre, B: z.B, X: z.X, Ms: z.Ms, prix: z.Ms.length * pr }) : 0, nX = c.n - c.m + 1;
  if (onglet === 'gagnant' || onglet === 'place') { const p = onglet === 'gagnant' ? 'pG' : 'pP', ev = onglet === 'gagnant' ? 'evG' : 'evP', mx = Math.max(...c.couples.map(x => x[p])), me = Math.max(...c.couples.map(x => x[ev])); B = [...c.couples].filter(x => x[p] > .012).sort((a, b) => .6 * b[p] / mx + .4 * b[ev] / me - .6 * a[p] / mx - .4 * a[ev] / me).slice(0, 8).map(x => ({ jeu: onglet, genre: onglet, Ms: [x.M], prix: 500 }));
    const o = c.top.map((q, i) => [q, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]); for (const q of [3, 4]) { const h = o.slice(0, q), Ms = []; h.forEach((a, i) => h.slice(i + 1).forEach(b => Ms.push(1 << a | 1 << b))); B.push({ jeu: onglet, genre: onglet, Ms, prix: 500 * Ms.length, groupe: h }); } }
  if (onglet === 'tickets') B = ticketsGloutons(c, 8).map(s => ({ jeu: 'principal', genre: 'tickets', Ms: [s.M], prix: pr }));
  if (onglet === 'champ') for (const t of [3, 4, 5, 6, 8]) if (t < nX) P('champ', champs(c, 1, t)[0]);
  if (onglet === 'champ2') for (const t of [3, 4, 5]) P('champ2', champ2X(c, t));
  if (onglet === 'total') P('total', champs(c, 1, nX)[0]);
  if (onglet === 'combinaison') for (const q of [1, 2, 3]) P('combinaison', combinaison(c, c.m + q));
  $('aideJeu').textContent = AIDE[onglet] + ' Un retour au-dessus de 100 % n\'est pas un bénéfice prouvé.';
  $('jeux').innerHTML = `<table><thead><tr><th scope="col">Combinaison</th><th scope="col">Prix</th><th scope="col">Un gain</th><th scope="col">Récupérer la mise</th><th scope="col">Retour moyen</th></tr></thead><tbody>${B.map(b => { const e = evaluer(c, [b], 1e12, controle(c)), exact = b.jeu === 'principal' ? chance(c, b.Ms) : e.pGain, g = b.groupe, h = g ? `<div class="nums">${g.map(i => tapis(i, 's')).join('')}<span class="fin">les ${b.Ms.length} couplés</span></div>` : decrire(b).html.replace(/class="cloth /g, 'class="cloth s '); return `<tr><td>${h}</td><td>${nf(b.prix)}\u00a0F</td><td>${pc(exact)}</td><td>${pc(e.pGain ? exact * e.pMise / e.pGain : 0)}</td><td>${pc(e.retour / b.prix)}</td></tr>`; }).join('')}</tbody></table>`;
}
function grille() {
  const nch = +$('nch').value, tX = +$('tX').value, K = Math.min(30, Math.max(nch ? 0 : 1, Math.round(+$('nb').value) || 0)), z = champs(c, nch, tX), Ms = z.flatMap(x => x.Ms), G = K ? choisir(c, K, $('style').value, $('regles').checked, Ms) : [], B = [...(G.length ? [{ jeu: 'principal', genre: 'tickets', Ms: G.map(x => x.M), prix: G.length * c.R.prix }] : []), ...z.map(x => ({ jeu: 'principal', genre: 'champ', ...x, prix: x.Ms.length * c.R.prix }))], e = evaluer(c, B, 1e12, controle(c)), tous = B.flatMap(b => b.Ms);
  let av = -1; const H = B.map(b => { if (b.genre === 'tickets') return { t: `${G.length} ticket${G.length > 1 ? 's' : ''}`, h: `<div class="lignes">${G.map(s => `<div class="nums">${s.ordre.map(i => tapis(i)).join('')}<span class="fin">désordre ${un(s.p)}</span></div>`).join('')}</div>` }; const o = ordreBases(c, b.B, b.X, av); av = o.bases[0]; return { t: 'Champ réduit', h: `<div class="nums">${o.bases.map(i => tapis(i)).join('')}${X}<span class="fin">X = <b>${b.X.map(num).join(', ')}</b></span></div>` }; });
  $('grille').innerHTML = H.map((x, k) => `<div class="bloc" style="border-color:var(--line)"><div class="tt"><span>${x.t}</span><span>${nf(B[k].prix)}\u00a0F</span></div>${x.h}</div>`).join('') + `<p style="margin-top:12px"><b>${nf(e.mise)}\u00a0F.</b> ${pc(chance(c, tous))} de chances d'un gain, ${pc(e.pMise)} de récupérer la mise, ${pc(e.retour / e.mise)} de retour moyen sans l'ordre exact.</p>`;
}
function chevaux() {
  $('thTop').textContent = `Dans les ${c.m}`; const mx = Math.max(...c.top), tous = [...c.chevaux.map((h, i) => ({ h, i })), ...c.course.chevaux.filter(h => h.np || !(h.pmu > 1)).map(h => ({ h, i: -1 }))].sort((a, b) => a.h.num - b.h.num);
  $('chevaux').innerHTML = tous.map(({ h, i }) => { if (i < 0) return `<tr><td><span class="no">${h.num}</span><span class="nom">${esc(h.nom)}</span></td><td colspan="4">Non-partant</td></tr>`; const q = c.top[i] < .15 ? 0 : c.top[i] / c.pub[i], g = !q ? 'rare' : q > 1.12 ? 'sous-joué' : q < .88 ? 'surjoué' : 'normal';
    return `<tr${h.fiche ? ' class="f"' : ''}><td><span class="no">${h.num}</span><span class="nom">${esc(h.nom)}</span></td><td>${nf(h.pmu, h.pmu < 10 ? 1 : 0)}</td><td>${nf(h.journal)}</td><td><span class="b" style="width:${80 * c.top[i] / mx}px"></span>${pc(c.top[i])}</td><td class="${g === 'sous-joué' ? 'sous' : g === 'surjoué' ? 'sur' : ''}">${g}</td></tr>${h.fiche ? `<tr class="fiche"><td colspan="5">${esc(h.fiche)}</td></tr>` : ''}`; }).join('');
}
function leBilan() {
  if (!bilan.length) { $('bilan').innerHTML = '<p>Le bilan commence avec la première course suivie par le robot.</p>'; return; }
  const but = { perdre: 'Perdre moins', mise: 'Récupérer', souvent: 'Souvent', gros: 'Gros' }, K = Object.keys(but), tot = k => bilan.reduce((t, x) => { const p = x.plans.find(y => y.but === k); return p ? [t[0] + p.mise, t[1] + p.rendu] : t; }, [0, 0]);
  $('bilan').innerHTML = `<table><thead><tr><th scope="col">Course</th><th scope="col">Arrivée</th>${K.map(k => `<th scope="col">${but[k]}</th>`).join('')}</tr></thead><tbody><tr><td class="nom"><b>Total de ${bilan.length} course${bilan.length > 1 ? 's' : ''}</b></td><td></td>${K.map(k => { const [a, b] = tot(k); return a ? `<td><b class="${b < a ? 'sur' : 'sous'}">${nf(b)} sur ${nf(a)}</b></td>` : '<td></td>'; }).join('')}</tr>${[...bilan].reverse().slice(0, 30).map(x => `<tr><td>${esc(x.date.split('-').reverse().slice(0, 2).join('/'))} ${esc(x.nom)}</td><td>${esc(x.arrivee.join('-'))}</td>${K.map(k => { const p = x.plans.find(y => y.but === k); return `<td>${p ? nf(p.rendu) + (x.source === 'LONAB' ? '' : '*') : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table><p class="hint">En francs, pour 1 500 F au plus par proposition. L'étoile signale un gain estimé, en attendant la feuille officielle de la LONAB.</p>`;
}
function lePasse(p) { // l'année rejouée : mêmes calculs, vrais gains
  if (!p) return; const L = p.lignes.map(x => ({ ...x, r: 100 * x.rendu / x.mise })), chance = L.find(x => x.r - x.sansPlusGros > 20);
  $('passe').innerHTML = `<table><thead><tr><th scope="col">Jeu</th><th scope="col">Misé</th><th scope="col">Rendu</th><th scope="col">Pour 100\u00a0F joués</th></tr></thead><tbody>${L.map((x, i) => `${i === 0 || i === p.propositions ? `<tr><td colspan="4" class="hint">${i ? 'Un seul jeu, 1 800 F au plus par course' : 'Les quatre propositions du site, 1 500 F au plus par course'}</td></tr>` : ''}<tr><td>${esc(x.nom)}</td><td>${nf(x.mise)}\u00a0F</td><td>${nf(x.rendu)}\u00a0F</td><td><b class="${x.r < 100 ? 'sur' : 'sous'}">${nf(x.r)}\u00a0F</b> <span class="hint">± ${nf(x.marge)}</span></td></tr>`).join('')}</tbody></table>${chance ? `<p class="hint">${esc(chance.nom)} : un seul gain exceptionnel fait ce résultat. Sans lui, ${nf(chance.sansPlusGros)}\u00a0F pour 100\u00a0F.</p>` : ''}`;
}
function sources() { const h = x => x ? new Date(x).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' GMT' : ''; $('sources').textContent = etat ? `Dernier passage du robot : ${h(etat.passage)}. ` + etat.sources.map(s => `${s.nom} : ${s.ok ? 'reçu' : 'indisponible'}${s.detail ? ' (' + s.detail + ')' : ''}`).join('. ') + '.' : ''; }

function tout() {
  const a = courseActive(); $('err').textContent = a.err || ''; if (a.err) return; const k = calculer(a.co, a.stade);
  if (!k) { $('bon').innerHTML = '<p>Pas assez de cotes pour calculer. Reviens plus tard ou saisis-les plus bas.</p>'; return; }
  c = k; fav = favoris(); entete(); difficulte(); bon(); chevaux(); setTimeout(() => { jeux(); grille(); }, 20);
}
/* ---------- mémoire de l'appareil et événements ---------- */
const REGL = ['montant', 'nb', 'nch', 'tX', 'style', 'regles'], garder = () => { try { localStorage.setItem(CLE, JSON.stringify({ but: document.querySelector('[name=but]:checked').value, v: REGL.map(i => $(i).type === 'checkbox' ? $(i).checked : $(i).value) })); } catch (e) {} };
try { const s = JSON.parse(localStorage.getItem(CLE) || 'null'); if (s) { REGL.forEach((i, k) => { if (s.v[k] == null) return; if ($(i).type === 'checkbox') $(i).checked = s.v[k]; else $(i).value = s.v[k]; }); const b = $('but-' + s.but); if (b) b.checked = true; } } catch (e) {}
$('puces').innerHTML = PUCES.map(x => `<button type="button" data-v="${x}">${nf(x)}</button>`).join(''); $('puces').querySelectorAll('button').forEach(b => b.onclick = () => { $('montant').value = b.dataset.v; garder(); if (c) bon(); });
const plusTard = (f, ms) => { let t; return () => { clearTimeout(t); t = setTimeout(f, ms); }; }, refaireBon = plusTard(() => c && bon(), 250), refaireGrille = plusTard(() => c && grille(), 200), refaireTout = plusTard(tout, 350);
$('formMise').addEventListener('submit', e => e.preventDefault()); $('formMise').addEventListener('input', () => { garder(); refaireBon(); });
['nb', 'nch', 'tX', 'style', 'regles'].forEach(i => $(i).addEventListener('input', () => { garder(); refaireGrille(); })); ['pmu', 'journal', 'type', 'disc', 'cagO', 'cagD'].forEach(i => $(i).addEventListener('input', () => { manuel = true; refaireTout(); }));
$('versCotes').onclick = () => { $('modifier').open = true; };
$('journal').addEventListener('input', () => { journalSaisi = true; });
$('remettre').onclick = () => { manuel = journalSaisi = false; remplirChamps(); tout(); };
async function charger() {
  const [j, b, e] = await Promise.all([lire('jour', null), lire('bilan', []), lire('etat', null)]); bilan = b; etat = e; leBilan(); sources(); if (!j) { if (!jour) $('bon').innerHTML = '<p>La course du jour n\'est pas encore publiée. Tu peux saisir les cotes toi-même plus bas.</p>'; return; }
  const neuf = !jour || j.genere !== jour.genere; jour = j; if (neuf && !manuel) { remplirChamps(); tout(); } else temps();
}
lire('passe', null).then(lePasse); charger(); setInterval(charger, 4 * 6e4); setInterval(temps, 2e4);
