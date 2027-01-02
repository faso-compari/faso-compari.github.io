// app.js : affichage. Tous les calculs sont dans moteur.js, toutes les données dans data/*.json (écrites par le robot).
import { REG, butConseille, calculer, proposer, parJeu, champs, champ2X, combinaison, choisir, ticketsGloutons, bloc, evaluer, enNumeros, controle, chance, stadeSelon, lireJeu, prixJeu, blocsSaisis, detail, encaisser, rapportsEstimes, bits } from './moteur.js';

const $ = i => document.getElementById(i), esc = s => String(s ?? '').replace(/[&<>"']/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]);
const nf = (x, d = 0) => Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }), F = x => nf(Math.round(x / 100) * 100) + '\u00a0F', pc = x => (x > 0 && x < .0095 ? nf(100 * x, 1) : nf(100 * x)) + '\u00a0%', un = p => p > 0 ? '1 sur ' + nf(Math.max(1, Math.round(1 / p))) : 'jamais';
const JEUX = { tickets: 'Tickets simples', champ: 'Champ réduit', combinaison: 'Combinaison', champ2: 'Champ à 2X', total: 'Champ total', gagnant: 'Couplé gagnant', place: 'Couplé placé' };
const CLE = 'grille-du-jour-2', MAXI = 10000, PUCES = [500, 1000, 1500, 2500, 5000];
let jour = null, bilan = [], etat = null, c = null, manuel = false, onglet = 'tickets', dernier = '', journalSaisi = false, butChoisi = false; // butChoisi : le visiteur a touché à un but, le site ne le change plus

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
  const base = jour && jour.course.chevaux.length === pm.length ? jour.course.chevaux : [], co = { ...(jour ? jour.course : {}), type: $('type').value, disc: $('disc').value, cagO: Math.max(0, +$('cagO').value || 0) * 1e6, cagD: Math.max(0, +$('cagD').value || 0) * 1e6, origine: 'main', journaux: jo.length && (journalSaisi || jour?.course.journaux) ? [jo] : null, chevaux: pm.map((x, i) => ({ ...(base[i] || {}), num: i + 1, pmu: x, prevue: undefined, ref: undefined, web: undefined, argent: undefined, np: !x, journal: jo[i] || x })) };
  const reste = (depart() - Date.now()) / 6e4; return { co, stade: reste > 0 ? stadeSelon(Math.min(reste, 60)) : 'm' };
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
  const x = b.motif.filter(i => i < 0).length, n = m - x, tot = b.genre === 'total', suite = tot ? 'tous les autres' : listeX(b.X), mot = x > 1 ? 'X parmi' : 'X =';
  return { titre: `${tot ? 'Champ total' : 'Champ réduit'} ${T}, ${n} base${s(n)} + ${x}X`, html: `<div class="nums">${b.motif.map(i => i < 0 ? X : tapis(i)).join('')}<span class="fin">${mot} <b>${suite}</b></span></div>`, texte: `${b.motif.map(i => i < 0 ? 'X' : num(i)).join('-')}, ${mot} ${suite}` };
}

/* ---------- blocs de la page ---------- */
function entete() {
  const co = jour ? jour.course : null; if (!co) return; $('titre').textContent = `${co.type}, ${co.nom}`;
  const j = Math.round((Date.parse(co.date) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5), quand = !co.date ? '' : j === 0 ? 'Aujourd\'hui' : j === 1 ? 'Demain' : `Le ${co.date.split('-').reverse().slice(0, 2).join('/')}`, ferie = j > 0 && jour.relache === new Date().toISOString().slice(0, 10);
  $('resume').textContent = (ferie ? 'Pas de course de la LONAB aujourd\'hui. ' : '') + [quand, co.hippodrome, co.distance ? nf(co.distance) + ' m' : '', { trot: 'trot', plat: 'plat', obstacle: 'obstacle' }[co.disc], c ? `${c.n} partants` : '', co.cagO || co.cagD ? `cagnotte de ${nf(((co.cagO || 0) + (co.cagD || 0)) / 1e6)} millions F` : ''].filter(Boolean).join(', '); temps();
}
function temps() {
  if (!jour) return; const r = arret() - Date.now(), min = Math.round(r / 6e4), h = Math.floor(min / 60), d = new Date(jour.releve), hh = x => `${String(x.getUTCHours()).padStart(2, '0')} h ${String(x.getUTCMinutes()).padStart(2, '0')}`;
  const passee = jour.course.date < new Date().toISOString().slice(0, 10);
  const silence = etat && !manuel && (r > 0 || passee) ? Math.round((Date.now() - Date.parse(etat.passage)) / 6e4) : 0; // minutes depuis le dernier passage du robot, qui repasse au moins toutes les 34 minutes
  $('horloge').innerHTML = passee && !jour.arrivee ? `<b>Course du ${jour.course.date.split('-').reverse().join('/')}</b>` : r > 0 ? min < 2880 ? `Arrêt des jeux dans <b>${h ? h + ' h ' + String(min % 60).padStart(2, '0') : min + ' min'}</b>` : '' : jour.arrivee ? `Arrivée : <b>${esc(jour.arrivee.join(' - '))}</b>` : '<b>Jeux arrêtés pour cette course</b>';
  $('fraicheur').textContent = manuel ? 'Cotes saisies par toi' : passee ? 'La course du jour paraîtra au prochain passage du robot' : (jour.course.origine === 'journal' ? 'Cotes prévues avec le journal, en attendant celles du PMU' : `Cotes de ${hh(d)}`) + (jour.course.typeSur === false ? '. Pari déduit du jour, à vérifier dans le journal' : '')
    + (silence > 75 ? `. Attention : le robot n'est pas passé depuis ${silence < 120 ? silence + ' minutes' : Math.floor(silence / 60) + ' heures'}${passee ? '' : ', vérifie les cotes et saisis-les plus bas'}` : ''); moment(r / 6e4);
}
// À quelle heure aller au guichet ? Quatre heures et demie avant l'arrêt, les cotes sont déjà presque celles de la fin (heure ramenée à la demie). min : minutes avant l'arrêt des jeux.
function moment(min) {
  const e = $('moment'), debut = 18e5 * Math.floor((arret() - 162e5) / 18e5), d = new Date(debut), h = `${d.getUTCHours()}\u00a0h${d.getUTCMinutes() ? '\u00a030' : ''}`, j = Math.round((Date.parse(jour.course.date) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5), jourJ = !j; e.hidden = manuel || !(min > 0) || min > 2880; if (e.hidden) return;
  e.innerHTML = Date.now() < debut ? `<b>Le bon moment pour jouer\u00a0: ${jourJ ? '' : j === 1 ? 'demain ' : `le ${jour.course.date.split('-').reverse().slice(0, 2).join('/')} `}à partir de ${h}.</b> Si tu ne peux venir que maintenant, joue quand même\u00a0: tes chances baissent un peu, pas plus.`
    : min > 60 ? '<b>C\'est le bon moment pour jouer.</b> Attendre la fin n\'apporte presque rien, et les guichets se remplissent.'
      : '<b>Pas encore joué\u00a0? Vas-y maintenant.</b> Les cotes ne changent presque plus, et les guichets sont pleins à la fin.';
}
// La course est-elle facile ou difficile ? Même calcul chaque jour : la chance de toucher un gain avec 1 500 F, au jeu choisi. Seuils (tiers de l'année) : 346 courses de 2026.
const NIVEAUX = { principal: { seuils: [.107, .209], moyenne: 15, quoi: 'de tickets ou de champ' }, couples: { seuils: [.356, .457], moyenne: 38, quoi: 'de couplés' } };
// Bon jour pour le désordre : au moins 1 chance sur 10 avec 1 500 F. En 2026, 98 courses sur 346 : 28 % des mises de l'année, 56 % des désordres trouvés.
const BONJOUR = .1; let memo = { c: null, m: new Map() };
const proposition = (b, g, j) => { if (memo.c !== c) memo = { c, m: new Map() }; const k = `${b}|${g}|${j}`; if (!memo.m.has(k)) memo.m.set(k, proposer(c, b, g, j)); return memo.m.get(k); };
const pertes = x => [[9, 10], [5, 6], [4, 5], [3, 4], [2, 3], [3, 5], [1, 2], [2, 5]].reduce((a, b) => Math.abs(b[0] / b[1] - x) < Math.abs(a[0] / a[1] - x) ? b : a);
function difficulte() {
  const j = jeu() === 'couples' ? 'couples' : 'principal', p = proposition(1500, 'souvent', j), e = $('difficulte'), N = NIVEAUX[j]; e.hidden = !p; if (!p) return; const x = p.choix.pGain, k = N.seuils.filter(s => x >= s).length, [a, b] = pertes(1 - x);
  e.innerHTML = `<b>${['Course difficile', 'Course moyenne', 'Course favorable'][k]}.</b> Avec 1\u00a0500\u00a0F ${N.quoi}, ${pc(x)} de chances de toucher un gain, même petit (moyenne de 2026\u00a0: ${N.moyenne}\u00a0%). Attends-toi à perdre environ ${a} fois sur ${b}. `
    + ['Mise peu, ou garde ton argent pour une autre course.', '', 'Les gains sont plus petits ces jours-là\u00a0: à la longue, on perd autant.'][k];
  if (j === 'couples') return; const d = proposition(1500, 'desordre', 'principal').choix, bien = d.pDes >= BONJOUR;
  e.innerHTML += `<br><b>${bien ? 'Bon jour' : 'Mauvais jour'} pour chercher le désordre${c.m < 5 ? ' ou l\'ordre' : ''}.</b> Désordre\u00a0: 1 chance sur ${nf(arrondi(1 / d.pDes))}. Ordre exact\u00a0: 1 sur\u00a0${nf(arrondi(1 / d.pOrdre))}. ${bien ? 'Deux jours par semaine seulement dépassent 1 chance sur 10.' : 'Un bon jour dépasse 1 chance sur 10\u00a0: presque tous les tiercés du samedi, trois quartés sur dix.'}`;
}
const budget = () => Math.min(MAXI, Math.floor(+$('montant').value || 0)), but = () => document.querySelector('[name=but]:checked').value, jeu = () => document.querySelector('[name=jeu]:checked').value;
const doux = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const arrondi = x => { const d = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return Math.round(x / d) * d; }, gros = x => x >= 1e6 ? `${(x < 1e7 ? Math.round(x / 1e5) / 10 : Math.round(x / 1e6)).toLocaleString('fr-FR')}\u00a0million${x >= 1.95e6 ? 's' : ''}\u00a0F` : `${nf(arrondi(x))}\u00a0F`;
function carte(e, p) { // e : { blocs, mise, pGain, pMise, median, retour, reste } ; p : la recherche d'où vient la proposition, ou null si la ligne est choisie à la main
  const L = e.blocs.map(b => ({ ...decrire(b), prix: b.prix })), perte = e.mise - e.retour;
  $('bon').innerHTML = `<div class="haut"><h2>${nf(e.mise)}\u00a0F à jouer</h2><div class="actions"><button type="button" class="lien" id="garderBon"></button><button type="button" class="lien" id="changer">Modifier</button><button type="button" id="copier">Copier</button></div></div>${L.map(l => `<div class="bloc"><div class="tt"><span>${l.titre}</span><span>${nf(l.prix)}\u00a0F</span></div>${l.html}</div>`).join('')}
<div class="keys"><div><b>${pc(e.pGain)}</b><span>chance d'un gain</span></div><div><b>${pc(e.pMise)}</b><span>chance de récupérer la mise</span></div><div><b>${F(e.median)}</b><span>gain habituel quand ça touche</span></div></div>
${e.pDes ? `<p class="avis"><b>Désordre : 1 chance sur ${nf(Math.round(1 / e.pDes))}.</b>${e.pOrdre ? ` Ordre exact : 1 chance sur ${nf(arrondi(1 / e.pOrdre))}, pour environ ${gros(e.gainOrdre)}.` : ''}</p>` : ''}
${e.pOrdre ? `<p class="avis">Écris les chevaux${e.blocs.some(b => b.motif) ? ' et le X' : ''} dans l'ordre affiché.</p>` : ''}
<p class="avis">${perte > 0 ? `En moyenne, il revient ${F(e.retour)} sur ${nf(e.mise)}\u00a0F${e.pOrdre ? ', sans compter l\'ordre exact' : ''} : <b>${F(perte)} de perte</b>.` : `Sur le papier, il revient ${F(e.retour)} en moyenne. <b>Ne t'y fie pas :</b> sur les 346 courses de 2026, aucun couplé testé n'a rendu sa mise, et ${pc(1 - e.pMise)} du temps tu perds de l'argent.`}${p && p.but === 'gros' ? ` ${pc(e.pGros)} de chances de toucher ${F(p.gros)} ou plus.` : ''}${p && e.reste >= 500 ? ` <b>Garde les ${nf(e.reste)}\u00a0F qui restent :</b> les ajouter n'améliore pas ce but.` : ''}</p>${p ? '' : '<p style="margin-top:12px"><button type="button" class="lien" id="revenir">Revenir à la proposition du site</button></p>'}`;
  dernier = `${c.course.nom || ''} ${(c.course.date || '').split('-').reverse().join('/')}, ${nf(e.mise)} F\n` + L.map(l => `${l.titre} (${nf(l.prix)} F) : ${l.texte}`).join('\n'); $('copier').onclick = copier; carte.texte = e.blocs.map(enTexte).join('\n'); $('garderBon').onclick = () => garderJeu(carte.texte, false); boutonsGarder(); $('changer').onclick = () => { ecrireMien(carte.texte); $('tester').scrollIntoView({ behavior: doux() }); }; if (!p) $('revenir').onclick = bon;
}
// Ce but cherche le désordre au 4+1, l'ordre exact au quarté et au tiercé. Il disparaît quand on ne joue que des couplés.
function butsUtiles() {
  const x = jeu() === 'couples', d = $('choixDesordre'), bon = x ? 'perdre' : butConseille(c), dire = (b, t) => { $('but-' + b).parentNode.querySelector('small').textContent = b === bon ? `Conseillé : ${t[0].toLowerCase()}${t.slice(1)}` : t; };
  d.hidden = x; $('nomDesordre').textContent = c.m < 5 ? 'Trouver l\'ordre' : 'Trouver le désordre'; if (!butChoisi || x && but() === 'desordre') $('but-' + bon).checked = true;
  dire('desordre', c.m === 3 ? 'Autant de désordres qu\'avec les autres buts, et deux fois plus d\'ordres exacts.' : c.m === 4 ? 'Deux fois plus d\'ordres exacts, mais ceux des favoris : ils paient bien moins. Autant de désordres.' : 'Tous les bons chevaux sur un même ticket. Plus utile à partir de 3\u00a0000\u00a0F.');
  dire('perdre', 'Presque autant de chances que «\u00a0Toucher souvent\u00a0», avec des chevaux moins joués.');
}
function bon() {
  butsUtiles();
  const B = budget(), prix = Math.min(c.R.prix, REG.couple.prix); $('aideMontant').textContent = +$('montant').value > MAXI ? `Limité à ${nf(MAXI)} F : au-delà, miser plus n'améliore plus rien.` : '';
  $('titreJeux').textContent = B >= prix ? `${nf(B)}\u00a0F, jeu par jeu` : 'Ta mise, jeu par jeu';
  if (B < prix) { $('bon').innerHTML = `<p>La plus petite mise du jour est de ${prix} F.</p>`; $('autres').innerHTML = $('parJeu').innerHTML = ''; return; }
  const p = proposition(B, but(), jeu()); if (!p) { $('bon').innerHTML = `<p>Un couplé coûte ${REG.couple.prix} F : augmente ta mise.</p>`; $('autres').innerHTML = $('parJeu').innerHTML = ''; return; } carte(p.choix, p);
  $('autres').innerHTML = p.autres.map(a => { const d = a.blocs.map(decrire); return `<details><summary><span><b>${d.map(x => x.titre).join(' et ')}</b>, ${nf(a.mise)}\u00a0F : ${pc(a.pGain)} de chances d'un gain, ${pc(a.pMise)} de récupérer la mise</span></summary><p>${d.map(x => `${x.titre} : ${esc(x.texte)}`).join('<br>')}</p></details>`; }).join('');
  const J = parJeu(c, B, but(), jeu()); $('parJeu').innerHTML = `<table><thead><tr><th scope="col">Jeu</th><th scope="col">Prix</th><th scope="col">Un gain</th><th scope="col">Récupérer la mise</th><th scope="col">Retour moyen</th><th scope="col"></th></tr></thead><tbody>${J.map((j, k) => j.bloc ? `<tr><td><b>${JEUX[j.genre]}</b><span>${esc(decrire(j.bloc).texte)}</span></td><td data-l="Prix">${nf(j.bloc.prix)}\u00a0F</td><td data-l="Un gain">${pc(j.pGain)}</td><td data-l="Récupérer">${pc(j.pMise)}</td><td data-l="Retour">${pc(j.retour / j.mise)}</td><td><button type="button" data-k="${k}">Choisir</button></td></tr>` : `<tr class="trop"><td><b>${JEUX[j.genre]}</b><span>À partir de ${nf(j.mini)}\u00a0F</span></td><td data-l="Prix"></td><td></td><td></td><td></td><td></td></tr>`).join('')}</tbody></table>`;
  $('parJeu').querySelectorAll('button').forEach(b => b.onclick = () => { const j = J[b.dataset.k]; carte({ ...j, blocs: [j.bloc], reste: 0 }, null); $('bon').scrollIntoView({ block: 'center', behavior: doux() }); });
}
async function copier(ev) { const o = ev.target; try { await navigator.clipboard.writeText(dernier); o.textContent = 'Copié'; } catch (x) { o.textContent = 'Copie refusée'; } setTimeout(() => o.textContent = 'Copier', 1800); }
const AIDE = { gagnant: 'Trouver les deux premiers, dans n\'importe quel ordre. 500 F la combinaison.', place: 'Trouver deux des trois premiers. 500 F la combinaison.', tickets: 'Une seule combinaison par ticket, écrite dans l\'ordre conseillé.', champ: 'Des bases fixes et un X remplacé tour à tour par chaque cheval choisi. Le X s\'écrit à la place affichée.', champ2: 'Deux X : au guichet, chaque paire se paie dans les deux sens. Moins de chances pour le même prix.', total: 'Des bases fixes et un X remplacé par tous les autres partants.', combinaison: 'Toutes les combinaisons possibles entre les chevaux choisis. À prix égal, elle touche moins souvent que des tickets choisis un par un.' };
function jeux() {
  $('onglets').innerHTML = Object.entries(JEUX).map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === onglet}">${t}</button>`).join(''); $('onglets').querySelectorAll('button').forEach(b => b.onclick = () => { onglet = b.dataset.k; jeux(); });
  let B = []; const P = (genre, z) => z && (z.length || z.Ms?.length) ? B.push(bloc(c, genre, z)) : 0, nX = c.n - c.m + 1;
  if (onglet === 'gagnant' || onglet === 'place') { const p = onglet === 'gagnant' ? 'pG' : 'pP', ev = onglet === 'gagnant' ? 'evG' : 'evP', mx = Math.max(...c.couples.map(x => x[p])), me = Math.max(...c.couples.map(x => x[ev])); B = [...c.couples].filter(x => x[p] > .012).sort((a, b) => .6 * b[p] / mx + .4 * b[ev] / me - .6 * a[p] / mx - .4 * a[ev] / me).slice(0, 8).map(x => ({ jeu: onglet, genre: onglet, Ms: [x.M], prix: 500 }));
    const o = c.top.map((q, i) => [q, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]); for (const q of [3, 4]) { const h = o.slice(0, q), Ms = []; h.forEach((a, i) => h.slice(i + 1).forEach(b => Ms.push(1 << a | 1 << b))); B.push({ jeu: onglet, genre: onglet, Ms, prix: 500 * Ms.length, groupe: h }); } }
  if (onglet === 'tickets') for (const s of ticketsGloutons(c, 8)) P('tickets', [s]);
  if (onglet === 'champ') for (const t of [3, 4, 5, 6, 8]) if (t < nX) P('champ', champs(c, 1, t)[0]);
  if (onglet === 'champ2') for (const t of [3, 4, 5]) P('champ2', champ2X(c, t));
  if (onglet === 'total') P('total', champs(c, 1, nX)[0]);
  if (onglet === 'combinaison') for (const q of [1, 2, 3]) P('combinaison', combinaison(c, c.m + q));
  $('aideJeu').textContent = AIDE[onglet] + (onglet === 'gagnant' || onglet === 'place' ? ' Un retour au-dessus de 100 % n\'est pas un bénéfice prouvé.' : onglet === 'combinaison' ? '' : ' Le retour moyen ne compte pas l\'ordre exact.');
  $('jeux').innerHTML = `<table><thead><tr><th scope="col">Combinaison</th><th scope="col">Prix</th><th scope="col">Un gain</th><th scope="col">Récupérer la mise</th><th scope="col">Retour moyen</th></tr></thead><tbody>${B.map(b => { const e = evaluer(c, [b], 1e12, controle(c)), exact = b.jeu === 'principal' ? chance(c, b.Ms) : e.pGain, g = b.groupe, h = g ? `<div class="nums">${g.map(i => tapis(i, 's')).join('')}<span class="fin">les ${b.Ms.length} couplés</span></div>` : decrire(b).html.replace(/class="cloth /g, 'class="cloth s '); return `<tr><td>${h}</td><td>${nf(b.prix)}\u00a0F</td><td>${pc(exact)}</td><td>${pc(e.pGain ? exact * e.pMise / e.pGain : 0)}</td><td>${pc(e.retour / b.prix)}</td></tr>`; }).join('')}</tbody></table>`;
}
function grille() {
  const nch = +$('nch').value, tX = +$('tX').value, K = Math.min(30, Math.max(nch ? 0 : 1, Math.round(+$('nb').value) || 0)), z = champs(c, nch, tX), Ms = z.flatMap(x => x.Ms), G = K ? choisir(c, K, $('style').value, $('regles').checked, Ms) : [], B = [...(G.length ? [{ jeu: 'principal', genre: 'tickets', Ms: G.map(x => x.M), T: G.map(x => x.ordre), prix: G.length * c.R.prix }] : []), ...z.map(x => bloc(c, 'champ', x))], e = evaluer(c, B, 1e12, controle(c)), tous = B.flatMap(b => b.Ms);
  const H = B.map(b => b.genre === 'tickets' ? { t: `${G.length} ticket${G.length > 1 ? 's' : ''}`, h: `<div class="lignes">${G.map(s => `<div class="nums">${s.ordre.map(i => tapis(i)).join('')}<span class="fin">désordre ${un(s.p)}</span></div>`).join('')}</div>` } : { t: 'Champ réduit', h: decrire(b).html });
  $('grille').innerHTML = H.map((x, k) => `<div class="bloc" style="border-color:var(--line)"><div class="tt"><span>${x.t}</span><span>${nf(B[k].prix)}\u00a0F</span></div>${x.h}</div>`).join('') + `<p style="margin-top:12px"><b>${nf(e.mise)}\u00a0F.</b> ${pc(chance(c, tous))} de chances d'un gain, ${pc(e.pMise)} de récupérer la mise, ${pc(e.retour / e.mise)} de retour moyen sans l'ordre exact.</p>`;
}
/* ---------- tester son propre jeu ---------- */
// Le jeu reste sur l'appareil. Quand la course change, il passe dans « passe » : la page dit alors ce qu'il a rendu.
const MIEN = 'mon-jeu'; let mien = { courant: null, passe: null, garde: null, gardePasse: null }; try { mien = { ...mien, ...JSON.parse(localStorage.getItem(MIEN) || '{}') }; } catch (e) {}
const garderMien = () => { try { localStorage.setItem(MIEN, JSON.stringify(mien)); } catch (e) {} };
const enTexte = b => { const K = enNumeros(c, b); return b.genre === 'gagnant' || b.genre === 'place' ? K.map(p => `${b.genre === 'place' ? 'placé' : 'gagnant'} ${p.join(' ')}`).join('\n') : b.motif ? b.motif.map(i => i < 0 ? 'X' : num(i)).join(' ') + (b.genre === 'total' ? '' : ' / ' + b.X.map(num).join(' ')) : b.genre === 'combinaison' ? b.X.map(num).join(' ') : K.map(p => p.join(' ')).join('\n'); };
const ecrireMien = t => { $('monJeu').value = t; $('tousOrdres').checked = false; essayer(); };
// Le jeu gardé : celui que tu as vraiment joué. Il ne bouge plus quand la proposition change, et la page dit ce qu'il a rendu.
function garderJeu(texte, tous) { const co = jour.course; mien.garde = { date: co.date, type: co.type, partants: co.chevaux.filter(h => !h.np).map(h => h.num), texte, tous, heure: Date.now() }; garderMien(); leGarde(); }
function boutonsGarder() { // un seul jeu gardé par course : « Remplacer » prévient quand un autre l'est déjà
  const g = mien.garde, dire = (b, texte, tous) => { if (!b) return; b.hidden = !jour || manuel || !(arret() > Date.now()); const pareil = g && g.texte === texte && g.tous === tous; b.textContent = pareil ? 'Gardé' : g ? 'Remplacer mon jeu gardé' : 'Garder'; b.disabled = !!pareil; };
  dire($('garderBon'), carte.texte, false); dire($('garderSaisi'), $('monJeu').value, $('tousOrdres').checked);
}
function leGarde() {
  const e = $('garde'), co = jour && jour.course; if (!co) return; if (mien.garde && mien.garde.date !== co.date) { mien.gardePasse = mien.garde; mien.garde = null; garderMien(); }
  const jm = d => d.split('-').reverse().slice(0, 2).join('/'), H = [];
  const rendu = (x, arrivee, b) => { const m = REG.type[x.type].m, J = lireJeu(x.texte, m, x.partants, x.tous).jeux, k = b ? null : calculer(co, 'r'), r = b ? b.gains : k && rapportsEstimes(k, arrivee); return r ? `<b>${nf(encaisser(J, arrivee, m, r))}\u00a0F rendus</b> pour ${nf(prixJeu(J, x.type))}\u00a0F joués${b && b.source === 'LONAB' ? '' : ', gain estimé en attendant la LONAB'}` : ''; };
  const g = mien.garde, p = mien.gardePasse, bp = p && bilan.find(x => x.date === p.date && x.gains), bg = g && bilan.find(x => x.date === g.date && x.gains);
  if (bp) H.push(`<p>Ton jeu gardé du ${jm(p.date)}, arrivée ${esc(bp.arrivee.join('-'))} : ${rendu(p, bp.arrivee, bp)}. <button type="button" class="texte" data-k="oublier">Effacer</button></p>`);
  if (g) {
    const m = REG.type[g.type].m, h = new Date(g.heure), J = lireJeu(g.texte, m, g.partants, g.tous).jeux, alertes = [...new Set(lireJeu(g.texte, m, co.chevaux.filter(x => !x.np).map(x => x.num), g.tous, co.chevaux.filter(x => x.np).map(x => x.num)).erreurs)];
    H.push(`<p>Ton jeu gardé à ${h.getUTCHours()}\u00a0h\u00a0${String(h.getUTCMinutes()).padStart(2, '0')} : ${jour.arrivee ? rendu(g, jour.arrivee, bg) : `<b>${nf(prixJeu(J, g.type))}\u00a0F</b>. Il ne bouge plus, même si la proposition change`}. <button type="button" class="texte" data-k="voir">Le revoir</button> <button type="button" class="texte" data-k="enlever">L'enlever</button></p>${jour.arrivee ? '' : alertes.map(a => `<p><b>${esc(a)}</b></p>`).join('')}`);
  }
  e.hidden = !H.length; e.innerHTML = H.join(''); boutonsGarder();
  e.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.k === 'voir') { $('monJeu').value = g.texte; $('tousOrdres').checked = g.tous; essayer(); $('tester').scrollIntoView({ behavior: doux() }); return; } if (b.dataset.k === 'oublier') mien.gardePasse = null; else mien.garde = null; garderMien(); leGarde(); });
}
function preparerCase() { // pavé de numéros, exemples et aide selon le pari du jour
  const m = c.m, T = c.course.type, prix = c.R.prix, H = [...c.chevaux].sort((a, b) => a.num - b.num), f = [...c.chevaux].sort((a, b) => a.pmu - b.pmu).map(h => h.num), ex = { Ticket: f.slice(0, m).join(' '), Combinaison: f.slice(0, m + 1).join(' '), Champ: [...f.slice(0, m - 1), 'X', '/', ...f.slice(m - 1, m + 2)].join(' ') };
  if (jour && !manuel) { const d = jour.course.date; if (mien.courant && mien.courant.date !== d) { mien = { ...mien, courant: null, passe: mien.courant }; $('monJeu').value = ''; garderMien(); } else if (mien.courant && !$('monJeu').value) { $('monJeu').value = mien.courant.texte; $('tousOrdres').checked = mien.courant.tous; } }
  $('pave').innerHTML = H.map(h => `<button type="button" data-t="${h.num}"${fav.has(h.num) ? '' : ' class="o"'} aria-label="${h.num}, ${esc(h.nom)}" title="${esc(h.nom)}">${h.num}</button>`).join('') + '<button type="button" class="x" data-t="X">X</button><button type="button" class="l" data-t="/">/ chevaux du X</button><button type="button" class="l" data-t="ligne">Jeu suivant</button><button type="button" class="l" data-t="retour">Corriger</button><button type="button" class="l" data-t="vider">Tout effacer</button>';
  $('pave').querySelectorAll('button').forEach(b => b.onclick = () => { const z = $('monJeu'), t = b.dataset.t, v = z.value.replace(/ +$/, ''); z.value = t === 'vider' ? '' : t === 'ligne' ? v + (v ? '\n' : '') : t === 'retour' ? v.replace(/(\d+|\D)\s*$/, '').trimEnd() : v + (v && !v.endsWith('\n') ? ' ' : '') + t; essayer(); });
  $('exemples').innerHTML = 'Exemples : ' + Object.keys(ex).map(k => `<button type="button" class="lien" data-k="${k}">${k}</button>`).join(''); $('exemples').querySelectorAll('button').forEach(b => b.onclick = () => ecrireMien(ex[b.dataset.k]));
  $('aideMonJeu').textContent = `${T} à ${prix} F le ticket. ${m} chevaux : un ticket. De ${m + 1} à 12 : une combinaison. Avec un X : un champ, et les chevaux du X s'écrivent après la barre « / ». Sans barre, le X vaut tous les autres. Pour un couplé, écris « gagnant ${f[0]} ${f[1]} » ou « placé ${f[0]} ${f[1]} ».`.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»');
  $('aideOrdres').textContent = `La combinaison complète : ${{ 5: 120, 4: 24, 3: 6 }[m]} fois le prix.`;
  const x = mien.passe, b = x && bilan.find(y => y.date === x.date && y.gains), J = b && lireJeu(x.texte, REG.type[x.type].m, [...x.partants, ...(x.retires || [])], x.tous).jeux; $('jeuPasse').hidden = !(J && J.length);
  if (J && J.length) $('jeuPasse').innerHTML = `Ton jeu du ${x.date.split('-').reverse().slice(0, 2).join('/')} (arrivée ${b.arrivee.join('-')}) : <b>${nf(encaisser(J, b.arrivee, REG.type[x.type].m, b.gains))}\u00a0F rendus</b> pour ${nf(prixJeu(J, x.type))}\u00a0F joués${b.source === 'LONAB' ? '' : ', gain estimé'}.`;
}
function essayer() {
  const texte = $('monJeu').value, tous = $('tousOrdres').checked, m = c.m, T = c.course.type, partants = c.chevaux.map(h => h.num), retires = c.course.chevaux.filter(h => h.np).map(h => h.num), { jeux: J, erreurs } = lireJeu(texte, m, partants, tous, retires), R = $('monResultat');
  if (jour && !manuel) { mien.courant = texte.trim() ? { date: jour.course.date, type: T, partants, retires, texte, tous } : null; garderMien(); }
  const fini = jour && !manuel && jour.arrivee, b = fini && bilan.find(x => x.date === jour.course.date && x.gains), gains = b ? b.gains : fini && rapportsEstimes(c, jour.arrivee), JJ = gains ? lireJeu(texte, m, [...partants, ...retires], tous).jeux : []; // un cheval retiré après l'achat peut encore payer
  const retour = JJ.length ? `<p class="rendu">Arrivée ${esc(jour.arrivee.slice(0, m).join('-'))} : ton jeu a rendu <b>${nf(encaisser(JJ, jour.arrivee, m, gains))}\u00a0F</b> pour ${nf(prixJeu(JJ, T))}\u00a0F joués${b && b.source === 'LONAB' ? '' : ' (gain estimé, en attendant la LONAB)'}.</p>` : '';
  const E = [...new Set(erreurs)].map(e => `<p class="avis"><b>${esc(e)}</b></p>`).join(''); if (!J.length) { R.innerHTML = E + retour || '<p>Ton jeu s\'affichera ici.</p>'; return; }
  const B = blocsSaisis(c, J), d = detail(c, B), s = n => n > 1 ? 's' : '', rien = p => p && p < .0005 ? 'moins de 0,1\u00a0%' : pc(p), cent = x => nf(100 * x.retour / x.mise) + '\u00a0F', sur = p => p >= .095 ? pc(p) : p < 1e-6 ? 'moins d\'1 sur 1 million' : `1 sur ${nf(arrondi(1 / p))}`, somme_ = x => x >= 1e6 ? gros(x) : F(Math.max(100, x));
  const ligne = b => { const n = b.Ms.length; if (b.tous && !b.motif) { let u = 0; b.Ms.forEach(M => u |= M); const h = b.X || bits(u); return { t: `Combinaison complète ${T} de ${h.length} chevaux, ${nf(n)} combinaisons`, h: `<div class="nums">${h.map(i => tapis(i, 's')).join('')}</div>` }; }
    const x = decrire(b), long = b.genre === 'tickets' && n > 8; return { t: x.titre + (b.tous ? ', dans tous les ordres' : '') + (b.genre === 'tickets' || b.jeu !== 'principal' ? '' : `, ${nf(n)} combinaison${s(n)}`), h: long ? '' : x.html.replace(/class="cloth /g, 'class="cloth s ') }; };
  const quoi = { ordre: `Les ${m} premiers, dans l'ordre`, plein: `Les ${m} premiers${d.pOrdre ? ', en désordre' : ' (comptés en désordre)'}`, complet: `Les ${m} premiers : l'ordre et tous les désordres`, bonus: 'Les 4 premiers, sans le cinquième (bonus)', couple: B.length === B.filter(b => b.jeu !== 'principal').length ? 'Au moins un couplé' : 'Un couplé seulement' }, perte = d.mise - d.retour;
  R.innerHTML = `${E}<div class="haut"><h2>${nf(d.mise)}\u00a0F</h2><button type="button" class="lien" id="garderSaisi"></button></div>${retour}${B.map(b => ({ ...ligne(b), prix: b.prix })).map(l => `<div class="bloc"><div class="tt"><span>${l.t}</span><span>${nf(l.prix)}\u00a0F</span></div>${l.h}</div>`).join('')}
<div class="keys"><div><b>${rien(d.pGain).replace('moins de', '&lt;')}</b><span>chance d'un gain</span></div><div><b>${rien(d.pMise).replace('moins de', '&lt;')}</b><span>chance de récupérer la mise</span></div></div>
<table class="cas"><thead><tr><th scope="col">Ce qui peut arriver</th><th scope="col">Chance</th><th scope="col">Tu touches environ</th></tr></thead><tbody>${d.cas.filter(x => x.p > 0).map(x => `<tr><td>${quoi[x.quoi]}</td><td>${sur(x.p)}</td><td>${somme_(x.gain)}</td></tr>`).join('')}<tr><td>Rien</td><td>${pc(1 - d.pGain)}</td><td>0\u00a0F</td></tr></tbody></table>
<p class="avis">En moyenne, il revient ${F(d.retour)} sur ${nf(d.mise)}\u00a0F${d.pOrdre ? ', sans compter l\'ordre exact' : ''}${perte > 0 ? ` : <b>${F(perte)} de perte</b>.` : '. Ce n\'est pas un bénéfice prouvé.'}</p>${d.appui ? `<p class="avis">Ton jeu s'appuie sur le <b style="color:inherit">${num(d.appui.i)}</b> : s'il finit hors des ${m} premiers, il ne te reste que ${pc(d.appui.reste)} de chances.</p>` : ''}<p class="avis" id="compare"></p>`;
  $('garderSaisi').onclick = () => garderJeu($('monJeu').value, $('tousOrdres').checked); boutonsGarder(); clearTimeout(essayer.t); if (B.every(b => b.jeu === 'principal')) essayer.t = setTimeout(() => { const p = proposer(c, d.mise, 'perdre', 'principal')?.choix, e = $('compare'); if (!p || !e) return; const q = p.blocs[0], t = decrire(q).titre.replace(/^./, x => x.toLowerCase()); e.textContent = `${p.mise === d.mise ? 'Au même prix' : `Pour ${nf(p.mise)}\u00a0F`}, le site jouerait ${q.genre === 'tickets' ? t : 'un' + (q.genre === 'combinaison' ? 'e ' : ' ') + t} : ${pc(p.pGain)} de chances d'un gain et ${cent(p)} rendus pour 100\u00a0F, contre ${rien(d.pGain)} et ${cent(d)} pour ton jeu.`; }, 60);
}
function chevaux() {
  $('thTop').textContent = `Dans les ${c.m}`; $('thPmu').textContent = c.course.origine === 'journal' ? 'Cote PMU prévue' : 'Cote PMU'; const web = c.course.chevaux.some(h => h.web > 1), co = v => v > 1 ? nf(v, v < 10 ? 1 : 0) : ''; $('thWeb').hidden = $('deuxCotes').hidden = !web; const mx = Math.max(...c.top), tous = [...c.chevaux.map((h, i) => ({ h, i })), ...c.course.chevaux.filter(h => h.np || !(h.pmu > 1)).map(h => ({ h, i: -1 }))].sort((a, b) => a.h.num - b.h.num);
  $('chevaux').innerHTML = tous.map(({ h, i }) => { if (i < 0) return `<tr><td><span class="no">${h.num}</span><span class="nom">${esc(h.nom)}</span></td><td colspan="${web ? 5 : 4}">Non-partant</td></tr>`; const q = c.top[i] < .15 ? 0 : c.top[i] / c.pub[i], g = !q ? 'rare' : q > 1.12 ? 'sous-joué' : q < .88 ? 'surjoué' : 'normal';
    return `<tr${h.fiche ? ' class="f"' : ''}><td><span class="no">${h.num}</span><span class="nom">${esc(h.nom)}</span></td><td>${co(h.pmu)}</td>${web ? `<td>${co(h.web)}</td>` : ''}<td>${nf(h.journal)}</td><td><span class="b" style="width:${80 * c.top[i] / mx}px"></span>${pc(c.top[i])}</td><td class="${g === 'sous-joué' ? 'sous' : g === 'surjoué' ? 'sur' : ''}">${g}</td></tr>${h.fiche ? `<tr class="fiche"><td colspan="${web ? 6 : 5}">${esc(h.fiche)}</td></tr>` : ''}`; }).join('');
}
function leBilan() { // une colonne par sorte de jeu. Avant le 30/12/2026, le site figeait quatre propositions, presque toutes en couplés.
  if (!bilan.length) { $('bilan').innerHTML = '<p>Le bilan commence avec la première course suivie par le robot.</p>'; return; }
  const K = { tickets: 'Tickets', champ: 'Champ réduit', combinaison: 'Combinaison', couples: 'Couplés' }, C = Object.keys(K), plan = (x, k) => x.plans.find(y => y.but === k) || (k === 'couples' ? x.plans.find(y => y.but === 'perdre') || x.plans.find(y => y.but === 'mise') : null);
  const tot = k => bilan.reduce((t, x) => { const p = plan(x, k); return p ? [t[0] + p.mise, t[1] + p.rendu] : t; }, [0, 0]), reste = bilan.flatMap(x => x.plans.filter(p => !C.some(k => plan(x, k) === p))), som = f => reste.reduce((t, p) => t + p[f], 0);
  $('bilan').innerHTML = `<table><thead><tr><th scope="col">Course</th><th scope="col">Arrivée</th>${C.map(k => `<th scope="col">${K[k]}</th>`).join('')}</tr></thead><tbody><tr><td class="nom"><b>Total de ${bilan.length} course${bilan.length > 1 ? 's' : ''}</b></td><td></td>${C.map(k => { const [a, b] = tot(k); return a ? `<td><b class="${b < a ? 'sur' : 'sous'}">${nf(b)} sur ${nf(a)}</b></td>` : '<td></td>'; }).join('')}</tr>${[...bilan].reverse().slice(0, 30).map(x => `<tr><td>${esc(x.date.split('-').reverse().slice(0, 2).join('/'))} ${esc(x.nom)}</td><td>${esc(x.arrivee.join('-'))}</td>${C.map(k => { const p = plan(x, k); return `<td>${p ? nf(p.rendu) + (x.source === 'LONAB' ? '' : '*') : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table><p class="hint">En francs. L'étoile signale un gain estimé, en attendant la feuille officielle de la LONAB. Une combinaison est comptée en désordre. Depuis le 03/01/2027, les tickets suivis sont ceux du but conseillé ce jour-là.${reste.length ? ` Tickets, champ et combinaison sont suivis depuis le 30/12/2026. Les autres propositions en couplés des 28 et 29/12, abandonnées depuis, ont rendu ${nf(som('rendu'))}\u00a0F pour ${nf(som('mise'))}\u00a0F joués.` : ''}</p>`;
}
function lePasse(p) { // l'année rejouée : mêmes calculs, vrais gains. L'ordre exact est montré à part : un seul change tout un total.
  if (!p?.groupes) return;
  $('passe').innerHTML = `<table><thead><tr><th scope="col">Jeu</th><th scope="col">Courses avec un gain</th><th scope="col">Rendu pour 100\u00a0F</th><th scope="col">Ordres exacts trouvés</th></tr></thead><tbody>${p.groupes.map(g => `<tr><td colspan="4" class="hint">${esc(g.titre)}</td></tr>` + g.lignes.map(l => `<tr><td>${esc(l.nom)}</td><td>${l.touche}\u00a0%</td><td><b class="sur">${nf(100 * l.rendu / l.mise)}\u00a0F</b> <span class="hint">± ${nf(l.marge)}</span></td><td>${l.ordres.map(o => `${nf(o.gain)}\u00a0F`).join(', ')}</td></tr>`).join('')).join('')}</tbody></table>`;
}
function sources() { const h = x => x ? new Date(x).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' GMT' : ''; $('sources').textContent = etat ? `Dernier passage du robot : ${h(etat.passage)}. ` + etat.sources.map(s => `${s.nom} : ${s.ok ? 'reçu' : 'indisponible'}${s.detail ? ' (' + s.detail + ')' : ''}`).join('. ') + '.' : ''; }

function tout() {
  const a = courseActive(); $('err').textContent = a.err || ''; if (a.err) return; const k = calculer(a.co, a.stade);
  if (!k) { $('bon').innerHTML = '<p>Pas assez de cotes pour calculer. Reviens plus tard ou saisis-les plus bas.</p>'; return; }
  c = k; fav = favoris(); entete(); difficulte(); bon(); leGarde(); chevaux(); setTimeout(() => { jeux(); preparerCase(); essayer(); grille(); }, 20);
}
/* ---------- mémoire de l'appareil et événements ---------- */
const REGL = ['montant', 'nb', 'nch', 'tX', 'style', 'regles'], garder = () => { try { localStorage.setItem(CLE, JSON.stringify({ but: but(), choisi: butChoisi, jeu: jeu(), v: REGL.map(i => $(i).type === 'checkbox' ? $(i).checked : $(i).value) })); } catch (e) {} };
try { const s = JSON.parse(localStorage.getItem(CLE) || 'null'); if (s) { REGL.forEach((i, k) => { if (s.v[k] == null) return; if ($(i).type === 'checkbox') $(i).checked = s.v[k]; else $(i).value = s.v[k]; }); butChoisi = s.choisi === true; for (const b of [butChoisi && $('but-' + s.but), $('jeu-' + s.jeu)]) if (b) b.checked = true; } } catch (e) {}
$('puces').innerHTML = PUCES.map(x => `<button type="button" data-v="${x}">${nf(x)}</button>`).join(''); $('puces').querySelectorAll('button').forEach(b => b.onclick = () => { $('montant').value = b.dataset.v; garder(); if (c) bon(); });
const plusTard = (f, ms) => { let t; return () => { clearTimeout(t); t = setTimeout(f, ms); }; }, refaireBon = plusTard(() => c && bon(), 250), refaireGrille = plusTard(() => c && grille(), 200), refaireTout = plusTard(tout, 350);
$('formMise').addEventListener('submit', e => e.preventDefault()); $('formMise').addEventListener('input', e => { if (e.target.name === 'but') butChoisi = true; garder(); if (e.target.name === 'jeu' && c) { onglet = jeu() === 'couples' ? 'gagnant' : 'tickets'; difficulte(); jeux(); } refaireBon(); });
['nb', 'nch', 'tX', 'style', 'regles'].forEach(i => $(i).addEventListener('input', () => { garder(); refaireGrille(); })); ['pmu', 'journal', 'type', 'disc', 'cagO', 'cagD'].forEach(i => $(i).addEventListener('input', () => { manuel = true; refaireTout(); }));
$('versCotes').onclick = () => { $('modifier').open = true; }; const refaireMien = plusTard(() => c && essayer(), 300); ['monJeu', 'tousOrdres'].forEach(i => $(i).addEventListener('input', refaireMien));
$('journal').addEventListener('input', () => { journalSaisi = true; });
$('remettre').onclick = () => { manuel = journalSaisi = false; remplirChamps(); tout(); };
async function charger() {
  const [j, b, e] = await Promise.all([lire('jour', null), lire('bilan', []), lire('etat', null)]); bilan = b; etat = e; leBilan(); sources(); if (!j) { if (!jour) $('bon').innerHTML = '<p>La course du jour n\'est pas encore publiée. Tu peux saisir les cotes toi-même plus bas.</p>'; return; }
  const neuf = !jour || j.genere !== jour.genere; jour = j; if (neuf && !manuel) { remplirChamps(); tout(); } else { temps(); if (c) { preparerCase(); leGarde(); if (jour.arrivee) essayer(); } }
}
lire('passe', null).then(lePasse); charger(); setInterval(charger, 4 * 6e4); setInterval(temps, 2e4);
