// faux.mjs : une fausse journée de courses, inventée, pour vérifier le robot sans toucher au réseau.
const NOMS = ['ALPHA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO', 'FOXTROT', 'GOLF', 'HOTEL', 'INDIA', 'JULIETT', 'KILO', 'LIMA', 'MIKE', 'NOVEMBER', 'OSCAR', 'PAPA'].map(x => x + ' TEST');
export const COTES = [22, 6.1, 15, 48, 9.3, 3.8, 77, 12, 30, 7.4, 110, 18, 5.2, 41, 26, 60], ARRIVEE = [6, 13, 5, 2, 12];
export const JOUR = '2027-01-08', DEPART = Date.parse(JOUR + 'T14:15:00Z');
const cheval = (i, plus = {}) => ({ numPmu: i + 1, nom: NOMS[i], driver: 'D.PILOTE' + String.fromCharCode(65 + i), statut: 'PARTANT', musique: ['1a2a3aDa5a', '0a0a7aDaDa', '2a1a1a4a', ''][i % 4], nombreCourses: 20 + i, nombreVictoires: i % 5, deferre: i % 3 ? '' : 'DEFERRE_ANTERIEURS_POSTERIEURS', ...plus });
const course = (R, C, nom, plus = {}) => ({ numOrdre: C, libelle: nom, heureDepart: DEPART, distance: 2700, discipline: 'ATTELE', nombreDeclaresPartants: 16, statut: 'PROGRAMMEE', paris: [{ codePari: 'SIMPLE_GAGNANT' }], ...plus });
const reunion = (R, lieu, courses) => ({ numOfficiel: R, hippodrome: { libelleCourt: lieu }, pays: { code: 'FRA' }, courses });

const PARIS = { SIMPLE_GAGNANT: 1, SIMPLE_PLACE: 1, COUPLE_GAGNANT: 1, COUPLE_PLACE: 1, DEUX_SUR_QUATRE: 1, MULTI: 4, TIERCE: 3, QUARTE_PLUS: 4, QUINTE_PLUS: 5 };
export const etat = { finie: false, cotes: COTES, np: [], feuille: false, journal: true, page: null, mises: null, panne: false, demain: false, web: null, guichets: true, appels: [] }; // mises : argent des autres paris (null : rien ; 'panne' : refus ; nombre : numéro d'un cheval deux fois plus joué au couplé et au placé). page : liste des journaux de la LONAB, si elle diffère de l'habitude. web : cotes internet (null : cette caisse ne répond rien ; 'panne' : elle refuse). guichets : false si l'autre caisse refuse
export function reponse(url) { // null = 204
  etat.appels.push(url); if (etat.panne) return 503;
  if (url.includes('/citations?')) { if (etat.mises === 'panne') return 503; if (!etat.mises || !url.includes('/08012027/R1/C4/')) return null; return { listeCitations: Object.entries(PARIS).map(([p, n]) => ({ typePari: (url.endsWith('INTERNET') ? 'E_' : '') + p, participants: NOMS.map((_, i) => ({ numPmu: i + 1, statut: etat.np.includes(i + 1) ? 'NON_PARTANT' : 'PARTANT', citations: Array.from({ length: n }, (_, q) => ({ position: q + 1, enjeu: Math.round(1e7 / COTES[i] ** .8 * (/COUPLE|PLACE/.test(p) && etat.mises === i + 1 ? 2 : 1)) })) })) })) }; }
  if (url.endsWith('?specialisation=INTERNET')) { if (etat.web === 'panne') return 503; if (!etat.web || !url.includes('/08012027/R1/C4/')) return null; return { participants: NOMS.map((_, i) => cheval(i, etat.np.includes(i + 1) ? { statut: 'NON_PARTANT' } : { dernierRapportDirect: { rapport: etat.web[i] } })) }; }
  if (url.endsWith('?specialisation=OFFLINE') && !etat.guichets) return 503;
  const u = url.replace('?specialisation=OFFLINE', '').replace(/^https:\/\/(offline|online)\.turfinfo\.api\.pmu\.fr\/rest\/client\/\d+\/programme\//, 'PMU/');
  if (u === 'PMU/08012027') return { programme: { reunions: [reunion(1, 'VINCENNES', [course(1, 1, 'PRIX DU MATIN'), course(1, 4, 'PRIX DES ESSAIS', { conditions: 'Course 4. Départ à l\'autostart. 60.000. - Attelé.', paris: [{ codePari: 'QUINTE_PLUS' }], ...(etat.finie ? { arriveeDefinitive: true, ordreArrivee: ARRIVEE.map(x => [x]) } : {}) })]), reunion(2, 'CAGNES-SUR-MER', [course(2, 4, 'PRIX DE LA PLAGE', { discipline: 'PLAT' })])] } };
  if (u === 'PMU/09012027' && etat.demain) return { programme: { reunions: [reunion(1, 'VINCENNES', [course(1, 3, 'PRIX DU LENDEMAIN', { heureDepart: DEPART + 864e5, paris: [{ codePari: 'QUINTE_PLUS' }] })])] } };
  if (u === 'PMU/09012027/R1/C3/participants') return { participants: NOMS.map((_, i) => cheval(i, { dernierRapportDirect: { rapport: COTES[i] } })) };
  if (u === 'PMU/07012027') return { programme: { reunions: [reunion(1, 'VINCENNES', [course(1, 2, 'PRIX DE LA VEILLE', { arriveeDefinitive: true })])] } };
  if (u === 'PMU/08012027/R1/C4/participants') return { participants: NOMS.map((_, i) => cheval(i, etat.np.includes(i + 1) ? { statut: 'NON_PARTANT' } : { dernierRapportDirect: { rapport: etat.cotes[i] } })) };
  if (u === 'PMU/07012027/R1/C2/participants') return { participants: NOMS.slice(0, 8).map((_, i) => cheval(i, { ordreArrivee: i < 6 ? i + 1 : undefined, dernierRapportDirect: { rapport: 3 + 2 * i } })) };
  if (url === 'https://lonab.bf/programme-pmub' && etat.page) return etat.page;
  if (url === 'https://lonab.bf/programme-pmub') return etat.journal ? '<a href="/sites/default/files/2027-01/JH_PMUB_DU_08-01-2027.pdf">Journal</a>' : '<p>rien</p>';
  if (url === 'https://lonab.bf/resultats-gains-pmub') return etat.feuille ? '<a href="/sites/default/files/2027-01/Res41_08_01_2027.pdf">Gains</a>' : '<p>rien</p>';
  if (/JH_PMUB_DU_08-01-2026\.pdf$/.test(url)) return pdf(JOURNAL); if (/JH_PMUB_DU_08-01-2027\.pdf$/.test(url)) return etat.journal && !etat.page ? pdf(JOURNAL) : null; if (/Res41_08_01_2027\.pdf$/.test(url)) return pdf(FEUILLE); return null;
}
export const fauxFetch = async url => { const r = reponse(String(url)); return r === 503 ? new Response('', { status: 503 }) : r === null ? new Response(null, { status: 204 }) : r instanceof Uint8Array ? new Response(r) : typeof r === 'string' ? new Response(r) : Response.json(r); };

const ligne = L => L.map(x => x + '/1').join(' ');
export const JOURNAL = `Quelques lignes sur les chevaux.                         "4+1" DU VENDREDI 8 JANVIER 2027
Des avis de la presse.                                   PARIS-VINCENNES - PRIX DES ESSAIS - ATTELE
                                                         16 CONCURRENTS - 4ème COURSE - AUTOSTART
                                                         ARRIVEE DU "4+1" DU MERCREDI 6 JANVIER 2027 : 1 - 2 - 3 - 4 - 5 NPO : 0 NP : 0
01 ALPHA TEST   22/1 25/1      ${ligne([24, 8, 16, 40, 11, 5, 55, 14, 28, 9, 70, 19, 7, 36, 25, 45])}
                               ${ligne([21, 7, 14, 44, 10, 4, 60, 12, 30, 8, 75, 17, 6, 38, 27, 50])}
PARIS TURF                     13 - 6 - 2 - 10 - 5 - 8 - 1 - 3 - 12
LE PARISIEN                    6 - 13 - 5 - 2 - 8 - 10 - 12 - 1 - 7
FORME : 6 - 13 - 2 - 8 - 5                FAVORIS : 6 - 13 - 2 - 10 - 5 - 8 - 12
                               SECONDES CHANCES              OUTSIDERS                     GROS OUTSIDERS
                               3 - CHARLIE TEST              9 - INDIA TEST                4 - DELTA TEST
                               1 - ALPHA TEST                15 - OSCAR TEST               7 - GOLF TEST
                 ARRET DES JEUX EST FIXE : 14h 05mn
                                                             14 - NOVEMBER TEST            11 - KILO TEST
HORAIRES         DEPART DE LA COURSE : 14h 15mn`;
export const FEUILLE = `''4+1'' DU VENDREDI          08/01/2027
  ARR : 6 - 13 - 5 - 2 - 12 NPO : 0 NP:00
                   GAINS       NOMBRE GAGNANTS
       ORDRE :     9 000 000                    8
    DESORDRE :        60 000                  900
       BONUS :         3 000                9 000
    MAP "4+1" :                      180 000 000
     GAGNANT :        9 000                2 000
      PLACE A :       2 500                3 600
      PLACE B :       3 000                3 000
      PLACE C :       4 000                2 250
 MAP COUPLES :                       45 000 000`;
// Un PDF d'une page, en police à chasse fixe, pour essayer aussi la lecture par pdftotext
export function pdf(texte) {
  const oct = s => [...s].map(c => c.charCodeAt(0) > 126 || '()\\'.includes(c) ? '\\' + c.charCodeAt(0).toString(8).padStart(3, '0') : c).join('');
  const flux = 'BT /F1 6 Tf 8 TL 20 560 Td\n' + texte.split('\n').map(l => `(${oct(l)}) Tj T*`).join('\n') + '\nET', O = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>', '<</Type/Page/Parent 2 0 R/MediaBox[0 0 900 600]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>', `<</Length ${flux.length}>>\nstream\n${flux}\nendstream`, '<</Type/Font/Subtype/Type1/BaseFont/Courier/Encoding/WinAnsiEncoding>>'];
  let s = '%PDF-1.4\n'; const pos = O.map((o, i) => { const p = s.length; s += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = s.length; s += `xref\n0 6\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`; return new Uint8Array(Buffer.from(s, 'latin1'));
}
