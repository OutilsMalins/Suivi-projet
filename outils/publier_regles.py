"""Publie firestore.rules dans Firebase (appelé par .github/workflows/regles-firebase.yml).
Lit JETON (accès Google) et ADRESSE_CREATEUR dans l'environnement. N'affiche jamais l'adresse."""
import json, os, pathlib, re, sys, urllib.error, urllib.request
D = pathlib.Path(__file__).resolve().parent.parent
EXEMPLE = 'adresse-du-createur@exemple.fr'

def stop(message):
    print('ÉCHEC : ' + message); sys.exit(1)

adresse = os.environ.get('ADRESSE_CREATEUR', '').strip().lower()
if not re.fullmatch(r'[^@\s\']+@[^@\s\']+\.[^@\s\']+', adresse) or adresse == EXEMPLE:
    stop('le secret ADRESSE_CREATEUR manque ou n’est pas une adresse mail. Rien n’a été publié.')
regles = (D / 'firestore.rules').read_text(encoding='utf-8')
if regles.count(EXEMPLE) != 1:
    stop(f'firestore.rules doit contenir une seule fois {EXEMPLE}. Rien n’a été publié.')
regles = regles.replace(EXEMPLE, adresse)
projet = re.search(r"projectId:\s*'([^']+)'", (D / 'config.js').read_text(encoding='utf-8'))
if not projet: stop('projectId introuvable dans config.js.')
projet = projet.group(1)

def appel(methode, chemin, corps):
    r = urllib.request.Request(f'https://firebaserules.googleapis.com/v1/projects/{projet}/{chemin}',
        data=json.dumps(corps).encode(), method=methode,
        headers={'Authorization': 'Bearer ' + os.environ['JETON'], 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(r) as rep: return json.load(rep)
    except urllib.error.HTTPError as e:
        stop(f'Firebase a répondu {e.code} : {e.read().decode(errors="replace").replace(adresse, "[adresse]")[:800]}')

# 1. Firebase vérifie l'écriture des règles (une faute les fait refuser ici, avant toute mise en service).
jeu = appel('POST', 'rulesets', {'source': {'files': [{'name': 'firestore.rules', 'content': regles}]}})
# 2. Les nouvelles règles remplacent celles en service.
nom = f'projects/{projet}/releases/cloud.firestore'
appel('PATCH', 'releases/cloud.firestore', {'release': {'name': nom, 'rulesetName': jeu['name']}})
print('Règles publiées dans Firebase (' + jeu['name'].split('/')[-1] + ').')
