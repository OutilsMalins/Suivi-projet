"""Met à jour le numéro de version des fichiers dans index.html (à lancer avant chaque envoi).
Sans lui, le navigateur peut garder jusqu'à 10 minutes un ancien app.js avec une nouvelle page."""
import hashlib, pathlib, re, sys
d = pathlib.Path(__file__).resolve().parent.parent
def page():
    html = (d / 'index.html').read_text(encoding='utf-8')
    v = lambda m: f'{m[1]}="{m[2]}?v={hashlib.sha256((d / m[2]).read_bytes()).hexdigest()[:8]}"'
    return re.sub(r'(href|src)="(app\.css|config\.js|base\.js|app\.js)(?:\?v=\w+)?"', v, html)
if __name__ == '__main__':
    (d / 'index.html').write_text(page(), encoding='utf-8')
