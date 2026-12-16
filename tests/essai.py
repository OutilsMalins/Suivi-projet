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
    # 1. Sans configuration, puis avec la vraie bibliothèque Firebase
    g = b.new_page(); g.route('**/config.js', js('window.CONFIG_FIREBASE=null;')); g.goto(URL)
    ok('sans Firebase : message clair', 'pas encore reliée' in g.inner_text('main')); g.close()
    g = b.new_page(); g.on('pageerror', lambda e: erreurs.append(str(e))); g.route('**/config.js', js(CONF)); g.goto(URL); g.wait_for_selector('#fEntree')
    ok('vraie bibliothèque : écran de connexion', 'Se connecter' in g.inner_text('main'))
    ok('vraie bibliothèque : fonctions présentes', g.evaluate("firebase.firestore.Blob.fromUint8Array(new Uint8Array([1,2])).toUint8Array().length===2 && typeof BASE.nouvelId('demarches')==='string' && typeof firebase.firestore().batch().set==='function'"))
    g.close()

    # 2. Parcours complet avec l'imitation de Firebase
    c = b.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True); g = c.new_page()
    g.on('pageerror', lambda e: erreurs.append(str(e))); g.on('dialog', lambda d: d.accept('Note de test') if d.type == 'prompt' else d.accept())
    g.route('**/config.js', js(CONF)); g.route('**/lib/firebase-app-compat.js', js((D / 'tests/faux-firebase.js').read_text()))
    g.route('**/lib/firebase-auth-compat.js', js('')); g.route('**/lib/firebase-firestore-compat.js', js(''))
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
    t = g.inner_text('#page'); ok('accueil : mêmes chiffres que le Google Sheet', all(x in t for x in ('1 sur 16', '0 sur 6', '0 sur 5', '0 sur 9', '23 questions ouvertes', 'dont 19 à trancher', '2 outils en brouillon', 'Encore 2 à prendre')))

    # quelqu'un d'extérieur ne voit rien
    sortir(); compte('inconnu@test.fr'); g.evaluate("FAUX.confirme('inconnu@test.fr')"); g.click('#ok'); att('Pas encore d’invitation'); ok('personne non invitée : refusée', 'membres/inconnu@test.fr' not in docs('membres'))
    g.click('#sortir')

    # invitation
    compte('alix@test.fr', False); att('1 sur 36'); aller('equipe'); g.fill('#fInvite [name=nom]', 'Basile'); g.fill('#fInvite [name=mail]', 'Basile@Test.fr'); g.click('#fInvite button'); att('Basile a maintenant accès')
    m = g.input_value('#texte'); ok('invitation : message avec le lien et l’adresse', URL in m and 'basile@test.fr' in m and 'mailto:basile%40test.fr' in g.get_attribute('#fiche a', 'href')); g.click('#fiche .fiche-tete button')
    sortir(); compte('basile@test.fr'); g.evaluate("FAUX.confirme('basile@test.fr')"); g.click('#ok'); att('1 sur 36'); ok('Basile invité : il entre comme éditeur', True)
    aller('equipe'); ok('un éditeur ne peut pas inviter ni retirer', not g.query_selector('#fInvite') and not g.query_selector('[data-retirer]'))

    # modifier, ajouter, cocher, annuler, supprimer
    aller('demarches'); g.click('[data-ouvre=dem010]'); g.fill('[name=remarque]', 'Voir https://exemple.fr/a?b=1&c=2. <b>gras</b>'); g.click('#fFiche .fiche-pied .plein'); att('gras')
    d = docs('demarches')['demarches/dem010']; ok('modification signée, autres champs gardés', d['majPar'] == 'Basile' and d['statut'] == 'En cours' and d['qui'] == next(x['qui'] for x in json.load(open(sys.argv[1], encoding='utf-8'))['onglets']['demarches'] if x['id'] == 'dem010'))
    ok('texte affiché sans être exécuté, lien cliquable', '<b>gras</b>' in g.inner_text('#lignes') and g.query_selector('a[href="https://exemple.fr/a?b=1&c=2"]') is not None)
    g.click('[data-coche=dem010]'); att('Marquée'); g.wait_for_timeout(50); ok('cocher = Fait', docs('demarches')['demarches/dem010']['statut'] == 'Fait')
    g.click('#avis button'); g.wait_for_timeout(80); ok('annuler remet le statut d’avant', docs('demarches')['demarches/dem010']['statut'] == 'En cours')
    g.click('#ajouter'); g.fill('[name=nom]', 'Tâche test'); g.select_option('[name=etape]', '__autre'); g.fill('[name=etape__autre]', '5. Nouvelle étape'); g.fill('[name=pourLe]', '2020-01-01'); g.click('#fFiche .fiche-pied .plein'); att('5. Nouvelle étape')
    ok('ajout avec une nouvelle étape, retard signalé', 'En retard' in g.inner_text('#lignes') and len(docs('demarches')) == 37)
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

    # fichiers : 2 Mo = 3 morceaux
    contenu = bytes(i * 7 % 256 for i in range(2_000_000)); aller('fichiers')
    g.set_input_files('#choix', {'name': 'essai été.pdf', 'mimeType': 'application/pdf', 'buffer': contenu}); att('essai été.pdf', '#listeF')
    f = list(docs('fichiers').values())[0]; ok('fichier découpé et signé', f['morceaux'] == 3 and f['par'] == 'Basile')
    with g.expect_download() as dl: g.click('[data-prendre]')
    ok('fichier téléchargé identique', open(dl.value.path(), 'rb').read() == contenu and dl.value.suggested_filename == 'essai été.pdf')
    g.set_input_files('#choix', {'name': 'gros.zip', 'mimeType': 'application/zip', 'buffer': b'0' * (10 * 1024 * 1024 + 1)}); att('dépasse 10 Mo'); ok('fichier trop gros refusé avec une solution', len(docs('fichiers')) == 1)
    g.evaluate("""()=>{const t=new DataTransfer();t.items.add(new File(['abc'],'glisse.txt',{type:'text/plain'}));document.querySelector('#depot').dispatchEvent(new DragEvent('drop',{dataTransfer:t,bubbles:true,cancelable:true}))}"""); att('glisse.txt', '#listeF'); ok('fichier glissé', len(docs('fichiers')) == 2)
    g.click('[data-note]'); att('Note de test'); ok('note sur un fichier', True)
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
    g.locator('[data-oter]').first.click(); g.wait_for_timeout(100); g.locator('[data-oter]').first.click(); g.wait_for_timeout(150); ok('fichiers supprimés avec leurs morceaux', not [k for k in g.evaluate('FAUX.docs()') if k.startswith('fichiers/')])

    # copie de secours, puis retrait de Basile pendant qu'il est connecté
    aller('equipe')
    with g.expect_download() as dl: g.click('#copie')
    j = json.load(open(dl.value.path())); ok('copie de secours complète', len(j['onglets']['demarches']) == 37 and len(j['onglets']['questions']) == 24)
    g.evaluate("()=>{const e=JSON.parse(localStorage.faux);delete e.docs['membres/basile@test.fr'];localStorage.faux=JSON.stringify(e);FAUX.relance()}"); att('Pas encore d’invitation'); ok('personne retirée : accès coupé tout de suite', True)
    ok('aucune erreur dans la page', not erreurs) if not erreurs else (print(erreurs), sys.exit(1))
    print(n, 'vérifications réussies'); b.close()
