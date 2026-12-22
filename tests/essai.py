"""Essai complet de l'appli : python3 tests/essai.py donnees-suivi.json"""
import functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright
D = pathlib.Path(__file__).resolve().parent.parent
class Muet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Muet, directory=str(D)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'
CONF = "window.CONFIG_FIREBASE={apiKey:'x',authDomain:'x.firebaseapp.com',projectId:'x',appId:'x'};"
js = lambda t: (lambda r: r.fulfill(body=t, content_type='text/javascript'))
n = 0
def ok(quoi, vrai):
    global n; n += 1; print(('ok   ' if vrai else 'RATÉ ') + quoi)
    if not vrai: sys.exit(1)

with sync_playwright() as p:
    b = p.chromium.launch(); erreurs = []
    sys.path.insert(0, str(D / 'outils')); import version; ok('index.html : versions des fichiers à jour (sinon : python3 outils/version.py)', version.page() == (D / 'index.html').read_text(encoding='utf-8'))
    # 1. Sans configuration, puis avec la vraie bibliothèque Firebase
    g = b.new_page(); g.route('**/config.js*', js('window.CONFIG_FIREBASE=null;')); g.goto(URL)
    ok('sans Firebase : message clair', 'pas encore reliée' in g.inner_text('main')); g.close()
    g = b.new_page(); g.on('pageerror', lambda e: erreurs.append(str(e))); g.route('**/config.js*', js(CONF)); g.goto(URL); g.wait_for_selector('#fEntree')
    ok('vraie bibliothèque : écran de connexion', 'Se connecter' in g.inner_text('main'))
    ok('vraie bibliothèque : fonctions présentes', g.evaluate("firebase.firestore.Blob.fromUint8Array(new Uint8Array([1,2])).toUint8Array().length===2 && typeof BASE.nouvelId('demarches')==='string' && typeof firebase.firestore().batch().set==='function'"))
    g.close()

    # 2. Parcours complet avec l'imitation de Firebase
    c = b.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True); g = c.new_page()
    g.on('pageerror', lambda e: erreurs.append(str(e))); g.on('dialog', lambda d: d.accept('Note de test') if d.type == 'prompt' else d.accept())
    g.route('**/config.js*', js(CONF)); g.route('**/lib/firebase-app-compat.js', js((D / 'tests/faux-firebase.js').read_text()))
    g.route('**/lib/firebase-auth-compat.js', js('')); g.route('**/lib/firebase-firestore-compat.js', js(''))
    # La fenêtre « Rien de nouveau » s'affiche à chaque ouverture : on la ferme quand elle gêne un clic.
    g.add_init_script("new MutationObserver(() => { const f = document.querySelector('#fiche[open] #fNouveautes.rien'); if (f && !localStorage.garderRien) f.querySelector('.plein').click(); }).observe(document, { childList: true, subtree: true, attributes: true })")
    att = lambda t, s='body': g.wait_for_function('([t,s])=>{const e=document.querySelector(s);return e&&e.innerText.includes(t)}', arg=[t, s], timeout=5000)
    aller = lambda o: (g.evaluate(f"location.hash='{o}'"), g.wait_for_timeout(80))
    docs = lambda col: {k: json.loads(v) for k, v in g.evaluate('FAUX.docs()').items() if k.startswith(col + '/') and k.count('/') == 1}
    def compte(m, creer=True):
        g.wait_for_selector('#fEntree')
        if creer: g.click('[data-mode=creer]')
        g.fill('[name=mail]', m); g.fill('[name=mdp]', 'motdepasse'); g.click('#fEntree button')
    def sortir(): aller('equipe'); g.click('#sortir'); g.wait_for_selector('#fEntree')

    g.goto(URL); compte('alix@test.fr'); att('Confirmez votre adresse'); ok('compte créé : adresse à confirmer', True)
    g.click('#ok'); att('pas encore confirmée'); ok('sans confirmation : on reste dehors', not docs('membres'))
    g.evaluate("FAUX.confirme('alix@test.fr')"); g.click('#ok'); att('Le suivi est vide')
    ok('créateur reconnu', docs('membres')['membres/alix@test.fr']['role'] == 'createur')
    g.fill('#fNom input', 'Alix'); g.click('#fNom button'); g.wait_for_selector('#fNom', state='detached'); ok('prénom enregistré', True)
    g.set_input_files('#import', sys.argv[1]); att('Import terminé : 76 lignes'); att('1 sur 36'); ok('import : 36 démarches, 23 questions, 12 éléments, 3 rendez-vous, 2 outils',
        [len(docs(x)) for x in ('demarches', 'questions', 'bibliotheque', 'rendezvous', 'brouillons')] == [36, 23, 12, 3, 2])
    t = g.inner_text('#page'); ok('accueil : mêmes chiffres que le Google Sheet', all(x in t for x in ('1 sur 36 démarches faites', 'Aucune en retard', '23 questions ouvertes', 'dont 19 à trancher', '2 idées d’outils', 'Encore 2 à prendre')))
    # Les étapes de la création : 79 cases, cocher, « Pas pour nous », retour à l'accueil
    ok('accueil : les 7 étapes de la création et « Après »', '0 sur 79' in t and g.locator('.piste a.couloir').count() == 8)
    ok('accueil : les étapes sont repliées au départ', not g.evaluate("document.querySelector('#piste').open")); g.click('#piste summary')
    g.click('a.couloir[data-etape=marche]'); att('Les étapes de la création'); ok('étape ouverte depuis l’accueil, onglet Étapes allumé', g.evaluate("document.querySelector('#etape-marche').open && !document.querySelector('#etape-avant').open") and g.inner_text('nav a[aria-current]') == 'Étapes')
    ok('le BMC est un outil de l’étude de marché, avec ses 9 cases', g.locator('#etape-marche [data-rep^=bm]').count() == 9 and 'Outil : le BMC' in g.inner_text('#etape-marche') and not g.query_selector('#etape-bmc'))
    g.click('[data-case=em1]'); att('Coché par Alix'); att('1 sur 12', '#etape-marche summary')
    g.click('[data-case=bm1]'); g.wait_for_timeout(80); ok('une case du BMC se coche mais ne compte pas', '1 sur 12' in g.inner_text('#etape-marche summary') and docs('reglages')['reglages/creation']['c_bm1'] == 'fait')
    g.click('#etape-formalites summary'); g.click('[data-non=fo7]'); att('Mis de côté par Alix'); att('0 sur 10', '#etape-formalites summary')
    cr = docs('reglages')['reglages/creation']; ok('coche et « Pas pour nous » enregistrées', cr['c_em1'] == 'fait' and cr['q_em1'] == 'Alix' and cr['c_fo7'] == 'non' and cr['t_em1'] > 0)
    ok('les étapes restent ouvertes après une coche', g.evaluate("document.querySelector('#etape-marche').open && document.querySelector('#etape-formalites').open"))
    navs = g.locator('nav a').all_inner_texts(); ok('menu : onglet Étapes en 2e, plus d’onglets Démarches ni Questions', navs[1] == 'Étapes' and 'Démarches' not in navs and 'Questions' not in navs)
    # Barre d'onglets : 4 onglets et « Plus »
    g.set_viewport_size({'width': 375, 'height': 700}); g.wait_for_timeout(50)
    ok('375 px : Accueil, Étapes, Outils, Fichiers et Plus, la bulle Messages en haut, rien de coupé ni à faire défiler', g.locator('nav > a').all_inner_texts() == ['Accueil', 'Étapes', 'Outils', 'Fichiers'] and g.is_visible('#bulleMsg') and g.evaluate("document.documentElement.scrollWidth <= 375 && [...document.querySelectorAll('nav > a, #plus')].every(a => a.getBoundingClientRect().right <= 375 && a.scrollWidth <= a.clientWidth)") and not g.is_visible('#menuPlus'))
    g.click('#bulleMsg'); g.wait_for_selector('#page h2:text("Messages")'); ok('la bulle Messages du haut ouvre les messages', g.get_attribute('#bulleMsg', 'aria-current') == 'page' and not g.query_selector('nav > a[aria-current]') and g.evaluate("document.querySelector('#bulleMsg').getBoundingClientRect().right < document.querySelector('#compte').getBoundingClientRect().left"))
    g.click('#plus'); ok('« Plus » s’ouvre : Réunions, Rendez-vous, Clients, Infos et liens, Mes notes', g.get_attribute('#plus', 'aria-expanded') == 'true' and g.get_attribute('#plus', 'aria-controls') == 'menuPlus' and g.locator('#menuPlus a').all_inner_texts() == ['Réunions', 'Rendez-vous', 'Clients', 'Infos et liens', 'Mes notes'])
    g.mouse.click(20, 650); ok('« Plus » se ferme en touchant ailleurs', not g.is_visible('#menuPlus') and g.get_attribute('#plus', 'aria-expanded') == 'false')
    g.focus('#plus'); g.keyboard.press('Enter'); g.keyboard.press('ArrowDown')
    ok('« Plus » au clavier : Entrée ouvre, les flèches descendent', g.evaluate('document.activeElement.dataset.o') == 'rendezvous')
    g.keyboard.press('Escape'); ok('Échap ferme et revient sur « Plus »', not g.is_visible('#menuPlus') and g.evaluate('document.activeElement.id') == 'plus')
    g.keyboard.press('ArrowDown'); g.keyboard.press('ArrowDown'); g.keyboard.press('ArrowDown'); g.keyboard.press('Enter'); g.wait_for_selector('#page h2:text("Clients")')
    ok('page du menu : « Plus » allumé, la page a son titre', 'actif' in g.get_attribute('#plus', 'class') and g.inner_text('#page h2') == 'Clients' and g.get_attribute('#menuPlus a[data-o=clients]', 'aria-current') == 'page' and not g.query_selector('nav > a[aria-current]'))
    for o, h in (('reunions', 'Réunions'), ('rendezvous', 'Rendez-vous'), ('bibliotheque', 'Infos et liens')):
        aller(o); att(h, '#page h2')
    ok('les anciennes adresses marchent toujours', 'actif' in g.get_attribute('#plus', 'class'))
    aller('fichiers'); att('Fichiers', '#page h2'); ok('Fichiers est un onglet de la barre', g.inner_text('nav > a[aria-current]') == 'Fichiers' and 'actif' not in (g.get_attribute('#plus', 'class') or ''))
    rv = [k for k in docs('rendezvous')][0]; avant = docs('rendezvous')[rv]; rid = rv.split('/')[1]
    aller('accueil'); g.evaluate(f"BASE.modifie('rendezvous', '{rid}', {{majPar: 'Basile', majLe: Date.now()}})"); g.wait_for_timeout(150)
    ok('du nouveau dans Rendez-vous : un point sur « Plus » et sur la ligne', g.is_visible('#plus .point') and g.evaluate("!document.querySelector('#menuPlus a[data-o=rendezvous] .point').hidden && document.querySelector('#menuPlus a[data-o=clients] .point').hidden"))
    aller('rendezvous'); g.wait_for_timeout(80); aller('accueil'); g.wait_for_timeout(80)
    ok('une fois la page vue, le point s’en va', not g.is_visible('#plus .point'))
    g.evaluate(f"BASE.modifie('rendezvous', '{rid}', {{majPar: {repr(avant.get('majPar', ''))}, majLe: {avant.get('majLe', 0)}}})"); g.wait_for_timeout(80)
    # Mes notes : chacun les siennes, personne d'autre ne les lit
    perso = lambda: {k: json.loads(v) for k, v in g.evaluate('FAUX.docs()').items() if k.startswith('perso/')}
    aller('notes'); att('Pas encore de note.'); g.fill('#nouvelleNote', 'Idée à creuser seule'); g.click('#fNote .plein'); att('Note ajoutée.')
    np = perso(); ok('note perso : rangée sous mon adresse, « Mes notes » dans Plus', len(np) == 1 and list(np)[0].startswith('perso/alix@test.fr/notes/') and list(np.values())[0]['texte'] == 'Idée à creuser seule' and 'actif' in g.get_attribute('#plus', 'class'))
    g.fill('[data-note]', 'Idée à creuser seule, version 2'); g.press('[data-note]', 'Tab'); g.wait_for_timeout(150)
    ok('note perso : modifiée et enregistrée', list(perso().values())[0]['texte'] == 'Idée à creuser seule, version 2')
    refus = g.evaluate("new Promise(r => { const a = BASE.ecoute('perso/basile@test.fr/notes', () => r('lu'), e => r(e.code)); })")
    ecrit = g.evaluate("BASE.ecris('perso/basile@test.fr/notes', 'x', {texte: 'intrus', le: 1}).then(() => 'écrit', e => e.code)")
    ok('les notes de quelqu’un d’autre : ni lisibles ni modifiables', refus == 'permission-denied' and ecrit == 'permission-denied')
    g.click('[data-ote-note]'); att('Note supprimée.'); att('Pas encore de note.', '#listeNotes'); ok('note perso : supprimée', not perso() and 'Pas encore de note.' in g.inner_text('#listeNotes'))
    g.click('#avis button'); att('Note remise.'); ok('« Annuler » remet la note', len(perso()) == 1)
    g.click('[data-ote-note]'); att('Note supprimée.')
    g.set_viewport_size({'width': 390, 'height': 844}); aller('creation'); att('Les étapes de la création')
    ok('Étapes : liens pour ajouter une démarche, une question, et voir toutes les listes', all(g.query_selector(x) for x in ('.raccourcis [data-ajoute=demarches][data-k=""]', '.raccourcis [data-ajoute=questions][data-k=""]', '#page a[href="#demarches"]', '#page a[href="#questions"]')))
    g.click('#page a[href="#demarches"]'); g.wait_for_selector('#lignes .ligne'); ok('toutes les démarches : liste complète, onglet Étapes allumé, retour aux étapes', g.inner_text('nav a[aria-current]') == 'Étapes' and g.locator('#lignes .ligne').count() == 36 and g.query_selector('a[href="#creation"]'))
    g.click('a[href="#creation"]'); att('Les étapes de la création'); g.click('.raccourcis [data-ajoute=demarches]'); g.wait_for_selector('#fFiche'); g.fill('#fFiche [name=nom]', 'Démarche sans étape'); g.click('#fFiche .fiche-pied .plein'); att('Pas encore rangé dans une étape')
    g.click('#etape-sans summary'); ok('une démarche sans étape reste visible dans l’onglet Étapes', 'Démarche sans étape' in g.inner_text('#etape-sans'))
    dse = next(k for k, v in docs('demarches').items() if v['nom'] == 'Démarche sans étape'); g.evaluate("k=>BASE.supprime('demarches', k.split('/')[1])", dse); g.wait_for_timeout(100)
    aller('accueil'); att('1 sur 78'); ok('accueil : 1 sur 78, étude de marché 1 sur 12', '1 sur 12' in g.inner_text('a.couloir[data-etape=marche]'))
    aller('creation'); att('Les étapes de la création'); g.click('#etape-marche summary') if not g.evaluate("document.querySelector('#etape-marche').open") else None
    g.click('[data-case=em1]'); g.click('[data-case=bm1]'); g.click('#etape-formalites summary') if not g.evaluate("document.querySelector('#etape-formalites').open") else None
    g.click('[data-non=fo7]'); g.wait_for_timeout(80); cr = docs('reglages')['reglages/creation']; ok('décocher et remettre : plus rien de compté', cr['c_em1'] == '' and cr['c_bm1'] == '' and cr['c_fo7'] == '')
    aller('accueil'); att('0 sur 79')
    # Où on en est : la première étape pas finie, ses prochains points, ses questions et démarches
    t = g.inner_text('.avancer'); ok('où on en est : étape 1, sa question, les prochains points', 'Votre prochaine étape\n\nÉtape 1 – Notre idée et nous\n\n0 sur 6' in t and 'Continuer l’étape 1' in t and 'Savons-nous ce que nous vendons' in t and 'Écrire l’idée en quelques lignes' in t and 'Ensuite : 2. L’étude de marché' in t)
    g.evaluate("BASE.modifie('reglages', 'creation', {r_av1: 'Des ateliers pour les entreprises.', r_av4: 'Réponse d’avant'}).then(() => BASE.modifie('demarches', 'dem005', {crea: 'avant'}))"); g.wait_for_timeout(100)
    ok('accueil : la prochaine étape tout en haut, avant les chiffres, le total en petit dessous', g.evaluate("(() => { const a = document.querySelector('#prochaine'), r = document.querySelector('.reperes'), m = [...document.querySelectorAll('#page h2')].find(h => h.textContent === 'Mes démarches'); return !!(a.compareDocumentPosition(r) & 4) && !!(a.compareDocumentPosition(m) & 4) && !a.previousElementSibling; })()") and 'Au total :' in g.inner_text('#piste summary') and g.locator('#prochaine .plein').count() == 1 and g.get_attribute('#prochaine [role=progressbar]', 'aria-valuemax') == '6')
    g.click('#prochaine a.plein'); att('Les étapes de la création'); g.wait_for_timeout(100)
    ok('« Continuer l’étape 1 » : onglet Étapes, étape 1 dépliée et visible en haut', g.evaluate("(() => { const d = document.querySelector('#etape-avant'), r = d.getBoundingClientRect(); return d.open && r.top >= 0 && r.top < 200 && scrollY > 0; })()") and g.inner_text('nav a[aria-current]') == 'Étapes')
    ok('Étapes : une phrase courte, « Comment ça marche ? » fermé, des liens discrets', 'Cochez chaque point quand il est fait.' in g.inner_text('#page') and not g.evaluate("document.querySelector('details.comment').open") and g.locator('.raccourcis .plein, .raccourcis .bouton-clair').count() == 0 and g.locator('.raccourcis .lien').count() == 4 and 'points' in g.inner_text('#etape-avant .etape-nb'))
    aller('accueil')
    t = g.inner_text('.avancer'); ok('où on en est : point déjà répondu à cocher, démarche de l’étape', '1 point a déjà une réponse sans être coché' in t and '1 démarche à finir' in t and docs('demarches')['demarches/dem005']['nom'] in t)
    g.click('.avancer [data-va=demarches]'); g.wait_for_selector('#fFiche'); ok('où on en est : la démarche s’ouvre d’un clic', g.input_value('[name=nom]') == docs('demarches')['demarches/dem005']['nom']); g.click('#fermer')
    g.click('.avancer a[data-etape=avant]'); att('Les étapes de la création'); ok('où on en est : un point mène à son étape ouverte', g.evaluate("document.querySelector('#etape-avant').open"))
    ok('réponse d’un point retiré du guide : gardée en bas de l’étape', 'Réponses à des points retirés du guide' in g.inner_text('#etape-avant') and 'Réponse d’avant' in g.inner_text('#etape-avant'))
    g.evaluate("BASE.modifie('demarches', 'dem006', {crea: 'bmc'})"); g.wait_for_timeout(80); g.click('#etape-marche summary')
    ok('ancienne étape « Le BMC » : la fiche va dans l’étude de marché', g.locator('#etape-marche .lies [data-coche=dem006]').count() == 1)
    g.evaluate("BASE.modifie('reglages', 'creation', {r_av1: '', r_av4: ''}).then(() => BASE.modifie('demarches', 'dem005', {crea: ''})).then(() => BASE.modifie('demarches', 'dem006', {crea: ''}))"); g.wait_for_timeout(80); aller('accueil'); att('0 sur 79')
    # Une question rangée dans une étape : ajoutée depuis l'étape, visible dans l'étape et filtrable dans Questions
    aller('creation'); att('Les étapes de la création'); g.click('#etape-marche summary') if not g.evaluate("document.querySelector('#etape-marche').open") else None
    g.click('#etape-marche [data-ajoute=questions]'); g.wait_for_selector('#fFiche'); ok('nouvelle question : étape déjà cochée', g.is_checked('#fFiche input[name=crea][value=marche]') and not g.is_checked('#fFiche input[name=crea][value=avant]') and not g.query_selector('#fFiche input[name=crea][value=bmc]'))
    g.fill('#fFiche [name=nom]', 'Qui fait les crêpes ?'); g.click('#fFiche .fiche-pied .plein'); att('Qui fait les crêpes ?', '#etape-marche .lies')
    qc = [v for v in docs('questions').values() if v['nom'] == 'Qui fait les crêpes ?']; ok('question enregistrée avec son étape, ouverte', len(qc) == 1 and qc[0]['crea'] == 'marche' and qc[0]['statut'] == 'Ouverte')
    aller('questions'); g.select_option('#fCrea', 'marche'); g.wait_for_timeout(80); ok('filtre par étape : seule la question de l’étude de marché', g.locator('#lignes .ligne').count() == 1 and '2. L’étude de marché' in g.inner_text('#lignes'))
    g.select_option('#fCrea', '-'); g.wait_for_timeout(80); ok('filtre « Général » : les 23 autres', g.locator('#lignes .ligne').count() == 23); g.select_option('#fCrea', '')
    aller('demarches'); g.click('[data-ouvre=dem010]'); g.check('#fFiche input[name=crea][value=statut]', force=True); g.check('#fFiche input[name=crea][value=financement]', force=True); g.click('#fFiche .fiche-pied .plein'); g.wait_for_timeout(80)
    ok('démarche rangée dans deux étapes', docs('demarches')['demarches/dem010']['crea'] == 'financement statut' and '6. Le statut juridique' in g.inner_text('#lignes') and '5. Le financement' in g.inner_text('#lignes'))
    aller('creation'); att('Les étapes de la création'); g.click('#etape-statut summary'); g.click('#etape-financement summary'); ok('la démarche apparaît dans ses deux étapes', g.locator('#etape-statut .lies [data-coche=dem010]').count() == 1 and g.locator('#etape-financement .lies [data-coche=dem010]').count() == 1)
    st0 = docs('demarches')['demarches/dem010']['statut']
    g.click('#etape-statut [data-coche=dem010]'); g.wait_for_timeout(80); ok('et se coche depuis l’étape', docs('demarches')['demarches/dem010']['statut'] == 'Fait')
    # Notre réponse sous chaque case, puis le PDF de l'étape
    aller('creation'); att('Les étapes de la création'); g.click('#etape-marche summary') if not g.evaluate("document.querySelector('#etape-marche').open") else None
    g.fill('[data-rep=bm1]', 'Les familles du quartier.\nEt les écoles.'); g.locator('[data-rep=bm1]').blur(); g.wait_for_timeout(120)
    cr = docs('reglages')['reglages/creation']; ok('réponse enregistrée en quittant la case', cr.get('r_bm1') == 'Les familles du quartier.\nEt les écoles.' and cr.get('w_bm1') == 'Alix')
    g.fill('[data-rep=bm2]', 'Des ateliers'); g.wait_for_timeout(1800); ok('réponse enregistrée toute seule après 1,5 s', docs('reglages')['reglages/creation'].get('r_bm2') == 'Des ateliers')
    g.locator('[data-rep=bm2]').blur(); g.wait_for_timeout(80)
    g.evaluate("window.print = () => { window.imprime = document.body.classList.contains('imprime') && document.getElementById('impression').innerText }"); g.click('[data-pdf=marche]')
    t = g.evaluate('window.imprime') or ''; ok('PDF de l’étape : réponses, question ouverte, démarche', all(x in t for x in ('Notre projet de création', 'Étape 2 – L’étude de marché', 'Outil : le BMC', 'Les familles du quartier.', 'Des ateliers', 'Pas encore de réponse commune.', 'Questions encore ouvertes', 'Qui fait les crêpes ?')) and 'Étape 3 – Le prévisionnel' not in t and 'Case 3 – Les canaux' not in t)
    g.click('#pdfTout'); t = g.evaluate('window.imprime') or ''; ok('PDF complet : les 7 étapes et « Après »', all(e in t for e in ('Étape 1 – Notre idée et nous', 'Étape 7 – Les formalités', 'Après : démarrer l’entreprise')))
    # Ranger d'après un fichier : seule l'étape change
    rg = pathlib.Path(sys.argv[1]).parent / 'rangement-essai.json'
    info1 = sorted(docs('bibliotheque'))[0].split('/')[1]
    rg.write_text(json.dumps({'appli': 'suivi-projet', 'rangement': [{'coll': 'demarches', 'id': 'dem001', 'crea': 'marche bp'}, {'coll': 'questions', 'id': 'inexistante', 'crea': 'bmc'},
        {'coll': 'bibliotheque', 'id': info1, 'crea': 'statut'}, {'coll': 'outils', 'id': 'creneaux', 'crea': 'previsionnel'}, {'coll': 'demarches', 'id': 'dem002', 'crea': 'pasuneetape'}]}), encoding='utf-8')
    av = docs('demarches')['demarches/dem001']; aller('equipe'); g.set_input_files('#import', str(rg)); att('Rangement terminé : 3 éléments rangés')
    ap = docs('demarches')['demarches/dem001']; ok('rangement : étapes posées, rien d’autre de changé', ap['crea'] == 'marche bp' and all(ap.get(k) == av.get(k) for k in av if k != 'crea'))
    ok('rangement : info et outil rangés, étape inconnue refusée', docs('bibliotheque')[f'bibliotheque/{info1}']['crea'] == 'statut' and docs('reglages')['reglages/outils']['e_creneaux'] == 'previsionnel' and not docs('demarches')['demarches/dem002'].get('crea'))
    aller('creation'); att('Les étapes de la création'); g.click('#etape-previsionnel summary'); ok('l’outil apparaît dans son étape', g.locator('#etape-previsionnel .lies a[href="#creneaux"]').count() == 1)
    aller('brouillons'); att('Nos outils'); ok('carte de l’outil : ses étapes', '3. Le prévisionnel' in g.inner_text('#cartesOutils'))
    g.click('[data-etapes=bmc]'); g.wait_for_selector('#fRanger'); ok('BMC rangé dans « 2. L’étude de marché » sans rien faire', g.is_checked('#fRanger input[value=marche]'))
    g.check('#fRanger input[value=bp]', force=True); g.click('#fRanger .plein'); g.wait_for_timeout(80); ok('outil rangé à la main', docs('reglages')['reglages/outils']['e_bmc'] == 'marche bp')
    g.evaluate(f"BASE.modifie('demarches', 'dem001', {{crea: ''}}).then(() => BASE.modifie('bibliotheque', '{info1}', {{crea: ''}}))"); rg.unlink()
    for qid, v in docs('questions').items():
        if v['nom'] == 'Qui fait les crêpes ?': g.evaluate(f"BASE.supprime('questions', '{qid.split('/')[1]}')")
    g.evaluate("([s, m]) => BASE.modifie('demarches', 'dem010', {crea: '', statut: s, majPar: m.majPar, majLe: m.majLe})", [st0, docs('demarches')['demarches/dem010']]); g.wait_for_timeout(80); aller('accueil')

    # mode d'emploi pour installer l'appli
    ok('accueil : proposition d’installer l’appli', g.is_visible('#blocInstaller'))
    g.click('#blocInstaller [data-tuto]'); g.wait_for_selector('.etapes')
    ok('installer : ordinateur choisi d’office, avec le dessin et la flèche', 'Chrome' in g.inner_text('.etapes') and g.locator('.etapes svg').count() == 1 and g.get_attribute('[data-appareil=ordi]', 'aria-pressed') == 'true')
    g.click('[data-appareil=iphone]'); ok('installer : étapes pour iPhone', 'Sur l’écran d’accueil' in g.inner_text('.etapes'))
    g.click('[data-appareil=android]'); ok('installer : étapes pour Android', 'Ajouter à l’écran d’accueil' in g.inner_text('.etapes'))
    g.click('#fiche .fiche-tete button'); g.click('#plusTard'); g.wait_for_selector('#blocInstaller', state='detached')
    aller('equipe'); ok('installer : le mode d’emploi reste dans Équipe', g.locator('#page [data-tuto]').count() == 1); aller('accueil')
    ok('plus tard : l’encadré ne revient pas', not g.query_selector('#blocInstaller'))

    # quelqu'un d'extérieur ne voit rien
    sortir(); compte('inconnu@test.fr'); g.evaluate("FAUX.confirme('inconnu@test.fr')"); g.click('#ok'); att('Pas encore d’invitation'); ok('personne non invitée : refusée', 'membres/inconnu@test.fr' not in docs('membres'))
    g.click('#sortir')

    # invitation
    compte('alix@test.fr', False); att('1 sur 36'); aller('equipe'); g.fill('#fInvite [name=nom]', 'Basile'); g.fill('#fInvite [name=mail]', 'Basile@Test.fr'); g.click('#fInvite button'); att('Basile a maintenant accès')
    m = g.input_value('#texte'); ok('invitation : message avec le lien et l’adresse', URL in m and 'basile@test.fr' in m and 'mailto:basile%40test.fr' in g.get_attribute('#fiche a', 'href')); g.click('#fiche .fiche-tete button')
    sortir(); compte('basile@test.fr'); g.evaluate("FAUX.confirme('basile@test.fr')"); g.click('#ok'); att('1 sur 36'); ok('Basile invité : il entre comme éditeur', True)
    g.wait_for_selector('#fNouveautes'); pn = g.inner_text('#fNouveautes'); ok('première ouverture : la fenêtre montre ce que les autres ont fait cette semaine', 'depuis une semaine' in pn and 'Alix a modifié une démarche à votre nom' in pn); g.click('#fNouveautes .plein')
    aller('equipe'); ok('un éditeur ne peut pas inviter ni retirer', not g.query_selector('#fInvite') and not g.query_selector('[data-retirer]'))

    # modifier, ajouter, cocher, annuler, supprimer
    aller('demarches'); g.click('[data-ouvre=dem010]'); g.fill('[name=remarque]', 'Voir https://exemple.fr/a?b=1&c=2. <b>gras</b>'); g.click('#fFiche .fiche-pied .plein'); att('gras')
    d = docs('demarches')['demarches/dem010']; ok('modification signée, autres champs gardés', d['majPar'] == 'Basile' and d['statut'] == 'En cours' and d['qui'] == next(x['qui'] for x in json.load(open(sys.argv[1], encoding='utf-8'))['onglets']['demarches'] if x['id'] == 'dem010'))
    ok('texte affiché sans être exécuté, lien cliquable', '<b>gras</b>' in g.inner_text('#lignes') and g.query_selector('a[href="https://exemple.fr/a?b=1&c=2"]') is not None)
    # « Qui » : un, deux ou trois prénoms cochés
    g.click('[data-ouvre=dem010]'); ok('qui : les prénoms de l’équipe à cocher', g.locator('#fFiche .puce').count() >= 2)
    coche = lambda n, oui=True: (g.check if oui else g.uncheck)(f'#fFiche input[name=qui][value="{n}"]', force=True)
    [coche(i.get_attribute('value'), False) for i in g.locator('#fFiche input[name=qui]').all()]; coche('Alix'); coche('Basile')
    g.click('#fFiche .fiche-pied .plein'); g.wait_for_timeout(80); q2 = docs('demarches')['demarches/dem010']['qui']
    ok('qui : deux prénoms gardés ensemble', q2 == 'Alix et Basile')
    g.select_option('#fQui', 'Alix'); g.wait_for_timeout(50); vu_a = 'dem010' in g.inner_html('#lignes')
    g.select_option('#fQui', 'Basile'); g.wait_for_timeout(50); ok('qui : la démarche compte pour chacun des deux', vu_a and 'dem010' in g.inner_html('#lignes'))
    g.select_option('#fQui', ''); g.click('[data-ouvre=dem010]'); coche('Alix', False); coche('Basile', False)
    g.click('#fFiche .fiche-pied .plein'); g.wait_for_timeout(80); ok('qui : personne de coché = à décider', docs('demarches')['demarches/dem010']['qui'] == '' and 'À décider' in g.inner_text('[data-ouvre=dem010]'))
    g.click('[data-coche=dem010]'); att('Marquée'); g.wait_for_timeout(50); ok('cocher = Fait', docs('demarches')['demarches/dem010']['statut'] == 'Fait')
    g.click('#avis button'); g.wait_for_timeout(80); ok('annuler remet le statut d’avant', docs('demarches')['demarches/dem010']['statut'] == 'En cours')
    g.click('#ajouter'); g.fill('[name=nom]', 'Tâche test'); g.check('#fFiche input[name=crea][value=financement]', force=True); g.fill('[name=pourLe]', '2020-01-01'); g.click('#fFiche .fiche-pied .plein'); att('5. Le financement', '#lignes')
    ok('ajout rangé dans son étape, retard signalé', 'En retard' in g.inner_text('#lignes') and len(docs('demarches')) == 37 and g.locator('#lignes .groupe', has_text='5. Le financement').locator('.ligne', has_text='Tâche test').count() == 1)
    g.fill('#cherche', 'tache TEST'); ok('recherche sans accents ni majuscules', g.locator('#lignes .ligne').count() == 1)
    g.click('#lignes [data-ouvre]'); g.click('#supprimer'); g.wait_for_timeout(80); ok('suppression', len(docs('demarches')) == 36); g.click('#avis button'); g.wait_for_timeout(80); ok('suppression annulée', len(docs('demarches')) == 37)
    for o, x in (('rendezvous', 'Banque'), ('questions', 'Quel nom ?'), ('bibliotheque', 'Site CCI'), ('brouillons', 'Appli')):
        aller(o); k = len(docs(o)); g.click('#ajouter'); g.fill('[name=nom]', x); g.click('#fFiche .fiche-pied .plein'); att(x, '#lignes'); ok(f'ajout dans {o}', len(docs(o)) == k + 1)
    aller('rendezvous'); ids = [k for k, v in docs('rendezvous').items() if v['nom'] == 'Banque'][0].split('/')[1]; g.click(f'[data-ouvre={ids}]'); g.fill('[name=date]', '2099-03-02'); g.fill('[name=heure]', '14:30'); g.click('#fFiche .fiche-pied .plein'); att('14 h 30'); ok('rendez-vous daté', True)

    # un rendez-vous change de date : ce qui est prévu ce jour-là suit, et « Annuler » remet tout
    avant = docs('rendezvous')['rendezvous/ren001']['date']; nb = lambda d: sum(v['pourLe'] == d for v in docs('demarches').values()); k = nb(avant)
    g.click('[data-ouvre=ren001]'); g.fill('[name=date]', '2098-05-01'); g.click('#fFiche .fiche-pied .plein'); att('Nouvelle date aussi pour')
    ok('date déplacée : les démarches suivent', k > 0 and nb(avant) == 0 and nb('2098-05-01') == k and '1er mai 2098' in docs('reglages')['reglages/app']['echeances'][0])
    g.click('#avis button'); att('Anciennes dates remises'); ok('déplacement annulé', nb(avant) == k and '2098' not in json.dumps(docs('reglages')))

    # réunion : les 4 parties du compte rendu donnent des fiches, vérifiées avant d'être créées
    aller('reunions'); att('Aucune réunion'); avant = {o: len(docs(o)) for o in ('demarches', 'questions', 'rendezvous', 'bibliotheque')}
    g.click('#ajouter'); g.fill('[name=nom]', 'Point de février'); g.fill('[name=date]', '2099-02-02')
    g.fill('[name=synthese]', 'On a parlé du logo.'); g.click('#fermer'); g.click('#ajouter'); ok('compte rendu pas fini : gardé sur l’appareil', g.input_value('[name=synthese]') == 'On a parlé du logo.')
    g.fill('[name=synthese]', 'Le principe retenu\nOn a parlé du logo. Tout le monde est content. Le nom de la société reste à décider. Chacun peut chercher une salle.')
    g.fill('[name=quiFait]', 'Qui\nCe que chacun prépare\nBasile\nPréparer l’affiche. Repérer des imprimeurs\nUn bel effet attendu.\nAlix et Basile à confirmer ensemble\nEnvoyer le <b>devis</b> avant le 10 mars. Alix peut appeler la mairie.\nCarole : relire le contrat')
    g.fill('[name=questions]', 'Combien de places par séance\nBasile : quel tarif')
    g.fill('[name=rdvDate]', '2099-03-12'); g.fill('[name=rdvHeure]', '14:30'); g.check('[name=rdvAConfirmer]')
    g.fill('[name=objectif]', 'Valider l’offre. Basile pourra ensuite faire la maquette.')
    g.click('button[value=trier]'); g.wait_for_selector('#fTri')
    lu = g.evaluate("[...document.querySelectorAll('.tri')].map(b=>['genre','nom','qui','date'].map(k=>k==='qui'?[...b.querySelectorAll('[name=qui]:checked')].map(i=>i.value).join('+'):b.querySelector(`[name=${k}]`).value))")
    attendu = [['questions', 'Le nom de la société reste à décider.', '', None], ['demarches', 'Chercher une salle', 'Alix+Basile', ''],
        ['demarches', 'Préparer l’affiche', 'Basile', '2099-03-12'], ['demarches', 'Repérer des imprimeurs', 'Basile', '2099-03-12'], ['', None, None, None],
        ['demarches', 'Envoyer le <b>devis</b>', 'Alix+Basile', '2099-03-10'], ['demarches', 'Appeler la mairie', 'Alix', '2099-03-12'], ['demarches', 'Relire le contrat', 'Carole', '2099-03-12'],
        ['questions', 'Combien de places par séance', '', None], ['questions', 'Quel tarif', 'Basile', None],
        ['rendezvous', 'L’équipe', 'Alix+Basile', '2099-03-12'], ['demarches', 'Confirmer la date du prochain rendez-vous', 'Alix+Basile', '2099-03-12'], ['demarches', 'Faire la maquette', 'Basile', '']]
    bon = len(lu) == len(attendu) and all(y is None or x == y for a, b2 in zip(lu, attendu) for x, y in zip(a, b2))
    if not bon: print(lu)
    ok('compte rendu trié : qui, quoi, pour quand', bon)
    ok('rien n’est créé avant l’accord', {o: len(docs(o)) for o in avant} == avant)
    g.locator('.tri [name=genre]').nth(3).select_option(''); ok('le bouton compte les fiches gardées', g.inner_text('#creer') == 'Ajouter 11 fiches')
    g.click('#creer'); att('11 fiches ajoutées'); g.wait_for_timeout(80)
    r = next(v for v in docs('rendezvous').values() if v['nom'] == 'L’équipe')
    ok('fiches créées dans les bons onglets', {o: len(docs(o)) - avant[o] for o in avant} == {'demarches': 7, 'questions': 3, 'rendezvous': 1, 'bibliotheque': 0} and r['heure'] == '14:30' and r['statut'] == 'À confirmer' and r['date'] == '2099-03-12')
    ok('les fiches sont reliées à la réunion', '11 fiches créées' in g.inner_text('#listeR'))
    g.click('[data-trier]'); g.wait_for_selector('#fTri'); ok('relancer ne propose pas deux fois la même chose', g.locator('.tri').count() == 2); g.click('#fermer')
    g.evaluate("window.print = () => { window.imprime = document.body.classList.contains('imprime') && document.getElementById('impression').innerText }"); g.click('[data-imprimer]')
    t = g.evaluate('window.imprime') or ''; ok('compte rendu imprimable en 4 parties', all(x in t for x in ('Compte rendu de réunion', '1. Synthèse des échanges', '2. Qui fait quoi', 'Alix et Basile à confirmer ensemble', '3. Questions encore ouvertes', '4. Prochain rendez-vous', 'à confirmer')) and 'Ce que chacun prépare' not in t)
    g.click('[data-reunion]'); g.fill('[name=presents]', 'Alix, Basile'); g.click('button[value=garder]'); att('Présents : Alix, Basile'); ok('réunion modifiée, fiches toujours reliées', '11 fiches créées' in g.inner_text('#listeR'))
    g.click('#ajouter'); g.fill('[name=nom]', 'Courte'); g.fill('[name=quiFait]', 'Alix\nVérifier le budget'); g.click('button[value=trier]'); g.wait_for_selector('#fTri'); g.click('#creer'); att('1 fiche ajoutée'); g.wait_for_timeout(50); g.click('#avis button'); att('Fiches retirées'); g.wait_for_timeout(50); ok('annuler retire les fiches', len(docs('demarches')) == avant['demarches'] + 7)
    # Une réunion rangée par étape : une partie de synthèse par étape cochée, les fiches prennent les étapes
    g.click('#ajouter'); g.fill('[name=nom]', 'Par étapes'); ok('réunion : pas de partie d’étape avant de cocher', g.locator('.syn-etape:not([hidden])').count() == 0)
    g.check('#fReunion input[name=crea][value=marche]', force=True); g.check('#fReunion input[name=crea][value=statut]', force=True)
    ok('réunion : une partie de synthèse par étape cochée', g.locator('.syn-etape:not([hidden])').count() == 2)
    g.fill('[name=syn_marche]', 'Les PME sont la cible. Faut-il viser aussi les mairies ?'); g.fill('[name=quiFait]', 'Alix\nAppeler deux RH')
    g.click('button[value=trier]'); g.wait_for_selector('#fTri')
    ok('tri : la question de l’étude de marché n’a que cette étape', g.locator('.tri', has_text='mairies').locator('input[name=crea]:checked').evaluate_all('l => l.map(i => i.value)') == ['marche'])
    ok('tri : plusieurs étapes abordées, la tâche n’en a aucune d’office', g.locator('.tri', has_text='Appeler deux RH').locator('input[name=crea]:checked').count() == 0)
    g.locator('.tri', has_text='Appeler deux RH').locator('input[name=crea][value=marche]').check(force=True)
    g.click('#creer'); att('fiches ajoutées'); g.wait_for_timeout(80)
    ok('fiches créées dans leurs étapes', any(v.get('crea') == 'marche' and 'mairies' in v['nom'] for v in docs('questions').values()) and any(v.get('crea') == 'marche' and 'RH' in v['nom'] for v in docs('demarches').values()))
    rp = next(v for k, v in docs('reglages').items() if v.get('nom') == 'Par étapes'); ok('réunion : étapes, synthèse par étape et avancement gardés', rp['etapes'] == 'marche statut' and rp['syn_marche'].startswith('Les PME') and len(rp['avancement']) == 8)
    t = g.inner_text('#listeR'); ok('liste : étapes abordées', 'Étapes abordées :' in t and '2. L’étude de marché' in t)
    g.locator('#listeR .ligne', has_text='Par étapes').locator('[data-imprimer]').click(); t = g.evaluate('window.imprime') or ''
    ok('compte rendu : synthèse par étape et avancement', all(x in t for x in ('Étapes abordées : 2. L’étude de marché, 6. Le statut juridique', 'Étape 2 – L’étude de marché', 'Les PME sont la cible.', '5. Où on en est dans la création')))
    g.evaluate("BASE.ecris('reglages', 'reunion-ancienne', {genre: 'reunion', nom: 'Ancienne réunion', date: '2026-12-01', etapes: 'bmc', syn_bmc: 'Synthèse de l’ancienne étape BMC', crees: []})"); g.wait_for_timeout(80)
    aller('creation'); att('Les étapes de la création'); g.click('#etape-marche summary') if not g.evaluate("document.querySelector('#etape-marche').open") else None
    ok('étape : la réunion et ce qu’elle en a dit', 'Par étapes' in g.inner_text('#etape-marche .lies') and 'Les PME sont la cible.' in g.inner_text('#etape-marche .lies'))
    ok('ancienne réunion sur « Le BMC » : dans l’étude de marché, avec sa synthèse', 'Ancienne réunion' in g.inner_text('#etape-marche .lies') and 'Synthèse de l’ancienne étape BMC' in g.inner_text('#etape-marche .lies'))
    g.evaluate("BASE.supprime('reglages', 'reunion-ancienne')"); g.wait_for_timeout(60)
    aller('reunions'); att('Par étapes')
    g.click('#ajouter'); g.fill('[name=nom]', 'Une étape'); g.check('#fReunion input[name=crea][value=statut]', force=True); g.fill('[name=questions]', 'SAS ou SARL ?')
    g.click('button[value=trier]'); g.wait_for_selector('#fTri'); ok('tri : une seule étape abordée, cochée d’office', g.locator('.tri', has_text='SAS ou SARL').locator('input[name=crea]:checked').evaluate_all('l => l.map(i => i.value)') == ['statut'])
    g.click('#fTri #fermer'); g.wait_for_timeout(50)
    # on remet comme avant, pour la suite de l'essai
    g.evaluate("()=>{const e=JSON.parse(localStorage.faux);for(const k in e.docs){const d=JSON.parse(e.docs[k]);if(d.genre==='reunion'||JSON.stringify(d).includes('Vu en réunion')||d.nom==='L’équipe')delete e.docs[k]}localStorage.faux=JSON.stringify(e);FAUX.relance()}"); g.wait_for_timeout(80)

    # BMC : 9 blocs, les mêmes idées que le SONCASE
    aller('brouillons'); att('Votre projet en 9 blocs'); t = g.inner_text('#cartesOutils')
    ok('Outils : une phrase sous chaque outil, l’état reste', all(x in t for x in ('Résumer tout votre projet sur une seule page', 'Trouver les arguments qui donnent envie d’acheter', 'l’appli calcule si votre activité gagne de l’argent', 'Lister ce qu’il faut pour démarrer', 'Comparer les formes d’entreprise pour choisir la vôtre.', 'Créer un tableau que toute l’équipe peut remplir.', 'Votre projet en 9 blocs')))
    aller('planfi'); g.wait_for_selector('.phrase-outil'); ok('la phrase est aussi en haut de l’outil', g.inner_text('.phrase-outil') == 'Lister ce qu’il faut pour démarrer et d’où viendra l’argent.'); aller('brouillons'); att('Votre projet en 9 blocs'); g.click('.carte-bmc'); g.wait_for_selector('.cases-bmc'); ok('BMC : 9 blocs numérotés, onglet Outils allumé', [x[:2] for x in g.locator('.case-idees h3').all_inner_texts()] == [f'{i}.' for i in range(1, 10)] and g.inner_text('nav a[aria-current]') == 'Outils')
    g.fill('[data-ajoute=b1] textarea', '- PME de bureaux\n\n- <i>Ateliers</i>'); g.click('[data-ajoute=b1] button'); att('Ateliers', '[data-bloc=b1]'); ok('plusieurs lignes collées : une idée par ligne', g.locator('[data-bloc=b1] .idee').all_inner_texts() == ['PME de bureaux', '<i>Ateliers</i>'])
    pdf = lambda: (lambda o: (o[:5] == b'%PDF-', o.count(b'/Type /Page\n') or o.count(b'/Type /Page '), b'[0 0 841' in o))(open(dl.value.path(), 'rb').read())
    with g.expect_download() as dl: g.click('#exporterTableau')
    ok('BMC exporté : une page en largeur', pdf()[0] and pdf()[2] and dl.value.suggested_filename.startswith('Business Model Canvas (BMC) ')); g.wait_for_timeout(50)
    g.fill('[data-ajoute=b7] textarea', '\n'.join(f'Une activité assez longue pour prendre de la place, numéro {i}' for i in range(40))); g.click('[data-ajoute=b7] button'); att('numéro 39', '[data-bloc=b7]')
    with g.expect_download() as dl: g.click('#exporterTableau')
    ok('BMC trop long pour une page : exporté en liste, rien de coupé', pdf()[0] and not pdf()[2])
    g.set_viewport_size({'width': 1200, 'height': 800}); g.wait_for_timeout(50); ok('BMC sur ordinateur : disposition de la CCI, sans déborder', g.evaluate('document.documentElement.scrollWidth') <= 1200 and g.locator('.b8').bounding_box()['x'] < g.locator('.b2').bounding_box()['x'] < g.locator('.b1').bounding_box()['x'] and abs(g.locator('.b8').bounding_box()['width'] - g.locator('.b1').bounding_box()['width']) < 2); g.set_viewport_size({'width': 390, 'height': 844})
    aller('brouillons'); ok('carte du BMC à jour', '2 blocs remplis sur 9' in g.inner_text('#cartesOutils'))
    # Les idées du BMC sous les cases du guide : retenues si quelqu'un est d'accord et personne pas d'accord
    aller('bmc'); g.wait_for_selector('.cases-bmc'); g.locator('[data-bloc=b1] li', has_text='PME de bureaux').locator('[data-v=oui]').click(); g.wait_for_timeout(80)
    aller('creation'); att('Les étapes de la création'); g.click('#etape-marche summary') if not g.evaluate("document.querySelector('#etape-marche').open") else None
    t = g.inner_text('#etape-marche li:has([data-rep=bm1]) .depuis-outil'); ok('case 1 : idée retenue et idée en discussion du BMC', t.index('Retenu') < t.index('PME de bureaux') < t.index('En discussion') < t.index('<i>Ateliers</i>') and 'pas encore d’avis' in t)
    ok('case 2 : rien encore dans le BMC', 'Rien encore dans notre BMC' in g.inner_text('#etape-marche li:has([data-rep=bm2])'))
    g.click('[data-reprendre=bm1]'); att('1 idée ajoutée'); ok('idée retenue ajoutée à la réponse, sans effacer', docs('reglages')['reglages/creation']['r_bm1'] == 'Les familles du quartier.\nEt les écoles.\n- PME de bureaux')
    g.click('[data-reprendre=bm1]'); att('déjà dans la réponse'); ok('pas de doublon', docs('reglages')['reglages/creation']['r_bm1'].count('PME de bureaux') == 1)
    aller('questions'); ok('questions rangées par étape de la création', 'Général (sans étape)' in g.inner_text('#lignes') and 'Thème' not in g.inner_text('#lignes'))
    aller('brouillons'); att('Nos outils')

    # tableaux d'idées : SONCASE, puis un tableau créé par un éditeur
    relance = "localStorage.faux=JSON.stringify(e);FAUX.relance()"
    g.click('a[href="#soncase"]'); g.wait_for_selector('.cases'); ok('SONCASE : 7 cases, onglet Outils allumé', g.locator('.case-idees').count() == 7 and g.inner_text('nav a[aria-current]') == 'Outils')
    g.fill('[data-ajoute=s5] textarea', 'Prix <b>connu</b>'); g.press('[data-ajoute=s5] textarea', 'Enter'); att('Prix <b>connu</b>', '[data-bloc=s5]'); ok('idée ajoutée, champ vidé, texte non exécuté', g.input_value('[data-ajoute=s5] textarea') == '')
    g.fill('[data-ajoute=s1] textarea', 'je suis en train')
    g.evaluate("()=>{const e=JSON.parse(localStorage.faux);e.docs['reglages/idee-x']=JSON.stringify({genre:'idee',tableau:'soncase',bloc:'s5',nom:'Idée d’Alix',ordre:1,v_alix_test_fr:true});%s}" % relance); att('Idée d’Alix'); ok('une idée arrive d’ailleurs : ce que j’écris reste', g.input_value('[data-ajoute=s1] textarea') == 'je suis en train')
    g.click('[data-accord=idee-x][data-v=oui]'); att('D’accord 2'); ok('« D’accord » s’ajoute à celui de l’autre', docs('reglages')['reglages/idee-x']['v_alix_test_fr'] and docs('reglages')['reglages/idee-x']['v_basile_test_fr'])
    ok('l’avis garde sa date, pour les nouveautés', docs('reglages')['reglages/idee-x'].get('vt_basile_test_fr', 0) > 0)
    g.click('[data-accord=idee-x][data-v=non]'); att('Pas d’accord 1'); ok('« Pas d’accord » remplace mon « D’accord », pas celui de l’autre', 'D’accord 1' in g.locator('.voix', has=g.locator('[data-accord=idee-x]')).inner_text() and docs('reglages')['reglages/idee-x']['v_basile_test_fr'] == 'non')
    g.click('[data-accord=idee-x][data-v=non]'); g.wait_for_timeout(60); ok('toucher à nouveau retire ma réponse', 'Pas d’accord 1' not in g.inner_text('.cases')); g.click('[data-idee=idee-x]'); g.fill('#fTexte [name=texte]', 'Idée corrigée'); g.click('#fTexte .plein'); att('Idée corrigée'); g.click('[data-idee=idee-x]'); g.click('#supprimer'); g.wait_for_timeout(60); ok('idée supprimée', 'reglages/idee-x' not in docs('reglages')); g.click('#avis button'); att('Idée corrigée', '.cases'); ok('et remise', True)
    with g.expect_download() as dl: g.click('#exporterTableau')
    o = open(dl.value.path(), 'rb').read(); ok('tableau exporté en PDF', o[:5] == b'%PDF-' and len(o) > 2000 and dl.value.suggested_filename.startswith('Arguments de vente (SONCASE) ') and dl.value.suggested_filename.endswith('.pdf'))
    aller('brouillons'); g.click('#nouveauTableau'); g.fill('[name=nom]', 'Choix du nom'); g.select_option('[name=modele]', 'Pour et contre'); g.click('#fTableau .plein'); g.wait_for_selector('.cases'); ok('un éditeur crée son tableau', g.locator('.case-idees h3').all_inner_texts() == ['Pour', 'Contre', 'À vérifier'])
    g.locator('[data-ajoute] textarea').first.fill('Court'); g.keyboard.press('Enter'); att('Court', '.cases')
    g.click('#reglerTableau'); g.locator('[name^=case_]').first.fill(''); g.click('#fTableau .fiche-pied .plein'); att('contient des idées'); g.locator('[name^=case_]').first.fill('Avantages'); g.locator('[name^=case_]').nth(2).fill(''); g.fill('[name=cases]', 'Prix'); g.click('#fTableau .fiche-pied .plein'); att('Avantages')
    ok('cases renommées, retirées, ajoutées, idées gardées', g.locator('.case-idees h3').all_inner_texts() == ['Avantages', 'Contre', 'Prix'] and 'Court' in g.locator('.case-idees').first.inner_text())
    aller('brouillons'); ok('le tableau a sa carte', 'Choix du nom\n1 idée' in g.inner_text('#cartesOutils')); g.click('#cartesOutils a:has-text("Choix du nom")'); g.click('#reglerTableau'); g.click('#supprimer'); att('Tableau supprimé'); g.wait_for_timeout(60); ok('tableau supprimé avec ses idées', not [k for k, v in docs('reglages').items() if v.get('genre') == 'tableau' or v.get('nom') == 'Court']); g.click('#avis button'); att('Choix du nom'); ok('et remis avec ses idées', any(v.get('nom') == 'Court' for v in docs('reglages').values()))
    # supprimer un outil fourni : il quitte la liste, son contenu reste, on peut le remettre
    aller('brouillons'); ok('plus de bouton Supprimer sur les cartes', not g.query_selector('#cartesOutils [data-ote]')); aller('soncase'); g.click('.pied-outil [data-ote=soncase]'); att('Outil supprimé'); g.wait_for_timeout(60); ok('outil supprimé, idées gardées', not g.query_selector('a[href="#soncase"]') and any(v.get('tableau') == 'soncase' for v in docs('reglages').values()))
    g.click('#avis button'); g.wait_for_selector('a[href="#soncase"]'); aller('site'); g.click('.pied-outil [data-ote=site]'); g.wait_for_selector('[data-remet=site]'); ok('outil supprimé : on peut le remettre', not g.query_selector('a[href="#site"]')); g.click('[data-remet=site]'); g.wait_for_selector('a[href="#site"]'); ok('outil remis', not g.query_selector('.remettre'))
    g.click('#cartesOutils a:has-text("Choix du nom")'); g.click('.pied-outil [data-ote]'); att('Tableau supprimé'); g.wait_for_timeout(60); ok('tableau créé par l’équipe : supprimé depuis la liste', 'Choix du nom' not in g.inner_text('#cartesOutils'))
    # outils chiffrés : prévisionnel simple, plan de financement, comparatif des statuts (les calculs sont vérifiés à la main)
    nb = lambda sel: g.inner_text(sel).replace('\u202f', ' ').replace('\xa0', ' ')
    aller('brouillons'); ok('les 3 outils chiffrés ont leur carte, avec « Changer d’étape »', all(x in g.inner_text('#cartesOutils') for x in ('Prévisionnel simple', 'Plan de financement', 'Comparatif des statuts', 'Changer d’étape')))
    aller('prevision'); att('Prévisionnel simple'); g.click('[data-ajoute-l=vente]'); g.wait_for_selector('[data-k=prix]'); g.wait_for_timeout(80)
    ok('nouvelle ligne : le curseur est dedans', g.evaluate("document.activeElement.dataset.k") == 'nom')
    for k, v in (('nom', 'Séance'), ('prix', '150'), ('cout', '60'), ('qte', '8')): g.fill(f'[data-k={k}]', v); g.press(f'[data-k={k}]', 'Tab'); g.wait_for_timeout(80)
    g.evaluate("BASE.fusionne('reglages', 'prevision', {l_f1: {type: 'fixe', ordre: 1}, f_f1_nom: 'Assurance et comptable', f_f1_mois: '125', l_i1: {type: 'invest', ordre: 2}, f_i1_nom: 'Matériel', f_i1_montant: '600'})"); g.wait_for_timeout(150)
    t = nb('.c-bilan'); ok('prévisionnel : ventes, résultat, trésorerie et seuil calculés', all(x in t for x in ('14 400 € de chiffre d’affaires', 'bénéfice de 6 940 €', 'il manque 1 205 €', 'vendre 236 € par mois', '2 « Séance »')))
    ok('prévisionnel : 3 ans, avec la hausse à 0 par défaut', '6 940 €' in nb('.c-table') and 'Rémunérations' not in nb('.c-table'))
    aller('planfi'); att('Plan de financement'); t = nb('.c-bilan'); ok('plan de financement : besoins venus du prévisionnel (achat et trésorerie)', 'Besoins : 1 205 €' in t and 'Il manque 1 205 €' in t)
    g.evaluate("BASE.fusionne('reglages', 'planfi', {genre: 'planfi', l_r1: {type: 'ressource', ordre: 1}, f_r1_genre: 'argent', f_r1_qui: 'Alix', f_r1_montant: '1000', l_r2: {type: 'ressource', ordre: 2}, f_r2_genre: 'pret', f_r2_nom: 'Prêt bancaire', f_r2_montant: '5000', f_r2_taux: '3', f_r2_duree: '36'})"); g.wait_for_timeout(150)
    t = nb('.c-bilan'); ok('plan de financement : mensualité calculée, marge affichée', '145 € par mois pendant 36 mois' in t and '235 € d’intérêts' in t and '4 795 € de plus que les besoins' in t)
    ok('plan de financement : les apports de chacun', 'Alix' in nb('#page') and '100 %' in nb('#page'))
    aller('prevision'); att('Prévisionnel simple'); ok('le prêt compte dans le prévisionnel', 'bénéfice de 6 812 €' in nb('.c-bilan') and 'Intérêts des prêts' in nb('.c-table') and 'elle reste positive' in nb('.c-bilan'))
    aller('statuts'); att('Comparatif des statuts')
    for sel, v in (('v_c3_sas', '+'), ('i_c3', '3'), ('v_c3_sarl', '-'), ('v_c4_sarl', '+')): g.select_option(f'[data-c={sel}]', v); g.wait_for_timeout(80)
    ok('comparatif des statuts : total selon l’importance', 'penche pour la SAS : SAS +3, SARL -1' in nb('.c-bilan') and docs('reglages')['reglages/statuts']['i_c3'] == '3')
    g.click('[data-range-outil]'); g.check('#fRanger input[value=formalites]'); g.locator('#fRanger .fiche-pied button').last.click(); att('Rangé.')
    ok('changer d’étape depuis la page de l’outil', '6. Le statut juridique, 7. Les formalités' in g.inner_text('.range-outil'))
    aller('brouillons'); ok('les cartes résument les outils', all(x in nb('#cartesOutils') for x in ('Année 1 : 14 400 € de ventes', 'Équilibré, avec 4 795 € de marge', 'Penche pour la SAS')))
    # ébauche du site
    aller('site'); g.click('[data-site=accroche]'); g.fill('#fTexte [name=texte]', 'Bouger <i>au travail</i>'); g.click('#fTexte .plein'); att('Bouger <i>au travail</i>', '.s-page'); g.click('[data-site=offre]'); g.fill('#fTexte [name=texte]', 'Un\nDeux'); g.click('#fTexte .plein'); att('Deux', '.s-page'); g.select_option('#couleur', 'bleu'); g.wait_for_timeout(60)
    ok('site : textes, cases et couleur dans l’aperçu', g.locator('.s-cases p').all_inner_texts() == ['Un', 'Deux'] and docs('reglages')['reglages/site']['couleur'] == 'bleu' and '#1d4f91' in g.get_attribute('.s-page', 'style'))
    # essai de créneaux
    aller('creneaux'); ok('créneaux : exemple calculé', all(x in g.inner_text('#page') for x in ('valeurs d’exemple', '9 h 00 à 9 h 40', '10 h 20 à 11 h 00', 'de 8 h 45 à 11 h 00, soit 2 h 15', '36 places')))
    g.click('[data-plus="0"]'); att('1 sur 12'); att('valeurs d’exemple'); g.click('#regler'); g.fill('[name=duree]', '35'); g.fill('[name=pause]', '10'); g.fill('[name=places]', '1'); g.click('#fCreneaux .plein'); att('9 h 45 à 10 h 20'); ok('créneaux : réglages changés, complet', 'Complet' in g.inner_text('#page') and g.locator('[data-plus="0"]').is_disabled() and 'de 8 h 45 à 11 h 05, soit 2 h 20' in g.inner_text('#page'))
    g.evaluate("()=>{const e=JSON.parse(localStorage.faux);for(const k in e.docs)if(k.startsWith('reglages/')&&k!=='reglages/app')delete e.docs[k];%s}" % relance); g.wait_for_timeout(60)

    # fichiers : 2 Mo = 3 morceaux
    contenu = bytes(i * 7 % 256 for i in range(2_000_000)); aller('fichiers')
    g.set_input_files('#choix', {'name': 'essai été.pdf', 'mimeType': 'application/pdf', 'buffer': contenu}); att('essai été.pdf', '#listeF')
    f = list(docs('fichiers').values())[0]; ok('fichier découpé et signé', f['morceaux'] == 3 and f['par'] == 'Basile')
    with g.expect_download() as dl: g.click('[data-prendre]')
    ok('fichier téléchargé identique', open(dl.value.path(), 'rb').read() == contenu and dl.value.suggested_filename == 'essai été.pdf')
    g.set_input_files('#choix', {'name': 'gros.zip', 'mimeType': 'application/zip', 'buffer': b'0' * (10 * 1024 * 1024 + 1)}); att('dépasse 10 Mo'); ok('fichier trop gros refusé avec une solution', len(docs('fichiers')) == 1)
    g.evaluate("""()=>{const t=new DataTransfer();t.items.add(new File(['abc'],'glisse.txt',{type:'text/plain'}));document.querySelector('#depot').dispatchEvent(new DragEvent('drop',{dataTransfer:t,bubbles:true,cancelable:true}))}"""); att('glisse.txt', '#listeF'); ok('fichier glissé', len(docs('fichiers')) == 2)
    g.click('[data-note]'); g.wait_for_selector('#noteTexte'); g.fill('#noteTexte', 'Note de test'); g.click('#noteAjout'); att('Note ajoutée.', '#noteEtat'); g.click('#fVoir #fermer'); att('Note de test', '#listeF'); ok('note sur un fichier, avec le prénom', 'Basile : Note de test' in g.inner_text('#listeF'))
    # voir un fichier dans l'appli, sans le télécharger
    def petit_pdf(pages):
        objs = [b'<< /Type /Catalog /Pages 2 0 R >>', b'<< /Type /Pages /Kids [%s] /Count %d >>' % (b' '.join(b'%d 0 R' % (3 + 2 * i) for i in range(pages)), pages)]
        for i in range(pages):
            flux = b'BT /F1 24 Tf 72 700 Td (Page %d) Tj ET' % (i + 1)
            objs += [b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents %d 0 R /Resources << /Font << /F1 %d 0 R >> >> >>' % (4 + 2 * i, 3 + 2 * pages), b'<< /Length %d >>\nstream\n%s\nendstream' % (len(flux), flux)]
        objs.append(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
        out, pos = b'%PDF-1.4\n', []
        for i, o in enumerate(objs): pos.append(len(out)); out += b'%d 0 obj\n%s\nendobj\n' % (i + 1, o)
        x = len(out); out += b'xref\n0 %d\n0000000000 65535 f \n' % (len(objs) + 1) + b''.join(b'%010d 00000 n \n' % q for q in pos)
        return out + b'trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n' % (len(objs) + 1, x)
    g.set_input_files('#choix', {'name': 'deux pages.pdf', 'mimeType': 'application/pdf', 'buffer': petit_pdf(2)}); att('deux pages.pdf', '#listeF')
    vp = g.locator('#listeF .ligne', has_text='deux pages.pdf').locator('[data-voir]').first.get_attribute('data-voir')
    g.click(f'#listeF .ligne:has-text("deux pages.pdf") button.lien[data-voir]'); g.wait_for_function("document.querySelectorAll('#vue img.vue-page').length===2", timeout=15000)
    ok('sans note : la zone est cachée, le bouton propose d’en ajouter une', not g.is_visible('#noteTexte') and g.inner_text('#noteBouton') == 'Ajouter une note')
    ok('voir un PDF : ses 2 pages s’affichent dans l’appli', '2 pages' in g.inner_text('#vue') and g.evaluate("[...document.querySelectorAll('#vue img')].every(i=>i.complete&&i.naturalWidth>0)"))
    g.click('#fVoir #fermer'); g.wait_for_timeout(60)
    g.evaluate("id=>{const f=JSON.parse(JSON.parse(localStorage.faux).docs['fichiers/'+id]);f.id=id;return BASE.supprimeFichier(f)}", vp); g.wait_for_timeout(100)
    g.click('#listeF .ligne:has-text("glisse.txt") button.corps'); g.wait_for_selector('#vue pre'); ok('voir un texte : un clic sur le nom', g.inner_text('#vue pre') == 'abc')
    idg = g.locator('#listeF .ligne', has_text='glisse.txt').locator('[data-prendre]').get_attribute('data-prendre')
    ok('les notes s’affichent avec le fichier, avec le prénom', g.is_visible('#notesListe') and 'Basile' in g.inner_text('#notesListe') and 'Note de test' in g.inner_text('#notesListe') and g.inner_text('#noteBouton') == 'Cacher les notes')
    g.click('#noteBouton'); ok('les notes se cachent et reviennent', not g.is_visible('#notesListe') and g.inner_text('#noteBouton') == 'Notes (1)'); g.click('#noteBouton')
    g.fill('#noteTexte', 'Lu pendant la visite'); g.click('#noteAjout'); att('Lu pendant la visite', '#notesListe')
    notes = lambda: [v for k, v in docs('fichiers')['fichiers/' + idg].items() if k.startswith('n_') and v]
    ok('plusieurs notes, chacune avec son prénom, sans quitter le fichier', len(notes()) == 2 and all(n['par'] == 'Basile' for n in notes()) and g.is_visible('#vue pre') and g.input_value('#noteTexte') == '')
    g.evaluate("id=>{const e=JSON.parse(localStorage.faux);const d=JSON.parse(e.docs['fichiers/'+id]);d.n_carole={texte:'Note de Carole',par:'Carole',cle:'carole_test_fr',le:Date.now()};e.docs['fichiers/'+id]=JSON.stringify(d);%s}" % relance.replace('localStorage.faux=JSON.stringify(e);', 'localStorage.faux=JSON.stringify(e);'), idg)
    att('Note de Carole', '#notesListe'); li_c = g.locator('#notesListe li[data-n=n_carole]')
    ok('la note d’un autre arrive pendant qu’on regarde, sans bouton pour la changer', li_c.count() == 1 and li_c.locator('[data-modnote]').count() == 0 and li_c.locator('[data-supnote]').count() == 0)
    g.locator('#notesListe [data-modnote]').first.click(); g.fill('#notesListe textarea', 'Note de test corrigée'); g.click('#notesListe [data-garde]'); att('Note de test corrigée', '#notesListe')
    ok('modifier sa note : « (modifiée) »', '(modifiée)' in g.inner_text('#notesListe') and any(n['texte'] == 'Note de test corrigée' and n.get('modifLe') for n in notes()))
    g.locator('#notesListe li', has_text='Lu pendant la visite').locator('[data-supnote]').click(); att('Note supprimée.', '#noteEtat')
    ok('supprimer sa note', 'Lu pendant la visite' not in g.inner_text('#notesListe') and len(notes()) == 2)
    g.fill('#noteTexte', 'À relire'); g.click('#fVoir #fermer'); g.wait_for_timeout(150)
    ok('fermer garde la note tapée sans l’avoir ajoutée', any(n['texte'] == 'À relire' for n in notes()) and 'Carole : Note de Carole' in g.inner_text('#listeF') and 'Notes (3)' in g.inner_text('#listeF'))
    g.evaluate("id=>BASE.modifie('fichiers', id, {note: 'Ancienne note'})", idg); att('Ancienne note', '#listeF')
    g.click('#listeF .ligne:has-text("glisse.txt") button.corps'); g.wait_for_selector('#vue pre'); ok('l’ancienne note unique reste visible et modifiable', g.locator('#notesListe li[data-n=note] [data-modnote]').count() == 1); g.click('#fVoir #fermer')
    g.click('#listeF .ligne:has-text("essai été.pdf") button.lien[data-voir]'); att('ne peut pas s’afficher', '#vue'); ok('PDF abîmé : message clair, téléchargement proposé', g.is_visible('#vuePrendre')); g.click('#fVoir #fermer')
    g.set_input_files('#choix', {'name': 'budget.xlsx', 'mimeType': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'buffer': b'xlsx'}); att('budget.xlsx', '#listeF')
    lx = g.locator('#listeF .ligne', has_text='budget.xlsx')
    with g.expect_download() as dl: lx.locator('button.corps').click()
    ok('Excel, Word… : pas de « Visionner », un clic sur le nom le télécharge', lx.locator('button.lien[data-voir]').count() == 0 and dl.value.suggested_filename == 'budget.xlsx')
    g.evaluate("id=>{const f=JSON.parse(JSON.parse(localStorage.faux).docs['fichiers/'+id]);f.id=id;return BASE.supprimeFichier(f)}", lx.locator('[data-prendre]').get_attribute('data-prendre')); g.wait_for_timeout(100)
    # Ranger un fichier : étapes et réunion ; il reste dans Fichiers
    g.evaluate("BASE.ecris('reglages', 'reunion-essai', {genre: 'reunion', nom: 'Réunion d’essai', date: '2027-01-10', crees: [{o: 'demarches', id: 'dem003', texte: 'x'}]})")
    g.evaluate("BASE.modifie('demarches', 'dem003', {crea: 'apres bmc'})"); g.wait_for_timeout(60); reu = ['reunion-essai']
    gl = g.locator('#listeF .ligne', has_text='glisse.txt').locator('[data-ranger]').get_attribute('data-ranger')
    g.click(f'[data-ranger="{gl}"]'); g.wait_for_selector('#fRanger'); g.check('#fRanger input[value=marche]', force=True)
    if reu: g.select_option('#fRanger [name=reunion]', reu[0])
    g.click('#fRanger .plein'); att('Rangé.'); fg = docs('fichiers')['fichiers/' + gl]
    ok('fichier rangé : étape et réunion, toujours dans Fichiers', fg['crea'] == 'marche' and fg.get('reunion', '') == (reu[0] if reu else '') and '2. L’étude de marché' in g.inner_text('#listeF'))
    aller('creation'); att('Les étapes de la création'); g.click('#etape-marche summary') if not g.evaluate("document.querySelector('#etape-marche').open") else None
    ok('le fichier apparaît dans son étape', g.locator('#etape-marche .lies [data-prendre]', has_text='glisse.txt').count() == 1)
    if reu:
        aller('reunions'); att('Relier un fichier'); t = g.inner_text('#listeR'); ok('la réunion montre son fichier et ses étapes, dans l’ordre', 'glisse.txt' in t and 'Étapes abordées :' in t and t.index('2. L’étude de marché') < t.index('Après : démarrer'))
        g.click(f'[data-relier="{reu[0]}"]'); g.wait_for_selector('#fRelier'); ok('relier : le fichier déjà relié est grisé', g.evaluate('id => [...document.querySelectorAll("#fRelier option")].find(o => o.value === id).disabled', gl)); g.click('#fRelier #fermer')
    g.evaluate(f"BASE.modifie('fichiers', '{gl}', {{crea: '', reunion: ''}}).then(() => BASE.modifie('demarches', 'dem003', {{crea: ''}})).then(() => BASE.supprime('reglages', 'reunion-essai'))"); g.wait_for_timeout(60); aller('fichiers'); att('glisse.txt', '#listeF')
    # nouvelle version d'un fichier, retour à celle d'avant, nouveau nom
    ident = g.locator('#listeF .ligne', has_text='essai été.pdf').locator('[data-remplacer]').get_attribute('data-remplacer'); fiche = lambda: docs('fichiers')['fichiers/' + ident]
    def change(t):
        with g.expect_file_chooser() as fc: g.click(f'[data-remplacer="{ident}"]')
        fc.value.set_files({'name': 'essai été (1).pdf', 'mimeType': 'application/pdf', 'buffer': t}); att('Nouvelle version enregistrée'); g.wait_for_timeout(80)
    def lu():
        with g.expect_download() as dl: g.click(f'[data-prendre="{ident}"] >> nth=0')
        return open(dl.value.path(), 'rb').read()
    change(b'version 2'); ok('fichier remplacé, même nom', lu() == b'version 2' and fiche()['nom'] == 'essai été.pdf' and fiche()['avant']['taille'] == 2_000_000)
    g.click(f'[data-avant="{ident}"]'); att('Version d’avant remise'); g.wait_for_timeout(80); ok('version d’avant remise', lu() == contenu)
    g.click(f'[data-renommer="{ident}"]'); att('Fichier renommé'); ok('fichier renommé, type gardé', fiche()['nom'] == 'Note de test.pdf')
    # corbeille : supprimer, annuler, remettre, effacer pour de bon, effacement après 30 jours
    g.click(f'[data-oter="{ident}"]'); att('mis à la corbeille'); g.wait_for_timeout(80)
    ok('supprimé = mis à la corbeille, rien d’effacé', fiche()['corbeille']['par'] == 'Basile' and 'Corbeille (1)' in g.inner_text('#listeF') and not g.query_selector(f'[data-remplacer="{ident}"]'))
    g.click('#avis button'); g.wait_for_timeout(100); ok('annuler sort de la corbeille', not fiche().get('corbeille') and 'Corbeille' not in g.inner_text('#listeF'))
    g.click(f'[data-oter="{ident}"]'); g.wait_for_timeout(100); g.click('#corbeille summary'); g.click(f'[data-remettre="{ident}"]'); att('Fichier remis'); g.wait_for_timeout(80); ok('remettre depuis la corbeille', not fiche().get('corbeille') and lu() == contenu)
    g.locator('[data-oter]').first.click(); g.wait_for_timeout(100); g.locator('[data-oter]').first.click(); g.wait_for_timeout(100)
    ok('deux fichiers dans la corbeille, morceaux gardés', 'Corbeille (2)' in g.inner_text('#listeF') and [k for k in g.evaluate('FAUX.docs()') if '/morceaux/' in k])
    if not g.query_selector('#corbeille[open]'): g.click('#corbeille summary')
    g.locator('[data-effacer]').first.click(); g.wait_for_timeout(600); ok('supprimer pour de bon', len(docs('fichiers')) == 1)
    g.evaluate(r"()=>{const e=JSON.parse(localStorage.faux);for(const k in e.docs){if(/^fichiers\/[^/]+$/.test(k)){const d=JSON.parse(e.docs[k]);d.corbeille.le-=31*864e5;e.docs[k]=JSON.stringify(d)}}localStorage.faux=JSON.stringify(e);FAUX.relance()}")
    g.wait_for_timeout(200); ok('après 30 jours : effacé avec ses morceaux', not [k for k in g.evaluate('FAUX.docs()') if k.startswith('fichiers/')])

    # la copie de secours est pour le créateur seulement
    aller('equipe'); ok('un éditeur ne voit pas la copie de secours', not g.query_selector('#copie') and not g.query_selector('#auto'))

    # Chacun sa réponse : Basile écrit son bilan personnel, sans toucher à celui des autres
    aller('creation'); att('Les étapes de la création'); g.click('#etape-avant summary') if not g.evaluate("document.querySelector('#etape-avant').open") else None
    ok('bilan personnel : réponses de chacun ouvertes, et la réponse commune en dessous', g.locator('#etape-avant [data-moi=av3]').count() == 1 and g.locator('#etape-avant [data-rep=av3]').count() == 1 and g.evaluate("document.querySelector('details[data-perso=av3]').open") and 'Chacun écrit sa réponse' in g.inner_text('#etape-avant'))
    ok('tous les points : une réponse perso (repliée si personne n’a répondu) et une réponse commune', g.locator('#etape-avant [data-moi]').count() == g.locator('#etape-avant [data-rep]').count() == 6 and not g.evaluate("document.querySelector('details[data-perso=av1]').open") and '0 sur 2' in g.inner_text('details[data-perso=av1] summary'))
    g.click('details[data-perso=av1] summary'); g.fill('[data-moi=av1]', 'Idée vue par Basile'); g.press('[data-moi=av1]', 'Tab'); g.wait_for_timeout(150)
    ok('réponse perso sur un point ordinaire : enregistrée à son nom, la case reste ouverte', docs('reglages')['reglages/creation'].get('p_av1_basile_test_fr') == 'Idée vue par Basile' and g.evaluate("document.querySelector('details[data-perso=av1]').open"))
    ok('« tester l’activité » est passé dans l’étude de marché', g.locator('#etape-avant [data-case=av8]').count() == 0 and g.locator('#etape-marche [data-case=av8]').count() == 1 and '0 sur 6' in g.inner_text('#etape-avant summary'))
    g.fill('[data-moi=av3]', 'Bilan de Basile'); g.press('[data-moi=av3]', 'Tab'); g.wait_for_timeout(150)
    cr = docs('reglages')['reglages/creation']; ok('réponse personnelle enregistrée à son nom', cr.get('p_av3_basile_test_fr') == 'Bilan de Basile' and cr.get('pt_av3_basile_test_fr', 0) > 0 and 'r_av3' not in cr)
    ok('on voit qui n’a pas encore répondu', 'Pas encore de réponse : Alix' in g.inner_text('#etape-avant'))
    # Alix revient : elle voit ce que Basile a changé, et la copie de secours
    sortir(); compte('alix@test.fr', False); att('Ce qui a changé'); t = g.inner_text('#changements')
    # à l'ouverture, une fenêtre montre les nouveautés, ce qui est à son nom en premier
    g.wait_for_selector('#fNouveautes'); pn = g.inner_text('#fNouveautes')
    ok('nouveautés à l’ouverture : « Pour vous » en premier, avec qui a fait quoi', pn.index('Pour vous') < pn.index('Le reste') and 'Basile a modifié 6 questions à votre nom' in pn and 'Quel nom ?' in pn and 'Basile a ajouté une question' in pn)
    ok('ce qui a changé : les ajouts et modifications de Basile', all(x in t for x in ('Basile a écrit sa réponse sous 2 points', 'Basile a modifié 13 questions', 'Basile a modifié 6 questions à votre nom', 'Pour vous', 'Nouveau')))
    g.click('#fNouveautes button:has-text("Quel nom ?")'); g.wait_for_selector('#fFiche'); ok('un changement s’ouvre d’un clic', g.input_value('[name=nom]') == 'Quel nom ?'); g.click('#fermer')
    ok('nouveautés : une réponse personnelle dit qui l’a écrite, en tête de liste', t.index('Basile a écrit sa réponse sous 2 points') < t.index('Basile a modifié 13 questions'))
    aller('creation'); att('Les étapes de la création'); g.click('#etape-avant summary') if not g.evaluate("document.querySelector('#etape-avant').open") else None
    ok('Alix voit la réponse de Basile, et sa case à elle est vide', 'Bilan de Basile' in g.inner_text('#etape-avant [data-perso=av3] .reponse-de') and g.input_value('[data-moi=av3]') == '')
    g.fill('[data-moi=av3]', 'Bilan d’Alix'); g.press('[data-moi=av3]', 'Tab'); g.wait_for_timeout(150)
    cr = docs('reglages')['reglages/creation']; ok('deux réponses côte à côte, aucune effacée', cr.get('p_av3_alix_test_fr') == 'Bilan d’Alix' and cr.get('p_av3_basile_test_fr') == 'Bilan de Basile')
    g.evaluate("document.activeElement.blur()"); g.evaluate("BASE.modifie('reglages', 'creation', {r_av3: 'Ancien bilan commun', w_av3: 'Alix'})"); g.wait_for_timeout(120)
    ok('réponse commune : gardée et modifiable à côté des réponses de chacun', g.input_value('#etape-avant [data-rep=av3]') == 'Ancien bilan commun' and 'Bilan de Basile' in g.inner_text('#etape-avant [data-perso=av3]'))
    g.click('[data-pdf=avant]'); t2 = g.evaluate('window.imprime') or ''; ok('PDF : seulement la réponse commune, pas les réponses de chacun', 'Ancien bilan commun' in t2 and 'Bilan de Basile' not in t2 and 'Idée vue par Basile' not in t2 and 'Pas encore de réponse commune' in t2)
    g.evaluate("BASE.fusionne('reglages', 'creation', {c_av1: 'fait'})"); g.wait_for_timeout(80); cr = docs('reglages')['reglages/creation']
    ok('enregistrer une case ne remplace jamais tout le document', cr.get('c_av1') == 'fait' and cr.get('p_av3_basile_test_fr') == 'Bilan de Basile' and cr.get('r_av3') == 'Ancien bilan commun')
    g.evaluate("BASE.modifie('reglages', 'creation', {c_av1: '', r_av3: ''})"); g.wait_for_timeout(80); aller('accueil')
    ok('la date de visite est gardée pour tous les appareils', docs('reglages').get('reglages/vus', {}).get('v_alix_test_fr', 0) > 0)
    # appli ouverte : Basile met une démarche au nom d'Alix, un message le dit
    dm = next(k for k, v in docs('demarches').items() if 'Alix' not in (v.get('qui') or ''))
    g.evaluate("k=>{const e=JSON.parse(localStorage.faux);const d=JSON.parse(e.docs[k]);d.qui='Alix';d.majPar='Basile';d.majLe=Date.now();d.ordre=1;e.docs[k]=JSON.stringify(d);localStorage.faux=JSON.stringify(e);FAUX.relance()}", dm)
    nomDm = docs('demarches')[dm]['nom']; att('Basile a modifié une démarche à votre nom : ' + nomDm, '#avis'); g.click('#avis button'); g.wait_for_selector('#fFiche')
    ok('appli ouverte : message quand une démarche passe à son nom', g.input_value('[name=nom]') == nomDm); g.click('#fermer')
    g.evaluate("()=>{const e=JSON.parse(localStorage.faux),n=Date.now();e.docs['reglages/idee-avis']=JSON.stringify({genre:'idee',tableau:'bmc',bloc:'b1',nom:'Idée d’Alix',ordre:n-1e6,auteur:'Alix',majPar:'Alix',majLe:n-1e6,v_basile_test_fr:'non',vt_basile_test_fr:n});e.docs['reglages/idee-avis2']=JSON.stringify({genre:'idee',tableau:'soncase',bloc:'s',nom:'Idée de Carole',ordre:n-1e6,auteur:'Carole',majPar:'Carole',majLe:n-1e6,v_basile_test_fr:'oui',vt_basile_test_fr:n});localStorage.faux=JSON.stringify(e)}"); g.reload(); g.wait_for_selector('#fNouveautes'); pn = g.inner_text('#fNouveautes'); ok('avis dans les nouveautés : qui, d’accord ou pas, « votre idée » si c’est la sienne', 'Basile n’est pas d’accord avec votre idée dans Business Model Canvas' in g.inner_text('#fNouveautes .nouveautes-moi') and 'Basile est d’accord avec une idée dans' in pn and 'Idée de Carole' in pn); ok('à la réouverture, elle est dans « Pour vous »', nomDm in g.inner_text('#fNouveautes .nouveautes-moi')); g.click('#fNouveautes .plein')
    g.evaluate("localStorage.garderRien='1'"); g.reload(); g.wait_for_selector('#fNouveautes.rien'); ok('rien de nouveau : la fenêtre le dit', 'Rien de nouveau : personne n’a rien fait depuis votre dernière visite' in g.inner_text('#fNouveautes')); g.click('#fNouveautes .plein')
    # Données de l'appareil d'abord, du serveur ensuite : la fenêtre attend celles du serveur
    g.evaluate("localStorage.fauxLent='1'"); g.reload(); g.wait_for_timeout(900); avant_serveur = g.query_selector('#fNouveautes') is None
    g.wait_for_selector('#fNouveautes', timeout=4000); ok('la fenêtre attend les données du serveur', avant_serveur); g.click('#fNouveautes .plein'); g.evaluate("localStorage.removeItem('fauxLent')")
    # Retour dans l'appli après plus de 5 minutes (restée ouverte en arrière-plan) : nouvelle fenêtre avec ce qui a changé entre-temps
    g.evaluate("()=>{Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}")
    dq = next(k for k in docs('questions')); g.evaluate("k=>{const e=JSON.parse(localStorage.faux);const d=JSON.parse(e.docs[k]);d.majPar='Basile';d.majLe=Date.now()+500;e.docs[k]=JSON.stringify(d);localStorage.faux=JSON.stringify(e);FAUX.relance()}", dq)
    g.evaluate("()=>{const r=Date.now;window.vraiNow=r;Date.now=()=>r()+6*60000;Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}")
    g.wait_for_selector('#fNouveautes', timeout=6000); pn = g.inner_text('#fNouveautes'); g.evaluate("Date.now=window.vraiNow")
    ok('retour dans l’appli après 5 minutes : la fenêtre dit ce que Basile a fait entre-temps', 'Basile a modifié une question' in pn and docs('questions')[dq]['nom'] in pn); g.click('#fNouveautes .plein'); g.evaluate("localStorage.removeItem('garderRien')")
    aller('equipe')
    with g.expect_download() as dl: g.click('#copie')
    j = json.load(open(dl.value.path())); ok('copie de secours complète', len(j['onglets']['demarches']) == 37 and len(j['onglets']['questions']) == 24)
    # copie automatique : le dossier de l'ordinateur est imité par l'espace privé du navigateur
    lis_copie = lambda n='copie-suivi.json': g.evaluate("async n=>{try{const d=await navigator.storage.getDirectory();return await (await (await d.getFileHandle(n)).getFile()).text()}catch(e){return null}}", n)
    g.evaluate("window.showDirectoryPicker = () => navigator.storage.getDirectory()"); aller('accueil'); aller('equipe'); g.click('#choisirDossier'); att('Copie de secours enregistrée'); g.wait_for_selector('#frequence')
    c1 = json.loads(lis_copie()); ok('copie automatique : écrite dans le dossier choisi, une fois par jour', len(c1['onglets']['demarches']) == 37 and g.input_value('#frequence') == 'jour')
    aller('accueil'); g.reload(); att('1 sur 37'); g.wait_for_timeout(300); ok('une fois par jour : pas de deuxième copie le même jour', json.loads(lis_copie())['le'] == c1['le'])
    aller('equipe'); g.select_option('#frequence', 'ouverture'); aller('accueil'); g.reload(); att('Copie de secours enregistrée'); ok('à chaque ouverture : copie refaite', json.loads(lis_copie())['le'] != c1['le'] and lis_copie('copie-suivi-avant.json') is None)
    c2 = lis_copie(); aller('equipe'); g.wait_for_selector('#arreterAuto'); g.click('#arreterAuto'); att('Copie automatique arrêtée'); aller('accueil'); g.reload(); att('1 sur 37'); g.wait_for_timeout(300)
    aller('equipe'); g.wait_for_selector('#choisirDossier'); ok('copie automatique arrêtée : plus de copie', lis_copie() == c2 and 'Choisir le dossier' in g.inner_text('#auto'))

    # Clients : une entreprise, son statut, un échange noté avec la date et le prénom
    aller('clients'); g.click('#ajouter'); g.wait_for_selector('#fFiche'); g.fill('#fFiche [name=nom]', 'Boulangerie Test'); g.fill('#fFiche [name=ville]', 'Lille')
    g.select_option('#fFiche [name=statut]', 'Contactée'); g.fill('#fFiche [name=contact]', 'La gérante'); g.click('#fFiche .fiche-pied .plein'); att('Boulangerie Test', '#lignes')
    cl = list(docs('clients').values()); ok('clients : entreprise ajoutée avec son statut, rangée sous « Contactée »', len(cl) == 1 and cl[0]['statut'] == 'Contactée' and cl[0]['ville'] == 'Lille' and 'Contactée' in g.inner_text('#lignes .groupe h3'))
    g.click('[data-echange]'); g.wait_for_selector('#fTexte'); g.fill('#fTexte textarea', 'Appel : intéressée,\nrappeler en mars'); g.click('#fTexte .plein'); att('Dernier échange', '#lignes')
    e1 = list(docs('clients').values())[0]['echanges']; ok('clients : échange noté en haut, avec la date et le prénom', e1.endswith('– Alix : Appel : intéressée, rappeler en mars') and e1.count('\n') == 0)
    g.click('[data-echange]'); g.fill('#fTexte textarea', 'Rendez-vous pris'); g.click('#fTexte .plein'); g.wait_for_timeout(120)
    e2 = list(docs('clients').values())[0]['echanges']; ok('clients : le plus récent en haut, l’ancien gardé', e2.split('\n')[0].endswith('Alix : Rendez-vous pris') and e2.split('\n')[1] == e1)
    # Messages : à toute l'équipe, puis à deux
    tous = lambda pre: {k: json.loads(v) for k, v in g.evaluate('FAUX.docs()').items() if k.startswith(pre)}
    g.evaluate("()=>{const e=JSON.parse(localStorage.faux);e.comptes['carole@test.fr']={p:'motdepasse',verifie:true};e.docs['membres/carole@test.fr']=JSON.stringify({nom:'Carole',role:'editeur'});localStorage.faux=JSON.stringify(e);FAUX.relance()}")
    aller('messages'); att('Carole', '#convs'); ok('messages : une conversation d’équipe et une par personne', g.locator('#convs [data-conv]').count() == 3 and 'Toute l’équipe' in g.inner_text('#convs'))
    g.click('[data-conv=equipe]'); g.fill('#texteMsg', 'Bonjour à tous'); g.click('#fMessage .plein'); att('Bonjour à tous', '#fil')
    md = list(tous('discussion/').values()); ok('message à l’équipe : enregistré au nom d’Alix', len(md) == 1 and md[0]['de'] == 'alix@test.fr' and md[0]['par'] == 'Alix' and g.input_value('#texteMsg') == '')
    g.click('#retourConv'); g.click('[data-conv="alix@test.fr,basile@test.fr"]'); att('Seuls vous et Basile', '#page'); g.fill('#texteMsg', 'Coucou Basile, rien que pour toi'); g.press('#texteMsg', 'Control+Enter'); att('rien que pour toi', '#fil')
    ok('message à deux : rangé sous la paire d’adresses', len(tous('prives/alix@test.fr,basile@test.fr/messages/')) == 1)
    DROITS = """async()=>{const r=async p=>{try{await p;return 'ok'}catch(e){return e.code}};const db=firebase.firestore(),q=c=>new Promise(ok=>db.collection(c).onSnapshot(()=>ok('ok'),e=>ok(e.code)));
      const id=Object.keys(FAUX.docs()).find(k=>k.startsWith('discussion/')).split('/')[1];
      return [await r(BASE.ecris('discussion','x1',{texte:'faux',de:'basile@test.fr',par:'Basile',le:1})), await q('prives/basile@test.fr,carole@test.fr/messages'),
        await r(BASE.modifie('discussion',id,{texte:'changé'})), await r(BASE.ecris('prives/basile@test.fr,carole@test.fr/messages','x2',{texte:'intrus',de:'alix@test.fr',par:'Alix',le:1}))]}"""
    ok('droits : pas de message au nom d’un autre, pas de lecture ni d’écriture dans une conversation à deux des autres, pas de modification', g.evaluate(DROITS) == ['permission-denied'] * 4)
    # Basile ouvre l'appli : les messages non lus sont annoncés, le nombre est sur l'onglet
    sortir(); compte('basile@test.fr', False); g.wait_for_selector('#fNouveautes'); pn = g.inner_text('#fNouveautes')
    ok('Basile : messages non lus en tête des nouveautés', g.inner_text('#fNouveautes section h3') == 'Messages' and 'Toute l’équipe' in pn and 'Alix : Bonjour à tous' in pn and 'rien que pour toi' in pn)
    ok('Basile : 2 non lus sur la bulle Messages', g.inner_text('#bulleMsg .nombre') == '2')
    g.click('#fNouveautes [data-conv="alix@test.fr,basile@test.fr"]'); att('rien que pour toi', '#fil'); g.wait_for_timeout(120)
    ok('conversation ouverte : marquée lue, il reste 1 non lu', g.inner_text('#bulleMsg .nombre') == '1' and tous('reglages/lus')['reglages/lus'].get('l_basile_test_fr__alix_test_fr', 0) > 0)
    g.fill('#texteMsg', 'Message à effacer'); g.click('#fMessage .plein'); att('Message à effacer', '#fil'); g.click('#fil [data-suppr]'); att('Message supprimé')
    ok('Basile supprime son message', len(tous('prives/alix@test.fr,basile@test.fr/messages/')) == 1 and 'Message à effacer' not in g.inner_text('#fil'))
    aller('accueil'); g.evaluate("()=>{const e=JSON.parse(localStorage.faux);e.docs['discussion/m9']=JSON.stringify({texte:'On se voit jeudi ?',de:'alix@test.fr',par:'Alix',le:Date.now()});localStorage.faux=JSON.stringify(e);FAUX.relance()}")
    att('Alix à l’équipe : On se voit jeudi ?', '#avis'); g.click('#avis button'); att('On se voit jeudi ?', '#fil'); g.wait_for_timeout(120)
    ok('appli ouverte : un message arrive, une bulle le dit et l’ouvre, tout est lu', 'Toute l’équipe' in g.inner_text('#page h2') and not g.query_selector('#bulleMsg .nombre'))
    # Carole ne voit pas la conversation d'Alix et Basile
    sortir(); compte('carole@test.fr', False); g.wait_for_selector('#fNouveautes'); pn = g.inner_text('#fNouveautes'); g.click('#fNouveautes .plein')
    aller('messages'); att('Basile', '#convs'); ok('Carole : elle voit l’équipe, pas le message privé', 'On se voit jeudi' in pn and 'Toute l’équipe' in pn and 'rien que pour toi' not in pn and 'rien que pour toi' not in g.inner_text('#convs'))
    # Règles Firebase pas encore publiées : l'appli marche, Clients et Messages le disent
    aller('accueil'); g.evaluate("localStorage.fauxRefuse='[\"clients\",\"discussion\",\"prives\"]'"); g.reload(); att('sur 37')
    aller('messages'); att('ne marchent pas encore'); aller('clients'); att('ne marche pas encore'); ok('règles pas publiées : l’appli reste ouverte, Clients et Messages préviennent', True)
    aller('accueil'); g.evaluate("localStorage.removeItem('fauxRefuse')"); g.reload(); g.wait_for_selector('#fNouveautes'); ok('règles publiées : les messages non lus de Carole reviennent', 'Toute l’équipe' in g.inner_text('#fNouveautes')); g.click('#fNouveautes .plein')

    # retrait de Basile pendant qu'il est connecté
    sortir(); compte('basile@test.fr', False); att('1 sur 37')
    g.evaluate("()=>{const e=JSON.parse(localStorage.faux);delete e.docs['membres/basile@test.fr'];localStorage.faux=JSON.stringify(e);FAUX.relance()}"); att('Pas encore d’invitation'); ok('personne retirée : accès coupé tout de suite', True)
    ok('aucune erreur dans la page', not erreurs) if not erreurs else (print(erreurs), sys.exit(1))
    print(n, 'vérifications réussies'); b.close()
