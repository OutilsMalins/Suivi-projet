"""Fabrique un aperçu de l'appli en un seul fichier, sans compte et sans enregistrement.
Usage : python3 outils/apercu.py donnees-suivi.json apercu.html
(le fichier produit contient les données du projet : ne pas l'ajouter au dépôt, qui est public)"""
import base64, pathlib, re, sys
d = pathlib.Path(__file__).resolve().parent.parent
lis = lambda f: (d / f).read_text(encoding='utf-8')
html = lis('index.html')
police = base64.b64encode((d / 'polices/archivo.woff2').read_bytes()).decode()
css = lis('app.css').replace('polices/archivo.woff2', 'data:font/woff2;base64,' + police)
donnees = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8').replace('<', '\\u003c')
js = f"<script>window.DONNEES_APERCU = {donnees};</script>\n<script>{lis('outils/apercu.js')}</script>\n<script>{lis('app.js')}</script>"
html = re.sub(r'<link rel="(manifest|icon|apple-touch-icon|stylesheet)"[^>]*>\n', '', html)
html = html.replace('</head>', '<style>' + css + '</style>\n</head>')
a, b = html.index('<!--SCRIPTS-->'), html.index('<!--/SCRIPTS-->')
pathlib.Path(sys.argv[2]).write_text(html[:a] + js + html[b:], encoding='utf-8')
