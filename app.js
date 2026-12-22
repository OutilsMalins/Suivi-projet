(function () {
'use strict';

/* ---------- Ce que contient chaque onglet ---------- */
const STATUTS = {
  demarches: ['À faire', 'En cours', 'En attente', 'Fait'],
  rendezvous: ['À prendre', 'À confirmer', 'Confirmé', 'Fait', 'Annulé'],
  questions: ['Ouverte', 'Tranchée', 'Reportée'],
  brouillons: ['Idée', 'Brouillon', 'À tester', 'Validé', 'Abandonné'],
  clients: ['Piste', 'Contactée', 'Rendez-vous', 'Proposition envoyée', 'Pilote', 'Client', 'Pas intéressée'],
  fiabilite: ['Sûr', 'Estimation', 'À vérifier', 'À mettre à jour']
};
const TEINTE = {
  'À faire': 'gris', 'En cours': 'bleu', 'En attente': 'orange', 'Fait': 'vert',
  'À prendre': 'gris', 'À confirmer': 'orange', 'Confirmé': 'bleu', 'Annulé': 'rouge',
  'Ouverte': 'orange', 'Tranchée': 'vert', 'Reportée': 'gris',
  'Idée': 'gris', 'Brouillon': 'jaune', 'À tester': 'bleu', 'Validé': 'vert', 'Abandonné': 'rouge',
  'Piste': 'gris', 'Contactée': 'jaune', 'Rendez-vous': 'bleu', 'Proposition envoyée': 'orange', 'Pilote': 'bleu', 'Client': 'vert', 'Pas intéressée': 'rouge',
  'Sûr': 'vert', 'Estimation': 'jaune', 'À vérifier': 'orange', 'À mettre à jour': 'rouge'
};
// t : texte, long, date, heure, statut (liste fixe), choix (liste + « Autre… »), crea (une ou plusieurs étapes de la création, clés séparées par une espace, voir CREATION)
const ONGLETS = {
  demarches: {
    nom: 'Démarches', ajout: 'Ajouter une démarche', un: 'Démarche', groupe: 'crea', statut: 'statut',
    aide: 'Quand une tâche est finie, cochez-la et notez le résultat dans « Résultat ou lien ».',
    champs: [
      ['nom', 'Démarche', 'long'], ['qui', 'Qui', 'choix'], ['statut', 'Statut', 'statut'],
      ['pourLe', 'Pour le', 'date'], ['crea', 'Étapes de la création', 'crea'], ['remarque', 'Résultat ou lien', 'long']]
  },
  rendezvous: {
    nom: 'Rendez-vous', ajout: 'Ajouter un rendez-vous', un: 'Rendez-vous', statut: 'statut',
    aide: 'Si vous changez une date, les démarches et les questions prévues ce jour-là suivent. L’appli n’envoie pas de rappel : notez aussi le rendez-vous dans l’agenda de votre téléphone.',
    champs: [
      ['nom', 'Avec qui', 'texte'], ['objet', 'Objet', 'long'], ['qui', 'Qui y va', 'choix'],
      ['statut', 'Statut', 'statut'], ['date', 'Date', 'date'], ['heure', 'Heure', 'heure'],
      ['lieu', 'Lieu ou lien', 'texte'], ['retenu', 'Ce qu’on a retenu', 'long'], ['suite', 'Suite à donner', 'long']]
  },
  questions: {
    nom: 'Questions', ajout: 'Ajouter une question', un: 'Question', groupe: 'crea', statut: 'statut',
    aide: 'Une question est réglée ? Écrivez la décision, puis passez le statut à « Tranchée ».',
    champs: [
      ['nom', 'Question', 'long'], ['decision', 'Décision', 'long'], ['statut', 'Statut', 'statut'],
      ['qui', 'Qui prépare', 'choix'], ['echeance', 'À trancher', 'choix'], ['crea', 'Étapes de la création', 'crea'],
      ['contexte', 'Ce qu’on sait déjà', 'long']]
  },
  bibliotheque: {
    nom: 'Infos et liens', ajout: 'Ajouter une info ou un lien', un: 'Info ou lien', groupe: 'type', statut: 'fiabilite',
    aide: 'Les sites utiles, les chiffres clés et les règles, avec leurs liens. Pour un document, utilisez l’onglet Fichiers.',
    champs: [
      ['nom', 'Nom', 'long'], ['type', 'Type', 'choix'], ['info', 'Ce qu’il faut savoir', 'long'],
      ['lien', 'Lien', 'texte'], ['fiabilite', 'Fiabilité', 'statut'], ['crea', 'Étapes de la création', 'crea']]
  },
  brouillons: {
    nom: 'Outils', ajout: 'Ajouter une idée d’outil', un: 'Idée d’outil', statut: 'statut',
    aide: 'En haut, nos outils : on les complète à plusieurs, au fur et à mesure. En dessous, les idées de nouveaux outils, avec leur état.',
    champs: [
      ['nom', 'Outil', 'texte'], ['statut', 'État', 'statut'], ['qui', 'Qui s’en occupe', 'choix'],
      ['but', 'À quoi ça sert', 'long'], ['manque', 'Ce qui manque', 'long'], ['lien', 'Lien', 'texte'],
      ['remarques', 'Vos remarques', 'long'], ['crea', 'Étapes de la création', 'crea']]
  },
  clients: {
    nom: 'Clients', ajout: 'Ajouter un client', un: 'Client', groupe: 'statut', statut: 'statut',
    aide: 'Les entreprises qui pourraient devenir clientes. Après un appel ou un rendez-vous, touchez « Noter un échange » : la date et votre prénom s’ajoutent seuls. N’écrivez que des coordonnées professionnelles.',
    champs: [
      ['nom', 'Entreprise', 'texte'], ['ville', 'Ville', 'texte'], ['taille', 'Taille ou secteur', 'texte'],
      ['statut', 'Où on en est', 'statut'], ['contact', 'Personne à contacter', 'texte'], ['coordonnees', 'Comment la joindre (pro)', 'texte'],
      ['action', 'Prochaine action', 'long'], ['pourLe', 'Pour le', 'date'], ['qui', 'Qui s’en occupe', 'choix'],
      ['echanges', 'Historique des échanges', 'long']]
  }
};
// Démarches et Questions n'ont plus d'onglet : elles sont rangées dans l'onglet Étapes (« creation »), qui mène aussi à leurs listes complètes.
const ORDRE = ['accueil', 'creation', 'messages', 'reunions', 'rendezvous', 'clients', 'bibliotheque', 'brouillons', 'fichiers', 'notes'];
const DANS_ETAPES = ['demarches', 'questions'];
// Dans la barre : 4 onglets et le menu « Plus ». Les messages s'ouvrent par la bulle du haut, à côté de celle du compte.
// Toutes les adresses (#messages, #reunions, #fichiers…) marchent comme avant.
const BARRE = ['accueil', 'creation', 'brouillons', 'fichiers'];
const PLUS = ['reunions', 'rendezvous', 'clients', 'bibliotheque', 'notes'];
const NOMS = { accueil: 'Accueil', creation: 'Étapes', messages: 'Messages', reunions: 'Réunions', fichiers: 'Fichiers', notes: 'Mes notes', equipe: 'Équipe et compte' };
const TYPES = ['Site utile', 'Chiffre clé', 'Règle', 'Contact', 'Outil validé'];
const COLLS = Object.keys(ONGLETS).concat(['fichiers', 'membres', 'reglages']);

/* ---------- Petits outils ---------- */
const B = window.BASE;
const $ = (s, r) => (r || document).querySelector(s);
const racine = $('#racine'), fiche = $('#fiche'), avis = $('#avis');
const ech = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const avecLiens = v => ech(v).replace(/https?:\/\/[^\s<]+[^\s<.,;:!?)]/g,
  u => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 42)}</a>`)
  .replace(/\n/g, '<br>');
const sansAccent = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const deux = n => String(n).padStart(2, '0');
const jourISO = d => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
const aujourdhui = () => jourISO(new Date());
const dateFr = (iso, long) => {
  if (!/^\d{4}-\d\d-\d\d$/.test(iso || '')) return '';
  const [a, m, j] = iso.split('-').map(Number), o = { day: 'numeric', month: long ? 'long' : 'short' };
  if (long) o.weekday = 'long';
  if (a !== new Date().getFullYear()) o.year = 'numeric';
  return new Date(a, m - 1, j).toLocaleDateString('fr-FR', o);
};
const taille = n => n < 1024 ? n + ' o' : n < 1048576 ? Math.round(n / 1024) + ' Ko' : (n / 1048576).toFixed(1).replace('.0', '').replace('.', ',') + ' Mo';
const pluriel = (n, un, pl) => n + ' ' + (n > 1 ? pl : un);
const retenir = (k, v) => { try { if (v === undefined) return localStorage.getItem('suivi_' + k); localStorage.setItem('suivi_' + k, v); } catch (e) { return null; } };

let minuteur;
function dire(texte, action, f) {
  clearTimeout(minuteur);
  avis.innerHTML = `<span>${ech(texte)}</span>` + (action ? `<button type="button">${ech(action)}</button>` : '');
  avis.className = 'la';
  if (action) $('button', avis).onclick = () => { avis.className = ''; f(); };
  minuteur = setTimeout(() => { avis.className = ''; }, action ? 9000 : 4000);
}
const ERREURS = {
  'auth/invalid-credential': 'Adresse ou mot de passe incorrect.',
  'auth/wrong-password': 'Adresse ou mot de passe incorrect.',
  'auth/user-not-found': 'Adresse ou mot de passe incorrect.',
  'auth/invalid-email': 'Cette adresse mail n’est pas valide.',
  'auth/email-already-in-use': 'Un compte existe déjà avec cette adresse. Choisissez « Se connecter ».',
  'auth/weak-password': 'Mot de passe trop court : 8 caractères au minimum.',
  'auth/too-many-requests': 'Trop d’essais. Attendez quelques minutes, puis recommencez.',
  'auth/network-request-failed': 'Pas de connexion internet. Vérifiez le réseau, puis recommencez.',
  'auth/operation-not-allowed': 'La connexion par mail n’est pas activée dans Firebase (Authentication > Sign-in method).',
  'permission-denied': 'Accès refusé. Vérifiez que vous êtes toujours dans l’équipe.',
  'resource-exhausted': 'La limite gratuite du jour est atteinte. Réessayez demain.',
  'unavailable': 'Impossible de joindre les données. Vérifiez la connexion internet.'
};
const messageErreur = e => ERREURS[e && e.code] || (e && e.message) || 'Une erreur est survenue.';
// Hors ligne, Firebase garde la modification et l'envoie au retour du réseau (voir base.js).
function enregistre(promesse, ok) {
  if (!navigator.onLine) {
    dire(B.gardeHorsLigne && B.gardeHorsLigne() ? 'Pas de réseau : c’est gardé sur cet appareil et ça partira au retour de la connexion.'
      : 'Pas de réseau. Gardez l’appli ouverte : l’envoi se fera au retour de la connexion.');
    promesse.catch(e => dire(messageErreur(e)));
    return;
  }
  promesse.then(() => { if (ok) dire(ok); }, e => dire(messageErreur(e)));
}

// Pour ce que l'appli enregistre d'elle-même (la date de visite) : pas de message, même en cas d'échec.
const enregistreSansBruit = promesse => { promesse.catch(() => {}); };

/* ---------- État ---------- */
const etat = { persoOuverts: {}, qui: null, moi: null, onglet: 'accueil', donnees: {}, charge: {}, filtres: {}, arrets: [], envoi: null, depuis: 0, copie: {}, refus: {},
  ecoutesMsg: null, messages: {}, msgCharge: {}, msgRefus: false, lusIci: {}, conv: null, serveur: {}, msgServeur: {} };
// Onglets ajoutés après coup : tant que les règles Firebase ne sont pas publiées, ils affichent un message au lieu de tout bloquer.
const NOUVEAUX = ['clients'];
COLLS.forEach(c => { etat.donnees[c] = []; });
const D = c => etat.donnees[c];
const reglages = () => D('reglages').find(r => r.id === 'app') || {};
const monNom = () => (etat.moi && etat.moi.nom) || etat.qui.mail;
const signature = () => ({ majPar: monNom(), majLe: Date.now() });
const prenoms = () => D('membres').map(m => m.nom).filter(Boolean);
// « Qui » : un, deux ou trois prénoms cochés, gardés sous la forme « Alix et Basile » ou « Alix, Basile et Carole ».
// Rien de coché : à décider. Les anciennes valeurs « Tous » et « À décider » restent comprises.
function nomsDans(v) {
  v = String(v || '').trim();
  if (!v || v === 'À décider') return [];
  if (v === 'Tous') return prenoms();
  return v.split(/\s*,\s*|\s+et\s+/).filter(Boolean);
}
const joindre = l => l.length < 2 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];
const concerne = (x, p) => p === 'À décider' ? !nomsDans(x.qui).length : nomsDans(x.qui).includes(p);
function cochesQui(titre, v) {
  const dans = nomsDans(v), l = [...new Set(prenoms().concat(dans))];
  return `<fieldset class="qui-choix"><legend>${titre}</legend><div class="puces">${l.map(p => `<label class="puce"><input type="checkbox" name="qui" value="${ech(p)}"${dans.includes(p) ? ' checked' : ''}><span>${ech(p)}</span></label>`).join('')}</div>
    <p class="petit">Cochez une, deux ou trois personnes. Personne de coché : à décider.</p></fieldset>`;
}
const quiCoches = r => joindre([...r.querySelectorAll('input[name=qui]:checked')].map(i => i.value));

function options(coll, champ) {
  let base = [];
  if (champ === 'qui') base = prenoms().concat(['Tous', 'À décider']);
  if (champ === 'etape') base = reglages().etapes || [];
  if (champ === 'echeance') base = reglages().echeances || [];
  if (champ === 'theme') base = reglages().themes || [];
  if (champ === 'type') base = TYPES;
  const vus = D(coll).map(x => x[champ]).filter(Boolean);
  return [...new Set(base.concat(vus))];
}
const listeStatuts = (coll, champ) => champ === 'fiabilite' ? STATUTS.fiabilite : STATUTS[coll];
const enRetard = d => d.pourLe && d.pourLe < aujourdhui() && !['Fait', 'Client', 'Pas intéressée'].includes(d.statut);

/* ---------- Connexion ---------- */
function cadreEntree(contenu) {
  arreter();
  racine.innerHTML = `<main class="entree"><h1>Suivi du projet</h1><div class="entree-corps">${contenu}</div></main>`;
}
function ecranConnexion(mode) {
  const creer = mode === 'creer', oubli = mode === 'oubli';
  cadreEntree(`
    <h2>${creer ? 'Créer mon compte' : oubli ? 'Mot de passe oublié' : 'Se connecter'}</h2>
    ${creer ? '<p>Utilisez l’adresse mail sur laquelle vous avez été invité.</p>' : ''}
    <form id="fEntree">
      <label>Adresse mail<input name="mail" type="email" autocomplete="email" required></label>
      ${oubli ? '' : `<label>Mot de passe<input name="mdp" type="password" minlength="${creer ? 8 : 1}" autocomplete="${creer ? 'new-password' : 'current-password'}" required></label>`}
      ${creer ? '<p class="petit">8 caractères au minimum.</p>' : ''}
      <p class="erreur" role="alert"></p>
      <button class="plein">${creer ? 'Créer mon compte' : oubli ? 'Recevoir le lien par mail' : 'Se connecter'}</button>
    </form>
    <p class="choix">
      ${creer || oubli ? '<button type="button" class="lien" data-mode="">J’ai déjà un compte</button>'
        : '<button type="button" class="lien" data-mode="creer">Créer mon compte</button><button type="button" class="lien" data-mode="oubli">Mot de passe oublié</button>'}
    </p>`);
  racine.querySelectorAll('[data-mode]').forEach(b => { b.onclick = () => ecranConnexion(b.dataset.mode); });
  $('#fEntree').onsubmit = async ev => {
    ev.preventDefault();
    const f = ev.target, bouton = $('button', f), err = $('.erreur', f), m = f.mail.value.trim();
    err.textContent = ''; bouton.disabled = true;
    try {
      if (oubli) { await B.motDePasseOublie(m); ecranConnexion(); dire('Si un compte existe, le mail est parti. Regardez aussi dans les indésirables.'); }
      else if (creer) await B.inscription(m, f.mdp.value);
      else await B.connexion(m, f.mdp.value);
    } catch (e) { err.textContent = messageErreur(e); bouton.disabled = false; }
  };
}
function ecranConfirmation() {
  cadreEntree(`
    <h2>Confirmez votre adresse</h2>
    <p>Un mail est parti à <b>${ech(etat.qui.mail)}</b>. Ouvrez le lien qu’il contient, puis revenez ici. Regardez aussi dans les indésirables.</p>
    <p class="erreur" role="alert"></p>
    <button class="plein" id="ok">C’est fait, continuer</button>
    <p class="choix"><button class="lien" id="encore">Renvoyer le mail</button><button class="lien" id="sortir">Changer de compte</button></p>`);
  $('#ok').onclick = async () => {
    try {
      if (await B.verifierConfirmation()) { etat.qui.confirme = true; entrer(); }
      else $('.erreur').textContent = 'L’adresse n’est pas encore confirmée. Ouvrez le lien reçu par mail, puis réessayez.';
    } catch (e) { $('.erreur').textContent = messageErreur(e); }
  };
  $('#encore').onclick = () => B.renvoyerConfirmation().then(() => dire('Mail renvoyé.'), e => dire(messageErreur(e)));
  $('#sortir').onclick = () => B.deconnexion();
}
function ecranPasInvite() {
  cadreEntree(`
    <h2>Pas encore d’invitation</h2>
    <p>Votre compte <b>${ech(etat.qui.mail)}</b> est créé, mais cette adresse n’est pas dans l’équipe. Demandez au créateur du suivi de l’ajouter, puis réessayez.</p>
    <button class="plein" id="ok">Réessayer</button>
    <p class="choix"><button class="lien" id="sortir">Changer de compte</button></p>`);
  $('#ok').onclick = entrer; $('#sortir').onclick = () => B.deconnexion();
}
async function entrer() {
  racine.innerHTML = '<p class="attente">Ouverture…</p>';
  try {
    etat.moi = await B.monAcces();
    if (!etat.moi) return ecranPasInvite();
    demarrer();
  } catch (e) {
    cadreEntree(`<h2>Connexion impossible</h2><p>${ech(messageErreur(e))}</p><button class="plein" id="ok">Réessayer</button>
      <p class="choix"><button class="lien" id="sortir">Changer de compte</button></p>`);
    $('#ok').onclick = entrer; $('#sortir').onclick = () => B.deconnexion();
  }
}
function arreter() {
  etat.arrets.forEach(f => f()); etat.arrets = [];
  Object.values(etat.ecoutesMsg || {}).forEach(f => f()); etat.ecoutesMsg = null; clearTimeout(etat.attente);
  COLLS.forEach(c => { etat.donnees[c] = []; }); etat.charge = {};
  if (fiche.open) fiche.close();
}
function demarrer() {
  arreter();
  const voulu = location.hash.slice(1);
  etat.onglet = ORDRE.includes(voulu) || DANS_ETAPES.includes(voulu) || horsOnglet(voulu) ? voulu : 'accueil';
  // « Nouveau » = changé depuis la dernière ouverture de l'appli sur cet appareil.
  const vu = 'vu_' + etat.qui.mail;
  etat.depuisLocal = Number(retenir(vu)) || 0; retenir(vu, String(Date.now()));
  etat.depuis = etat.depuisLocal || Date.now() - 7 * 864e5;
  etat.ouvertLe = Date.now(); etat.nouveautesFaites = false; etat.signales = new Set();
  etat.copie = {}; etat.refus = {}; etat.serveur = {}; etat.msgServeur = {}; etat.parti = 0;
  etat.ecoutesMsg = {}; etat.messages = {}; etat.msgCharge = {}; etat.msgRefus = false; etat.lusIci = {}; etat.conv = null;
  cadre();
  ecouterMessages();
  etat.arrets = COLLS.map(c => B.ecoute(c, (liste, meta) => {
    etat.donnees[c] = liste.sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
    etat.charge[c] = true; etat.serveur[c] = !(meta && meta.cache);
    if (c === 'membres') {
      const m = liste.find(x => x.id === etat.qui.mail);
      if (m) etat.moi = m;
      ecouterMessages();
    }
    actualiser(c);
    if (c === 'membres' || c === 'reglages') badgeMessages();
    if (c === 'fichiers' && etat.vueNotes) etat.vueNotes();
    nouveautes(); signalerPourMoi(c);
    copieAuto();
  }, e => {
    if (e.code === 'permission-denied' && NOUVEAUX.includes(c)) { etat.refus[c] = true; etat.charge[c] = etat.serveur[c] = true; actualiser(c); nouveautes(); copieAuto(); }
    else if (e.code === 'permission-denied') { arreter(); entrer(); } else dire(messageErreur(e));
  }));
  attendreServeur();
}

/* ---------- Cadre et navigation ---------- */
function cadre() {
  racine.innerHTML = `
    ${B.apercu ? '<p class="apercu">Aperçu : vous pouvez tout essayer, mais rien n’est enregistré.</p>' : ''}
    <header>
      <div class="tete"><h1>Suivi du projet</h1><span class="tete-bulles"><a id="bulleMsg" href="#messages" aria-label="Messages"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z" fill="currentColor"/></svg></a><button id="compte" aria-label="Équipe et compte"></button></span></div>
      <nav aria-label="Onglets">${BARRE.map(o => `<a href="#${o}" data-o="${o}">${nomOnglet(o)}</a>`).join('')}
        <div class="plus"><button type="button" id="plus" aria-expanded="false" aria-controls="menuPlus">Plus<span class="point" hidden><span class="cache"> (du nouveau)</span></span><span class="fleche" aria-hidden="true">▾</span></button>
          <ul id="menuPlus" hidden>${PLUS.map(o => `<li><a href="#${o}" data-o="${o}">${nomOnglet(o)}<span class="point" hidden><span class="cache"> (du nouveau)</span></span></a></li>`).join('')}</ul></div></nav>
    </header>
    <p id="horsligne" hidden>Pas de connexion internet. Vous voyez les dernières données reçues.</p>
    <main id="page"></main>`;
  $('#compte').onclick = () => { location.hash = 'equipe'; };
  brancherPlus(); reseau(); page();
}
const nomOnglet = o => ONGLETS[o] ? ONGLETS[o].nom : NOMS[o];
// Le menu « Plus » : s'ouvre au doigt, à la souris ou au clavier ; se ferme avec Échap, en touchant ailleurs, ou en le quittant au clavier.
function brancherPlus() {
  const b = $('#plus'), m = $('#menuPlus'), z = b.parentNode, liens = () => [...m.querySelectorAll('a')];
  const ouvre = (v, focus) => { b.setAttribute('aria-expanded', v); m.hidden = !v; if (v && focus) liens()[focus === 'fin' ? liens().length - 1 : 0].focus(); };
  b.onclick = ev => ouvre(m.hidden, ev.detail === 0 && 'debut');
  b.onkeydown = ev => { if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); ouvre(true, ev.key === 'ArrowUp' ? 'fin' : 'debut'); } };
  m.onkeydown = ev => {
    const l = liens(), i = l.indexOf(document.activeElement);
    const va = j => { ev.preventDefault(); l[(j + l.length) % l.length].focus(); };
    if (ev.key === 'ArrowDown') va(i + 1); else if (ev.key === 'ArrowUp') va(i - 1);
    else if (ev.key === 'Home') va(0); else if (ev.key === 'End') va(l.length - 1);
  };
  z.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !m.hidden) { ev.preventDefault(); ouvre(false); b.focus(); } });
  z.addEventListener('focusout', ev => { if (!z.contains(ev.relatedTarget) && ev.relatedTarget) ouvre(false); });
  m.onclick = ev => { if (ev.target.closest('a')) ouvre(false); };
  document.addEventListener('pointerdown', ev => { if (!m.hidden && !z.contains(ev.target)) ouvre(false); });
}
// Un point sur « Plus » (et sur la ligne du menu) quand quelqu'un d'autre a changé quelque chose dans une de ces pages depuis
// votre dernière visite de la page. Ce qui est « vu » est retenu sur l'appareil.
function pointsPlus() {
  const b = $('#plus'); if (!b) return;
  const base = Number(etat.depuis) || 0, l = PLUS.length && etat.charge.membres ? changements(base) : [];
  let un = false;
  PLUS.forEach(o => {
    const vu = Math.max(base, Number(retenir('vu_' + o)) || 0), neuf = o !== etat.onglet && l.some(c => c.o === o && c.le > vu);
    const pt = $(`#menuPlus a[data-o="${o}"] .point`); if (pt) pt.hidden = !neuf;
    un = un || neuf;
  });
  b.querySelector('.point').hidden = !un;
}
const reseau = () => { const h = $('#horsligne'); if (h) h.hidden = navigator.onLine; };
addEventListener('online', reseau); addEventListener('offline', reseau);
addEventListener('hashchange', () => {
  if (!$('#page')) return;
  const o = location.hash.slice(1);
  if (o === etat.onglet || !(ORDRE.includes(o) || DANS_ETAPES.includes(o) || horsOnglet(o))) return;
  // Remonter en haut avant de dessiner : la page peut ensuite descendre d'elle-même (« Continuer l'étape »).
  etat.onglet = o; scrollTo(0, 0); page();
});
function page() {
  const o = etat.onglet;
  document.querySelectorAll('nav a').forEach(a => {
    const ici = a.dataset.o === (DANS_ETAPES.includes(o) ? 'creation' : horsOnglet(o) && o !== 'equipe' ? 'brouillons' : o);
    if (ici) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const bm = $('#bulleMsg'); if (bm) { if (o === 'messages') bm.setAttribute('aria-current', 'page'); else bm.removeAttribute('aria-current'); }
  // Sur une page du menu : « Plus » est l'onglet allumé, et dit quelle page est ouverte (pour les lecteurs d'écran).
  const pl = $('#plus'), dansPlus = PLUS.includes(o);
  if (pl) { pl.classList.toggle('actif', dansPlus); if (dansPlus) pl.setAttribute('aria-label', `Plus, page ouverte : ${nomOnglet(o)}`); else pl.removeAttribute('aria-label'); $('#menuPlus').hidden = true; pl.setAttribute('aria-expanded', 'false'); }
  if (dansPlus) retenir('vu_' + o, String(Date.now()));
  pointsPlus();
  $('#compte').textContent = (monNom()[0] || '?').toUpperCase();
  if (o === 'accueil') pageAccueil();
  else if (o === 'messages') { etat.conv = etat.convVoulue || null; etat.convVoulue = null; pageMessages(); }
  else if (o === 'fichiers') pageFichiers();
  else if (o === 'notes') pageNotes();
  else if (o === 'equipe') pageEquipe();
  else if (o === 'reunions') pageReunions();
  else if (o === 'creation') pageCreation();
  else if (o === 'site') pageSite();
  else if (o === 'creneaux') pageCreneaux();
  else if (PAGES_CHIFFRES[o]) PAGES_CHIFFRES[o]();
  else if (['bmc', 'soncase'].includes(o) || /^tableau-/.test(o)) pageTableau(o);
  else pageListe(o);
}
// Des données viennent d'arriver : on ne redessine que ce qui en dépend.
function actualiser(c) {
  if (!$('#page')) return;
  const o = etat.onglet;
  if (c === 'membres') $('#compte').textContent = (monNom()[0] || '?').toUpperCase();
  if (PLUS.includes(o)) retenir('vu_' + o, String(Date.now()));
  pointsPlus();
  if (o === 'accueil') pageAccueil();
  else if (o === 'messages') { if (c === 'membres') { if (etat.conv) fil(); else listeConv(); } }
  else if (ONGLETS[o] && (c === o || c === 'membres' || c === 'reglages')) { filtresListe(o); lignes(o); if (o === 'brouillons') cartesOutils(); }
  else if (o === 'reunions') listeReunions();
  else if (o === 'creation') { if (['reglages', 'demarches', 'questions', 'bibliotheque', 'brouillons', 'fichiers'].includes(c)) { if (document.activeElement && document.activeElement.matches('[data-rep],[data-moi]')) etat.creaEnAttente = true; else pageCreation(); } }
  else if (PAGES_CHIFFRES[o]) { if (c === 'reglages' || c === 'membres') actualiserChiffres(PAGES_CHIFFRES[o]); }
  else if (horsOnglet(o) && o !== 'equipe') { if (c === 'reglages') ({ site: pageSite, creneaux: pageCreneaux }[o] || (() => dessinerIdees(o)))(); }
  else if (o === 'fichiers' && c === 'fichiers') listeFichiers();
  else if (o === 'equipe' && (c === 'membres')) pageEquipe();
}

/* ---------- Les étapes de la création d'entreprise : une liste à cocher, pour toute l'équipe ---------- */
// D'après les guides de Bpifrance Création, des CCI et d'Entreprendre Service Public.
// Chaque case a un identifiant fixe : on peut corriger un texte sans perdre les coches. Ne jamais réutiliser un identifiant.
// Ce qui est coché est rangé dans reglages/creation : c_<id> = 'fait' ou 'non' (pas pour nous), q_<id> = qui, t_<id> = quand.
const CREATION = [
  { k: 'avant', nom: 'Étape 1 – Notre idée et nous', court: '1. Notre idée et nous',
    intro: 'La question : savons-nous ce que nous vendons, à qui, et sommes-nous prêts (temps, argent, compétences) ?', cases: [
      ['av1', 'Écrire l’idée en quelques lignes : quel produit ou service, pour quels clients, pour répondre à quel besoin.'],
      ['av2', 'Si l’idée est nouvelle, pouvoir prouver qu’elle vient de soi, par exemple en la datant avec une enveloppe e-Soleau de l’INPI.'],
      ['av3', 'Faire son bilan personnel : motivations, compétences, expérience, argent disponible, contraintes personnelles et familiales.'],
      ['av5', 'Combler les manques : se former, trouver des associés ou des partenaires, ou décaler le calendrier.'],
      ['av6', 'Si on est plusieurs : se répartir les rôles et se mettre d’accord sur les objectifs de chacun (conseil).'],
      ['av7', 'Se faire accompagner : réunions d’information de la CCI (ou de la Chambre de métiers pour l’artisanat), réseaux d’aide aux créateurs, outil gratuit « Mon Pass Créa » de Bpifrance.']] },
  { k: 'marche', nom: 'Étape 2 – L’étude de marché', court: '2. L’étude de marché', outil: ['bmc', 'Ouvrir notre BMC'],
    intro: 'La question : des clients existent-ils vraiment, combien, qui sont les concurrents, et à quel prix vendre ? Outil possible pour cette étape et les suivantes : le BMC (Business Model Canvas), qui décrit le projet en 9 cases. Les CCI le travaillent dans leurs formations. Ce n’est pas une étape obligatoire, mais une aide pour avancer plus vite.', cases: [
      ['em1', 'Décrire ses clients cibles (le « client type ») et leurs attentes.'],
      ['em9', 'Choisir la zone géographique, et l’emplacement si l’activité en a besoin.'],
      ['em2', 'Estimer combien de clients possibles il y a dans la zone (conseil).'],
      ['em3', 'Repérer les concurrents : ce qu’ils proposent, à quel prix, et se situer face à eux.'],
      ['em10', 'Repérer ses futurs fournisseurs.'],
      ['em4', 'Interroger des clients potentiels avec un questionnaire.'],
      ['em5', 'Tester l’offre en vrai : par exemple une page web de présentation avec un bouton de contact.'],
      // av8 était dans l'étape 1 du guide : il a sa place ici, une fois l'offre connue. Son identifiant ne change pas, pour garder la réponse et la coche.
      ['av8', 'Si possible, tester l’activité sans créer d’entreprise : couveuse, coopérative d’activité, portage salarial, incubateur.'],
      ['em11', 'Adapter son produit ou service aux résultats.'],
      ['em6', 'Fixer un prix acceptable et estimer le chiffre d’affaires.'],
      ['em7', 'Prévoir les premières actions de vente et de fidélisation des clients.'],
      ['em8', 'Commencer à se constituer un réseau (par exemple sur LinkedIn).'],
      'Outil : le BMC en 9 cases (pas obligatoire, ne compte pas dans l’avancement)',
      ['bm1', 'Case 1 – Les clients : qui achète, qui utilise, quels groupes de clients différents.', 'outil'],
      ['bm2', 'Case 2 – L’offre : ce qu’on vend, à quel besoin ça répond, ce qui la distingue des concurrents.', 'outil'],
      ['bm3', 'Case 3 – Les canaux : comment les clients nous connaissent et achètent (site, boutique, réseaux sociaux, vente directe).', 'outil'],
      ['bm4', 'Case 4 – La relation client : comment on attire et fidélise les clients.', 'outil'],
      ['bm5', 'Case 5 – Les revenus : comment les clients paient (prix fixe, abonnement, à la commande).', 'outil'],
      ['bm6', 'Case 6 – Les ressources : ce dont on a besoin (local, matériel, personnes, savoir-faire, site).', 'outil'],
      ['bm7', 'Case 7 – Les activités principales : ce qu’on fait chaque jour pour que ça marche.', 'outil'],
      ['bm8', 'Case 8 – Les partenaires : fournisseurs, sous-traitants, prescripteurs.', 'outil'],
      ['bm9', 'Case 9 – Les coûts : charges fixes (loyer, salaires) et charges variables (achats, sous-traitance).', 'outil']] },
  { k: 'previsionnel', nom: 'Étape 3 – Le prévisionnel', court: '3. Le prévisionnel', outil: ['prevision', 'Ouvrir notre prévisionnel simple'],
    intro: 'La question : les chiffres tiennent-ils ? Bpifrance la découpe en trois : quand l’entreprise sera-t-elle rentable, combien d’argent faut-il pour démarrer, et l’argent qui entre couvrira-t-il les dépenses toute l’année ? Outil gratuit : le business plan en ligne de Bpifrance Création calcule ces tableaux.', cases: [
      ['pr1', 'Lister ce qu’il faut acheter pour démarrer (les investissements : matériel, véhicule, site, stock de départ).'],
      ['pr2', 'Estimer le chiffre d’affaires, année par année, à partir de l’étude de marché.'],
      ['pr3', 'Lister les coûts : fixes (loyer, assurance, comptable) et variables (achats, sous-traitance).'],
      ['pr4', 'Prévoir la rémunération du ou des créateurs, et à partir de quand (conseil).'],
      ['pr9', 'Faire le compte de résultat prévisionnel : ventes moins dépenses = bénéfice ou perte, sur 3 ans.'],
      ['pr5', 'Faire le plan de trésorerie mois par mois : quand l’argent entre, quand il sort, quand il risque de manquer.'],
      ['pr6', 'Calculer le besoin en fonds de roulement : l’argent à avancer en attendant que les clients paient.'],
      ['pr10', 'Faire le plan de financement initial : ce qu’il faut au départ, et d’où vient l’argent.'],
      ['pr7', 'Calculer le seuil de rentabilité : ce qu’il faut vendre pour couvrir toutes les dépenses.'],
      ['pr8', 'Ne pas sous-estimer ses besoins. Si les chiffres ne tiennent pas, revoir le projet avant d’aller plus loin.']] },
  { k: 'bp', nom: 'Étape 4 – Le business plan', court: '4. Le business plan',
    intro: 'La question : notre dossier est-il prêt à convaincre ? Le business plan est un document écrit qui présente tout le projet. Il sert à convaincre les banques, les investisseurs et les organismes d’aide. Il rassemble le travail des étapes 1 à 3.', cases: [
      ['bp1', 'Une page de présentation du projet, le « pitch ».'],
      ['bp2', 'Le ou les créateurs : parcours, motivations, objectifs, équipe et partenaires.'],
      ['bp3', 'Le produit ou service et le business model : comment l’entreprise gagne de l’argent.'],
      ['bp4', 'Le résumé de l’étude de marché : clients, concurrents, positionnement, stratégie de lancement.'],
      ['bp7', 'Le statut juridique envisagé (il sera confirmé à l’étape 6).'],
      ['bp5', 'Le résumé du prévisionnel : les tableaux chiffrés de l’étape 3.'],
      ['bp8', 'Relire pour qu’il soit réaliste, court et précis, avec des chiffres.'],
      ['bp9', 'L’adapter à chaque lecteur : banque, investisseur, organisme d’aide.']] },
  { k: 'financement', nom: 'Étape 5 – Le financement', court: '5. Le financement', outil: ['planfi', 'Ouvrir notre plan de financement'],
    intro: 'La question : où trouver l’argent du démarrage ? Le montant vient du plan de financement initial (étape 3), et le business plan sert à le demander.', cases: [
      ['fi2', 'Lister ce qu’on peut mobiliser facilement : épargne, apports des associés, matériel déjà possédé.'],
      ['fi3', 'Demander un prêt d’honneur : prêt sans intérêts à la personne, accordé par des réseaux d’aide aux créateurs.'],
      ['fi4', 'Demander un prêt bancaire si besoin, et chercher une garantie de prêt.'],
      ['fi5', 'Regarder les autres solutions : microcrédit, financement participatif (crowdfunding), investisseurs.'],
      ['fi6', 'Chercher les aides (région, Bpifrance, collectivités) avec un réseau d’accompagnement qui les connaît.'],
      ['fi7', 'Vérifier le droit à l’ACRE, une baisse des cotisations sociales la première année. Réformée en 2026, elle est réservée à certains profils et se demande à l’Urssaf dans les 60 jours après le début d’activité.'],
      ['fi8', 'Si on touche le chômage : demander à France Travail ce qu’on garde en créant (conseil).']] },
  { k: 'statut', nom: 'Étape 6 – Le choix définitif du statut juridique', court: '6. Le statut juridique', outil: ['statuts', 'Ouvrir notre comparatif des statuts'],
    intro: 'La question : quelle forme d’entreprise, définitivement ? Le business plan indique le statut envisagé ; on le confirme ici, une fois le financement connu, car l’apport, un nouvel associé ou un investisseur peuvent changer le bon choix. Ce choix touche le patrimoine du créateur, sa protection sociale et ses impôts.',
    tableau: [['Seul', 'Entreprise individuelle (micro-entreprise ou classique), ou société à un associé (EURL, SASU)'], ['Plusieurs associés', 'Société : SARL ou SAS, sans capital minimum']], cases: [
      ['st1', 'Partir sans idée toute faite : comparer les statuts selon son projet et sa situation (outil de choix du statut sur Bpifrance Création).'],
      ['st9', 'Comparer pour chaque statut : protection de ses biens personnels, cotisations et protection sociale, impôts.'],
      ['st3', 'Choisir comment l’entreprise est imposée : impôt sur le revenu ou impôt sur les sociétés.'],
      ['st5', 'Pour une société : décider des apports de chacun (argent, biens, savoir-faire) et de la répartition du capital.'],
      ['st6', 'Pour une société : désigner le dirigeant, président ou gérant (conseil).'],
      ['st7', 'À plusieurs : écrire un pacte d’associés pour prévoir les désaccords et les départs (conseil).'],
      ['st8', 'Faire valider le choix par un professionnel : expert-comptable, avocat ou conseiller CCI.']] },
  { k: 'formalites', nom: 'Étape 7 – Les formalités', court: '7. Les formalités',
    intro: 'La question : comment créer officiellement l’entreprise ? Toutes les entreprises se déclarent en ligne sur le guichet unique de l’INPI. Une société demande des étapes en plus.', cases: [
      'Pour toutes les entreprises',
      ['fo1', 'Faire l’autodiagnostic gratuit de l’INPI, des CCI et des Chambres de métiers : 7 questions pour vérifier que le projet est prêt (securisez-projet-formalite.inpi.fr).'],
      ['fo2', 'Choisir le nom et vérifier auprès de l’INPI qu’il n’est pas déjà pris.'],
      ['fo3', 'Choisir l’adresse de l’entreprise (le domicile est possible si rien ne l’interdit).'],
      ['fo4', 'Vérifier si l’activité demande un diplôme, une carte ou une autorisation (conseil).'],
      ['fo5', 'Déclarer l’entreprise sur le guichet unique de l’INPI.'],
      ['fo6', 'Recevoir le numéro SIREN de l’entreprise, et un numéro SIRET par lieu d’activité.'],
      'En plus, pour une société',
      ['fo7', 'Rédiger et signer les statuts : le contrat qui fixe les règles de la société.'],
      ['fo8', 'Ouvrir un compte bancaire professionnel et y déposer le capital (obligatoire pour une SAS ou une SARL).'],
      ['fo9', 'Publier une annonce légale dans un journal habilité du département.'],
      ['fo10', 'Déclarer les bénéficiaires effectifs : les personnes qui contrôlent la société.'],
      ['fo11', 'Recevoir le Kbis, la carte d’identité de la société : la banque débloque alors le capital.']] },
  { k: 'apres', nom: 'Après : démarrer l’entreprise', court: 'Après : démarrer',
    intro: 'La question : l’entreprise tourne-t-elle comme prévu ?', cases: [
      'Les premières obligations',
      ['ap1', 'Ouvrir un compte bancaire séparé pour l’activité (obligatoire pour une société).'],
      ['ap2', 'Souscrire les assurances obligatoires, et celles utiles pour le local, le matériel et le véhicule.'],
      ['ap3', 'Protéger sa marque, son logo ou ses brevets auprès de l’INPI si besoin.'],
      ['ap7', 'Mettre en place la comptabilité et la gestion des cotisations sociales, seul avec un logiciel ou avec un expert-comptable.'],
      ['ap4', 'Créer ses espaces en ligne : espace professionnel sur impots.gouv.fr et compte Urssaf (conseil).'],
      ['ap5', 'Demander l’ACRE à l’Urssaf dans les 60 jours, si on y a droit.'],
      ['ap6', 'Déposer la déclaration initiale de cotisation foncière des entreprises (CFE, formulaire 1447-C-SD) au plus tard le 31 décembre de l’année de création.'],
      ['ap8', 'Préparer les factures : toutes les entreprises doivent pouvoir recevoir des factures électroniques depuis le 1er septembre 2026 ; les PME et micro-entreprises devront en émettre à partir du 1er septembre 2027.'],
      ['ap9', 'Faire ses déclarations à temps (Urssaf, impôts, TVA) et surveiller les seuils qui changent chaque année (conseil).'],
      ['ap11', 'En cas d’embauche : faire la déclaration préalable à l’embauche et respecter le droit du travail (conseil).'],
      'Les premières actions commerciales',
      ['ap13', 'Préparer les supports de vente : présentation de l’offre, tarifs, devis et contrats types (conseil).'],
      ['ap14', 'Faire connaître l’entreprise : site, réseaux sociaux, réseau personnel et professionnel (conseil).'],
      ['ap15', 'Lancer les premières actions commerciales et les premières ventes.'],
      ['ap12', 'Comparer les premiers résultats aux prévisions, et ajuster si besoin.'],
      ['ap16', 'Profiter du suivi après création proposé par la CCI ou les réseaux d’accompagnement.'],
      'Organiser l’entreprise et suivre ses indicateurs de gestion',
      ['ap17', 'Organiser l’entreprise : répartir les tâches, choisir les outils (facturation, suivi des clients, classement) (conseil pour le détail).'],
      ['ap18', 'Mettre en place des indicateurs de gestion, par exemple chiffre d’affaires, trésorerie, marge, nombre de clients, délais de paiement (exemples : conseil).'],
      ['ap19', 'Les suivre chaque mois dans un tableau de bord et faire le point avec un conseiller ou l’expert-comptable (conseil).']] }
];
// Les points retirés du guide de décembre 2026 : leur réponse reste visible en bas de l'étape. Ne jamais réutiliser ces identifiants.
const ANCIENS = {
  av4: ['avant', 'Vérifier que le projet est compatible avec sa situation personnelle et familiale.'],
  fi1: ['financement', 'Calculer le montant nécessaire : achats de départ et trésorerie des premiers mois.'],
  st2: ['statut', 'Choisir la forme selon le nombre de créateurs, les risques et le chiffre d’affaires prévu.'],
  st4: ['statut', 'Comprendre la protection sociale du dirigeant : cotisations, retraite, chômage, et la couverture complémentaire (mutuelle, prévoyance).'],
  bp6: ['bp', 'Le statut choisi et le plan de financement (vient des étapes 4 et 5).'],
  ap10: ['apres', 'Surveiller les seuils (franchise de TVA, plafond de la micro-entreprise), qui changent chaque année.']
};
// L'ancienne étape « Le BMC » est devenue un outil de l'étude de marché : ce qui y était rangé va dans l'étude de marché.
const ALIAS_CREA = { bmc: 'marche' };
// Les points où chacun écrit sa propre réponse, que toute l'équipe voit : p_<point>_<clé de la personne> = texte, pt_… = quand.
// Une réponse écrite avant dans la case commune (r_<point>) reste visible et modifiable.
const CHACUN = new Set(['av3', 'av6', 'fi2', 'fi7', 'fi8']);
const reponsesChacun = (o, id) => Object.keys(o).filter(k => k.startsWith('p_' + id + '_') && String(o[k] || '').trim())
  .map(k => { const cle = k.slice(3 + id.length); return { cle, nom: nomDeCle(cle), texte: o[k], le: o['pt_' + id + '_' + cle] || 0 }; });
const aUneReponse = (o, id) => !!String(o['r_' + id] || '').trim() || reponsesChacun(o, id).length > 0;
const casesDe = e => e.cases.filter(c => Array.isArray(c));
// Les cases d'un outil (le BMC dans l'étude de marché) se cochent et se remplissent, mais ne comptent pas dans l'avancement.
const casesComptees = e => casesDe(e).filter(c => !c[2]);
// Une fiche, un fichier ou un outil peut aller dans plusieurs étapes : « bmc marche ». Rien : général.
const creaDe = v => String(v || '').split(/\s+/).map(k => ALIAS_CREA[k] || k).filter((k, i, l) => CREATION.some(e => e.k === k) && l.indexOf(k) === i);
const courtDe = k => CREATION.find(e => e.k === k).court;
const nomCrea = v => creaDe(v).map(courtDe).join(', ');
const cochesCrea = (titre, v) => { const d = creaDe(v); return `<fieldset class="crea-choix"><legend>${titre}</legend><div class="puces">${CREATION.map(e => `<label class="puce"><input type="checkbox" name="crea" value="${e.k}"${d.includes(e.k) ? ' checked' : ''}><span>${ech(e.court)}</span></label>`).join('')}</div>
  <p class="petit">Une ou plusieurs étapes. Rien de coché : général.</p></fieldset>`; };
const creaCoches = r => [...r.querySelectorAll('input[name=crea]:checked')].map(i => i.value).join(' ');
// sauf : l'étape sous laquelle la ligne est déjà rangée, inutile de la répéter.
const etiquetteCrea = (v, sauf) => creaDe(v).filter(k => k !== sauf).map(k => `<span class="etiquette-crea">${ech(courtDe(k))}</span>`).join('');
// Les cases du guide qui ont leur outil : les 9 cases du BMC, et la stratégie commerciale avec les arguments de vente.
// Une idée est « retenue » quand au moins une personne est d'accord et personne n'est pas d'accord.
const SOURCES = Object.assign(Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => ['bm' + i, ['bmc', 'b' + i]])), { em7: ['soncase'] });
const retenue = x => voix(x, 'oui') > 0 && !voix(x, 'non');
function ideesOutil(id) {
  const s = SOURCES[id]; if (!s || !outilsPresents().some(t => t.id === s[0])) return null;
  const l = idees(s[0], s[1]);
  return { t: s[0], nom: s[0] === 'bmc' ? 'notre BMC' : 'nos arguments de vente (SONCASE)', retenues: l.filter(retenue), autres: l.filter(x => !retenue(x)) };
}
// Les étapes des outils de l'onglet Outils, rangées dans reglages/outils (e_<outil>). Sans choix de l'équipe : celles-ci.
const ETAPES_OUTILS = { bmc: 'marche', soncase: 'marche', site: 'marche', creneaux: '', prevision: 'previsionnel', planfi: 'previsionnel financement', statuts: 'statut' };
const creaOutil = o => { const v = objet('outils')['e_' + o]; return v === undefined ? ETAPES_OUTILS[o] || '' : v; };
const outilsPresents = () => Object.keys(FOURNIS).filter(o => !objet('outils')['x_' + o]).map(o => ({ id: o, nom: FOURNIS[o] }))
  .concat(tableauxPerso().map(t => ({ id: t.id, nom: t.nom })));
// Petite fenêtre pour ranger un fichier ou un outil : ses étapes, et pour un fichier, sa réunion.
function rangerDans(titre, crea, reunion, sauve) {
  const avecR = reunion !== undefined;
  fiche.innerHTML = `<form method="dialog" id="fRanger"><div class="fiche-tete"><h2>Ranger</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
    <div class="fiche-corps"><p><b>${ech(titre)}</b></p>${cochesCrea('Étapes de la création', crea)}
    ${avecR ? `<label>Réunion<select name="reunion"><option value="">Aucune</option>${reunions().map(r => `<option value="${ech(r.id)}"${r.id === reunion ? ' selected' : ''}>${ech(r.nom)}${r.date ? ' (' + ech(dateFr(r.date)) + ')' : ''}</option>`).join('')}</select></label>
      <p class="petit">Le fichier s’affichera aussi sous cette réunion. Il reste toujours dans l’onglet Fichiers.</p>` : ''}</div>
    <div class="fiche-pied"><span></span><button class="plein">Enregistrer</button></div></form>`;
  const f = $('#fRanger'); $('#fermer').onclick = () => fiche.close(); fiche.oncancel = null;
  f.onsubmit = ev => { ev.preventDefault(); sauve(creaCoches(f), avecR ? f.elements.reunion.value : undefined); fiche.close(); };
  fiche.showModal();
}
// Une étape : combien de cases cochées, sur combien qui nous concernent.
function compteEtape(e) {
  const o = objet('creation'), l = casesComptees(e).filter(c => o['c_' + c[0]] !== 'non');
  return { faites: l.filter(c => o['c_' + c[0]] === 'fait').length, total: l.length };
}
function pisteCreation() {
  const n = CREATION.map(compteEtape), f = n.reduce((s, x) => s + x.faites, 0), t = n.reduce((s, x) => s + x.total, 0);
  // Sous « Votre prochaine étape » : le total en petit, et de quoi déplier toutes les étapes. Ouvert ou fermé, c'est retenu sur l'appareil.
  return `<details class="piste" id="piste" aria-label="Les étapes de la création"${retenir('piste') === 'ouverte' ? ' open' : ''}>
      <summary class="piste-tete"><span>Au total : <b>${f} sur ${t}</b> points</span>
        <span class="piste-voir"><span class="si-ferme">Voir les ${CREATION.length} étapes ▾</span><span class="si-ouvert">Replier les étapes ▴</span></span></summary>
      <div class="piste-liste">${CREATION.map((e, i) => { const fin = n[i].total && n[i].faites === n[i].total;
        return `<a class="couloir${fin ? ' finie' : ''}" href="#creation" data-etape="${e.k}" style="--fait:${n[i].total ? n[i].faites / n[i].total : 1}"><span class="couloir-nom">${fin ? '<span class="couloir-ok" aria-hidden="true">✓</span>' : ''}${ech(e.court)}</span><span class="couloir-nb">${fin ? 'Terminée' : `${n[i].faites} sur ${n[i].total}`}</span><i></i></a>`; }).join('')}</div>
    </details>`;
}
// Les réponses écrites sous un point retiré du guide.
const anciennes = k => Object.entries(ANCIENS).filter(([id, [e]]) => e === k && String(objet('creation')['r_' + id] || '').trim()).map(([id, [, t]]) => [id, t]);
// Où on en est et quoi faire pour avancer. Ce n'est pas un avis : c'est calculé avec les cases cochées,
// les réponses écrites, les questions ouvertes et les démarches pas finies de la première étape pas terminée.
const questionDe = e => (q => q.charAt(0).toUpperCase() + q.slice(1))((e.intro.match(/^La question : [^?]*\?/) || [''])[0].replace(/^La question : /, ''));
function blocAvancer() {
  const n = CREATION.map(compteEtape), i = n.findIndex(x => x.faites < x.total);
  if (i < 0) return '<section class="avancer" id="prochaine"><h2>Votre prochaine étape</h2><p>Tous les points sont cochés : l’entreprise est lancée. Bravo !</p></section>';
  const e = CREATION[i], o = objet('creation'), ici = x => creaDe(x.crea).includes(e.k), suivante = CREATION[i + 1];
  const reste = casesComptees(e).filter(c => !o['c_' + c[0]]);
  const ecrits = reste.filter(c => aUneReponse(o, c[0])), vides = reste.filter(c => !aUneReponse(o, c[0]));
  const qs = D('questions').filter(x => ici(x) && x.statut === 'Ouverte'), dem = D('demarches').filter(x => ici(x) && x.statut !== 'Fait');
  // Chaque piste est une ligne entière à toucher (et pas une phrase soulignée), deux au plus par groupe.
  const MAX = 2, lien = (o2, x, t, plus = '') => `<li><button class="suite" data-va="${o2}" data-id="${ech(x.id)}"><span>${ech(t)}</span>${plus}</button></li>`;
  const versEtape = t => `<li><a class="suite" href="#creation" data-etape="${e.k}"><span>${t}</span></a></li>`;
  const encore = (l, t) => l.length > MAX ? `<p class="petit">Et ${pluriel(l.length - MAX, 'autre', 'autres')}${t}.</p>` : '';
  const groupe = (titre, lignes, fin = '') => `<div class="avancer-groupe"><h3>${titre}</h3><ul class="suites">${lignes}</ul>${fin}</div>`;
  const actions = [
    ecrits.length && groupe(`${pluriel(ecrits.length, 'point a déjà une réponse', 'points ont déjà une réponse')} sans être ${ecrits.length > 1 ? 'cochés' : 'coché'}.`,
      versEtape(`Si c’est fait, cochez-${ecrits.length > 1 ? 'les' : 'le'} dans l’étape`)),
    vides.length && groupe(vides.length > MAX ? 'Les prochains points à travailler' : vides.length > 1 ? 'Les derniers points à travailler' : 'Le dernier point à travailler',
      vides.slice(0, MAX).map(c => versEtape(ech(c[1]))).join(''), encore(vides, ' dans l’étape')),
    qs.length && groupe(pluriel(qs.length, 'question à trancher', 'questions à trancher'), qs.slice(0, MAX).map(q => lien('questions', q, q.nom)).join(''), encore(qs, '')),
    dem.length && groupe(pluriel(dem.length, 'démarche à finir', 'démarches à finir'),
      dem.slice(0, MAX).map(d => lien('demarches', d, d.nom, `<span class="qui">${ech(d.qui || 'À décider')}</span>`)).join(''), encore(dem, ''))
  ].filter(Boolean);
  // Un seul bouton principal : il ouvre l'onglet Étapes sur cette étape, dépliée.
  const num = (e.nom.match(/^Étape (\d+)/) || [])[1], fait = n[i].total ? n[i].faites / n[i].total : 0;
  return `<section class="avancer" id="prochaine"><h2>Votre prochaine étape</h2>
    <p class="avancer-etape">${ech(e.nom)}</p>
    <p class="avancer-nb"><b>${n[i].faites} sur ${n[i].total}</b> <span>${n[i].total > 1 ? 'points faits' : 'point fait'}</span></p>
    <span class="avancer-barre" role="progressbar" aria-label="Avancée de l’étape" aria-valuemin="0" aria-valuemax="${n[i].total}" aria-valuenow="${n[i].faites}" style="--fait:${fait}"></span>
    ${questionDe(e) ? `<p class="avancer-q">${ech(questionDe(e))}</p>` : ''}
    <p class="avancer-go"><a class="plein" href="#creation" data-etape="${e.k}">${num ? `Continuer l’étape ${num}` : `Continuer : ${ech(e.court)}`}</a></p>
    ${actions.join('')}
    <p class="petit">${suivante ? `Ensuite : ${ech(suivante.court)}. ` : ''}Un point ne vous concerne pas ? Touchez « Pas pour nous » dans l’étape : il ne compte plus.</p></section>`;
}
function pageCreation() {
  const p = $('#page');
  if (!etat.charge.reglages) { p.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  const o = objet('creation');
  // Garder ouvertes les étapes que l'on regardait quand quelqu'un d'autre coche une case.
  const ouvertes = new Set([...p.querySelectorAll('details.etape-crea[open]')].map(d => d.dataset.k));
  const premiere = p.querySelector('details.etape-crea') === null;
  const vise = etat.etapeVisee; etat.etapeVisee = '';
  const encours = CREATION.find(e => { const n = compteEtape(e); return n.faites < n.total; });
  const quand = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const uneCase = ([id, texte]) => {
    const v = o['c_' + id] || '', fait = v === 'fait', non = v === 'non';
    const qui = o['q_' + id] ? `${fait ? 'Coché' : 'Mis de côté'} par ${ech(o['q_' + id])}${o['t_' + id] ? ', le ' + quand(o['t_' + id]) : ''}` : '';
    return `<li class="ligne avec-coche${fait ? ' faite' : ''}${non ? ' pas-nous' : ''}">
      ${non ? '' : `<button class="coche" data-case="${id}" aria-pressed="${fait}" aria-label="${fait ? 'Décocher' : 'Cocher'} : ${ech(texte)}"></button>`}
      <div class="corps"><b>${ech(texte)}</b><span class="infos">${non ? '<span class="pastille gris">Pas pour nous</span>' : ''}${qui ? `<span>${qui}</span>` : ''}
        ${fait ? '' : `<button class="lien petit" data-non="${id}">${non ? 'Nous concerne finalement' : 'Pas pour nous'}</button>`}</span>
        ${non ? '' : depuisOutil(id)}
        ${non ? '' : chacun(id) + `<label class="reponse">Notre réponse commune<span class="petit"> – à écrire ensemble, par exemple en réunion</span><textarea data-rep="${id}" rows="2" placeholder="Ce que vous avez décidé ensemble">${ech(o['r_' + id] || '')}</textarea></label>${o['w_' + id] && o['r_' + id] ? `<span class="petit">Écrit par ${ech(o['w_' + id])}</span>` : ''}`}</div></li>`;
  };
  // Sous chaque point : la réponse de chacun (la mienne se modifie, celles des autres se lisent), puis la réponse commune.
  // Les réponses de chacun sont repliées, sauf pour les points personnels (CHACUN) ou si quelqu'un a déjà répondu.
  const chacun = id => {
    const moi = cleAvis(etat.qui.mail), toutes = reponsesChacun(o, id), autres = toutes.filter(r => r.cle !== moi);
    const attendus = D('membres').filter(m => m.nom && cleAvis(m.id) !== moi && !autres.some(r => r.cle === cleAvis(m.id))).map(m => m.nom);
    const total = D('membres').filter(m => m.nom).length || 1, ouvert = id in etat.persoOuverts ? etat.persoOuverts[id] : CHACUN.has(id) || toutes.length > 0;
    return `<details class="chacun" data-perso="${id}"${ouvert ? ' open' : ''}><summary>Réponses de chacun <span class="petit">${toutes.length} sur ${total}</span></summary>
      <p class="petit">Chacun écrit sa réponse. Toute l’équipe la voit.</p>
      <label class="reponse">Ma réponse<textarea data-moi="${id}" rows="3" placeholder="Votre réponse à vous">${ech(o['p_' + id + '_' + moi] || '')}</textarea></label>
      ${autres.map(r => `<div class="reponse-de"><b>${ech(r.nom)}</b><p class="note">${avecLiens(r.texte)}</p>${r.le ? `<span class="petit">Le ${quand(r.le)}</span>` : ''}</div>`).join('')}
      ${attendus.length ? `<p class="petit">Pas encore de réponse : ${ech(joindre(attendus))}.</p>` : ''}</details>`;
  };
  // Les démarches et les questions rangées dans cette étape, avec de quoi en ajouter.
  const lies = e => {
    const ici = x => creaDe(x.crea).includes(e.k);
    const dem = D('demarches').filter(ici).sort((a, b) => (a.statut === 'Fait') - (b.statut === 'Fait'));
    const qs = D('questions').filter(ici).sort((a, b) => (a.statut !== 'Ouverte') - (b.statut !== 'Ouverte'));
    const infos = D('bibliotheque').filter(ici), idees = D('brouillons').filter(ici);
    const outils = outilsPresents().filter(t => creaDe(creaOutil(t.id)).includes(e.k)), fich = D('fichiers').filter(f => !f.corbeille && ici(f));
    const nbOuv = qs.filter(q => q.statut === 'Ouverte').length;
    const partie = (titre, n, contenu) => n ? `<h3 class="sous-titre">${titre}</h3>${contenu}` : '';
    const reus = reunions().filter(r => etapesDe(r).includes(e.k));
    const rien = !dem.length && !qs.length && !infos.length && !idees.length && !outils.length && !fich.length && !reus.length;
    return `<div class="lies">
      ${rien ? '<p class="petit">Rien n’est encore rangé dans cette étape : démarches, questions, infos, outils ou fichiers.</p>' : ''}
      ${partie(`Démarches <span>${dem.filter(d => d.statut !== 'Fait').length} à faire</span>`, dem.length, `<ul class="lignes" data-coll="demarches">${dem.map(d => ligneDemarche(d, true)).join('')}</ul>`)}
      ${partie(`Questions <span>${pluriel(nbOuv, 'ouverte', 'ouvertes')}</span>`, qs.length, `<ul class="lignes" data-coll="questions">${qs.map(q => ligne('questions', q)).join('')}</ul>`)}
      ${partie('Infos et liens', infos.length, `<ul class="lignes" data-coll="bibliotheque">${infos.map(x => ligne('bibliotheque', x)).join('')}</ul>`)}
      ${partie('Outils', outils.length + idees.length, `${outils.length ? `<p class="actions">${outils.map(t => `<a class="lien" href="#${ech(t.id)}">${ech(t.nom)}</a>`).join('')}</p>` : ''}${idees.length ? `<ul class="lignes" data-coll="brouillons">${idees.map(x => ligne('brouillons', x)).join('')}</ul>` : ''}`)}
      ${partie('Réunions', reus.length, `<ul class="lignes">${reus.map(r => `<li class="ligne"><a class="lien" href="#reunions">${ech(r.nom)}</a> <span class="petit">${ech(dateFr(r.date, true))}</span>${synDe(r, e.k) ? `<p class="note">${avecLiens(synDe(r, e.k))}</p>` : ''}</li>`).join('')}</ul>`)}
      ${partie('Fichiers', fich.length, `<p class="actions">${fich.map(f => `<button class="lien" data-prendre="${ech(f.id)}">${ech(f.nom)}</button>`).join('')}</p>`)}
      <p class="actions"><button class="bouton-clair" data-ajoute="questions" data-k="${e.k}">Ajouter une question</button><button class="bouton-clair" data-ajoute="demarches" data-k="${e.k}">Ajouter une démarche</button><button class="bouton-clair" data-ajoute="bibliotheque" data-k="${e.k}">Ajouter une info ou un lien</button></p></div>`;
  };
  const depuisOutil = id => {
    const r = ideesOutil(id); if (!r) return '';
    const lien = `<a href="#${r.t}">${r.nom}</a>`;
    if (!r.retenues.length && !r.autres.length) return `<p class="petit depuis-outil">Rien encore dans ${lien} pour cette case.</p>`;
    return `<div class="depuis-outil"><p class="petit">Dans ${lien} :</p>
      ${r.retenues.length ? `<p class="depuis-titre">Retenu (d’accord, sans désaccord)</p><ul>${r.retenues.map(x => `<li>${ech(x.nom)}</li>`).join('')}</ul>` : ''}
      ${r.autres.length ? `<p class="depuis-titre">En discussion</p><ul>${r.autres.map(x => `<li>${ech(x.nom)} <span class="petit">(${bilanVoix(x) || 'pas encore d’avis'})</span></li>`).join('')}</ul>` : ''}
      ${r.retenues.length ? `<button class="lien petit" data-reprendre="${id}">Mettre les idées retenues dans notre réponse</button>` : ''}</div>`;
  };
  const sansDem = D('demarches').filter(x => !creaDe(x.crea).length), sansQ = D('questions').filter(x => !creaDe(x.crea).length);
  // En haut : une phrase, des liens discrets sur une ligne, et le reste de l'explication replié. L'étape en cours reste visible sans défiler.
  p.innerHTML = `<div class="titre"><h2>Les étapes de la création</h2></div>
    <p class="raccourcis"><button class="lien" data-ajoute="demarches" data-k="">Ajouter une démarche</button><button class="lien" data-ajoute="questions" data-k="">Ajouter une question</button><a class="lien" href="#demarches">Toutes les démarches</a><a class="lien" href="#questions">Toutes les questions</a></p>
    <p class="aide etapes-aide">Cochez chaque point quand il est fait. Un point ne vous concerne pas ? Touchez « Pas pour nous ».</p>
    <details class="comment"><summary>Comment ça marche ?</summary>
      <ul><li>Sous chaque point, chacun écrit sa réponse dans « Réponses de chacun ». Toute l’équipe la voit.</li>
        <li>Ensuite, vous écrivez ensemble « Notre réponse commune », par exemple en réunion.</li>
        <li>Tout s’enregistre tout seul, pas besoin de bouton.</li>
        <li>« Exporter en PDF » met en forme les réponses communes, étape par étape : c’est ce que vous pouvez montrer à la banque ou à la CCI.</li>
        <li>Un point « Pas pour nous » (par exemple « Pour une société » si vous partez en micro-entreprise) ne compte plus.</li>
        <li>On avance dans l’ordre, mais on revient souvent en arrière pour ajuster : c’est normal.</li></ul></details>
    ${CREATION.map(e => { const n = compteEtape(e), ouvert = vise ? vise === e.k : premiere ? e === encours : ouvertes.has(e.k);
      return `<details class="etape-crea" id="etape-${e.k}" data-k="${e.k}"${ouvert ? ' open' : ''}>
        <summary><span class="etape-nom">${ech(e.nom)}</span><span class="etape-nb${n.total && n.faites === n.total ? ' fini' : ''}"><b>${n.faites} sur ${n.total}</b><span>${n.total > 1 ? 'points' : 'point'}</span></span></summary>
        <p class="aide">${ech(e.intro)}</p>
        ${e.tableau ? `<table class="statuts"><thead><tr><th>Si on est…</th><th>Formes possibles</th></tr></thead><tbody>${e.tableau.map(r => `<tr><td>${ech(r[0])}</td><td>${ech(r[1])}</td></tr>`).join('')}</tbody></table>` : ''}
        ${e.outil && outilsPresents().some(t => t.id === e.outil[0]) ? `<p><a class="lien" href="#${e.outil[0]}">${ech(e.outil[1])}</a></p>` : ''}
        <ul class="lignes">${e.cases.map(c => Array.isArray(c) ? uneCase(c) : `</ul><h3 class="sous-titre">${ech(c)}</h3><ul class="lignes">`).join('')}</ul>
        ${anciennes(e.k).length ? `<h3 class="sous-titre">Réponses à des points retirés du guide</h3><ul class="lignes">${anciennes(e.k).map(([id, t]) => `<li class="ligne"><div class="corps"><b>${ech(t)}</b><p class="note">${avecLiens(o['r_' + id])}</p>${o['w_' + id] ? `<span class="petit">Écrit par ${ech(o['w_' + id])}</span>` : ''}</div></li>`).join('')}</ul>` : ''}
        ${lies(e)}
        <p><button class="lien" data-pdf="${e.k}">Exporter cette étape en PDF</button></p>
      </details>`; }).join('')}
    ${sansDem.length || sansQ.length ? `<details class="etape-crea" id="etape-sans" data-k="sans"${ouvertes.has('sans') ? ' open' : ''}><summary><span class="etape-nom">Pas encore rangé dans une étape</span><span class="etape-nb"><b>${sansDem.length + sansQ.length}</b><span>à ranger</span></span></summary>
      <p class="aide">Ouvrez une ligne et cochez son étape : elle ira à sa place.</p>
      ${sansDem.length ? `<h3 class="sous-titre">Démarches</h3><ul class="lignes" data-coll="demarches">${sansDem.map(d => ligneDemarche(d, true)).join('')}</ul>` : ''}
      ${sansQ.length ? `<h3 class="sous-titre">Questions</h3><ul class="lignes" data-coll="questions">${sansQ.map(q => ligne('questions', q)).join('')}</ul>` : ''}</details>` : ''}
    <p><button class="lien" id="pdfTout">Exporter toutes les étapes en PDF</button></p>
    <p class="petit source">D’après Bpifrance Création, les CCI, Entreprendre Service Public et les sites officiels (guide de décembre 2026). Les points marqués « (conseil) » sont des conseils, sans source officielle.</p>`;
  const met = (id, v) => enregistre(garde('creation', { ['c_' + id]: v, ['q_' + id]: v ? monNom() : '', ['t_' + id]: v ? Date.now() : 0 }, 'creation'));
  p.querySelectorAll('[data-case]').forEach(b => { b.onclick = () => met(b.dataset.case, o['c_' + b.dataset.case] === 'fait' ? '' : 'fait'); });
  p.querySelectorAll('[data-non]').forEach(b => { b.onclick = () => met(b.dataset.non, o['c_' + b.dataset.non] === 'non' ? '' : 'non'); });
  p.querySelectorAll('ul[data-coll]').forEach(u => brancherLignes(u, u.dataset.coll));
  // Une réponse part 1,5 seconde après la dernière touche, et quand on quitte la case.
  const sauve = t => {
    const id = t.dataset.rep, v = t.value.trim();
    if (v !== (objet('creation')['r_' + id] || '').trim()) enregistre(garde('creation', { ['r_' + id]: v, ['w_' + id]: v ? monNom() : '' }, 'creation'));
  };
  const sauveMoi = t => {
    const id = t.dataset.moi, k = 'p_' + id + '_' + cleAvis(etat.qui.mail), v = t.value.trim();
    if (v !== String(objet('creation')[k] || '').trim()) enregistre(garde('creation', { [k]: v, ['pt_' + k.slice(2)]: v ? Date.now() : 0 }, 'creation'));
  };
  p.querySelectorAll('details[data-perso]').forEach(d => { d.ontoggle = () => { etat.persoOuverts[d.dataset.perso] = d.open; }; });
  p.querySelectorAll('[data-rep],[data-moi]').forEach(t => {
    const sauve1 = t.dataset.moi ? sauveMoi : sauve;
    let minuterie;
    t.oninput = () => { clearTimeout(minuterie); minuterie = setTimeout(() => sauve1(t), 1500); };
    t.onchange = () => { clearTimeout(minuterie); sauve1(t); };
    t.onblur = () => { if (etat.creaEnAttente) { etat.creaEnAttente = false; setTimeout(() => { if (etat.onglet === 'creation' && !(document.activeElement && document.activeElement.matches('[data-rep],[data-moi]'))) pageCreation(); }, 0); } };
  });
  // Les idées retenues dans l'outil s'ajoutent à la réponse, une par ligne, sans répéter celles qui y sont déjà.
  p.querySelectorAll('[data-reprendre]').forEach(b => { b.onclick = () => {
    const id = b.dataset.reprendre, avant = (objet('creation')['r_' + id] || '').trim();
    const neuves = ideesOutil(id).retenues.map(x => x.nom.trim()).filter(n => !avant.includes(n));
    if (!neuves.length) return dire('Les idées retenues sont déjà dans la réponse.');
    enregistre(garde('creation', { ['r_' + id]: (avant ? avant + '\n' : '') + neuves.map(n => '- ' + n).join('\n'), ['w_' + id]: monNom() }, 'creation'), pluriel(neuves.length, 'idée ajoutée à la réponse.', 'idées ajoutées à la réponse.'));
  }; });
  $('#pdfTout').onclick = () => imprimerCreation(CREATION);
  p.querySelectorAll('[data-pdf]').forEach(b => { b.onclick = () => imprimerCreation(CREATION.filter(e => e.k === b.dataset.pdf)); });
  p.querySelectorAll('[data-ajoute]').forEach(b => { b.onclick = () => ouvrir(b.dataset.ajoute, null, { crea: b.dataset.k }); });
  p.querySelectorAll('.lies [data-prendre]').forEach(b => { b.onclick = () => { const f = D('fichiers').find(x => x.id === b.dataset.prendre); if (f) voirOuPrendre(f); }; });
  if (vise) { const d = $('#etape-' + vise); if (d) d.scrollIntoView({ block: 'start' }); }
}

/* ---------- Mes notes ---------- */
// Chacun a ses notes, rangées sous perso/<son adresse>/notes. Les règles Firebase ne laissent que la personne les lire et les écrire.
// Elles ne vont pas dans la copie de secours, qui se partage.
const cheminNotes = () => 'perso/' + etat.qui.mail.toLowerCase() + '/notes';
function ecouterNotes() {
  if (etat.notes) return;
  etat.notes = { l: [], charge: false, refus: false };
  const n = etat.notes, redessine = () => { if (etat.onglet === 'notes' && etat.notes === n) listeNotes(); };
  etat.arrets.push(B.ecoute(cheminNotes(), l => { n.l = l; n.charge = true; redessine(); },
    e => { n.charge = true; if (e.code === 'permission-denied') n.refus = true; else dire(messageErreur(e)); redessine(); }));
  etat.arrets.push(() => { if (etat.notes === n) etat.notes = null; });
}
function pageNotes() {
  ecouterNotes();
  $('#page').innerHTML = `<div class="titre"><h2>Mes notes</h2></div>
    <p class="aide">Vos notes à vous. Les autres membres ne peuvent pas les lire. Vous les retrouvez sur tous vos appareils. Elles ne sont pas dans la copie de secours.</p>
    <form id="fNote" class="ecrire-note"><label class="cache" for="nouvelleNote">Nouvelle note</label><textarea id="nouvelleNote" rows="3" maxlength="20000" placeholder="Écrire une note"></textarea><button class="plein">Ajouter la note</button></form>
    <div id="listeNotes"></div>`;
  $('#fNote').onsubmit = ev => {
    ev.preventDefault(); const t = $('#nouvelleNote'), v = t.value.trim(); if (!v) return t.focus();
    const now = Date.now(); enregistre(B.ecris(cheminNotes(), B.nouvelId(cheminNotes()), { texte: v, le: now, modifLe: now }), 'Note ajoutée.'); t.value = '';
  };
  listeNotes();
}
function listeNotes() {
  const z = $('#listeNotes'), n = etat.notes; if (!z || !n) return;
  if (n.refus) { z.innerHTML = '<p class="bloc-appel">Les notes ne marchent pas encore : le créateur de l’appli doit publier les nouvelles règles Firebase.</p>'; return; }
  if (!n.charge) { z.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  // Une note en cours d'écriture n'est pas redessinée sous les doigts.
  const ici = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.note;
  if (ici && n.l.some(x => x.id === ici)) return;
  const l = n.l.slice().sort((a, b) => (b.modifLe || b.le || 0) - (a.modifLe || a.le || 0));
  z.innerHTML = l.length ? `<ul class="notes">${l.map(x => `<li><label class="cache" for="note-${ech(x.id)}">Note du ${quand(x.le)}</label>
      <textarea id="note-${ech(x.id)}" data-note="${ech(x.id)}" rows="${Math.min(12, Math.max(2, String(x.texte || '').split('\n').length + 1))}" maxlength="20000">${ech(x.texte || '')}</textarea>
      <span class="infos"><span class="petit">${x.modifLe && x.modifLe - x.le > 60000 ? 'Modifiée le ' + quand(x.modifLe) : 'Le ' + quand(x.le)}</span><button class="lien petit danger" data-ote-note="${ech(x.id)}">Supprimer</button></span></li>`).join('')}</ul>`
    : '<p class="vide">Pas encore de note.</p>';
  const sauve = t => { const x = n.l.find(y => y.id === t.dataset.note), v = t.value.trim();
    if (x && v && v !== String(x.texte || '').trim()) enregistre(B.modifie(cheminNotes(), x.id, { texte: v, modifLe: Date.now() })); };
  z.querySelectorAll('[data-note]').forEach(t => { let m;
    t.oninput = () => { clearTimeout(m); m = setTimeout(() => sauve(t), 1500); };
    t.onchange = () => { clearTimeout(m); sauve(t); };
    t.onblur = () => setTimeout(() => { if (!(document.activeElement && document.activeElement.dataset && document.activeElement.dataset.note)) listeNotes(); }, 0); });
  z.querySelectorAll('[data-ote-note]').forEach(b => { b.onclick = () => {
    const x = n.l.find(y => y.id === b.dataset.oteNote); if (!x) return;
    const d = Object.assign({}, x); delete d.id;
    enregistre(B.supprime(cheminNotes(), x.id));
    if (navigator.onLine) dire('Note supprimée.', 'Annuler', () => enregistre(B.ecris(cheminNotes(), x.id, d), 'Note remise.'));
  }; });
}

/* ---------- Accueil ---------- */
function pageAccueil() {
  const p = $('#page'), dem = D('demarches'), j = aujourdhui();
  if (!etat.charge.demarches || !etat.charge.membres) { p.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  const faites = dem.filter(d => d.statut === 'Fait').length, retards = dem.filter(enRetard).length;
  const rdv = D('rendezvous').filter(r => r.date >= j && !['Fait', 'Annulé'].includes(r.statut))
    .sort((a, b) => (a.date + (a.heure || '')).localeCompare(b.date + (b.heure || '')))[0];
  const aPrendre = D('rendezvous').filter(r => r.statut === 'À prendre').length;
  const ouvertes = D('questions').filter(q => q.statut === 'Ouverte'), ech1 = (reglages().echeances || [])[0];
  const proches = ouvertes.filter(q => q.echeance === ech1).length;
  const bro = D('brouillons').filter(b => ['Idée', 'Brouillon', 'À tester'].includes(b.statut)).length;
  const vide = !dem.length && !D('questions').length && !D('bibliotheque').length;
  const miennes = dem.filter(d => d.statut !== 'Fait' && concerne(d, monNom()))
    .sort((a, b) => (a.pourLe || '9').localeCompare(b.pourLe || '9'));
  const gens = [...new Set(prenoms().concat(...dem.map(d => nomsDans(d.qui))))].concat(dem.some(d => d.statut !== 'Fait' && concerne(d, 'À décider')) ? ['À décider'] : []);

  // En premier : la prochaine étape, puis le total en petit (et toutes les étapes, repliées).
  const creationBloc = `<section class="creation-accueil">${etat.charge.reglages ? blocAvancer() : ''}${pisteCreation()}</section>`;
  const installBloc = !installee() && !retenir('tuto_vu') ? `<section class="bloc-appel" id="blocInstaller"><h2>Installer l’appli sur cet appareil</h2><p>Une icône sur votre écran, comme une vraie appli : plus besoin de passer par internet pour l’ouvrir.</p>
      <p class="actions"><button class="plein" data-tuto>Voir comment faire</button><button class="lien" id="plusTard">Plus tard</button></p></section>` : '';

  p.innerHTML = `
    ${etat.copie.attente ? `<section class="bloc-appel"><p>La copie de secours automatique attend votre accord pour écrire dans le dossier « ${ech(etat.copie.attente.nom)} ».</p><button class="plein" id="autoriser">Autoriser et faire la copie</button></section>` : ''}
    ${!etat.moi.nom ? `<form id="fNom" class="bloc-appel"><label>Votre prénom, pour retrouver les démarches à votre nom<input name="nom" required maxlength="30" autocomplete="given-name"></label><button class="plein">Enregistrer mon prénom</button></form>` : ''}
    ${vide ? `<section class="bloc-appel"><h2>Le suivi est vide</h2><p>Importez le fichier « donnees-suivi.json » pour retrouver tout ce qui était dans le Google Sheet, ou commencez par ajouter une démarche.</p>
      <label class="bouton plein">Importer le fichier<input type="file" id="import" accept=".json,application/json" hidden></label></section>
    ${creationBloc}${installBloc}` : `
    ${creationBloc}
    <section class="reperes">
      <a href="#demarches"><b>${faites} sur ${dem.length} démarches faites</b><span${retards ? ' class="alerte"' : ''}>${retards ? pluriel(retards, 'démarche en retard', 'démarches en retard') : 'Aucune en retard'}</span></a>
      <a href="#rendezvous"><b>${rdv ? ech(dateFr(rdv.date, true)) : 'Aucune date fixée'}</b><span>${rdv ? 'Prochain rendez-vous : ' + ech(rdv.nom) + (rdv.heure ? ', ' + ech(rdv.heure.replace(':', ' h ')) : '') : 'Prochain rendez-vous'}${aPrendre ? `. Encore ${aPrendre} à prendre.` : ''}</span></a>
      <a href="#questions"><b>${pluriel(ouvertes.length, 'question ouverte', 'questions ouvertes')}</b><span>${ech1 && proches ? `dont ${proches} à trancher ${ech(ech1.charAt(0).toLowerCase() + ech1.slice(1))}` : 'à trancher à plusieurs'}</span></a>
      <a href="#brouillons"><b>${pluriel(bro, 'idée d’outil', 'idées d’outils')}</b><span>à préparer ou à tester</span></a>
    </section>
    <section><h2>Mes démarches</h2>
      ${miennes.length ? `<ul class="lignes">${miennes.slice(0, 6).map(d => ligneDemarche(d, true)).join('')}</ul>${miennes.length > 6 ? `<p><button class="lien" id="toutes">Voir mes ${miennes.length} démarches</button></p>` : ''}`
        : '<p class="vide">Rien à votre nom pour le moment.</p>'}</section>
    ${installBloc}
    ${blocChangements()}
    <section><h2>Par personne</h2>
      <table><thead><tr><th>Qui</th><th>Pas finies</th><th>En cours</th><th>En retard</th></tr></thead><tbody>
      ${gens.map(q => { const l = dem.filter(d => concerne(d, q) && d.statut !== 'Fait'), r = l.filter(enRetard).length;
        return `<tr><th><button class="lien" data-qui="${ech(q)}">${ech(q)}</button></th><td>${l.length}</td><td>${l.filter(d => d.statut === 'En cours').length}</td><td${r ? ' class="alerte"' : ''}>${r}</td></tr>`; }).join('')}
      </tbody></table></section>`}`;
  const fn = $('#fNom'); if (fn) fn.onsubmit = ev => { ev.preventDefault(); enregistre(B.modifie('membres', etat.qui.mail, { nom: fn.nom.value.trim() }), 'Prénom enregistré.'); };
  const im = $('#import'); if (im) im.onchange = () => importer(im.files[0]);
  const au = $('#autoriser'); if (au) au.onclick = copieAvecAccord;
  brancherTuto(p);
  p.querySelectorAll('[data-etape]').forEach(a => { a.onclick = () => { etat.etapeVisee = a.dataset.etape; }; });
  const pi = $('#piste'); if (pi) pi.ontoggle = () => retenir('piste', pi.open ? 'ouverte' : 'fermee');
  const pt = $('#plusTard'); if (pt) pt.onclick = () => { retenir('tuto_vu', '1'); $('#blocInstaller').remove(); dire('Le mode d’emploi reste dans Équipe et compte.'); };
  p.querySelectorAll('[data-va]').forEach(b => { b.onclick = () => allerVers(b); });
  const t = $('#toutes'); if (t) t.onclick = () => allerQui(monNom());
  p.querySelectorAll('[data-qui]').forEach(b => { b.onclick = () => allerQui(b.dataset.qui); });
  brancherLignes(p, 'demarches');
}
/* Ce que les autres ont changé (les suppressions de lignes n'y sont pas : elles ne laissent pas de trace). */
// Chaque ligne dit qui a fait quoi : « Basile a modifié 2 démarches ».
const UN = { demarches: 'Démarche', rendezvous: 'Rendez-vous', questions: 'Question', bibliotheque: 'Info', brouillons: 'Idée d’outil', clients: 'Client', fichiers: 'le fichier', reunions: 'Réunion', idees: 'Idée' };
const UN1 = { demarches: 'une démarche', rendezvous: 'un rendez-vous', questions: 'une question', bibliotheque: 'une info', brouillons: 'une idée d’outil', clients: 'un client', fichiers: 'un fichier', reunions: 'une réunion', idees: 'une idée' };
const FEMININ = ['demarches', 'questions', 'bibliotheque', 'brouillons', 'reunions', 'idees'];
const DES = { demarches: 'démarches', rendezvous: 'rendez-vous', questions: 'questions', bibliotheque: 'infos', brouillons: 'idées d’outils', clients: 'clients', fichiers: 'fichiers', reunions: 'réunions', idees: 'idées' };
const nomOutil = id => FOURNIS[id] || (tableau(id) || {}).nom || 'un outil';
function faitQuoi(c) {
  const n = c.noms.length, qui = `<span class="qui">${ech(c.par)}</span> `, dans = ' dans ' + ech(nomOutil(c.tableau));
  if (c.o === 'creation') return qui + (c.verbe === 'a répondu' ? 'a écrit ou changé une réponse' : `${c.verbe} ${n === 1 ? 'un point' : n + ' points'}${c.verbe === 'a mis de côté' ? ' (pas pour nous)' : ''}`);
  if (c.o === 'avis') return qui + `${c.verbe} ${c.pourMoi ? (n === 1 ? 'votre idée' : n + ' de vos idées') : n === 1 ? 'une idée' : n + ' idées'}${dans}`;
  return qui + `${c.verbe} ${n === 1 ? UN1[c.o] : n + ' ' + DES[c.o]}${c.pourMoi ? ' à votre nom' : ''}${c.o === 'idees' ? dans : ''}`;
}
// Les avis « D'accord » et « Pas d'accord » : chacun garde sa date (vt_…) à côté de son avis (v_…).
const cleAvis = mail => String(mail).toLowerCase().replace(/[^a-z0-9]/g, '_');
const nomDeCle = k => (D('membres').find(m => cleAvis(m.id) === k) || {}).nom || 'Quelqu’un';
function changements(depuis = Date.now() - 7 * 864e5) {
  const moi = monNom(), l = [], verbe = x => Math.abs(x.majLe - (x.ordre || 0)) < 60000 ? 'a ajouté' : 'a modifié';
  const deqqn = x => x.majLe > depuis && x.majPar && x.majPar !== moi;
  Object.keys(ONGLETS).forEach(o => D(o).forEach(x => {
    if (deqqn(x)) l.push({ le: x.majLe, par: x.majPar, verbe: verbe(x), nom: x.nom, o, id: x.id, pourMoi: concerne(x, moi) });
  }));
  D('fichiers').forEach(f => {
    const c = f.corbeille;
    if (c && c.le > depuis && c.par !== moi) l.push({ le: c.le, par: c.par, verbe: 'a mis à la corbeille', nom: f.nom, o: 'fichiers' });
    else if (!c && f.le > depuis && f.par && f.par !== moi) l.push({ le: f.le, par: f.par, verbe: f.avant ? 'a remplacé' : 'a envoyé', nom: f.nom, o: 'fichiers' });
    if (!c) notesDe(f).forEach(n => { const le = n.modifLe || n.le; if (le > depuis && n.par && n.par !== moi) l.push({ le, par: n.par, verbe: n.modifLe ? 'a modifié une note sur' : 'a écrit une note sur', nom: f.nom, o: 'fichiers' }); });
  });
  reunions().forEach(r => { if (deqqn(r)) l.push({ le: r.majLe, par: r.majPar, verbe: verbe(r), nom: r.nom + (r.date ? ' (' + dateFr(r.date) + ')' : ''), o: 'reunions' }); });
  D('reglages').forEach(x => { if (x.genre === 'idee' && deqqn(x)) l.push({ le: x.majLe, par: x.majPar, verbe: verbe(x), nom: x.nom, o: 'idees', tableau: x.tableau }); });
  const maCle = cleAvis(etat.qui.mail);
  D('reglages').forEach(x => { if (x.genre === 'idee') Object.keys(x).forEach(k => {
    const cle = k.slice(3), v = avis1(x['v_' + cle]);
    if (!k.startsWith('vt_') || !(x[k] > depuis) || cle === maCle) return;
    l.push({ le: x[k], par: nomDeCle(cle), verbe: v === 'oui' ? 'est d’accord avec' : v === 'non' ? 'n’est pas d’accord avec' : 'a retiré son avis sur', nom: x.nom, o: 'avis', tableau: x.tableau, pourMoi: (x.auteur || x.majPar) === moi });
  }); });
  // Les étapes de la création : chaque case cochée garde qui et quand. Une réponse ne garde que qui : on se sert de la date du document.
  const cr = objet('creation'), etapeDe = id => CREATION.find(e => casesDe(e).some(x => x[0] === id));
  let coche = false;
  Object.keys(cr).forEach(k => {
    const id = k.slice(2), e = k.startsWith('t_') && cr[k] > depuis && cr['q_' + id] && cr['q_' + id] !== moi && etapeDe(id);
    if (!e) return;
    if (Math.abs(cr[k] - (cr.majLe || 0)) < 5000) coche = true;
    l.push({ le: cr[k], par: cr['q_' + id], verbe: cr['c_' + id] === 'non' ? 'a mis de côté' : 'a coché', nom: e.court, o: 'creation', etape: e.k });
  });
  Object.keys(cr).forEach(k => {
    if (!k.startsWith('pt_') || !(cr[k] > depuis)) return;
    const id = k.slice(3).split('_')[0], cle = k.slice(4 + id.length), e = etapeDe(id);
    if (!e || cle === maCle || !String(cr['p_' + k.slice(3)] || '').trim()) return;
    if (Math.abs(cr[k] - (cr.majLe || 0)) < 5000) coche = true;
    l.push({ le: cr[k], par: nomDeCle(cle), verbe: 'a écrit sa réponse sous', nom: e.court, o: 'creation', etape: e.k });
  });
  if (deqqn(cr) && !coche) l.push({ le: cr.majLe, par: cr.majPar, verbe: 'a répondu', nom: 'Les étapes de la création', o: 'creation' });
  // Ce qu'une personne a fait d'un coup (par exemple un rendez-vous déplacé et tout ce qui le suit) tient en une ligne.
  const groupes = [];
  l.sort((a, b) => b.le - a.le).forEach(c => {
    const g = groupes.find(x => x.par === c.par && x.verbe === c.verbe && x.o === c.o && x.etape === c.etape && x.tableau === c.tableau && !x.pourMoi === !c.pourMoi && x.plusAncien - c.le < 120000);
    if (g) { g.noms.push(c.nom); g.plusAncien = c.le; } else groupes.push(Object.assign(c, { noms: [c.nom], plusAncien: c.le }));
  });
  return groupes;
}
const titreChangement = c => c.o === 'creation' || c.noms.length === 1 ? c.nom : (c.noms.length <= 3 ? joindre(c.noms) : c.noms.slice(0, 2).join(', ') + ` et ${c.noms.length - 2} autres`);
const ligneChangement = (c, nouveau, sansPastille) => `<li class="ligne${c.pourMoi ? ' pour-moi' : ''}"><button class="corps" data-va="${c.o}" data-id="${c.noms.length === 1 ? ech(c.id || '') : ''}" data-cible="${ech(c.etape || c.tableau || '')}"><b>${ech(titreChangement(c))}</b>
  <span class="infos"><span>${faitQuoi(c)}</span><span>${quand(c.le)}</span>${c.pourMoi && !sansPastille ? '<span class="pastille rouge">Pour vous</span>' : ''}${nouveau && c.le > etat.depuis ? '<span class="pastille jaune">Nouveau</span>' : ''}</span></button></li>`;
// Aller voir un changement : la fiche s'ouvre, ou l'onglet, l'étape ou l'outil.
function allerVers(b) {
  const o = b.dataset.va, x = ONGLETS[o] && D(o).find(y => y.id === b.dataset.id);
  if (x) return ouvrir(o, x);
  if (o === 'creation') etat.etapeVisee = b.dataset.cible || '';
  location.hash = ['idees', 'avis'].includes(o) ? b.dataset.cible : o;
}
function blocChangements() {
  const l = changements(), max = 8;
  return `<section id="changements"><h2>Ce qui a changé</h2><p class="petit">Par les autres, ces 7 derniers jours.</p>
    ${l.length ? `<ul class="lignes">${l.slice(0, max).map(c => ligneChangement(c, true)).join('')}</ul>
      ${l.length > max ? `<p class="petit">Et ${pluriel(l.length - max, 'autre changement', 'autres changements')}.</p>` : ''}`
    : '<p class="vide">Rien de nouveau.</p>'}</section>`;
}

/* ---------- Les nouveautés, à l'ouverture de l'appli ---------- */
// La dernière visite de chacun est gardée dans reglages/vus (un champ par personne), pour valoir sur tous ses appareils.
const cleVu = () => 'v_' + etat.qui.mail.replace(/[^a-z0-9]/g, '_');
// Avec la mémoire de l'appareil, les premières données peuvent être anciennes : on attend celles du serveur
// (8 secondes au plus ; sans réseau, on montre ce qu'on a).
function attendreServeur() {
  clearTimeout(etat.attente);
  etat.attenteFinie = !navigator.onLine;
  etat.attente = setTimeout(() => { etat.attenteFinie = true; nouveautes(); }, 8000);
  nouveautes();
}
const toutDuServeur = () => COLLS.every(c => etat.serveur[c]) && (etat.msgRefus || conversations().every(c => etat.msgServeur[c]));
function nouveautes() {
  if (etat.nouveautesFaites || !COLLS.every(c => etat.charge[c]) || !messagesCharges() || !(etat.attenteFinie || toutDuServeur())) return;
  etat.nouveautesFaites = true; clearTimeout(etat.attente);
  // Pas de visite connue (première ouverture, ou avant que la date soit gardée) : les 7 derniers jours.
  const vus = objet('vus'), avant = Math.max(etat.depuisLocal || 0, Number(vus[cleVu()]) || 0) || Date.now() - 7 * 864e5;
  if (avant) etat.depuis = avant;
  etat.vuLe = Date.now();
  enregistreSansBruit(B.fusionne('reglages', 'vus', { genre: 'vus', [cleVu()]: etat.vuLe }));
  const l = changements(avant);
  l.forEach(c => { etat.signales.add(c.o + (c.id || '') + c.le); });
  const convs = conversations().filter(c => nonLus(c)), rien = !l.length && !convs.length;
  const depuis = Math.abs(avant - (Date.now() - 7 * 864e5)) < 6e4 ? 'une semaine' : `votre dernière visite, le ${ech(quand(avant))}`;
  // Une fiche est déjà ouverte (par exemple en revenant dans l'appli) : on ne la ferme pas, un message suffit.
  if (fiche.open) { if (!rien) dire('Du nouveau depuis votre dernière visite : voir « Ce qui a changé » sur l’accueil.'); return; }
  const pourMoi = l.filter(c => c.pourMoi), autres = l.filter(c => !c.pourMoi), max = 10;
  const liste = x => `<ul class="lignes">${x.slice(0, max).map(c => ligneChangement(c, false, true)).join('')}</ul>${x.length > max ? `<p class="petit">Et ${pluriel(x.length - max, 'autre changement', 'autres changements')} : voir l’accueil.</p>` : ''}`;
  fiche.innerHTML = `<form method="dialog" id="fNouveautes"><div class="fiche-tete"><h2>Les nouveautés</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
    <div class="fiche-corps">${rien ? `<p class="rien-de-neuf">Rien de nouveau : personne n’a rien fait depuis ${depuis}.</p>` : `<p class="petit">Ce que les autres ont fait depuis ${depuis}.</p>`}
    ${convs.length ? `<section class="nouveautes-moi"><h3>Messages</h3><ul class="lignes">${convs.map(ligneConv).join('')}</ul></section>` : ''}
    ${pourMoi.length ? `<section class="nouveautes-moi"><h3>Pour vous</h3>${liste(pourMoi)}</section>` : ''}
    ${autres.length ? `<section><h3>${pourMoi.length ? 'Le reste' : 'Dans l’équipe'}</h3>${liste(autres)}</section>` : ''}</div>
    <div class="fiche-pied"><span></span><button class="plein">${rien ? 'D’accord' : 'J’ai vu'}</button></div></form>`;
  fiche.querySelector('form').classList.toggle('rien', rien);
  $('#fermer').onclick = () => fiche.close(); fiche.oncancel = null;
  fiche.querySelectorAll('[data-va]').forEach(b => { b.onclick = () => { fiche.close(); allerVers(b); }; });
  fiche.querySelectorAll('[data-conv]').forEach(b => { b.onclick = () => { fiche.close(); ouvrirConv(b.dataset.conv); }; });
  fiche.showModal();
}
// Appli ouverte : quand quelqu'un met à votre nom une démarche, une question…, un message le dit.
function signalerPourMoi(c) {
  if (!etat.nouveautesFaites || !ONGLETS[c]) return;
  const moi = monNom();
  const l = D(c).filter(x => x.majLe > etat.ouvertLe && x.majPar && x.majPar !== moi && concerne(x, moi) && !etat.signales.has(c + x.id + x.majLe));
  if (!l.length) return;
  l.forEach(x => etat.signales.add(c + x.id + x.majLe));
  const x = l[l.length - 1], neuf = Math.abs(x.majLe - (x.ordre || 0)) < 60000;
  dire(l.length > 1 ? `${l.length} ${DES[c]} à votre nom ont changé.` : `${x.majPar} a ${neuf ? 'ajouté' : 'modifié'} ${UN1[c]} à votre nom : ${x.nom}`,
    'Voir', () => { if (l.length > 1) { etat.filtres[c] = { qui: moi }; location.hash = c; } else ouvrir(c, x); });
}
/* ---------- Messages : une conversation pour toute l'équipe, et une conversation à deux par paire ---------- */
// Toute l'équipe : collection « discussion ». À deux : « prives/<adresse1>,<adresse2>/messages », adresses triées ;
// les règles Firebase ne laissent lire ces messages qu'aux deux personnes de la paire.
// Chaque message : { texte, de (adresse), par (prénom), le (date) }. On ne modifie pas un message ; on peut supprimer les siens.
// Ce qui a été lu : reglages/lus, un champ par personne et par conversation (la date du dernier message vu).
// Les messages ne sont pas dans la copie de secours.
const paire = mail => [etat.qui.mail, mail].sort().join(',');
const cheminConv = conv => conv === 'equipe' ? 'discussion' : `prives/${conv}/messages`;
const autreDe = conv => conv.split(',').find(m => m !== etat.qui.mail) || '';
const nomDeMail = m => (D('membres').find(x => x.id === m) || {}).nom || m;
const nomConv = conv => conv === 'equipe' ? 'Toute l’équipe' : nomDeMail(autreDe(conv));
const conversations = () => ['equipe'].concat(D('membres').filter(m => m.id !== etat.qui.mail).map(m => paire(m.id)));
const msgs = conv => etat.messages[conv] || [];
const cleLu = conv => 'l_' + cleAvis(etat.qui.mail) + '__' + (conv === 'equipe' ? 'equipe' : cleAvis(autreDe(conv)));
const luJusque = conv => Math.max(Number(objet('lus')[cleLu(conv)]) || 0, etat.lusIci[conv] || 0);
const nonLus = conv => msgs(conv).filter(x => x.de !== etat.qui.mail && x.le > luJusque(conv)).length;
const messagesCharges = () => etat.msgRefus || (!!etat.charge.membres && conversations().every(c => etat.msgCharge[c]));
const apercuTexte = t => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > 80 ? t.slice(0, 78) + '…' : t; };
const auteur = x => x.de === etat.qui.mail ? 'Vous' : (D('membres').find(m => m.id === x.de) || {}).nom || x.par || x.de;

// Une écoute par conversation. Appelé au départ, puis chaque fois que la liste des personnes change.
function ecouterMessages() {
  if (!etat.ecoutesMsg) return;
  conversations().forEach(conv => {
    if (etat.ecoutesMsg[conv]) return;
    etat.ecoutesMsg[conv] = B.ecoute(cheminConv(conv), (l, meta) => {
      etat.messages[conv] = l.sort((a, b) => (a.le || 0) - (b.le || 0));
      etat.msgCharge[conv] = true; etat.msgServeur[conv] = !(meta && meta.cache);
      arriveMessages(conv);
    }, e => {
      etat.msgCharge[conv] = etat.msgServeur[conv] = true;
      if (e.code === 'permission-denied') etat.msgRefus = true; else dire(messageErreur(e));
      arriveMessages(conv);
    });
  });
}
function arriveMessages(conv) {
  badgeMessages();
  if (etat.onglet === 'messages' && $('#page')) { if (etat.msgRefus) pageMessages(); else if (etat.conv === conv) fil(); else if (!etat.conv) listeConv(); }
  signalerMessages(conv);
  nouveautes();
}
function badgeMessages() {
  const a = $('#bulleMsg');
  if (!a || !etat.ecoutesMsg) return;
  const n = etat.msgRefus || !etat.charge.reglages ? 0 : conversations().reduce((t, c) => t + nonLus(c), 0);
  const v = a.querySelector('.nombre'); if (v) v.remove();
  a.setAttribute('aria-label', n ? `Messages, ${pluriel(n, 'non lu', 'non lus')}` : 'Messages');
  if (n) a.insertAdjacentHTML('beforeend', `<span class="nombre" aria-hidden="true">${n > 99 ? '99+' : n}</span>`);
}
// Appli ouverte : un message arrive d'une autre personne, une bulle le dit (sauf si la conversation est déjà sous vos yeux).
function signalerMessages(conv) {
  if (!etat.nouveautesFaites) return;
  const l = msgs(conv).filter(x => x.le > etat.ouvertLe && x.de !== etat.qui.mail && !etat.signales.has('m' + x.id));
  if (!l.length) return;
  l.forEach(x => etat.signales.add('m' + x.id));
  if (etat.onglet === 'messages' && etat.conv === conv && !document.hidden) return;
  const x = l[l.length - 1];
  dire(`${auteur(x)}${conv === 'equipe' ? ' à l’équipe' : ' vous écrit'} : ${apercuTexte(x.texte)}`, 'Voir', () => ouvrirConv(conv));
}
function ouvrirConv(conv) {
  if (etat.onglet === 'messages') { etat.conv = conv; pageMessages(); }
  else { etat.convVoulue = conv; location.hash = 'messages'; }
}
const ligneConv = conv => {
  const l = msgs(conv), d = l[l.length - 1], n = nonLus(conv);
  return `<li class="ligne"><button class="corps" data-conv="${ech(conv)}"><b>${ech(nomConv(conv))}${conv === 'equipe' ? '' : ' <span class="discret">· à deux</span>'}</b>
    <span class="infos">${n ? `<span class="pastille rouge">${pluriel(n, 'nouveau', 'nouveaux')}</span>` : ''}${d ? `<span>${ech(auteur(d) + ' : ' + apercuTexte(d.texte))}</span><span>${quand(d.le)}</span>`
      : `<span>${etat.msgCharge[conv] ? 'Pas encore de message' : 'Chargement…'}</span>`}</span></button></li>`;
};
function pageMessages() {
  const p = $('#page');
  if (etat.msgRefus) {
    p.innerHTML = `<div class="titre"><h2>Messages</h2></div><p class="bloc-appel">Les messages ne marchent pas encore : le créateur de l’appli doit publier les nouvelles règles dans la console Firebase (Firestore Database, Règles).</p>`;
    return;
  }
  if (etat.conv && !conversations().includes(etat.conv)) etat.conv = null;
  if (!etat.conv) {
    p.innerHTML = `<div class="titre"><h2>Messages</h2></div>
      <p class="aide">Écrivez à toute l’équipe, ou à une seule personne : une conversation à deux n’est vue que par vous deux. L’appli ne prévient pas sur le téléphone : le nombre de messages non lus s’affiche sur l’onglet.</p>
      <ul class="lignes" id="convs"></ul>`;
    listeConv(); return;
  }
  const conv = etat.conv, nom = nomConv(conv);
  p.innerHTML = `<p class="retour"><button class="lien" id="retourConv">← Toutes les conversations</button></p>
    <div class="titre"><h2>${ech(nom)}</h2></div>
    <p class="aide">${conv === 'equipe' ? 'Toute l’équipe voit ces messages.' : `Seuls vous et ${ech(nom)} voyez ces messages.`}</p>
    <div id="fil" class="fil"></div>
    <form id="fMessage" class="ecrire"><textarea id="texteMsg" rows="2" maxlength="4000" placeholder="Votre message" aria-label="Votre message à ${ech(nom)}"></textarea><button class="plein">Envoyer</button></form>`;
  $('#retourConv').onclick = () => { etat.conv = null; pageMessages(); scrollTo(0, 0); };
  const f = $('#fMessage'), t = $('#texteMsg');
  t.onkeydown = ev => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); f.requestSubmit(); } };
  f.onsubmit = ev => {
    ev.preventDefault();
    const texte = t.value.trim();
    if (!texte) { t.focus(); return; }
    const c = cheminConv(conv);
    enregistre(B.ecris(c, B.nouvelId(c), { texte, de: etat.qui.mail, par: monNom(), le: Date.now() }));
    t.value = ''; t.focus(); etat.filEnBas = true;
  };
  etat.filEnBas = true;
  fil();
}
function listeConv() {
  const z = $('#convs');
  if (!z) return;
  z.innerHTML = conversations().map(ligneConv).join('');
  z.querySelectorAll('[data-conv]').forEach(b => { b.onclick = () => { ouvrirConv(b.dataset.conv); scrollTo(0, 0); }; });
}
// Le fil d'une conversation. Les messages lus sont notés, pour que le nombre sur l'onglet baisse sur tous vos appareils.
function fil() {
  const z = $('#fil');
  if (!z) return;
  const conv = etat.conv, l = msgs(conv), moi = etat.qui.mail;
  const enBas = etat.filEnBas || innerHeight + scrollY >= document.documentElement.scrollHeight - 80;
  const heure = le => new Date(le).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  z.innerHTML = !etat.msgCharge[conv] ? '<p class="attente">Chargement…</p>' : !l.length ? '<p class="vide">Pas encore de message. Écrivez le premier.</p>'
    : l.map((x, i) => {
      const jour = jourISO(new Date(x.le)), memeJour = i && jourISO(new Date(l[i - 1].le)) === jour, mien = x.de === moi;
      return `${memeJour ? '' : `<p class="jour">${ech(dateFr(jour, true))}</p>`}<div class="msg${mien ? ' mien' : ''}">
        ${mien || conv !== 'equipe' ? '' : `<span class="de">${ech(auteur(x))}</span>`}<p>${avecLiens(x.texte)}</p>
        <span class="heure">${heure(x.le)}${mien ? ` · <button class="lien" data-suppr="${ech(x.id)}">Supprimer</button>` : ''}</span></div>`;
    }).join('');
  z.querySelectorAll('[data-suppr]').forEach(b => {
    b.onclick = () => { if (confirm('Supprimer ce message pour tout le monde ?')) enregistre(B.supprime(cheminConv(conv), b.dataset.suppr), 'Message supprimé.'); };
  });
  if (enBas) scrollTo(0, document.documentElement.scrollHeight);
  etat.filEnBas = false;
  const der = l.length ? l[l.length - 1].le : 0;
  if (der && !document.hidden && der > luJusque(conv)) {
    etat.lusIci[conv] = der;
    enregistreSansBruit(B.fusionne('reglages', 'lus', { genre: 'lus', [cleLu(conv)]: der }));
    badgeMessages();
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && etat.onglet === 'messages' && etat.conv) fil(); });
// Revenir dans l'appli après plus de 5 minutes (téléphone : l'appli restée ouverte en arrière-plan) compte comme une nouvelle ouverture.
// La dernière visite reste le moment où la fenêtre des nouveautés s'est affichée : ce qui a changé depuis est montré, même pendant qu'on était dans l'appli.
const RETOUR = 5 * 60000;
document.addEventListener('visibilitychange', () => {
  if (!etat.ecoutesMsg || !etat.qui) return;
  if (document.hidden) { if (etat.nouveautesFaites) etat.parti = Date.now(); }
  else if (etat.parti && Date.now() - etat.parti > RETOUR) {
    etat.depuisLocal = etat.vuLe || etat.depuisLocal; etat.parti = 0; etat.nouveautesFaites = false; etat.ouvertLe = Date.now();
    // Laisser au téléphone le temps de se reconnecter avant de comparer.
    setTimeout(() => { if (etat.ecoutesMsg && !etat.nouveautesFaites) attendreServeur(); }, 2500);
  }
});

function allerQui(q) { etat.filtres.demarches = { qui: q, statut: 'Pas finies' }; location.hash = 'demarches'; }

/* ---------- Listes ---------- */
function pageListe(o) {
  const c = ONGLETS[o];
  $('#page').innerHTML = `${DANS_ETAPES.includes(o) ? '<p class="retour"><a class="lien" href="#creation">← Les étapes</a></p>' : ''}
    <div class="titre"><h2>${c.titre || c.nom}</h2><button class="plein" id="ajouter">${c.ajout}</button></div>
    <p class="aide">${c.aide}</p>
    ${o === 'brouillons' ? '<h3 class="sous-titre">Nos outils</h3><div id="cartesOutils"></div><h3 class="sous-titre">Idées d’outils</h3>' : ''}<div class="filtres" id="filtres"></div><div id="lignes"></div>`;
  $('#ajouter').onclick = () => ouvrir(o, null);
  cartesOutils();
  const f = etat.filtres[o] = etat.filtres[o] || {}, aCrea = c.champs.some(k => k[2] === 'crea');
  $('#filtres').innerHTML = `<input type="search" id="cherche" placeholder="Chercher" aria-label="Chercher"><select id="fQui" aria-label="Filtrer par personne"></select><select id="fStatut" aria-label="Filtrer par statut"></select>${aCrea ? `<select id="fCrea" aria-label="Filtrer par étape de la création"><option value="">Toutes les étapes</option>${CREATION.map(e => `<option value="${e.k}"${f.crea === e.k ? ' selected' : ''}>${ech(e.court)}</option>`).join('')}<option value="-"${f.crea === '-' ? ' selected' : ''}>Général (sans étape)</option></select>` : ''}`;
  $('#filtres').classList.toggle('avec-crea', aCrea);
  if ($('#fCrea')) $('#fCrea').onchange = ev => { f.crea = ev.target.value; lignes(o); };
  $('#cherche').value = f.texte || '';
  $('#cherche').oninput = ev => { f.texte = ev.target.value; lignes(o); };
  $('#fQui').onchange = ev => { f.qui = ev.target.value; lignes(o); };
  $('#fStatut').onchange = ev => { f.statut = ev.target.value; lignes(o); };
  filtresListe(o); lignes(o);
}
function filtresListe(o) {
  const c = ONGLETS[o], f = etat.filtres[o] = etat.filtres[o] || {}, q = $('#fQui'), s = $('#fStatut');
  if (!q || document.activeElement === q || document.activeElement === s) return;
  const aQui = c.champs.some(x => x[0] === 'qui');
  q.hidden = !aQui;
  const opt = (l, v, tout) => `<option value="">${tout}</option>` + l.map(x => `<option${x === v ? ' selected' : ''}>${ech(x)}</option>`).join('');
  if (aQui) q.innerHTML = opt([...new Set(prenoms().concat(...D(o).map(x => nomsDans(x.qui))))].concat('À décider'), f.qui, 'Tout le monde');
  const st = listeStatuts(o, c.statut);
  s.innerHTML = opt(o === 'demarches' ? ['Pas finies'].concat(st) : st, f.statut, o === 'bibliotheque' ? 'Toute fiabilité' : 'Tous les statuts');
}
const pastille = v => v ? `<span class="pastille ${TEINTE[v] || 'gris'}">${ech(v)}</span>` : '';
function ligneDemarche(d, court, sauf) {
  const fait = d.statut === 'Fait';
  return `<li class="ligne avec-coche${fait ? ' faite' : ''}">
    <button class="coche" data-coche="${ech(d.id)}" aria-pressed="${fait}" aria-label="${fait ? 'Remettre à faire' : 'Marquer comme fait'} : ${ech(d.nom)}"></button>
    <button class="corps" data-ouvre="${ech(d.id)}"><b>${ech(d.nom)}</b>
      <span class="infos">${court ? '' : `<span class="qui">${ech(d.qui || 'À décider')}</span>`}${pastille(d.statut)}${court ? '' : etiquetteCrea(d.crea, sauf)}${d.pourLe ? `<span class="${enRetard(d) ? 'alerte' : ''}">${enRetard(d) ? 'En retard, prévu le ' : 'Pour le '}${dateFr(d.pourLe)}</span>` : ''}</span></button>
    ${d.remarque && !court ? `<p class="note">${avecLiens(d.remarque)}</p>` : ''}</li>`;
}
function ligne(o, x, sauf) {
  if (o === 'demarches') return ligneDemarche(x, false, sauf);
  const bouton = (titre, infos) => `<button class="corps" data-ouvre="${ech(x.id)}"><b>${ech(titre)}</b><span class="infos">${infos}</span></button>`;
  const note = (t, v) => v ? `<p class="note">${t ? `<span class="note-t">${t}</span> ` : ''}${avecLiens(v)}</p>` : '';
  const qui = x.qui ? `<span class="qui">${ech(x.qui)}</span>` : '';
  if (o === 'rendezvous') return `<li class="ligne${['Fait', 'Annulé'].includes(x.statut) ? ' passe' : ''}">${bouton(x.nom, `${qui}${pastille(x.statut)}<span>${x.date ? ech(dateFr(x.date, true)) + (x.heure ? ' à ' + ech(x.heure.replace(':', ' h ')) : '') : 'Date à fixer'}</span>`)}
    ${note('', x.objet)}${note('Lieu :', x.lieu)}${note('Retenu :', x.retenu)}${note('Suite :', x.suite)}</li>`;
  if (o === 'questions') return `<li class="ligne">${bouton(x.nom, `${qui}${pastille(x.statut)}<span>${ech(x.echeance)}</span>${etiquetteCrea(x.crea, sauf)}`)}
    ${x.decision ? `<p class="decision"><span class="note-t">Décision :</span> ${avecLiens(x.decision)}</p>` : x.statut === 'Tranchée' ? '<p class="note alerte">La décision n’est pas écrite.</p>' : ''}${note('', x.contexte)}</li>`;
  if (o === 'bibliotheque') return `<li class="ligne">${bouton(x.nom, `${pastille(x.fiabilite)}<span>Ajouté${x.ajouteLe ? ' le ' + dateFr(x.ajouteLe) : ''}</span>${etiquetteCrea(x.crea)}`)}
    ${note('', x.info)}${note('', x.lien)}</li>`;
  if (o === 'clients') {
    const ou = [x.ville, x.taille].filter(Boolean).join(' · '), dernier = String(x.echanges || '').trim().split('\n')[0];
    return `<li class="ligne${['Client', 'Pas intéressée'].includes(x.statut) ? ' passe' : ''}">${bouton(x.nom, `${qui}${pastille(x.statut)}${ou ? `<span>${ech(ou)}</span>` : ''}${x.pourLe ? `<span class="${enRetard(x) ? 'alerte' : ''}">${enRetard(x) ? 'En retard, prévu le ' : 'Pour le '}${dateFr(x.pourLe)}</span>` : ''}`)}
      ${note('Contact :', [x.contact, x.coordonnees].filter(Boolean).join(' – '))}${note('À faire :', x.action)}${note('Dernier échange :', dernier)}
      <p class="actions-ligne"><button class="lien" data-echange="${ech(x.id)}">Noter un échange</button></p></li>`;
  }
  return `<li class="ligne">${bouton(x.nom, qui + pastille(x.statut) + etiquetteCrea(x.crea, sauf))}${note('', x.but)}${note('Il manque :', x.manque)}${note('', x.lien)}${note('Remarques :', x.remarques)}</li>`;
}
function lignes(o) {
  const z = $('#lignes'), c = ONGLETS[o], f = etat.filtres[o] || {};
  if (!z) return;
  if (!etat.charge[o]) { z.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  if (etat.refus[o]) { z.innerHTML = `<p class="vide alerte">Cet onglet ne marche pas encore : le créateur de l’appli doit publier les nouvelles règles dans la console Firebase (Firestore Database, Règles).</p>`; return; }
  const mots = sansAccent(f.texte).split(/\s+/).filter(Boolean);
  let l = D(o).filter(x => (!f.qui || concerne(x, f.qui)) && (!f.crea || (f.crea === '-' ? !creaDe(x.crea).length : creaDe(x.crea).includes(f.crea)))
    && (!f.statut || (f.statut === 'Pas finies' ? x.statut !== 'Fait' : x[c.statut] === f.statut))
    && mots.every(m => sansAccent(c.champs.map(k => k[2] === 'crea' ? nomCrea(x[k[0]]) : x[k[0]]).join(' ')).includes(m)));
  if (o === 'rendezvous') l = l.slice().sort((a, b) => {
    const fini = r => ['Fait', 'Annulé'].includes(r.statut) ? 1 : 0;
    return fini(a) - fini(b) || (a.date || '9999').localeCompare(b.date || '9999') || (a.heure || '').localeCompare(b.heure || '');
  });
  if (!l.length) {
    z.innerHTML = D(o).length ? '<p class="vide">Rien ne correspond à ces filtres. <button class="lien" id="raz">Tout afficher</button></p>'
      : `<p class="vide">Rien ici pour le moment. Utilisez le bouton « ${c.ajout} ».</p>`;
    if ($('#raz')) $('#raz').onclick = () => { etat.filtres[o] = {}; pageListe(o); };
    return;
  }
  if (c.groupe === 'crea') {
    // Rangé par étape de la création, dans l'ordre du guide. Une ligne dans deux étapes apparaît dans les deux.
    z.innerHTML = CREATION.map(e => [e.court, l.filter(x => creaDe(x.crea).includes(e.k)), e.k]).concat([['Général (sans étape)', l.filter(x => !creaDe(x.crea).length)]])
      .map(([g, m, k]) => m.length ? `<section class="groupe"><h3>${ech(g)} <span>${m.length}</span></h3><ul class="lignes">${m.map(x => ligne(o, x, k)).join('')}</ul></section>` : '').join('');
  } else if (c.groupe) {
    const noms = [...new Set((c.groupe === c.statut ? listeStatuts(o, c.statut) : []).concat(options(o, c.groupe)))].concat(['']);
    z.innerHTML = noms.map(g => {
      const m = l.filter(x => (x[c.groupe] || '') === g);
      return m.length ? `<section class="groupe"><h3>${ech(g || 'Sans classement')} <span>${m.length}</span></h3><ul class="lignes">${m.map(x => ligne(o, x)).join('')}</ul></section>` : '';
    }).join('');
  } else z.innerHTML = `<ul class="lignes">${l.map(x => ligne(o, x)).join('')}</ul>`;
  brancherLignes(z, o);
}
function brancherLignes(z, o) {
  z.querySelectorAll('[data-ouvre]').forEach(b => { b.onclick = () => ouvrir(o, D(o).find(x => x.id === b.dataset.ouvre)); });
  z.querySelectorAll('[data-echange]').forEach(b => { b.onclick = () => noterEchange(D('clients').find(x => x.id === b.dataset.echange)); });
  z.querySelectorAll('[data-coche]').forEach(b => {
    b.onclick = () => {
      const d = D('demarches').find(x => x.id === b.dataset.coche), avant = d.statut, apres = avant === 'Fait' ? 'À faire' : 'Fait';
      const change = s => enregistre(B.modifie('demarches', d.id, Object.assign({ statut: s }, signature())));
      change(apres);
      if (navigator.onLine) dire(apres === 'Fait' ? 'Marquée « Fait ».' : 'Remise à faire.', 'Annuler', () => change(avant));
    };
  });
}

// Un échange avec un client : une ligne datée, à votre nom, ajoutée en haut de l'historique.
function noterEchange(x) {
  if (!x) return;
  ouvrirTexte('Noter un échange – ' + x.nom, 'Ce qui s’est dit', '', t => {
    const l = `${dateFr(aujourdhui()) || aujourdhui()} – ${monNom()} : ${t.replace(/\s*\n\s*/g, ' ')}`, avant = (D('clients').find(y => y.id === x.id) || x).echanges;
    enregistre(B.modifie('clients', x.id, Object.assign({ echanges: l + (avant ? '\n' + avant : '') }, signature())), 'Échange noté.');
  }, null, 'Par exemple : appel à la responsable, intéressée, rappeler en mars. La date et votre prénom s’ajoutent seuls.');
}

/* ---------- Un rendez-vous change de date : ce qui est prévu ce jour-là suit ---------- */
// Champs où la date peut être écrite en toutes lettres (« Le 3 mars »). « Infos et liens », les décisions
// et « Ce qu'on sait déjà » n'y sont pas : ce sont des faits datés, ils ne doivent pas bouger.
// L'ancien champ « etape » des démarches n'est plus affiché : il ne suit plus les dates.
const SUIVENT = { demarches: ['nom', 'remarque'], questions: ['nom', 'echeance'], brouillons: ['manque'] };
const enLettres = iso => {
  const [a, m, j] = iso.split('-').map(Number), d = new Date(a, m - 1, j);
  return { a, j, mois: d.toLocaleDateString('fr-FR', { month: 'long' }), semaine: d.toLocaleDateString('fr-FR', { weekday: 'long' }) };
};
function remplaceDate(texte, avant, apres) {
  const x = enLettres(avant), y = enLettres(apres);
  const motif = new RegExp(`(^|[^\\d])((?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche) )?${x.j === 1 ? '1(?:er)?' : x.j} ${x.mois}(?![a-zà-ÿ])(?: (\\d{4}))?`, 'gi');
  return String(texte).replace(motif, (tout, debut, semaine, annee) => {
    if (annee && Number(annee) !== x.a) return tout;
    const s = semaine ? (semaine[0] === semaine[0].toUpperCase() ? y.semaine[0].toUpperCase() + y.semaine.slice(1) : y.semaine) + ' ' : '';
    return `${debut}${s}${y.j === 1 ? '1er' : y.j} ${y.mois}${annee || x.a !== y.a ? ' ' + y.a : ''}`;
  });
}
// Renvoie les lignes à modifier : [{coll, id, champs, avant}]
function lignesLiees(avant, apres) {
  const l = [];
  const note = (coll, x, champs) => {
    const ks = Object.keys(champs);
    if (ks.length) l.push({ coll, id: x.id, champs, avant: Object.fromEntries(ks.map(k => [k, x[k]])) });
  };
  Object.keys(SUIVENT).forEach(coll => D(coll).forEach(x => {
    const champs = {};
    SUIVENT[coll].forEach(k => { const n = remplaceDate(x[k] || '', avant, apres); if (n !== (x[k] || '')) champs[k] = n; });
    if (coll === 'demarches' && x.pourLe === avant) champs.pourLe = apres;
    note(coll, x, champs);
  }));
  const r = reglages(), listes = {};
  ['echeances'].forEach(k => {
    const n = (r[k] || []).map(t => remplaceDate(t, avant, apres));
    if (n.some((t, i) => t !== r[k][i])) listes[k] = n;
  });
  if (r.id) note('reglages', r, listes);
  return l;
}
// Enregistre le rendez-vous et tout ce qui le suit en une seule fois : tout passe, ou rien.
function deplacerRendezvous(x, champs) {
  const fini = s => ['Fait', 'Annulé'].includes(s), jour = dateFr(x.date, true);
  const autre = D('rendezvous').some(r => r.id !== x.id && r.date === x.date && !fini(r.statut));
  const suite = fini(champs.statut || x.statut) || autre ? [] : lignesLiees(x.date, champs.date);
  const signe = l => l.map(i => ({ coll: i.coll, id: i.id, champs: i.coll === 'reglages' ? i.champs : Object.assign({}, i.champs, signature()) }));
  const moi = { coll: 'rendezvous', id: x.id, champs, avant: Object.fromEntries(Object.keys(champs).map(k => [k, x[k] || ''])) };
  const tout = [moi].concat(suite), nb = c => suite.filter(i => i.coll === c).length;
  const bouts = [nb('demarches') && pluriel(nb('demarches'), 'démarche', 'démarches'), nb('questions') && pluriel(nb('questions'), 'question', 'questions'),
    nb('brouillons') && pluriel(nb('brouillons'), 'idée d’outil', 'idées d’outils')].filter(Boolean);
  const texte = autre && lignesLiees(x.date, champs.date).length ? `Enregistré. Un autre rendez-vous est prévu le ${jour} : le reste n’a pas été déplacé.`
    : bouts.length ? `Enregistré. Nouvelle date aussi pour ${bouts.join(', ').replace(/, ([^,]*)$/, ' et $1')}.` : 'Enregistré.';
  enregistre(B.modifieTout(signe(tout)).then(() => dire(texte, 'Annuler', () =>
    enregistre(B.modifieTout(signe(tout.map(i => Object.assign({}, i, { champs: i.avant })))), 'Anciennes dates remises.'))));
}

/* ---------- Fiche : ajouter, modifier ---------- */
function ouvrir(o, x, defaut) {
  const c = ONGLETS[o], neuf = !x;
  x = x || Object.assign({ statut: o === 'bibliotheque' ? undefined : STATUTS[o][0], qui: c.champs.some(k => k[0] === 'qui') ? monNom() : undefined }, defaut);
  const champ = ([k, nom, t]) => {
    const v = x[k] || '';
    if (k === 'qui') return cochesQui(nom, v);
    if (t === 'crea') return cochesCrea(nom, v);
    if (t === 'long') return `<label>${nom}<textarea name="${k}" rows="${k === 'nom' ? 2 : k === 'remarque' || k === 'echanges' ? 6 : 3}"${k === 'nom' ? ' required' : k === 'remarque' ? ' class="grand" placeholder="Ce qui a été fait, la réponse obtenue, un lien…"' : k === 'echanges' ? ' class="grand" placeholder="Une ligne par échange, le plus récent en haut. Le bouton « Noter un échange » le fait pour vous."' : ''}>${ech(v)}</textarea></label>`;
    if (t === 'texte') return `<label>${nom}<input name="${k}" value="${ech(v)}"${k === 'nom' ? ' required' : ''}></label>`;
    if (t === 'date') return `<label>${nom}<input type="date" name="${k}" value="${ech(v)}"></label>`;
    if (t === 'heure') return `<label>${nom}<input type="time" name="${k}" value="${ech(v)}"></label>`;
    const l = t === 'statut' ? listeStatuts(o, k) : options(o, k);
    if (v && !l.includes(v)) l.push(v);
    return `<label>${nom}<select name="${k}">${t === 'choix' || k === 'fiabilite' ? '<option value="">Non précisé</option>' : ''}${l.map(i => `<option${i === v ? ' selected' : ''}>${ech(i)}</option>`).join('')}${t === 'choix' ? '<option value="__autre">Autre…</option>' : ''}</select></label>
      ${t === 'choix' ? `<label class="autre" hidden>${nom} : préciser<input name="${k}__autre"></label>` : ''}`;
  };
  fiche.innerHTML = `<form method="dialog" id="fFiche">
    <div class="fiche-tete"><h2>${neuf ? c.ajout : c.un}</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
    <div class="fiche-corps">${c.champs.map(champ).join('')}
      ${x.majPar ? `<p class="petit">Modifié le ${new Date(x.majLe).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>` : ''}</div>
    <div class="fiche-pied">${neuf ? '<span></span>' : '<button type="button" class="lien danger" id="supprimer">Supprimer</button>'}<button class="plein">${neuf ? 'Ajouter' : 'Enregistrer'}</button></div></form>`;
  const f = $('#fFiche');
  f.querySelectorAll('select').forEach(s => {
    s.onchange = () => { const a = f.elements[s.name + '__autre']; if (a) { a.parentNode.hidden = s.value !== '__autre'; if (s.value === '__autre') a.focus(); } };
  });
  const lire = () => Object.fromEntries(c.champs.map(([k, , t]) => {
    if (k === 'qui') return [k, quiCoches(f)];
    if (t === 'crea') return [k, creaCoches(f)];
    let v = f.elements[k].value;
    if (v === '__autre') v = f.elements[k + '__autre'].value;
    return [k, v.trim()];
  }));
  const depart = JSON.stringify(lire());
  const fermer = () => { if (JSON.stringify(lire()) === depart || confirm('Fermer sans enregistrer vos changements ?')) fiche.close(); };
  $('#fermer').onclick = fermer;
  fiche.oncancel = ev => { ev.preventDefault(); fermer(); };
  f.onsubmit = ev => {
    ev.preventDefault();
    const v = lire();
    if (!v.nom) { f.elements.nom.focus(); return; }
    if (neuf) {
      const plus = { ordre: Date.now() };
      if (o === 'bibliotheque') Object.assign(plus, { ajouteLe: aujourdhui() });
      enregistre(B.ecris(o, B.nouvelId(o), Object.assign(v, plus, signature())), 'Ajouté.');
      etat.filtres[o] = {}; if (etat.onglet === o) pageListe(o);
    } else {
      // Seuls les champs changés partent : si deux personnes modifient la même fiche, rien ne s'écrase pour rien.
      const avant = JSON.parse(depart), ch = {};
      Object.keys(v).forEach(k => { if (v[k] !== avant[k]) ch[k] = v[k]; });
      if (o === 'rendezvous' && ch.date && avant.date) deplacerRendezvous(Object.assign({}, x, avant), ch);
      else if (Object.keys(ch).length) enregistre(B.modifie(o, x.id, Object.assign(ch, signature())), 'Enregistré.');
    }
    fiche.close();
  };
  const sup = $('#supprimer');
  if (sup) sup.onclick = () => {
    const copie = Object.assign({}, x); delete copie.id;
    fiche.close();
    enregistre(B.supprime(o, x.id));
    if (navigator.onLine) dire('Supprimé.', 'Annuler', () => enregistre(B.ecris(o, x.id, copie), 'Remis en place.'));
  };
  fiche.showModal();
  if (neuf) f.elements.nom.focus(); else fiche.querySelector('.fiche-corps').scrollTop = 0;
}

/* ---------- Réunions : le résumé, puis les fiches proposées à partir du résumé ---------- */
// Une réunion est rangée dans « reglages » (id « reunion-… ») : les règles Firebase déjà publiées couvrent cet endroit.
const reunions = () => D('reglages').filter(r => r.genre === 'reunion').sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.ordre || 0) - (a.ordre || 0));
const GENRES = { demarches: 'Démarche', questions: 'Question', rendezvous: 'Rendez-vous', bibliotheque: 'Info ou lien', '': 'Ne pas créer de fiche' };
const VERBES = ('acheter aller ameliorer analyser appeler apporter attendre avancer calculer chercher chiffrer choisir comparer completer comprendre confirmer constituer construire contacter continuer convenir corriger creer decider definir demander demarcher deposer determiner developper discuter donner echanger ecrire elaborer envoyer essayer estimer etablir etudier evaluer expliquer faire finaliser finir fixer identifier imprimer informer inscrire installer interroger inviter lancer lire lister mettre modifier montrer negocier noter obtenir organiser ouvrir parler partager payer planifier poser preciser prendre preparer presenter prevenir prevoir programmer proposer publier rappeler rassembler recevoir rechercher recontacter recuperer rediger reflechir regarder regler relancer relire remplir rencontrer renseigner repondre reprendre reserver reunir revenir revoir se signer simplifier solliciter soumettre suivre tester transmettre travailler trier trouver utiliser valider verifier visiter voir').split(' ');
const MOIS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
const SEMAINE = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
// Comme sansAccent, mais chaque caractère garde sa place : on peut couper le texte d'origine aux mêmes endroits.
const plat = s => Array.from(String(s)).map(c => c === '’' ? '\'' : (c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() + c)[0]).join('');
const majuscule = s => s ? s[0].toUpperCase() + s.slice(1) : s;

function gensConnus() {
  const l = prenoms().slice();
  Object.keys(ONGLETS).forEach(o => D(o).forEach(x => String(x.qui || '').split(/\s+et\s+|\s*,\s*/).forEach(n => l.push(n))));
  return [...new Set(l.map(n => n.trim()).filter(n => n && !['Tous', 'À décider'].includes(n)))];
}
// Première date écrite dans la phrase : { iso, debut, fin }. Sans année, c'est la prochaine après la réunion.
function dateDans(p, reunion) {
  const [ra, rm, rj] = (reunion || aujourdhui()).split('-').map(Number);
  const iso = (a, m, j) => { const d = new Date(a, m, j); return d.getMonth() === m && d.getDate() === j ? jourISO(d) : ''; };
  const prochaine = (a, m, j) => { if (a) return iso(a < 100 ? 2000 + a : a, m, j); const x = iso(ra, m, j); return x && x < jourISO(new Date(ra, rm - 1, rj)) ? iso(ra + 1, m, j) : x; };
  let r = new RegExp(`(?:(?:${SEMAINE.join('|')}) )?\\b(\\d{1,2}|1er) (${MOIS.join('|')})\\b(?: (\\d{4}))?`).exec(p);
  if (r) return { iso: prochaine(Number(r[3]) || 0, MOIS.indexOf(r[2]), parseInt(r[1], 10)), debut: r.index, fin: r.index + r[0].length };
  r = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?\b/.exec(p);
  if (r && Number(r[2]) >= 1 && Number(r[2]) <= 12) return { iso: prochaine(Number(r[3]) || 0, Number(r[2]) - 1, Number(r[1])), debut: r.index, fin: r.index + r[0].length };
  r = new RegExp(`\\b(${SEMAINE.join('|')})(?: prochain)?\\b`).exec(p);
  if (r) {
    const d = new Date(ra, rm - 1, rj), n = (SEMAINE.indexOf(r[1]) - d.getDay() + 7) % 7 || 7;
    return { iso: jourISO(new Date(ra, rm - 1, rj + n)), debut: r.index, fin: r.index + r[0].length };
  }
  return null;
}
function heureDans(p) {
  const r = /\b([01]?\d|2[0-3]) ?(?:h|:) ?([0-5]\d)?\b/.exec(p);
  return r && !(/^\d+:$/.test(r[0].trim())) ? deux(Number(r[1])) + ':' + (r[2] || '00') : '';
}
/* Le compte rendu a 4 parties, comme celui écrit à la main :
   1. synthèse des échanges  2. qui fait quoi  3. questions encore ouvertes  4. prochain rendez-vous.
   Chaque partie dit à l'appli quel genre de fiche proposer : ce sont des règles simples, la personne vérifie toujours. */
const lignesDe = t => String(t || '').split(/\n/).map(x => x.replace(/^[\s\-–—•*·>]+/, '').replace(/^\d{1,2}[.)]\s+/, '').trim()).filter(Boolean);
const phrasesDe = l => l.replace(/([^\s.]{3,}[.!?…]|\d[.!?]|[)»"] ?[.!?])\s+(?=[A-ZÀ-Ý«])/g, '$1\n').split('\n').map(x => x.trim()).filter(Boolean);
const PAS_VERBES = 'premier premiere dernier derniere notre votre entre autre contre centre cadre offre ordre nombre membre titre lettre chiffre quatre maitre propre libre livre super dossier papier quartier chantier metier atelier calendrier courrier fichier hier cher fier leur'.split(' ');
const estVerbe = m => { m = String(m || '').replace(/^(s'|se |l')/, ''); return VERBES.includes(m) || (/^[a-z]{3,}(er|ir|re)$/.test(m) && !PAS_VERBES.includes(m)); };
const MODAUX = 'peut|peuvent|pourra|pourront|pourrait|pourraient|doit|doivent|devra|devront|va|vont|se charge de|se chargent de|s\'occupe de|s\'occupent de';
const QUESTION = /\?\s*$|\b(restent?|reste) a (preciser|decider|trancher|definir|voir|confirmer|choisir|fixer)\b|\bpas encore (decide|tranche|choisi|fixe|confirme)|\bon hesite\b|\bon ne sait pas\b/;
const ENTETES = /^(qui|quoi|qui fait quoi|ce que chacun prepare|ce que ca nous (apportera|apporte)|preparation (du|de la) .*|synthese des echanges|sujet|ce qui ressort de notre echange|questions?( encore)? ouvertes?|(objectif du )?prochain rendez-vous)$/;
function equipe() {
  const noms = gensConnus().map(n => ({ n, p: plat(n) })).sort((a, b) => b.p.length - a.p.length);
  const echap = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), un = noms.map(x => echap(x.p)).join('|') || '(?!)';
  return { groupe: `(?:${un})(?:(?:, | et )(?:${un}))*`, qui: s => s.split(/, | et /).map(x => (noms.find(y => y.p === x) || {}).n || x).join(' et ') };
}
// Un nom de démarche court ; la phrase entière va dans « Résultat ou lien ».
function court(nom) {
  let n = nom.replace(/^(\S+) (aussi|egalement|également) /i, '$1 ').replace(/[.\s]+$/, '');
  const c = /,? (par exemple|notamment|si possible|afin de|pour recueillir|pour voir|en fonction)\b|, sur une |, si /i.exec(n);
  if (c && c.index > 25) n = n.slice(0, c.index);
  else if (n.length > 90) { const v = n.indexOf(', ', 30); if (v > 0) n = n.slice(0, v); }
  return majuscule(n.replace(/(,| et| ou)\s*$/, '').trim());
}
// « Basile peut préciser le coût », « Préparer un questionnaire », « Si…, préparer la trame » : une tâche, et pour qui.
function tache(s, eq, courant, modaleSeule) {
  const p = plat(s); let d = 0;
  const si = /^si [^,]{3,90}, /.exec(p); if (si) d = si[0].length;
  const intro = /^(?:a partir d[e']|des que|apres|ensuite|puis|enfin|d'ici)[^,]{0,50}, /.exec(p.slice(d)); if (intro) d += intro[0].length;
  let qui = courant;
  const m = new RegExp(`^(${eq.groupe}|chacun|chacune|tout le monde|on|nous|ils|elles|il|elle) (?:${MODAUX})(?: aussi| egalement| ensuite)? `).exec(p.slice(d));
  if (m) {
    const sujet = m[1];
    if (['il', 'elle', 'ils', 'elles'].includes(sujet)) { if (modaleSeule) return null; }
    else qui = ['chacun', 'chacune', 'tout le monde', 'on', 'nous'].includes(sujet) ? 'Tous' : eq.qui(sujet);
    d += m[0].length;
  } else if (modaleSeule) return null;
  const v = /^(?:se |s')?([a-z]+)/.exec(p.slice(d));
  if (!v || !estVerbe(v[1])) return null;
  // « Envoyer le devis avant le 10 mars » : la date va dans « Pour le », pas dans le nom.
  let corps = s.slice(d);
  const dt = dateDans(plat(corps), aujourdhui());
  if (dt && /^[\s.!)]*$/.test(plat(corps).slice(dt.fin))) {
    const prep = /[\s,(]*(?:avant|pour|d'ici|au plus tard|jusqu'au?)?\s*(?:le |au |la )?$/.exec(plat(corps).slice(0, dt.debut));
    corps = corps.slice(0, Math.max(3, prep.index));
  }
  const nom = court(corps);
  return { genre: 'demarches', nom, qui: qui || 'À décider', texte: s, plus: corps.replace(/[.\s]+$/, '').length > nom.length + 3 ? s : '' };
}
const synthese = r => r.synthese !== undefined ? r.synthese : (r.resume || '');
// Depuis les étapes de la création : la réunion dit quelles étapes elle aborde (etapes : « bmc marche »),
// et sa synthèse peut avoir une partie par étape (syn_<étape>). « synthese » reste la partie générale.
// L'ancienne étape « Le BMC » est rangée avec l'étude de marché : sa partie de synthèse aussi.
const synDe = (r, k) => [r['syn_' + k], k === 'marche' ? r.syn_bmc : ''].map(x => String(x || '').trim()).filter(Boolean).join('\n');
const textesEtapes = r => CREATION.filter(e => synDe(r, e.k)).map(e => [e, synDe(r, e.k)]);
const etapesDe = r => creaDe([r.etapes].concat(textesEtapes(r).map(([e]) => e.k)).join(' ')).filter((k, i, l) => l.indexOf(k) === i)
  .sort((a, b) => CREATION.findIndex(e => e.k === a) - CREATION.findIndex(e => e.k === b));
function propositions(r) {
  const eq = equipe(), l = [], dateDe = s => (dateDans(plat(s), r.date) || {}).iso || '';
  const rdvTexte = String(r.objectif || '');
  const rdvDate = r.rdvDate || dateDe(rdvTexte), aConfirmer = !!r.rdvAConfirmer || /\ba confirmer\b/.test(plat(rdvTexte));
  // 1. Synthèse : seulement ce qui reste à trancher, et ce que quelqu'un « peut » ou « doit » faire.
  [[undefined, synthese(r)]].concat(textesEtapes(r).map(([e, t]) => [e.k, t])).forEach(([k, texte]) => lignesDe(texte).forEach(x => phrasesDe(x).forEach(s => {
    if (QUESTION.test(plat(s))) l.push({ genre: 'questions', nom: s, qui: 'À décider', texte: s, crea: k });
    else { const t = tache(s, eq, '', true); if (t) l.push(Object.assign(t, { date: dateDe(s), crea: k })); }
  })));
  // 2. Qui fait quoi : un prénom seul sur sa ligne (ou « Alix : … ») vaut pour les lignes qui suivent.
  let courant = '';
  lignesDe(r.quiFait).forEach(x => {
    if (ENTETES.test(plat(x).replace(/[\s:]+$/, ''))) return;
    const n = new RegExp(`^(${eq.groupe})((?: a confirmer)?(?: ensemble)?)\\s*(:\\s*|$)`).exec(plat(x));
    if (n) { courant = eq.qui(n[1]); x = x.slice(n[0].length).trim(); if (!x) return; }
    phrasesDe(x).forEach(s => {
      const t = tache(s, eq, courant, false);
      l.push(t ? Object.assign(t, { date: dateDe(s) || rdvDate }) : { genre: '', nom: s, qui: courant || 'À décider', texte: s, date: '' });
    });
  });
  // 3. Questions encore ouvertes : une par ligne.
  lignesDe(r.questions).forEach(x => {
    const n = new RegExp(`^(${eq.groupe})\\s*:\\s*`).exec(plat(x));
    l.push({ genre: 'questions', nom: majuscule(n ? x.slice(n[0].length) : x), qui: n ? eq.qui(n[1]) : 'À décider', texte: x });
  });
  // 4. Prochain rendez-vous, et ce que l'objectif demande à quelqu'un.
  if (rdvDate || rdvTexte.trim()) {
    l.push({ genre: 'rendezvous', nom: 'L’équipe', qui: 'Tous', date: rdvDate, heure: r.rdvHeure || heureDans(plat(rdvTexte)), objet: rdvTexte.trim(), aConfirmer,
      texte: 'Prochain rendez-vous' + (rdvDate ? ' le ' + dateFr(rdvDate, true) : '') + (aConfirmer ? ', à confirmer' : '') });
    if (aConfirmer && rdvDate) l.push({ genre: 'demarches', nom: 'Confirmer la date du prochain rendez-vous', qui: 'Tous', date: rdvDate, texte: 'Confirmer la date du ' + rdvDate });
  }
  lignesDe(rdvTexte).forEach(x => phrasesDe(x).forEach(s => {
    if (QUESTION.test(plat(s)) && !/\ba confirmer\b/.test(plat(s))) l.push({ genre: 'questions', nom: s, qui: 'À décider', texte: s });
    else { const t = tache(s, eq, '', true); if (t) l.push(Object.assign(t, { date: dateDe(s) })); }
  }));
  // Hors des parties d'étape, une fiche prend l'étape abordée seulement s'il n'y en a qu'une : sinon, on choisit au tri.
  l.forEach(t => { if (t.crea === undefined) t.crea = t.genre !== 'rendezvous' && etapesDe(r).length === 1 ? etapesDe(r)[0] : ''; });
  return l;
}

function pageReunions() {
  $('#page').innerHTML = `
    <div class="titre"><h2>Réunions</h2><button class="plein" id="ajouter">Ajouter une réunion</button></div>
    <p class="aide">Pendant la réunion, remplissez les 4 parties : synthèse, qui fait quoi, questions, prochain rendez-vous. L’appli propose ensuite les fiches. Vous vérifiez avant de les ajouter.</p>
    <div id="listeR"></div>`;
  $('#ajouter').onclick = () => ouvrirReunion(null);
  listeReunions();
}
function listeReunions() {
  const z = $('#listeR'); if (!z) return;
  if (!etat.charge.reglages) { z.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  const l = reunions();
  z.innerHTML = l.length ? `<ul class="lignes">${l.map(r => {
    const faites = (r.crees || []).map(c => Object.assign({ fiche: D(c.o).find(x => x.id === c.id) }, c)).filter(c => c.fiche);
    const etapes = creaDe(etapesDe(r).concat(...faites.map(c => creaDe(c.fiche.crea))).join(' ')).filter((k, i, l) => l.indexOf(k) === i).sort((a, b) => CREATION.findIndex(e => e.k === a) - CREATION.findIndex(e => e.k === b));
    const resume = [synthese(r)].concat(textesEtapes(r).map(([e, t]) => e.court + ' : ' + t)).filter(x => String(x).trim()).join('\n');
    const fich = D('fichiers').filter(f => !f.corbeille && f.reunion === r.id);
    return `<li class="ligne"><button class="corps" data-reunion="${ech(r.id)}"><b>${ech(r.nom)}</b><span class="infos"><span>${ech(dateFr(r.date, true))}</span>${r.presents ? `<span>Présents : ${ech(r.presents)}</span>` : ''}</span></button>
      ${resume ? `<p class="note resume">${avecLiens(resume)}</p>` : ''}
      ${faites.length ? `<details><summary>${pluriel(faites.length, 'fiche créée', 'fiches créées')}</summary><ul>${faites.map(c => `<li><button class="lien" data-va="${c.o}" data-id="${ech(c.id)}">${ech(c.fiche.nom)}</button> <span class="petit">${GENRES[c.o]}</span></li>`).join('')}</ul></details>` : ''}
      ${etapes.length ? `<p class="infos etapes-reunion"><span>Étapes abordées :</span>${etapes.map(k => `<a class="etiquette-crea" href="#creation" data-etape="${k}">${ech(courtDe(k))}</a>`).join('')}</p>` : ''}
      ${fich.length ? `<p class="infos"><span>${fich.length > 1 ? 'Fichiers :' : 'Fichier :'}</span>${fich.map(f => `<button class="lien" data-prendre="${ech(f.id)}">${ech(f.nom)}</button>`).join('')}</p>` : ''}
      <p class="actions"><button class="lien" data-relier="${ech(r.id)}">Relier un fichier</button><button class="lien" data-trier="${ech(r.id)}">${faites.length ? 'Chercher d’autres fiches à créer' : 'Créer les fiches'}</button><button class="lien" data-imprimer="${ech(r.id)}">Imprimer ou enregistrer en PDF</button></p></li>`;
  }).join('')}</ul>` : '<p class="vide">Aucune réunion pour le moment. Utilisez le bouton « Ajouter une réunion ».</p>';
  const trouve = id => l.find(r => r.id === id);
  z.querySelectorAll('[data-reunion]').forEach(b => { b.onclick = () => ouvrirReunion(trouve(b.dataset.reunion)); });
  z.querySelectorAll('[data-trier]').forEach(b => { b.onclick = () => ouvrirTri(trouve(b.dataset.trier)); });
  z.querySelectorAll('[data-relier]').forEach(b => { b.onclick = () => relierFichier(trouve(b.dataset.relier)); });
  z.querySelectorAll('[data-prendre]').forEach(b => { b.onclick = () => { const f = D('fichiers').find(x => x.id === b.dataset.prendre); if (f) voirOuPrendre(f); }; });
  z.querySelectorAll('[data-etape]').forEach(a => { a.onclick = () => { etat.etapeVisee = a.dataset.etape; }; });
  z.querySelectorAll('[data-imprimer]').forEach(b => { b.onclick = () => imprimerReunion(trouve(b.dataset.imprimer)); });
  z.querySelectorAll('[data-va]').forEach(b => { b.onclick = () => { const x = D(b.dataset.va).find(y => y.id === b.dataset.id); if (x) ouvrir(b.dataset.va, x); }; });
}
const nomReunion = id => { const r = id && reunions().find(x => x.id === id); return r ? r.nom + (r.date ? ' (' + dateFr(r.date) + ')' : '') : ''; };
// Relier un fichier déjà envoyé à une réunion : il reste dans Fichiers, et s'affiche aussi sous la réunion.
function relierFichier(r) {
  const l = D('fichiers').filter(f => !f.corbeille).sort((a, b) => (a.reunion === r.id) - (b.reunion === r.id) || b.le - a.le);
  if (!l.length) return dire('Aucun fichier pour le moment. Envoyez-le d’abord dans l’onglet Fichiers.');
  fiche.innerHTML = `<form method="dialog" id="fRelier"><div class="fiche-tete"><h2>Relier un fichier</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
    <div class="fiche-corps"><p>À la réunion <b>${ech(r.nom)}</b>. Le fichier reste aussi dans l’onglet Fichiers.</p>
      <label>Fichier<select name="f">${l.map(f => `<option value="${ech(f.id)}"${f.reunion === r.id ? ' disabled' : ''}>${ech(f.nom)}${f.reunion === r.id ? ' (déjà relié)' : ''}</option>`).join('')}</select></label></div>
    <div class="fiche-pied"><span></span><button class="plein">Relier</button></div></form>`;
  const f = $('#fRelier'); $('#fermer').onclick = () => fiche.close(); fiche.oncancel = null;
  f.onsubmit = ev => { ev.preventDefault(); const id = f.elements.f.value; fiche.close(); if (id) enregistre(B.modifie('fichiers', id, { reunion: r.id }), 'Fichier relié à la réunion.'); };
  fiche.showModal();
}
const CHAMPS_REUNION = ['nom', 'date', 'presents', 'synthese', 'quiFait', 'questions', 'rdvDate', 'rdvHeure', 'rdvAConfirmer', 'objectif'];
function ouvrirReunion(r) {
  const neuf = !r, cle = 'reunion_' + etat.qui.mail;
  let garde = {}; if (neuf) { try { garde = JSON.parse(retenir(cle)) || {}; } catch (e) { garde = {}; } }
  const v = Object.assign({ nom: '', date: aujourdhui(), presents: '', etapes: '', synthese: '', quiFait: '', questions: '', rdvDate: '', rdvHeure: '', rdvAConfirmer: false, objectif: '' }, neuf ? garde : r);
  v.synthese = synthese(v);
  CREATION.forEach(e => { v['syn_' + e.k] = synDe(v, e.k); });
  const exemple = gensConnus()[0] || 'Alix';
  const zone = (k, rows, aide, ph) => `<label>${aide}<textarea name="${k}" rows="${rows}" placeholder="${ech(ph)}">${ech(v[k])}</textarea></label>`;
  fiche.innerHTML = `<form method="dialog" id="fReunion">
    <div class="fiche-tete"><h2>${neuf ? 'Ajouter une réunion' : 'Réunion'}</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
    <div class="fiche-corps">
      <label>Sujet<input name="nom" required value="${ech(v.nom)}" placeholder="Réunion de préparation"></label>
      <label>Date<input type="date" name="date" required value="${ech(v.date)}"></label>
      <label>Qui était là<input name="presents" value="${ech(v.presents)}"></label>
      ${cochesCrea('Étapes abordées', etapesDe(v).join(' '))}
      <h3 class="partie">1. Synthèse des échanges</h3>
      <p class="petit">Une partie par étape cochée au-dessus. Ce qui ne va dans aucune étape : « Général ».</p>
      ${CREATION.map(e => `<div class="syn-etape" data-k="${e.k}">${zone('syn_' + e.k, 3, ech(e.court), 'Ce qui s’est dit sur cette étape…')}</div>`).join('')}
      ${zone('synthese', 4, 'Général', 'Ce qui ressort de la réunion…')}
      <p class="petit">Aucune fiche n’est créée à partir de cette partie, sauf ce qui reste à préciser ou à trancher.</p>
      <h3 class="partie">2. Qui fait quoi</h3>
      ${zone('quiFait', 8, 'Le prénom seul sur une ligne, puis ses tâches en dessous', `${exemple}\nAppeler la mairie\nPréparer le budget`)}
      <p class="petit">Vous pouvez aussi coller le tableau d’un compte rendu. Chaque tâche devient une démarche au nom de la personne.</p>
      <h3 class="partie">3. Questions encore ouvertes</h3>
      ${zone('questions', 4, 'Une question par ligne', 'Combien de personnes par créneau')}
      <h3 class="partie">4. Prochain rendez-vous</h3>
      <div class="tri-deux"><label>Date<input type="date" name="rdvDate" value="${ech(v.rdvDate)}"></label><label>Heure<input type="time" name="rdvHeure" value="${ech(v.rdvHeure)}"></label></div>
      <label class="case"><input type="checkbox" name="rdvAConfirmer"${v.rdvAConfirmer ? ' checked' : ''}> Date à confirmer</label>
      ${zone('objectif', 4, 'Objectif du prochain rendez-vous', 'Construire ensemble une première offre…')}</div>
    <div class="fiche-pied">${neuf ? '<span></span>' : '<button type="button" class="lien danger" id="supprimer">Supprimer</button>'}<span class="fiche-choix"><button class="lien" value="garder">Enregistrer seulement</button><button class="plein" value="trier">Enregistrer et créer les fiches</button></span></div></form>`;
  const f = $('#fReunion'), lire = () => Object.assign(Object.fromEntries(CHAMPS_REUNION.map(k => [k, k === 'rdvAConfirmer' ? f.elements[k].checked : f.elements[k].value.trim()])),
    { etapes: creaCoches(f) }, Object.fromEntries(CREATION.map(e => ['syn_' + e.k, f.elements['syn_' + e.k].value.trim()])), r && r.syn_bmc ? { syn_bmc: '' } : {});
  // Une partie de synthèse s'affiche pour chaque étape cochée (ou déjà écrite).
  const montrer = () => f.querySelectorAll('.syn-etape').forEach(d => { d.hidden = !f.querySelector(`input[name=crea][value=${d.dataset.k}]`).checked && !f.elements['syn_' + d.dataset.k].value.trim(); });
  f.addEventListener('change', ev => { if (ev.target.name === 'crea') montrer(); }); montrer();
  const depart = JSON.stringify(lire());
  // Un long compte rendu ne doit pas se perdre si le téléphone ferme l'appli : il est gardé sur l'appareil jusqu'à l'enregistrement.
  if (neuf) f.oninput = f.onchange = () => retenir(cle, JSON.stringify(lire()));
  const fermer = () => { if (neuf || JSON.stringify(lire()) === depart || confirm('Fermer sans enregistrer vos changements ?')) fiche.close(); };
  $('#fermer').onclick = fermer;
  fiche.oncancel = ev => { ev.preventDefault(); fermer(); };
  f.onsubmit = ev => {
    ev.preventDefault();
    const n = lire(), trier = ev.submitter && ev.submitter.value === 'trier';
    if (!n.nom) { f.elements.nom.focus(); return; }
    const id = neuf ? 'reunion-' + B.nouvelId('reglages') : r.id;
    const complet = Object.assign({ genre: 'reunion', ordre: Date.now(), crees: [] }, r || {}, n, signature()); delete complet.id; delete complet.resume;
    // Où on en est dans la création : photographié quand la réunion est enregistrée le jour même (ou pour la première fois).
    if (neuf || n.date === aujourdhui() || !complet.avancement) Object.assign(complet, { avancement: CREATION.map(e => { const c = compteEtape(e); return [e.k, c.faites, c.total]; }), avancementLe: aujourdhui() });
    if (neuf) { enregistre(B.ecris('reglages', id, complet), trier ? '' : 'Réunion enregistrée.'); retenir(cle, ''); }
    else if (JSON.stringify(n) !== depart) enregistre(B.ecris('reglages', id, complet), trier ? '' : 'Enregistré.');
    fiche.close();
    if (trier) ouvrirTri(Object.assign({}, complet, { id }));
  };
  if (!neuf) $('#supprimer').onclick = () => {
    const copie = Object.assign({}, r); delete copie.id;
    fiche.close(); enregistre(B.supprime('reglages', r.id));
    if (navigator.onLine) dire('Réunion supprimée. Ses fiches restent.', 'Annuler', () => enregistre(B.ecris('reglages', r.id, copie), 'Remise en place.'));
  };
  fiche.showModal();
  if (neuf) f.elements.nom.focus(); else $('.fiche-corps', fiche).scrollTop = 0;
}
function ouvrirTri(r) {
  const deja = new Set((r.crees || []).filter(c => D(c.o).some(x => x.id === c.id)).map(c => plat(c.texte)));
  const props = propositions(r).filter(x => !deja.has(plat(x.texte))).map(t => {
    t.existe = !!t.genre && D(t.genre).some(y => plat(y.nom) === plat(t.nom) && (t.genre !== 'rendezvous' || (y.date === t.date && y.statut !== 'Fait')));
    if (t.existe) t.genre = '';
    return t;
  });
  if (!props.length) return dire(r.crees && r.crees.length ? 'Tout ce compte rendu a déjà ses fiches.' : 'Rien à proposer : remplissez « Qui fait quoi », les questions ou le prochain rendez-vous.');
  const bloc = (t, i) => `<fieldset class="tri${t.genre ? '' : ' tri-non'}" data-i="${i}">
      <p class="tri-texte">${ech(t.texte)}</p>${t.existe ? '<p class="petit">Une fiche avec ce nom existe déjà.</p>' : ''}
      <label>Ranger dans<select name="genre">${Object.entries(GENRES).map(([k, n]) => `<option value="${k}"${k === t.genre ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <div class="tri-detail"><label><span class="tri-nom"></span><textarea name="nom" rows="2">${ech(t.nom)}</textarea></label>
        ${cochesQui('Qui', t.qui)}
        <label class="tri-date">Date<input type="date" name="date" value="${t.date || ''}"></label>
        <div class="tri-crea">${cochesCrea('Étapes de la création', t.crea)}</div></div></fieldset>`;
  fiche.innerHTML = `<form method="dialog" id="fTri">
    <div class="fiche-tete"><h2>Fiches proposées</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
    <div class="fiche-corps"><p>Vérifiez, corrigez, puis ajoutez. Rien n’est créé avant.</p>${props.map(bloc).join('')}</div>
    <div class="fiche-pied"><span></span><button class="plein" id="creer"></button></div></form>`;
  const f = $('#fTri'), blocs = [...f.querySelectorAll('fieldset.tri')], val = (b, k) => b.querySelector(`[name=${k}]`);
  const maj = () => {
    let n = 0;
    blocs.forEach(b => {
      const g = val(b, 'genre').value; if (g) n++;
      b.classList.toggle('tri-non', !g); b.querySelector('.tri-detail').hidden = !g;
      b.querySelector('.tri-nom').textContent = g === 'rendezvous' ? 'Avec qui' : g === 'bibliotheque' ? 'Nom' : g === 'questions' ? 'Question' : 'Démarche';
      b.querySelector('.tri-date').hidden = !['demarches', 'rendezvous'].includes(g); b.querySelector('.qui-choix').hidden = g === 'bibliotheque';
      b.querySelector('.tri-crea').hidden = !['demarches', 'questions', 'bibliotheque'].includes(g);
    });
    $('#creer').textContent = n ? 'Ajouter ' + pluriel(n, 'fiche', 'fiches') : 'Aucune fiche à ajouter'; $('#creer').disabled = !n;
  };
  f.onchange = maj; maj();
  $('#fermer').onclick = () => fiche.close(); fiche.oncancel = null;
  f.onsubmit = ev => {
    ev.preventDefault();
    const maintenant = Date.now(), vu = `Vu en réunion le ${r.date.split('-').reverse().join('/')}.`, lot = [], crees = [];
    blocs.forEach((b, i) => {
      const o = val(b, 'genre').value, nom = val(b, 'nom').value.trim(), qui = quiCoches(b), date = val(b, 'date').value, crea = creaCoches(b), t = props[i];
      if (!o || !nom) return;
      const id = B.nouvelId(o), commun = Object.assign({ nom, ordre: maintenant + i }, signature());
      const donnees = o === 'demarches' ? { qui, statut: 'À faire', pourLe: date, crea, etape: '', remarque: (t.plus ? t.plus + '\n' : '') + vu }
        : o === 'questions' ? { qui, statut: 'Ouverte', decision: '', echeance: '', crea, theme: '', contexte: (t.texte !== nom ? t.texte + '\n' : '') + vu }
        : o === 'rendezvous' ? { qui, statut: !date ? 'À prendre' : t.aConfirmer === false ? 'Confirmé' : 'À confirmer', date, heure: date ? t.heure || '' : '', objet: t.objet || t.texte, lieu: '', retenu: '', suite: '' }
        : { type: t.lien ? 'Site utile' : '', info: (t.texte === nom ? '' : t.texte + '\n') + vu, lien: t.lien || '', fiabilite: 'À vérifier', ajouteLe: aujourdhui(), crea };
      lot.push({ coll: o, id, donnees: Object.assign(commun, donnees) }); crees.push({ o, id, texte: t.texte });
    });
    const reunion = Object.assign({}, r); delete reunion.id;
    const avant = r.crees || [];
    fiche.close();
    // La réunion et ses fiches partent ensemble : tout est créé, ou rien.
    enregistre(B.ecrisTout(lot.concat([{ coll: 'reglages', id: r.id, donnees: Object.assign(reunion, { crees: avant.concat(crees) }) }])).then(() =>
      dire(pluriel(lot.length, 'fiche ajoutée.', 'fiches ajoutées.'), 'Annuler', () =>
        enregistre(Promise.all(lot.map(x => B.supprime(x.coll, x.id)).concat([B.modifie('reglages', r.id, { crees: avant })])), 'Fiches retirées.'))));
  };
  fiche.showModal(); $('.fiche-corps', fiche).scrollTop = 0;
}
// Le compte rendu mis en page, pour l'imprimer ou l'enregistrer en PDF (choisir « Enregistrer au format PDF » comme imprimante).
function imprimerReunion(r) {
  const eq = equipe(), jour = iso => /^\d{4}-\d\d-\d\d$/.test(iso || '') ? new Date(iso + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  // Une ligne courte sans point final est un titre (« Le principe retenu »).
  const paras = t => lignesDe(t).filter(x => !ENTETES.test(plat(x).replace(/[\s:]+$/, ''))).map(x => x.length < 60 && !/[.!?…:]$/.test(x) ? `<h3>${ech(x)}</h3>` : `<p>${ech(x)}</p>`).join('') || '<p>—</p>';
  const quiFait = lignesDe(r.quiFait).filter(x => !ENTETES.test(plat(x).replace(/[\s:]+$/, ''))).map(x => {
    const n = new RegExp(`^(${eq.groupe})((?: a confirmer)?(?: ensemble)?)\\s*(:\\s*|$)`).exec(plat(x));
    return n ? `<h3>${ech(x.slice(0, n[0].length).replace(/[\s:]+$/, ''))}</h3>${x.slice(n[0].length).trim() ? `<p>${ech(x.slice(n[0].length).trim())}</p>` : ''}` : `<p>${ech(x)}</p>`;
  }).join('') || '<p>—</p>';
  imprimer(`<h1>Compte rendu de réunion</h1><p class="i-sujet">${ech(r.nom)}</p><p>${ech(jour(r.date))}</p>${r.presents ? `<p>Participants : ${ech(r.presents)}</p>` : ''}
    ${etapesDe(r).length ? `<p>Étapes abordées : ${ech(etapesDe(r).map(courtDe).join(', '))}</p>` : ''}
    <h2>1. Synthèse des échanges</h2>${textesEtapes(r).map(([e, t]) => `<h3>${ech(e.nom)}</h3>${paras(t)}`).join('')}${textesEtapes(r).length && synthese(r).trim() ? '<h3>Général</h3>' : ''}${textesEtapes(r).length && !synthese(r).trim() ? '' : paras(synthese(r))}
    <h2>2. Qui fait quoi</h2>${quiFait}
    <h2>3. Questions encore ouvertes</h2>${lignesDe(r.questions).length ? `<ul>${lignesDe(r.questions).map(x => `<li>${ech(x)}</li>`).join('')}</ul>` : '<p>—</p>'}
    <h2>4. Prochain rendez-vous</h2>${r.rdvDate ? `<p><b>${ech(jour(r.rdvDate))}${r.rdvHeure ? ' à ' + ech(r.rdvHeure.replace(':', ' h ')) : ''}${r.rdvAConfirmer ? ', à confirmer' : ''}</b></p>` : ''}${paras(r.objectif)}
    ${r.avancement ? `<h2>5. Où on en est dans la création</h2><p>Au ${ech(jour(r.avancementLe))}.</p><table class="i-avance"><tbody>${r.avancement.filter(([k]) => CREATION.some(e => e.k === k)).map(([k, f, t]) => `<tr><td>${ech(courtDe(k))}</td><td>${f} sur ${t}</td></tr>`).join('')}</tbody></table>` : ''}`, `Compte rendu ${r.nom} ${r.date}`);
}
// Le récapitulatif des étapes de la création : réponses, décisions, démarches. Les cases « Pas pour nous » n'y sont pas.
function imprimerCreation(etapes) {
  const o = objet('creation'), paras = t => String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => `<p>${ech(x)}</p>`).join('');
  const jour = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const corps = etapes.map(e => {
    const parts = [{ titre: '', l: [] }];
    e.cases.forEach(c => { if (Array.isArray(c)) parts[parts.length - 1].l.push(c); else parts.push({ titre: c, l: [] }); });
    const blocs = parts.map(g => {
      // Le PDF ne montre que la réponse commune : celle sur laquelle toute l'équipe est d'accord. Les réponses de chacun restent dans l'appli.
      const commune = id => String(o['r_' + id] || '').trim();
      const l = g.l.filter(([id, , outil]) => o['c_' + id] !== 'non' && (!outil || commune(id)));
      return l.length ? (g.titre ? `<h3 class="i-sous">${ech(g.titre)}</h3>` : '') + l.map(([id, texte]) => `<div class="i-case"><p class="i-q">${ech(texte)} <span class="i-etat">${o['c_' + id] === 'fait' ? 'Fait' : 'À faire'}</span></p>
        ${commune(id) ? `<div class="i-rep">${paras(o['r_' + id])}</div>` : '<p class="i-vide">Pas encore de réponse commune.</p>'}</div>`).join('') : '';
    }).join('');
    const ici = x => creaDe(x.crea).includes(e.k), dem = D('demarches').filter(ici), qs = D('questions').filter(ici);
    const infos = D('bibliotheque').filter(ici), fich = D('fichiers').filter(f => !f.corbeille && ici(f));
    const outils = outilsPresents().filter(t => creaDe(creaOutil(t.id)).includes(e.k)).map(t => t.nom).concat(D('brouillons').filter(ici).map(x => x.nom));
    const decidees = qs.filter(q => q.decision), ouvertes = qs.filter(q => !q.decision && q.statut !== 'Tranchée'), n = compteEtape(e);
    const vieux = anciennes(e.k).map(([id, t]) => `<div class="i-case"><p class="i-q">${ech(t)}</p><div class="i-rep">${paras(o['r_' + id])}</div></div>`).join('');
    return `<section class="i-etape"><h2>${ech(e.nom)}</h2><p class="i-compte">${pluriel(n.faites, 'case cochée', 'cases cochées')} sur ${n.total}</p>${blocs}${vieux ? `<h3 class="i-sous">Autres réponses</h3>${vieux}` : ''}
      ${decidees.length ? `<h3>Ce que nous avons décidé</h3><ul>${decidees.map(q => `<li><b>${ech(q.nom)}</b> ${ech(q.decision)}</li>`).join('')}</ul>` : ''}
      ${dem.length ? `<h3>Démarches</h3><ul>${dem.map(d => `<li>${d.statut === 'Fait' ? 'Fait' : 'À faire'} : ${ech(d.nom)}${d.remarque ? ` (${ech(d.remarque)})` : ''}</li>`).join('')}</ul>` : ''}
      ${ouvertes.length ? `<h3>Questions encore ouvertes</h3><ul>${ouvertes.map(q => `<li>${ech(q.nom)}</li>`).join('')}</ul>` : ''}
      ${(l => l.length ? `<h3>Ce qui s’est dit en réunion</h3><ul>${l.map(r => `<li><b>${ech(r.nom)}, ${ech(dateFr(r.date))}</b> : ${ech(synDe(r, e.k))}</li>`).join('')}</ul>` : '')(reunions().filter(r => synDe(r, e.k)))}
      ${infos.length ? `<h3>Infos et liens</h3><ul>${infos.map(x => `<li><b>${ech(x.nom)}</b>${x.info ? ' ' + ech(x.info) : ''}${x.lien ? ' ' + ech(x.lien) : ''}</li>`).join('')}</ul>` : ''}
      ${outils.length ? `<h3>Outils</h3><ul>${outils.map(n => `<li>${ech(n)}</li>`).join('')}</ul>` : ''}
      ${fich.length ? `<h3>Fichiers</h3><ul>${fich.map(f => `<li>${ech(f.nom)}</li>`).join('')}</ul>` : ''}</section>`;
  }).join('');
  imprimer(`<h1>Notre projet de création d’entreprise</h1><p class="i-date">Récapitulatif au ${jour}</p>${corps}`,
    etapes.length === 1 ? `Création - ${etapes[0].court}` : 'Création d’entreprise - récapitulatif');
}
// Remplace la page par ce contenu le temps de l'impression. Le nom proposé pour le PDF est le titre.
function imprimer(html, nom) {
  let z = document.getElementById('impression');
  if (!z) { z = document.createElement('div'); z.id = 'impression'; document.body.append(z); }
  z.innerHTML = html;
  const titre = document.title;
  document.title = nom.replace(/[\\/:*?"<>|]/g, ' ');
  document.body.classList.add('imprime');
  const fin = () => { document.body.classList.remove('imprime'); document.title = titre; removeEventListener('afterprint', fin); };
  addEventListener('afterprint', fin);
  print();
  setTimeout(fin, 1000);
}

/* ---------- BMC : le Business Model Canvas en 9 blocs, dans l'ordre et la disposition de la CCI ---------- */
// Il marche comme les tableaux d'idées (voir plus bas) : une idée = un document « idee-… » dans « reglages ».
const BMC = [
  ['b1', 'Segments de clientèle', ['Qui sont vos clients ? Y a-t-il plusieurs types de clients ?', 'Ceux qui paient sont-ils ceux qui utilisent ?', 'Qu’est-ce qui les caractérise : taille, métier, lieu ?', 'Qui n’est pas client, et pourquoi ?']],
  ['b2', 'Propositions de valeur', ['Que proposez-vous, en une phrase ?', 'À quel besoin ou problème répondez-vous ?', 'Pourquoi vous choisir plutôt qu’un concurrent ?', 'L’offre change-t-elle selon le type de client ?']],
  ['b3', 'Canaux', ['Comment les clients vont-ils vous découvrir ?', 'Comment allez-vous vendre : contact direct, site, réseau ?']],
  ['b4', 'Relations avec les clients', ['Comment attirer vos clients, puis les garder ?', 'Par quels moyens échangez-vous avec eux ?', 'Quelle image voulez-vous donner ?']],
  ['b5', 'Flux de revenus', ['Comment l’argent rentre-t-il ?', 'Comment chaque type de client paie-t-il : à la séance, au forfait, par abonnement ?', 'Le prix est-il fixe, ou change-t-il selon les options ou la quantité ?']],
  ['b6', 'Ressources clés', ['De quoi avez-vous besoin : personnes, savoir-faire, matériel, outils, argent ?', 'Qu’est-ce qui est vraiment indispensable ?']],
  ['b7', 'Activités clés', ['Que devez-vous faire chaque semaine pour que l’activité tourne ?', 'Pensez à la préparation, à l’animation, à la vente et à la gestion.']],
  ['b8', 'Partenaires clés', ['Qui peut vous aider ou vous recommander ?', 'Que vous apporte chacun : des clients, des moyens, moins de risques ?']],
  ['b9', 'Structure des coûts', ['Quelles dépenses sont les plus lourdes ?', 'Lesquelles sont fixes, et lesquelles dépendent du nombre de séances ?', 'Misez-vous sur un prix bas ou sur la qualité ?']]
];
const blocsRemplis = () => BMC.filter(([k]) => idees('bmc', k).length).length;

/* ---------- Les outils qui s'ouvrent depuis l'onglet Outils : tableaux d'idées, ébauche du site, essai de créneaux ---------- */
// Tout est rangé dans « reglages », déjà couvert par les règles publiées : une idée par document, pour que
// plusieurs personnes ajoutent en même temps sans rien effacer.
const SONCASE = { id: 'soncase', nom: 'Arguments de vente (SONCASE)', aide: 'Sept raisons d’acheter. Pour chacune, notez ce qui peut convaincre une entreprise.', blocs: [
  ['s1', 'Sécurité', 'Qu’est-ce qui rassure ?'], ['s2', 'Orgueil', 'De quoi le client sera-t-il fier ?'], ['s3', 'Nouveauté', 'Qu’est-ce qui change de ce qu’il connaît ?'],
  ['s4', 'Confort', 'Qu’est-ce qui est simple pour lui ?'], ['s5', 'Argent', 'Qu’est-ce qu’il y gagne, ou économise ?'], ['s6', 'Sympathie', 'Pourquoi aura-t-il envie de travailler avec vous ?'], ['s7', 'Environnement', 'Quel effet autour de lui : local, trajets, matériel ?']] };
const TABLEAU_BMC = { id: 'bmc', nom: 'Business Model Canvas (BMC)', aide: 'Le modèle de la CCI Savoie : votre projet en 9 blocs, à remplir en suivant les numéros.', blocs: BMC.map(([k, nom, q], i) => [k, `${i + 1}. ${nom}`, q]) };
const MODELES = { 'Cases libres': '', 'Pour et contre': 'Pour\nContre\nÀ vérifier', 'Idées à trier': 'Idées\nÀ garder\nÀ abandonner', 'Forces et risques': 'Forces\nFaiblesses\nOccasions à saisir\nRisques' };
const horsOnglet = o => ['equipe', 'bmc', 'soncase', 'site', 'creneaux', 'prevision', 'planfi', 'statuts'].includes(o) || /^tableau-/.test(o);
const objet = id => D('reglages').find(r => r.id === id) || {};
const tableauxPerso = () => D('reglages').filter(r => r.genre === 'tableau').sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
const tableau = id => id === 'bmc' ? TABLEAU_BMC : id === 'soncase' ? SONCASE : (t => t && Object.assign({}, t, { blocs: (t.cases || []).map(c => [c.k, c.nom, '']) }))(tableauxPerso().find(t => t.id === id));
const idees = (t, k) => D('reglages').filter(r => r.genre === 'idee' && r.tableau === t && (!k || r.bloc === k)).sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
// Toujours fusionner : à l'ouverture, l'appli peut montrer une copie ancienne (sans ce document) avant celle du serveur.
// Écrire le document entier effacerait alors tout ce qu'il contient (les réponses des étapes, par exemple).
const garde = (id, champs, genre) => B.fusionne('reglages', id, Object.assign({ genre }, champs, signature()));

function cartesOutils() {
  const z = $('#cartesOutils'); if (!z) return;
  const pret = etat.charge.reglages, n = blocsRemplis(), nbIdees = id => { const x = idees(id).length; return x ? pluriel(x, 'idée', 'idées') : 'Aucune idée pour le moment'; };
  const site = SITE.filter(x => objet('site')[x[0]]).length, otes = objet('outils');
  const carte = (o, nom, texte) => `<div class="carte-outil"><a href="#${ech(o)}"${o === 'bmc' ? ' class="carte-bmc"' : ''}><b>${ech(nom)}</b>${PHRASES[o] ? `<span class="carte-phrase">${ech(PHRASES[o])}</span>` : ''}<span>${pret ? ech(texte) : 'Chargement…'}</span>${pret && nomCrea(creaOutil(o)) ? `<span class="carte-etapes">${ech(nomCrea(creaOutil(o)))}</span>` : ''}</a>
    <span class="carte-boutons"><button type="button" data-etapes="${ech(o)}" aria-label="Changer l’étape : ${ech(nom)}">Changer d’étape</button></span></div>`;
  const textes = { bmc: n === 9 ? 'Les 9 blocs sont remplis' : n ? `${pluriel(n, 'bloc rempli', 'blocs remplis')} sur 9` : 'Votre projet en 9 blocs, à préparer pour la CCI', soncase: nbIdees('soncase'),
    site: site ? `${pluriel(site, 'partie écrite', 'parties écrites')} sur ${SITE.length}` : 'Un aperçu à remplir à plusieurs',
    creneaux: objet('creneaux').duree ? `${pluriel(reglesCreneaux().nombre, 'créneau', 'créneaux')} de ${reglesCreneaux().duree} min` : 'Voir à quoi ressemble une matinée',
    prevision: (c => c.vide ? 'Ventes et dépenses : l’appli calcule le reste' : `Année 1 : ${eur(c.ans[0].ca)} de ventes, ${c.ans[0].resultat >= 0 ? 'bénéfice' : 'perte'} de ${eur(Math.abs(c.ans[0].resultat))}`)(calculPrevision()),
    planfi: (() => { const r = lignesOutil('planfi', 'ressource').reduce((s, x) => s + nombre(x.montant), 0); if (!r) return 'Besoins de départ et d’où vient l’argent';
      const b = lignesOutil('prevision', 'invest').concat(lignesOutil('planfi', 'besoin')).reduce((s, x) => s + nombre(x.montant), 0) + besoinTreso(); return Math.abs(r - b) < 1 ? 'Équilibré' : r < b ? `Il manque ${eur(b - r)}` : `Équilibré, avec ${eur(r - b)} de marge`; })(),
    statuts: (({ s, remplis }) => !remplis ? 'SAS ou SARL : une grille à remplir' : s[0].points === s[1].points ? 'Égalité pour l’instant' : `Penche pour la ${s[0].points > s[1].points ? s[0].n : s[1].n}`)(scoresStatuts()) };
  const enleves = Object.keys(FOURNIS).filter(o => otes['x_' + o]);
  z.innerHTML = Object.keys(FOURNIS).filter(o => !enleves.includes(o)).map(o => carte(o, FOURNIS[o], textes[o])).join('') + tableauxPerso().map(t => carte(t.id, t.nom, nbIdees(t.id))).join('')
    + `<button type="button" class="carte-plus" id="nouveauTableau"><b>Tableau d’idées</b><span class="carte-phrase">${PHRASES.tableau}</span><span>Choisissez les cases, puis remplissez-le ensemble</span></button>`
    + (enleves.length ? `<p class="petit remettre">Supprimés : ${enleves.map(o => `${ech(FOURNIS[o])} <button type="button" class="lien" data-remet="${o}">Remettre</button>`).join(', ')}</p>` : '');
  $('#nouveauTableau').onclick = () => ouvrirTableau(null);
  z.querySelectorAll('[data-etapes]').forEach(b => { b.onclick = () => rangerOutil(b.dataset.etapes); });
  z.querySelectorAll('[data-remet]').forEach(b => { b.onclick = () => enregistre(garde('outils', { ['x_' + b.dataset.remet]: false }, 'outils'), 'Remis, avec son contenu.'); });
}
// À quoi sert chaque outil, en une phrase : sur sa carte et en haut de sa page.
const PHRASES = {
  bmc: 'Résumer tout votre projet sur une seule page : vos clients, votre offre, vos revenus et vos coûts.',
  soncase: 'Trouver les arguments qui donnent envie d’acheter, selon ce qui compte pour chaque client : sécurité, prix, nouveauté, confort…',
  site: 'Préparer le texte de votre futur site internet, à plusieurs.',
  creneaux: 'Voir à quoi ressemble une journée de travail découpée en créneaux.',
  prevision: 'Estimer vos ventes et vos dépenses : l’appli calcule si votre activité gagne de l’argent.',
  planfi: 'Lister ce qu’il faut pour démarrer et d’où viendra l’argent.',
  statuts: 'Comparer les formes d’entreprise pour choisir la vôtre.',
  tableau: 'Créer un tableau que toute l’équipe peut remplir.'
};
// Les outils fournis par l'appli : les supprimer les retire de la liste pour toute l'équipe, mais garde leur contenu.
const FOURNIS = { bmc: 'Business Model Canvas (BMC)', soncase: SONCASE.nom, site: 'Ébauche du site internet', creneaux: 'Essai de créneaux', prevision: 'Prévisionnel simple', planfi: 'Plan de financement', statuts: 'Comparatif des statuts' };
function oterOutil(o) {
  if (!FOURNIS[o]) return supprimerTableau(tableauxPerso().find(t => t.id === o));
  const met = v => garde('outils', { ['x_' + o]: v }, 'outils');
  enregistre(met(true));
  if (navigator.onLine) dire('Outil supprimé. Son contenu est gardé.', 'Annuler', () => enregistre(met(false), 'Remis en place.'));
}
// Changer les étapes où un outil est rangé : depuis sa carte ou depuis sa page.
function rangerOutil(o) {
  const t = outilsPresents().find(x => x.id === o);
  rangerDans(t ? t.nom : o, creaOutil(o), undefined, crea => enregistre(garde('outils', { ['e_' + o]: crea }, 'outils'), 'Rangé.'));
}
// « Supprimer cet outil » est en bas de la page de l'outil, et non sur sa carte : moins de risque de le toucher par erreur.
// En haut, la ligne « Rangé dans » permet de changer ses étapes.
function ajouterPied(p, o) {
  const titre = p.querySelector('.titre'), n = nomCrea(creaOutil(o));
  if (titre) { titre.insertAdjacentHTML('afterend', `${PHRASES[o] ? `<p class="phrase-outil">${ech(PHRASES[o])}</p>` : ''}<p class="range-outil">${n ? `Rangé dans : <b>${ech(n)}</b>` : 'Rangé dans aucune étape'} <button type="button" class="lien" data-range-outil>Changer d’étape</button></p>`);
    p.querySelector('[data-range-outil]').onclick = () => rangerOutil(o); }
  p.insertAdjacentHTML('beforeend', `<p class="pied-outil"><button type="button" class="lien danger" data-ote="${ech(o)}">Supprimer cet outil</button></p>`);
  p.querySelector('.pied-outil [data-ote]').onclick = () => { oterOutil(o); if (FOURNIS[o]) location.hash = 'brouillons'; };
}
function supprimerTableau(t) {
  const l = [t].concat(idees(t.id)).map(x => { const d = Object.assign({}, x); delete d.id; return { coll: 'reglages', id: x.id, donnees: d }; });
  if (!confirm(`Supprimer « ${t.nom} » et ${pluriel(l.length - 1, 'idée', 'idées')} pour toute l’équipe ?`)) return;
  if (fiche.open) fiche.close();
  location.hash = 'brouillons';
  enregistre(Promise.all(l.map(x => B.supprime('reglages', x.id))));
  if (navigator.onLine) dire('Tableau supprimé.', 'Annuler', () => enregistre(B.ecrisTout(l), 'Remis en place.'));
}

/* Tableau d'idées */
function pageTableau(id) {
  const t = tableau(id), p = $('#page');
  if (!etat.charge.reglages) { p.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  if (!t) { p.innerHTML = '<p><a class="lien" href="#brouillons">Retour aux outils</a></p><p class="vide">Ce tableau n’existe plus.</p>'; return; }
  p.innerHTML = `<p><a class="lien" href="#brouillons">Retour aux outils</a></p>
    <div class="titre"><h2>${ech(t.nom)}</h2><span class="fiche-choix">${t.cases ? '<button class="lien" id="reglerTableau">Modifier le tableau</button>' : ''}<button class="plein" id="exporterTableau">Exporter en PDF</button></span></div>
    <p class="aide">${t.aide ? ech(t.aide) + ' ' : ''}Chacun ajoute ses idées, puis dit s’il est d’accord ou pas d’accord avec celles des autres.</p>
    <div class="cases${id === 'bmc' ? ' cases-bmc' : ''}" data-tableau="${ech(id)}" data-forme="${ech(JSON.stringify([t.nom, t.blocs]))}">${t.blocs.map(([k, nom, q]) => `<section class="case-idees ${ech(k)}"><h3>${ech(nom)}</h3>${Array.isArray(q) ? `<details><summary>Questions pour vous aider</summary><ul class="aide-bmc">${q.map(x => `<li>${ech(x)}</li>`).join('')}</ul></details>` : q ? `<p class="petit">${ech(q)}</p>` : ''}<ul data-bloc="${ech(k)}"></ul>
      <form data-ajoute="${ech(k)}"><textarea name="texte" rows="1" maxlength="4000" placeholder="Une idée" aria-label="Ajouter une idée : ${ech(nom)}"></textarea><button class="lien">Ajouter</button></form></section>`).join('')}</div>`;
  ajouterPied(p, id);
  $('#exporterTableau').onclick = ev => exporterTableau(id, ev.currentTarget);
  if ($('#reglerTableau')) $('#reglerTableau').onclick = () => ouvrirTableau(tableauxPerso().find(x => x.id === id));
  p.querySelectorAll('[data-ajoute]').forEach(f => { f.onsubmit = ev => {
    ev.preventDefault();
    // Un texte collé sur plusieurs lignes donne une idée par ligne.
    const l = f.texte.value.split('\n').map(x => x.replace(/^[\s\-–—•*·]+/, '').trim()).filter(Boolean), base = Date.now(); if (!l.length) return f.texte.focus();
    f.texte.value = ''; f.texte.focus();
    enregistre(B.ecrisTout(l.map((nom, i) => ({ coll: 'reglages', id: 'idee-' + B.nouvelId('reglages'), donnees: Object.assign({ genre: 'idee', tableau: id, bloc: f.dataset.ajoute, nom, ordre: base + i, auteur: monNom() }, signature()) }))));
  }; f.texte.onkeydown = ev => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); f.requestSubmit(); } };
  });
  dessinerIdees(id);
}
// La voix de chacun tient dans un champ à son nom : deux réponses en même temps ne s'effacent pas.
const maVoix = () => 'v_' + cleAvis(etat.qui.mail);
const avis1 = v => v === true ? 'oui' : v || '';          // avant, « d'accord » était noté true
const voix = (x, quoi) => Object.keys(x).filter(k => k.startsWith('v_') && avis1(x[k]) === quoi).length;
const bilanVoix = x => [voix(x, 'oui') && `${voix(x, 'oui')} d’accord`, voix(x, 'non') && `${voix(x, 'non')} pas d’accord`].filter(Boolean).join(', ');
function dessinerIdees(id) {
  const z = $('.cases'), t = tableau(id);
  // Le tableau a changé de forme (case ajoutée, renommée…) : on le redessine. Sinon, seulement les idées, pour ne pas effacer ce qu'on est en train d'écrire.
  if (!z || !t || z.dataset.forme !== JSON.stringify([t.nom, t.blocs])) return pageTableau(id);
  z.querySelectorAll('[data-bloc]').forEach(u => {
    u.innerHTML = idees(id, u.dataset.bloc).map(x => `<li><button class="idee" data-idee="${ech(x.id)}">${ech(x.nom)}</button>
      <span class="voix">${[['oui', 'D’accord'], ['non', 'Pas d’accord']].map(([v, n]) => `<button class="accord ${v}" data-accord="${ech(x.id)}" data-v="${v}" aria-pressed="${avis1(x[maVoix()]) === v}">${n}${voix(x, v) ? ` <b>${voix(x, v)}</b>` : ''}</button>`).join('')}</span></li>`).join('');
  });
  z.querySelectorAll('[data-accord]').forEach(b => { b.onclick = () => { const x = objet(b.dataset.accord), v = b.dataset.v; enregistre(B.modifie('reglages', x.id, { [maVoix()]: avis1(x[maVoix()]) === v ? '' : v, ['vt_' + cleAvis(etat.qui.mail)]: Date.now() })); }; });
  z.querySelectorAll('[data-idee]').forEach(b => { b.onclick = () => ouvrirTexte('Idée', 'Idée', objet(b.dataset.idee).nom, nom => nom && enregistre(B.modifie('reglages', b.dataset.idee, Object.assign({ nom }, signature())), 'Enregistré.'), () => {
    const x = Object.assign({}, objet(b.dataset.idee)); delete x.id;
    enregistre(B.supprime('reglages', b.dataset.idee));
    if (navigator.onLine) dire('Idée supprimée.', 'Annuler', () => enregistre(B.ecris('reglages', b.dataset.idee, x), 'Remise en place.'));
  }); });
}
/* Export d'un tableau en PDF : le fichier est fabriqué dans l'appli, puis téléchargé (ou partagé, sur iPhone). */
let pdfCharge;
const outilPdf = () => pdfCharge = pdfCharge || new Promise((ok, ko) => {
  const s = document.createElement('script');
  s.src = 'lib/jspdf.umd.min.js'; s.onload = () => ok(window.jspdf.jsPDF);
  s.onerror = () => { pdfCharge = null; s.remove(); ko(new Error('Export impossible sans connexion internet. Réessayez dans un moment.')); };
  document.head.append(s);
});
// Les polices d'un PDF simple n'ont pas tous les signes : les espaces spéciales sont remplacées, les émojis retirés.
const pourPdf = t => String(t).replace(/[\u00a0\u2009\u202f]/g, ' ').replace(/[^\n\x20-\x7e\u00a1-\u00ff€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/g, '').replace(/ {2,}/g, ' ').trim();
// Le BMC sur une page A4 en largeur, disposé comme le modèle de la CCI : [colonne, ligne, largeur, hauteur] sur 10 × 3.
// Le texte rapetisse pour tenir. S'il devenait illisible, renvoie null et le BMC sort en liste.
const PLACE_BMC = { b8: [0, 0, 2, 2], b7: [2, 0, 2, 1], b6: [2, 1, 2, 1], b2: [4, 0, 2, 2], b4: [6, 0, 2, 1], b3: [6, 1, 2, 1], b1: [8, 0, 2, 2], b9: [0, 2, 5, 1], b5: [5, 2, 5, 1] };
function bmcEnPage(Pdf) {
  const d = new Pdf({ unit: 'mm', format: 'a4', orientation: 'landscape' }), g = 9, haut = 20, ul = 27.9, hl = [62, 62, 48], y0 = [haut, haut + 62, haut + 124];
  const boites = TABLEAU_BMC.blocs.map(([k, nom]) => { const [c, l, w, h] = PLACE_BMC[k]; return { nom, x: g + c * ul, y: y0[l], w: w * ul, h: hl[l] + (h === 2 ? hl[l + 1] : 0), idees: idees('bmc', k).map(x => pourPdf(x.nom)) }; });
  const mise = taille => boites.map(b => {
    d.setFont('helvetica', 'bold').setFontSize(10); const titre = d.splitTextToSize(b.nom, b.w - 6);
    d.setFont('helvetica', 'normal').setFontSize(taille);
    const l = b.idees.map(t => d.splitTextToSize(t, b.w - 9)), pas = taille * 0.42;
    return Object.assign({}, b, { titre, l, pas, plein: 6 + titre.length * 4.2 + l.reduce((s, x) => s + x.length * pas + 1, 0) > b.h });
  });
  let taille = 10, m = mise(taille);
  while (m.some(b => b.plein) && taille > 7) { taille -= 0.5; m = mise(taille); }
  if (m.some(b => b.plein)) return null;
  d.setProperties({ title: 'Business Model Canvas' });
  d.setFont('helvetica', 'bold').setFontSize(16).setTextColor(14, 79, 69).text('Business Model Canvas', g, 14);
  d.setFont('helvetica', 'normal').setFontSize(9).setTextColor(82, 101, 93).text(`Le ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`, 297 - g, 14, { align: 'right' });
  m.forEach(b => {
    d.setDrawColor(14, 79, 69).setLineWidth(0.4).rect(b.x, b.y, b.w, b.h);
    d.setFont('helvetica', 'bold').setFontSize(10).setTextColor(14, 79, 69).text(b.titre, b.x + 3, b.y + 5.5);
    let y = b.y + 6 + b.titre.length * 4.2 + 1;
    d.setFont('helvetica', 'normal').setFontSize(taille).setTextColor(20, 37, 31);
    b.l.forEach(x => { d.setFillColor(14, 79, 69).circle(b.x + 3.8, y - taille * 0.12, 0.5, 'F'); x.forEach(t => { d.text(t, b.x + 6, y); y += b.pas; }); y += 1; });
  });
  return d;
}
async function exporterTableau(id, bouton) {
  const t = tableau(id);
  bouton.disabled = true;
  try {
    const Pdf = await outilPdf(), nomFichier = `${t.nom} ${aujourdhui()}.pdf`.replace(/[\\/:*?"<>|]/g, ' ');
    const canevas = id === 'bmc' && bmcEnPage(Pdf);
    if (canevas) { remettre(canevas.output('blob'), nomFichier); bouton.disabled = false; return; }
    const d = new Pdf({ unit: 'mm', format: 'a4' }), g = 18, large = 210 - 2 * g, bas = 280;
    let y = 24;
    const place = h => { if (y + h > bas) { d.addPage(); y = 20; } };
    const ecrit = (texte, taille, style, couleur, retrait, l) => {
      d.setFont('helvetica', style).setFontSize(taille).setTextColor(...couleur);
      const lignesT = d.splitTextToSize(pourPdf(texte), l || large - retrait), h = taille * 0.48;
      lignesT.forEach(x => { place(h); d.text(x, g + retrait, y); y += h; });
    };
    d.setProperties({ title: pourPdf(t.nom) });
    ecrit(t.nom, 20, 'bold', [14, 79, 69], 0); y += 1;
    ecrit(`Le ${new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`, 10, 'normal', [82, 101, 93], 0); y += 5;
    t.blocs.forEach(([k, nom]) => {
      const l = idees(id, k);
      place(24);                               // un titre ne reste pas seul en bas de page
      d.setDrawColor(255, 201, 51).setLineWidth(0.9).line(g, y - 5, g + large, y - 5); y += 1.5;
      ecrit(nom, 13.5, 'bold', [14, 79, 69], 0); y += 1.5;
      if (!l.length) { ecrit('Aucune idée pour le moment.', 10.5, 'italic', [82, 101, 93], 0); y += 1; }
      l.forEach(x => {
        place(7); d.setFillColor(14, 79, 69).circle(g + 1.6, y - 1.3, 0.75, 'F');
        ecrit(x.nom + (bilanVoix(x) ? ` (${bilanVoix(x)})` : ''), 11, 'normal', [20, 37, 31], 5); y += 1.6;
      });
      y += 6;
    });
    const n = d.getNumberOfPages();
    if (n > 1) for (let i = 1; i <= n; i++) d.setPage(i).setFont('helvetica', 'normal').setFontSize(9).setTextColor(82, 101, 93).text(`Page ${i} sur ${n}`, 210 - g, 290, { align: 'right' });
    remettre(d.output('blob'), nomFichier);
  } catch (e) { dire(messageErreur(e)); }
  bouton.disabled = false;
}

// Petite fiche d'un seul texte.
function ouvrirTexte(titre, nom, depart, garder, supprimer, aide) {
  depart = depart || '';
  fiche.innerHTML = `<form method="dialog" id="fTexte"><div class="fiche-tete"><h2>${ech(titre)}</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
    <div class="fiche-corps">${aide ? `<p class="petit">${ech(aide)}</p>` : ''}<label>${ech(nom)}<textarea name="texte" rows="6">${ech(depart)}</textarea></label></div>
    <div class="fiche-pied">${supprimer ? '<button type="button" class="lien danger" id="supprimer">Supprimer</button>' : '<span></span>'}<button class="plein">Enregistrer</button></div></form>`;
  const f = $('#fTexte'), v = () => f.elements.texte.value.trim(), fermer = () => { if (v() === depart || confirm('Fermer sans enregistrer vos changements ?')) fiche.close(); };
  $('#fermer').onclick = fermer; fiche.oncancel = ev => { ev.preventDefault(); fermer(); };
  if (supprimer) $('#supprimer').onclick = () => { fiche.close(); supprimer(); };
  f.onsubmit = ev => { ev.preventDefault(); const n = v(); fiche.close(); if (n !== depart) garder(n); };
  fiche.showModal(); f.elements.texte.focus();
}
function ouvrirTableau(t) {
  const neuf = !t;
  fiche.innerHTML = `<form method="dialog" id="fTableau"><div class="fiche-tete"><h2>${neuf ? 'Créer un tableau d’idées' : 'Modifier le tableau'}</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
    <div class="fiche-corps"><label>Nom du tableau<input name="nom" required maxlength="80" value="${ech(neuf ? '' : t.nom)}"></label>
      <label>À quoi il sert<input name="aide" maxlength="200" value="${ech(neuf ? '' : t.aide)}"></label>
      ${neuf ? `<label>Partir d’un modèle<select name="modele">${Object.keys(MODELES).map(m => `<option>${ech(m)}</option>`).join('')}</select></label>`
        : t.cases.map(c => `<label>Case<input name="case_${ech(c.k)}" maxlength="80" value="${ech(c.nom)}"></label>`).join('') + '<p class="petit">Pour retirer une case, effacez son nom. Une case qui contient des idées ne peut pas être retirée.</p>'}
      <label>${neuf ? 'Les cases, une par ligne' : 'Cases à ajouter, une par ligne'}<textarea name="cases" rows="5"${neuf ? ' required' : ''}></textarea></label><p class="erreur" role="alert"></p></div>
    <div class="fiche-pied">${neuf ? '<span></span>' : '<button type="button" class="lien danger" id="supprimer">Supprimer le tableau</button>'}<button class="plein">${neuf ? 'Créer le tableau' : 'Enregistrer'}</button></div></form>`;
  const f = $('#fTableau'), e = f.elements;
  $('#fermer').onclick = () => fiche.close(); fiche.oncancel = null;
  if (neuf) e.modele.onchange = () => { e.cases.value = MODELES[e.modele.value]; };
  f.onsubmit = ev => {
    ev.preventDefault();
    const base = Date.now(), nouvelles = e.cases.value.split('\n').map(x => x.trim()).filter(Boolean).map((nom, i) => ({ k: 'c' + (base + i).toString(36), nom }));
    const gardees = neuf ? [] : t.cases.map(c => ({ k: c.k, nom: e['case_' + c.k].value.trim() }));
    const perdue = gardees.find(c => !c.nom && idees(t.id, c.k).length);
    if (perdue) { $('.erreur', f).textContent = `La case « ${t.cases.find(c => c.k === perdue.k).nom} » contient des idées. Supprimez-les d’abord.`; return; }
    const cases = gardees.filter(c => c.nom).concat(nouvelles), nom = e.nom.value.trim();
    if (!nom || !cases.length) { $('.erreur', f).textContent = 'Il faut un nom et au moins une case.'; return; }
    const id = neuf ? 'tableau-' + B.nouvelId('reglages') : t.id, champs = Object.assign({ nom, aide: e.aide.value.trim(), cases }, signature());
    fiche.close();
    enregistre(neuf ? B.ecris('reglages', id, Object.assign({ genre: 'tableau', ordre: base }, champs)) : B.modifie('reglages', id, champs), neuf ? 'Tableau créé.' : 'Enregistré.');
    if (neuf) location.hash = id;
  };
  if (!neuf) $('#supprimer').onclick = () => supprimerTableau(t);
  fiche.showModal(); e.nom.focus();
}

/* Ébauche du site : l'aperçu d'une page, chaque partie se touche pour être écrite */
const SITE = [
  ['nom', 'Nom du site', 'Le nom, même provisoire', 'Nom à trouver'], ['accroche', 'Phrase d’accueil', 'Ce que le visiteur doit comprendre en 5 secondes', 'Votre phrase d’accueil'],
  ['intro', 'Présentation courte', 'Deux ou trois phrases', 'Expliquez en deux phrases ce que vous proposez.'], ['bouton', 'Bouton', 'Ce que vous voulez que le visiteur fasse', 'Nous contacter'],
  ['offre', 'Ce que vous proposez', 'Une idée par ligne : chaque ligne devient une case', 'Première idée\nDeuxième idée\nTroisième idée'], ['etapes', 'Comment ça se passe', 'Une étape par ligne, dans l’ordre', 'Première étape\nDeuxième étape\nTroisième étape'],
  ['equipe', 'Qui vous êtes', 'Présentez l’équipe', 'Présentez l’équipe ici.'], ['contact', 'Contact', 'Comment vous joindre', 'Mail, téléphone, ville']];
const COULEURS = { vert: ['Vert', '#17604f'], bleu: ['Bleu', '#1d4f91'], prune: ['Prune', '#6d2f5b'], brique: ['Brique', '#9c3d26'] };
function pageSite() {
  const p = $('#page');
  if (!etat.charge.reglages) { p.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  const v = objet('site'), c = COULEURS[v.couleur] ? v.couleur : 'vert';
  const zone = (k, html, balise) => `<${balise || 'div'} class="s-zone${v[k] ? '' : ' s-vide'}"><button data-site="${k}" aria-label="Écrire : ${ech(SITE.find(x => x[0] === k)[1])}"></button>${html}</${balise || 'div'}>`;
  const t = k => v[k] || SITE.find(x => x[0] === k)[3], l = k => t(k).split('\n').map(x => x.trim()).filter(Boolean), para = k => l(k).map(x => `<p>${ech(x)}</p>`).join('');
  p.innerHTML = `<p><a class="lien" href="#brouillons">Retour aux outils</a></p>
    <div class="titre"><h2>Ébauche du site internet</h2><label class="couleur">Couleur<select id="couleur">${Object.entries(COULEURS).map(([k, x]) => `<option value="${k}"${k === c ? ' selected' : ''}>${x[0]}</option>`).join('')}</select></label></div>
    <p class="aide">Touchez une partie de la page pour l’écrire. Les textes en gris sont des exemples. C’est un brouillon pour l’équipe : personne d’autre ne le voit.</p>
    <div class="s-page" style="--s:${COULEURS[c][1]}">
      <div class="s-haut">${zone('nom', `<b>${ech(t('nom'))}</b>`)}</div>
      <div class="s-une">${zone('accroche', `<p class="s-accroche">${ech(t('accroche'))}</p>`)}${zone('intro', para('intro'))}${zone('bouton', `<span class="s-bouton">${ech(t('bouton'))}</span>`)}</div>
      ${zone('offre', `<h3>Ce que nous proposons</h3><div class="s-cases">${l('offre').map(x => `<p>${ech(x)}</p>`).join('')}</div>`, 'section')}
      ${zone('etapes', `<h3>Comment ça se passe</h3><ol>${l('etapes').map(x => `<li>${ech(x)}</li>`).join('')}</ol>`, 'section')}
      ${zone('equipe', `<h3>Qui sommes-nous</h3>${para('equipe')}`, 'section')}
      ${zone('contact', `<h3>Contact</h3>${para('contact')}`, 'section')}
    </div>`;
  ajouterPied(p, 'site');
  $('#couleur').onchange = ev => enregistre(garde('site', { couleur: ev.target.value }, 'site'));
  p.querySelectorAll('[data-site]').forEach(b => { b.onclick = () => { const x = SITE.find(y => y[0] === b.dataset.site); ouvrirTexte(x[1], x[1], objet('site')[x[0]], n => enregistre(garde('site', { [x[0]]: n }, 'site'), 'Enregistré.'), null, x[2]); }; });
}

/* Essai de créneaux : des nombres seulement, jamais de noms de salariés */
const CRENEAUX = [['lieu', 'Entreprise ou exemple', 'text', 'Exemple'], ['debut', 'Début du premier créneau', 'time', '09:00'], ['nombre', 'Nombre de créneaux', 'number', 3, 1, 20],
  ['duree', 'Durée d’un créneau, en minutes', 'number', 40, 5, 180], ['pause', 'Temps entre deux créneaux, en minutes', 'number', 0, 0, 120], ['places', 'Places par créneau', 'number', 12, 1, 100], ['avant', 'Installation avant le premier, en minutes', 'number', 15, 0, 120]];
const reglesCreneaux = () => { const v = objet('creneaux'); return Object.fromEntries(CRENEAUX.map(([k, , , d]) => [k, v[k] === undefined || v[k] === '' ? d : v[k]])); };
const minutes = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const enHeure = m => `${Math.floor(m / 60) % 24} h ${deux(m % 60)}`;
const enDuree = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + deux(m % 60) : ''}`;
function pageCreneaux() {
  const p = $('#page');
  if (!etat.charge.reglages) { p.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  const r = reglesCreneaux(), v = objet('creneaux'), d0 = minutes(r.debut), pas = r.duree + r.pause, fin = d0 + pas * (r.nombre - 1) + r.duree;
  const l = Array.from({ length: r.nombre }, (_, i) => ({ i, debut: d0 + pas * i, n: Math.min(v['i' + i] || 0, r.places) })), total = l.reduce((s, x) => s + x.n, 0);
  p.innerHTML = `<p><a class="lien" href="#brouillons">Retour aux outils</a></p>
    <div class="titre"><h2>Essai de créneaux</h2><button class="plein" id="regler">Changer les réglages</button></div>
    <p class="aide">Pour voir une matinée chez un client et comparer plusieurs organisations. ${v.duree ? '' : 'Ce sont des valeurs d’exemple : rien n’est décidé.'}</p>
    <p class="bilan"><b>${ech(r.lieu)}</b><br>Coach sur place de ${enHeure(d0 - r.avant)} à ${enHeure(fin)}, soit ${enDuree(fin - d0 + r.avant)}. ${pluriel(r.nombre * r.places, 'place', 'places')} en tout, ${pluriel(total, 'inscrit', 'inscrits')}.</p>
    <ul class="lignes creneaux">${l.map(x => `<li class="ligne"><div><b>${enHeure(x.debut)} à ${enHeure(x.debut + r.duree)}</b><span class="petit">${x.n >= r.places ? 'Complet' : pluriel(r.places - x.n, 'place libre', 'places libres')}</span><i style="--part:${x.n / r.places}"></i></div>
      <div class="compteur"><button data-moins="${x.i}" aria-label="Retirer un inscrit"${x.n ? '' : ' disabled'}>−</button><span>${x.n} sur ${r.places}</span><button data-plus="${x.i}" aria-label="Ajouter un inscrit"${x.n < r.places ? '' : ' disabled'}>+</button></div></li>`).join('')}</ul>
    <p class="petit">On note seulement le nombre d’inscrits, pas les noms des salariés.</p>`;
  ajouterPied(p, 'creneaux');
  const change = (i, n) => enregistre(garde('creneaux', { ['i' + i]: l[i].n + n }, 'creneaux'));
  p.querySelectorAll('[data-plus]').forEach(b => { b.onclick = () => change(Number(b.dataset.plus), 1); });
  p.querySelectorAll('[data-moins]').forEach(b => { b.onclick = () => change(Number(b.dataset.moins), -1); });
  $('#regler').onclick = () => {
    fiche.innerHTML = `<form method="dialog" id="fCreneaux"><div class="fiche-tete"><h2>Réglages des créneaux</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
      <div class="fiche-corps">${CRENEAUX.map(([k, nom, type, , min, max]) => `<label>${nom}<input name="${k}" type="${type}" required${type === 'number' ? ` min="${min}" max="${max}" inputmode="numeric"` : ''} value="${ech(r[k])}"></label>`).join('')}</div>
      <div class="fiche-pied"><span></span><button class="plein">Enregistrer</button></div></form>`;
    $('#fermer').onclick = () => fiche.close(); fiche.oncancel = null;
    $('#fCreneaux').onsubmit = ev => { ev.preventDefault(); const e = ev.target.elements; enregistre(garde('creneaux', Object.fromEntries(CRENEAUX.map(([k, , type]) => [k, type === 'number' ? Number(e[k].value) : e[k].value.trim()])), 'creneaux'), 'Enregistré.'); fiche.close(); };
    fiche.showModal();
  };
}

/* ---------- Les outils chiffrés : prévisionnel simple, plan de financement, comparatif des statuts ----------
   Tout est rangé à plat dans reglages/<outil> (fusion, jamais de remplacement) :
   l_<id> = { type, ordre } pour chaque ligne (null quand elle est supprimée), f_<id>_<champ> = sa valeur, p_<réglage> = un réglage.
   Les montants sont en euros hors taxes. Rien n'est inventé : l'appli calcule seulement à partir de ce que l'équipe écrit. */
const nombre = v => { const n = parseFloat(String(v === undefined || v === null ? '' : v).replace(/[\s\u202f\u00a0€%]/g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const eur = n => `${Math.round(n || 0).toLocaleString('fr-FR')} €`;
const lignesOutil = (doc, type) => { const o = objet(doc); return Object.keys(o).filter(k => /^l_[^_]+$/.test(k) && o[k] && o[k].type === type)
  .map(k => { const id = k.slice(2), x = { id, ligne: type, ordre: o[k].ordre || 0 }; Object.keys(o).forEach(c => { if (c.startsWith('f_' + id + '_')) x[c.slice(3 + id.length)] = o[c]; }); return x; })
  .sort((a, b) => a.ordre - b.ordre); };
const reglageOutil = (doc, k, defaut) => { const v = objet(doc)['p_' + k]; return v === undefined || v === '' ? defaut : v; };
const GENRE_CHIFFRES = { prevision: 'prevision', planfi: 'planfi', statuts: 'statuts' };

// Les prêts du plan de financement : mensualité constante (capital + intérêts), mois par mois.
function echeancier(p) {
  const P = nombre(p.montant), n = Math.max(1, Math.round(nombre(p.duree) || 1)), r = nombre(p.taux) / 1200;
  const m = r ? P * r / (1 - Math.pow(1 + r, -n)) : P / n, l = [];
  let reste = P;
  for (let i = 0; i < n; i++) { const int = reste * r, cap = m - int; l.push({ int, cap }); reste -= cap; }
  return { mensualite: m, n, interets: l.reduce((s, x) => s + x.int, 0), l };
}
const pretsPlan = () => lignesOutil('planfi', 'ressource').filter(x => x.genre === 'pret' && nombre(x.montant) > 0);

// Le calcul du prévisionnel sur 36 mois. avecFinancement : partir de l'argent du plan de financement, avec ses prêts.
function calculPrevision(avecFinancement = true) {
  const ventes = lignesOutil('prevision', 'vente'), fixes = lignesOutil('prevision', 'fixe'), remus = lignesOutil('prevision', 'remu'), invests = lignesOutil('prevision', 'invest');
  const delai = Math.round(nombre(reglageOutil('prevision', 'delai', 30)) / 30), prets = avecFinancement ? pretsPlan().map(echeancier) : [];
  const ressources = lignesOutil('planfi', 'ressource').reduce((s, x) => s + nombre(x.montant), 0);
  const autresBesoins = lignesOutil('planfi', 'besoin').reduce((s, x) => s + nombre(x.montant), 0);
  const investTotal = invests.reduce((s, x) => s + nombre(x.montant), 0);
  const mois = []; let treso = avecFinancement ? ressources - investTotal - autresBesoins : 0;
  for (let m = 1; m <= 36; m++) {
    const an = Math.ceil(m / 12), actif = x => m >= Math.max(1, Math.round(nombre(x.depart) || 1));
    const coef = x => Math.pow(1 + nombre(x.hausse) / 100, an - 1);
    const ca = ventes.reduce((s, x) => s + (actif(x) ? nombre(x.prix) * nombre(x.qte) * coef(x) : 0), 0);
    const direct = ventes.reduce((s, x) => s + (actif(x) ? nombre(x.cout) * nombre(x.qte) * coef(x) : 0), 0);
    const fixe = fixes.reduce((s, x) => s + nombre(x.mois), 0), remu = remus.reduce((s, x) => s + (actif(x) ? nombre(x.mois) : 0), 0);
    const amort = invests.reduce((s, x) => s + (m <= Math.max(1, nombre(x.duree) || 3) * 12 ? nombre(x.montant) / (Math.max(1, nombre(x.duree) || 3) * 12) : 0), 0);
    const pret = prets.reduce((s, e) => { const k = e.l[m - 1]; return k ? { int: s.int + k.int, cap: s.cap + k.cap } : s; }, { int: 0, cap: 0 });
    mois.push({ m, an, ca, direct, fixe, remu, amort, int: pret.int, cap: pret.cap, resultat: ca - direct - fixe - remu - amort - pret.int });
  }
  mois.forEach((x, i) => { const enc = i - delai >= 0 ? mois[i - delai].ca : 0; treso += enc - x.direct - x.fixe - x.remu - x.int - x.cap; x.treso = treso; });
  const an = a => { const l = mois.filter(x => x.an === a), s = k => l.reduce((t, x) => t + x[k], 0);
    return { ca: s('ca'), direct: s('direct'), fixe: s('fixe'), remu: s('remu'), amort: s('amort'), int: s('int'), resultat: s('resultat') }; };
  const ans = [an(1), an(2), an(3)], a1 = ans[0], marge = a1.ca ? (a1.ca - a1.direct) / a1.ca : 0;
  const seuil = marge > 0 ? (a1.fixe + a1.remu + a1.amort + a1.int) / marge : null;
  const bas = mois.slice(0, 12).reduce((b, x) => x.treso < b.treso ? x : b, mois[0]);
  return { mois, ans, seuil, bas, rentableAu: (mois.find(x => x.resultat > 0) || {}).m, vide: !ventes.length && !fixes.length && !remus.length && !invests.length, ventes, investTotal };
}
// Ce qu'il faut d'argent au départ pour que la trésorerie ne passe jamais sous zéro la première année (sans aucun financement).
const besoinTreso = () => { const c = calculPrevision(false); return Math.max(0, -Math.min(0, ...c.mois.slice(0, 12).map(x => x.treso))); };
const nomMois = m => { const d = reglageOutil('prevision', 'debut', ''); if (!/^\d{4}-\d{2}$/.test(d)) return 'Mois ' + m;
  const [y, mo] = d.split('-').map(Number); return new Date(y, mo - 1 + m - 1, 1).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }); };

// Une ligne modifiable : des champs côte à côte, enregistrés en quittant chaque champ.
const EXEMPLES = { depart: '1', hausse: '0', taux: '0', qte: '0' };
// aide : une phrase sous le nom du champ, pour dire quoi y mettre.
const champLigne = (id, k, nom, v, type = 'nombre', extra = EXEMPLES[k] ? ` placeholder="${EXEMPLES[k]}"` : '', aide = '') => {
  const a = aide ? `<span class="c-aide">${ech(aide)}</span>` : '';
  return type === 'texte'
    ? `<label class="c-large">${nom}${a}<input data-l="${id}" data-k="${k}" value="${ech(v || '')}" maxlength="120"${extra}></label>`
    : `<label>${nom}${a}<input data-l="${id}" data-k="${k}" inputmode="decimal" value="${ech(v === undefined ? '' : v)}"${extra}></label>`;
};
// Ce qu'il faut mettre dans chaque case du prévisionnel simple, par type de ligne.
const AIDES_PREV = {
  vente: {
    nom: 'Ce que vous vendez. Par exemple : atelier en entreprise, séance de coaching.',
    prix: 'Ce que le client paie pour une vente, sans la TVA.',
    cout: 'Ce que vous dépensez seulement quand la vente a lieu : intervenant payé à la séance, matériel utilisé, déplacement. Rien de tel : laissez 0.',
    qte: 'Combien de fois par mois vous comptez la vendre, une fois lancés.',
    depart: 'Le mois des premières ventes : 1 = dès le premier mois d’activité, 3 = le troisième mois.',
    hausse: 'De combien les ventes augmentent chaque année. 10 = +10 %. Vous ne savez pas : laissez 0.'
  },
  fixe: {
    nom: 'Par exemple : assurance, comptable, banque, téléphone, logiciel, local.',
    mois: 'Le coût d’un mois. Si c’est payé une fois par an, divisez par 12.'
  },
  remu: {
    nom: 'Le prénom de l’associé.',
    mois: 'Ce que sa paie coûte à l’entreprise chaque mois, cotisations comprises. Le comptable vous donne ce chiffre. Pas de paie au début : laissez 0.',
    depart: 'Le mois où la paie commence : 1 = dès le premier mois.'
  },
  invest: {
    nom: 'Par exemple : ordinateur, matériel, création du site, frais de création de l’entreprise.',
    montant: 'Le prix payé, sans la TVA.',
    duree: 'Pendant combien d’années il va servir. Vous ne savez pas : laissez 3, le comptable corrigera.'
  }
};
const carteLigne = (doc, x, champs, calcule = '') => `<li class="c-ligne">${champs}${calcule ? `<p class="c-calcul">${calcule}</p>` : ''}<button type="button" class="lien petit danger" data-supprime-l="${x.id}" data-doc="${doc}">Supprimer cette ligne</button></li>`;
const blocLignes = (titre, aide, doc, type, lignes, carte, bouton) => `<section class="c-bloc">${titre ? `<h3>${titre}</h3>` : ''}${aide ? `<p class="petit">${aide}</p>` : ''}
  <ul class="c-lignes">${lignes.map(carte).join('')}</ul><button type="button" class="bouton-clair" data-ajoute-l="${type}" data-doc="${doc}">${bouton}</button></section>`;

// Brancher une page d'outil chiffré : enregistrer chaque champ, ajouter et supprimer des lignes.
function brancherChiffres(p, redessiner) {
  const sauve = (doc, champs) => enregistre(garde(doc, champs, GENRE_CHIFFRES[doc]));
  p.querySelectorAll('[data-l]').forEach(i => { i.onchange = () => { const doc = i.closest('[data-doc-page]').dataset.docPage, v = i.matches('select') || i.dataset.k === 'nom' || i.dataset.k === 'qui' || !i.value.trim() ? i.value.trim() : String(nombre(i.value));
    sauve(doc, { ['f_' + i.dataset.l + '_' + i.dataset.k]: v }); }; });
  p.querySelectorAll('[data-p]').forEach(i => { i.onchange = () => sauve(i.closest('[data-doc-page]').dataset.docPage, { ['p_' + i.dataset.p]: i.value.trim() }); });
  p.querySelectorAll('[data-ajoute-l]').forEach(b => { b.onclick = () => { const id = B.nouvelId('reglages').slice(0, 12); etat.focusApres = id;
    sauve(b.dataset.doc, { ['l_' + id]: { type: b.dataset.ajouteL, ordre: Date.now() } }); }; });
  p.querySelectorAll('[data-supprime-l]').forEach(b => { b.onclick = () => { if (confirm('Supprimer cette ligne ?')) sauve(b.dataset.doc, { ['l_' + b.dataset.supprimeL]: null }); }; });
  if (etat.focusApres) { const i = p.querySelector(`[data-l="${etat.focusApres}"]`); if (i) { i.focus(); etat.focusApres = ''; } }
  etat.redessinerChiffres = redessiner;
}
// Une donnée arrive pendant qu'on écrit : on redessine seulement si le champ en cours n'a pas été modifié, et on y remet le curseur.
function actualiserChiffres(f) {
  const a = document.activeElement;
  if (a && a.matches('#page input, #page select, #page textarea')) {
    if (a.matches('input, textarea') && a.value !== a.defaultValue) { etat.chiffresEnAttente = f; a.addEventListener('blur', () => { if (etat.chiffresEnAttente) { etat.chiffresEnAttente = null; setTimeout(f, 0); } }, { once: true }); return; }
    const cle = a.dataset.l ? `[data-l="${a.dataset.l}"][data-k="${a.dataset.k}"]` : a.dataset.p ? `[data-p="${a.dataset.p}"]` : a.dataset.c ? `[data-c="${a.dataset.c}"]` : '';
    f(); const b = cle && $('#page').querySelector(cle); if (b) b.focus(); return;
  }
  f();
}

function pagePrevision() {
  const p = $('#page');
  if (!etat.charge.reglages) { p.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  const c = calculPrevision(), a1 = c.ans[0], d = 'prevision', unite = c.ventes.length === 1 && nombre(c.ventes[0].prix) > 0 ? c.ventes[0] : null;
  const rouge = n => n < 0 ? ' class="negatif"' : '';
  const delai = String(reglageOutil(d, 'delai', '30'));
  const champ = (x, k, nom, v, type) => champLigne(x.id, k, nom, v, type, undefined, (AIDES_PREV[x.ligne] || {})[k]);
  p.innerHTML = `<p><a class="lien" href="#brouillons">Retour aux outils</a></p>
    <div class="titre"><h2>Prévisionnel simple</h2></div>
    <p class="aide">Remplissez les ventes et les dépenses : l’appli calcule le résultat sur 3 ans, la trésorerie mois par mois et le seuil de rentabilité. Tout est en euros hors taxes (HT), c’est-à-dire sans la TVA. Ce sont des estimations, à revoir avec le comptable.</p>
    <details class="c-mode"${c.vide ? ' open' : ''}><summary>Comment le remplir, en 5 étapes</summary><ol>
      <li><b>Réglages :</b> le mois où l’activité commence, et quand les clients paient.</li>
      <li><b>Les ventes :</b> une ligne par chose que vous vendez, avec son prix et combien vous en vendez par mois.</li>
      <li><b>Les charges fixes :</b> ce que vous payez chaque mois, même sans client.</li>
      <li><b>La rémunération :</b> ce que coûte la paie de chaque associé, s’il y en a une.</li>
      <li><b>Les achats de départ :</b> ce qu’il faut acheter avant de commencer.</li></ol>
      <p class="petit">Une case vous bloque ? Mettez un chiffre approximatif : vous pourrez le corriger plus tard, et les calculs suivent.</p></details>
    <div data-doc-page="${d}">
    ${c.vide ? '<p class="bilan">Commencez par ajouter une vente et vos dépenses : les calculs apparaissent ici.</p>' : `<div class="bilan c-bilan">
      <p><b>Année 1 :</b> ${eur(a1.ca)} de chiffre d’affaires, ${a1.resultat >= 0 ? `bénéfice de ${eur(a1.resultat)}` : `<span class="negatif">perte de ${eur(-a1.resultat)}</span>`} (avant impôts).</p>
      <p><b>Trésorerie :</b> ${c.bas.treso < 0 ? `<span class="negatif">il manque ${eur(-c.bas.treso)} en ${ech(nomMois(c.bas.m))}</span>. Il faut plus d’argent au départ : voir le plan de financement.` : `elle reste positive toute la première année (au plus bas : ${eur(c.bas.treso)} en ${ech(nomMois(c.bas.m))}).`}</p>
      <p><b>Seuil de rentabilité :</b> ${c.seuil === null ? 'il faut des ventes avec une marge pour le calculer.' : `vendre ${eur(c.seuil / 12)} par mois${unite ? `, soit environ ${Math.ceil(c.seuil / 12 / nombre(unite.prix))} « ${ech(unite.nom || 'ventes')} » par mois` : ''}. ${a1.ca >= c.seuil ? 'Il est atteint la première année.' : '<span class="negatif">Il n’est pas atteint la première année.</span>'}`}${c.rentableAu ? ` Premier mois avec un bénéfice : ${ech(nomMois(c.rentableAu))}.` : ''}</p></div>`}
    <section class="c-bloc"><h3>Réglages</h3><div class="c-grille">
      <label>Premier mois d’activité<span class="c-aide">Le mois où l’entreprise commence à vendre.</span><input type="month" data-p="debut" value="${ech(reglageOutil(d, 'debut', ''))}"></label>
      <label>Les clients paient<span class="c-aide">Quand l’argent d’une vente arrive sur le compte.</span><select data-p="delai">${[['0', 'tout de suite'], ['30', 'à 30 jours'], ['60', 'à 60 jours']].map(([v, t]) => `<option value="${v}"${v === delai ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div></section>
    ${blocLignes('Les ventes', 'Une ligne par offre. Le coût direct, c’est ce que coûte chaque vente (par exemple le paiement du coach pour une séance).', d, 'vente', c.ventes,
      x => carteLigne(d, x, champ(x, 'nom', 'Offre', x.nom, 'texte') + '<div class="c-grille">' + champ(x, 'prix', 'Prix de vente HT (€)', x.prix) + champ(x, 'cout', 'Coût direct par vente (€)', x.cout)
        + champ(x, 'qte', 'Ventes par mois', x.qte) + champ(x, 'depart', 'À partir du mois n°', x.depart) + champ(x, 'hausse', 'Hausse par an, années 2 et 3 (%)', x.hausse) + '</div>',
        nombre(x.prix) ? `${eur(nombre(x.prix) * nombre(x.qte))} par mois, marge ${eur((nombre(x.prix) - nombre(x.cout)) * nombre(x.qte))}` : ''), 'Ajouter une vente')}
    ${blocLignes('Les charges fixes', 'Ce qu’on paie chaque mois, même sans vente : assurance, comptable, site, téléphone, déplacements…', d, 'fixe', lignesOutil(d, 'fixe'),
      x => carteLigne(d, x, champ(x, 'nom', 'Dépense', x.nom, 'texte') + '<div class="c-grille">' + champ(x, 'mois', 'Montant par mois (€)', x.mois) + '</div>'), 'Ajouter une charge fixe')}
    ${blocLignes('La rémunération des associés', 'Le coût total par mois, cotisations comprises : à demander au comptable, il dépend du statut.', d, 'remu', lignesOutil(d, 'remu'),
      x => carteLigne(d, x, champ(x, 'nom', 'Pour qui', x.nom, 'texte') + '<div class="c-grille">' + champ(x, 'mois', 'Coût par mois (€)', x.mois) + champ(x, 'depart', 'À partir du mois n°', x.depart) + '</div>'), 'Ajouter une rémunération')}
    ${blocLignes('Les achats de départ', 'Matériel, site, frais de création… Ils sont payés au départ et comptés sur plusieurs années dans le résultat (amortissement).', d, 'invest', lignesOutil(d, 'invest'),
      x => carteLigne(d, x, champ(x, 'nom', 'Achat', x.nom, 'texte') + '<div class="c-grille">' + champ(x, 'montant', 'Montant (€)', x.montant) + champ(x, 'duree', 'Compté sur combien d’années', x.duree === undefined ? 3 : x.duree) + '</div>'), 'Ajouter un achat')}
    ${c.vide ? '' : `<section class="c-bloc"><h3>Sur 3 ans</h3><div class="c-table"><table><thead><tr><th></th><th>Année 1</th><th>Année 2</th><th>Année 3</th></tr></thead><tbody>
      ${[['Chiffre d’affaires', 'ca'], ['Coûts directs', 'direct', -1], ['Charges fixes', 'fixe', -1], ['Rémunérations', 'remu', -1], ['Amortissements', 'amort', -1], ['Intérêts des prêts', 'int', -1]]
        .filter(([, k, s]) => !s || c.ans.some(a => Math.round(a[k]))).map(([n, k, s]) => `<tr><th>${n}</th>${c.ans.map(a => `<td>${s && Math.round(a[k]) ? '−' : ''}${eur(a[k])}</td>`).join('')}</tr>`).join('')}
      <tr class="c-total"><th>Résultat avant impôts</th>${c.ans.map(a => `<td${rouge(a.resultat)}>${eur(a.resultat)}</td>`).join('')}</tr></tbody></table></div></section>
    <section class="c-bloc"><h3>Trésorerie, mois par mois (année 1)</h3><p class="petit">L’argent sur le compte à la fin du mois. Au départ : l’argent du plan de financement, moins les achats de départ. Les clients paient ${delai === '0' ? 'tout de suite' : `${delai} jours après`}.</p>
      <div class="c-table"><table><thead><tr><th>Mois</th><th>Ventes</th><th>Résultat</th><th>Trésorerie</th></tr></thead><tbody>
      ${c.mois.slice(0, 12).map(x => `<tr><th>${ech(nomMois(x.m))}</th><td>${eur(x.ca)}</td><td${rouge(x.resultat)}>${eur(x.resultat)}</td><td${rouge(x.treso)}>${eur(x.treso)}</td></tr>`).join('')}</tbody></table></div></section>`}
    <p class="petit source">Méthode de Bpifrance Création : compte de résultat, plan de trésorerie et seuil de rentabilité. Les impôts, la TVA et les cotisations ne sont pas calculés : à voir avec le comptable.</p></div>`;
  ajouterPied(p, 'prevision');
  brancherChiffres(p, pagePrevision);
}

const RESSOURCES = { argent: 'Apport en argent d’un associé', nature: 'Apport en nature (matériel…)', pret: 'Prêt (banque, prêt d’honneur…)', aide: 'Aide ou subvention', autre: 'Autre' };
function pagePlanfi() {
  const p = $('#page');
  if (!etat.charge.reglages) { p.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  const d = 'planfi', invests = lignesOutil('prevision', 'invest'), besoins = lignesOutil(d, 'besoin'), ress = lignesOutil(d, 'ressource'), bt = besoinTreso();
  const totalB = invests.reduce((s, x) => s + nombre(x.montant), 0) + besoins.reduce((s, x) => s + nombre(x.montant), 0) + bt;
  const totalR = ress.reduce((s, x) => s + nombre(x.montant), 0), ecart = totalR - totalB;
  const apports = {}; ress.filter(x => ['argent', 'nature'].includes(x.genre) && nombre(x.montant) > 0).forEach(x => { const q = x.qui || 'Sans nom'; apports[q] = (apports[q] || 0) + nombre(x.montant); });
  const totalA = Object.values(apports).reduce((s, x) => s + x, 0), prets = pretsPlan().map(x => Object.assign({ nom: x.nom }, echeancier(x)));
  const qui = (id, v) => `<label>Qui<select data-l="${id}" data-k="qui"><option value="">—</option>${prenoms().concat(v && !prenoms().includes(v) ? [v] : []).map(n => `<option${n === v ? ' selected' : ''}>${ech(n)}</option>`).join('')}</select></label>`;
  p.innerHTML = `<p><a class="lien" href="#brouillons">Retour aux outils</a></p>
    <div class="titre"><h2>Plan de financement</h2></div>
    <p class="aide">D’un côté ce qu’il faut au départ, de l’autre d’où vient l’argent. Les deux doivent être égaux. Les achats de départ et la trésorerie nécessaire viennent du prévisionnel : ils se mettent à jour tout seuls.</p>
    <div data-doc-page="${d}">
    <div class="bilan c-bilan"><p><b>Besoins :</b> ${eur(totalB)}. <b>Ressources :</b> ${eur(totalR)}.</p>
      <p>${!totalB && !totalR ? 'Remplissez le prévisionnel et les ressources : le résultat apparaît ici.' : Math.abs(ecart) < 1 ? '<b>Le plan est équilibré.</b>' : ecart < 0 ? `<b class="negatif">Il manque ${eur(-ecart)}.</b> Ajoutez des ressources ou réduisez les besoins.` : `<b>${eur(ecart)} de plus que les besoins :</b> une marge de sécurité, qui reste en trésorerie.`}</p>
      ${prets.length ? `<p><b>Prêts :</b> ${prets.map(x => `${ech(x.nom || 'prêt')} : ${eur(x.mensualite)} par mois pendant ${x.n} mois (${eur(x.interets)} d’intérêts en tout)`).join(' ; ')}. Les mensualités sont comptées dans le prévisionnel.</p>` : ''}</div>
    <section class="c-bloc"><h3>Les besoins</h3>
      <ul class="c-lignes">${invests.map(x => `<li class="c-ligne c-auto"><b>${ech(x.nom || 'Achat de départ')}</b><span>${eur(nombre(x.montant))}</span></li>`).join('')}
        <li class="c-ligne c-auto"><b>Trésorerie de départ</b><span>${eur(bt)}</span><p class="petit">Pour que le compte ne soit jamais à découvert la première année, d’après le prévisionnel.</p></li></ul>
      <p class="petit">${invests.length ? 'Les achats viennent du <a href="#prevision">prévisionnel</a>.' : 'Les achats de départ se remplissent dans le <a href="#prevision">prévisionnel</a>.'}</p>
      ${blocLignes('', 'Autres besoins : frais de création, dépôt de garantie, stock de départ…', d, 'besoin', besoins,
        x => carteLigne(d, x, champLigne(x.id, 'nom', 'Besoin', x.nom, 'texte') + '<div class="c-grille">' + champLigne(x.id, 'montant', 'Montant (€)', x.montant) + '</div>'), 'Ajouter un besoin')}</section>
    ${blocLignes('Les ressources', 'Apports des associés, prêts, aides. Pour un prêt, donnez le taux et la durée : la mensualité se calcule toute seule.', d, 'ressource', ress,
      x => carteLigne(d, x, `<div class="c-grille"><label>Type<select data-l="${x.id}" data-k="genre"><option value="">—</option>${Object.entries(RESSOURCES).map(([k, n]) => `<option value="${k}"${k === x.genre ? ' selected' : ''}>${n}</option>`).join('')}</select></label>${['argent', 'nature'].includes(x.genre) ? qui(x.id, x.qui) : ''}</div>`
        + champLigne(x.id, 'nom', 'Précision', x.nom, 'texte') + '<div class="c-grille">' + champLigne(x.id, 'montant', 'Montant (€)', x.montant)
        + (x.genre === 'pret' ? champLigne(x.id, 'taux', 'Taux par an (%)', x.taux) + champLigne(x.id, 'duree', 'Durée en mois', x.duree) : '') + '</div>',
        x.genre === 'pret' && nombre(x.montant) ? (e => `Mensualité : ${eur(e.mensualite)} pendant ${e.n} mois, ${eur(e.interets)} d’intérêts en tout.`)(echeancier(x)) : ''), 'Ajouter une ressource')}
    ${totalA ? `<section class="c-bloc"><h3>Les apports de chacun</h3><p class="petit">Une base pour répartir le capital (étape 6). Le choix final se fait avec le comptable.</p>
      <div class="c-table"><table><tbody>${Object.entries(apports).map(([q, m]) => `<tr><th>${ech(q)}</th><td>${eur(m)}</td><td>${Math.round(m / totalA * 1000) / 10} %</td></tr>`).join('')}</tbody></table></div></section>` : ''}
    <p class="petit source">D’après Bpifrance Création : le plan de financement initial met face à face les besoins de départ et les ressources. Calcul des mensualités : prêt à taux fixe, mensualités constantes, sans frais ni assurance.</p></div>`;
  ajouterPied(p, 'planfi');
  brancherChiffres(p, pagePlanfi);
}

// Le comparatif des statuts : des repères généraux, et la grille que l'équipe remplit. Aucun chiffre de cotisation ou d'impôt n'est inventé.
const FORMES = [['sas', 'SAS'], ['sarl', 'SARL']];
const CRITERES = [
  ['c1', 'Responsabilité des associés', 'Limitée aux apports.', 'Limitée aux apports.'],
  ['c2', 'Capital minimum', 'Libre (1 € possible).', 'Libre (1 € possible).'],
  ['c3', 'Protection sociale du dirigeant', 'Le président est assimilé salarié (régime général), sans assurance chômage en tant que dirigeant.', 'Gérant majoritaire : travailleur indépendant. Gérant minoritaire ou égalitaire : assimilé salarié.'],
  ['c4', 'Cotisations sur la rémunération', 'En général plus élevées, avec une meilleure protection.', 'En général plus faibles pour un gérant majoritaire, avec moins de protection.'],
  ['c5', 'Dividendes', 'Pas de cotisations sociales dessus (seulement les prélèvements sociaux).', 'Pour un gérant majoritaire, cotisations sociales sur la part au-dessus de 10 % du capital (et de certains comptes).'],
  ['c6', 'Liberté des règles', 'Grande liberté : beaucoup de choses se décident dans les statuts, à bien rédiger.', 'Fonctionnement plus encadré par la loi.'],
  ['c7', 'Entrée et départ d’associés', 'Selon les règles écrites dans les statuts.', 'Vendre ses parts à une personne extérieure demande l’accord des associés.'],
  ['c8', 'Impôt sur les bénéfices', 'Impôt sur les sociétés par défaut ; impôt sur le revenu possible 5 ans, sous conditions.', 'Impôt sur les sociétés par défaut ; impôt sur le revenu possible 5 ans, sous conditions.']];
const AVIS_STATUT = { '+': ['Plutôt un avantage pour nous', 1], '=': ['Ni l’un ni l’autre', 0], '-': ['Plutôt un inconvénient pour nous', -1] };
const IMPORTANCE = { 1: 'Peu important pour nous', 2: 'Important', 3: 'Très important' };
function criteresStatuts() { return CRITERES.map(([id, nom, ...r]) => ({ id, nom, reperes: r })).concat(lignesOutil('statuts', 'critere').map(x => ({ id: x.id, nom: x.nom || '', reperes: [], perso: true }))); }
function scoresStatuts() {
  const o = objet('statuts'), l = criteresStatuts();
  const s = FORMES.map(([k, n]) => ({ k, n, points: l.reduce((t, c) => t + (AVIS_STATUT[o['v_' + c.id + '_' + k]] || [0, 0])[1] * Number(o['i_' + c.id] || 2), 0), remplis: l.filter(c => o['v_' + c.id + '_' + k]).length }));
  return { s, remplis: s.reduce((t, x) => t + x.remplis, 0) };
}
function pageStatuts() {
  const p = $('#page');
  if (!etat.charge.reglages) { p.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  const d = 'statuts', o = objet(d), { s, remplis } = scoresStatuts(), tri = s.slice().sort((a, b) => b.points - a.points);
  const signe = n => (n > 0 ? '+' : '') + n;
  p.innerHTML = `<p><a class="lien" href="#brouillons">Retour aux outils</a></p>
    <div class="titre"><h2>Comparatif des statuts</h2></div>
    <p class="aide">À trois associés, la micro-entreprise n’est pas possible : on compare la SAS et la SARL. Pour chaque point, dites si c’est plutôt un avantage ou un inconvénient pour vous, et à quel point ça compte. L’appli fait le total.</p>
    <div data-doc-page="${d}">
    <div class="bilan c-bilan"><p>${!remplis ? 'Remplissez la grille : le résultat apparaît ici.' : tri[0].points === tri[1].points ? `<b>Égalité pour l’instant</b> (${tri.map(x => `${x.n} : ${signe(x.points)}`).join(', ')}).` : `<b>Pour l’instant, la grille penche pour la ${tri[0].n}</b> : ${tri.map(x => `${x.n} ${signe(x.points)}`).join(', ')}.`}</p>
      <p class="petit">C’est une aide pour en parler, pas une décision. Le choix final se fait avec un professionnel (étape 6).</p></div>
    ${criteresStatuts().map(c => `<section class="c-bloc c-critere"><h3>${c.perso ? `<input data-l="${c.id}" data-k="nom" value="${ech(c.nom)}" placeholder="Votre point" aria-label="Nom du point" maxlength="120">` : ech(c.nom)}</h3>
      <label>Pour nous, ce point est<select data-c="i_${c.id}">${Object.entries(IMPORTANCE).map(([k, n]) => `<option value="${k}"${String(o['i_' + c.id] || 2) === k ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <div class="c-statuts">${FORMES.map(([k, n], i) => `<div class="c-statut"><h4>${n}</h4>${c.reperes[i] ? `<p class="petit">${ech(c.reperes[i])}</p>` : ''}
        <label>Pour nous<select data-c="v_${c.id}_${k}"><option value="">À voir</option>${Object.entries(AVIS_STATUT).map(([v, [t]]) => `<option value="${v}"${o['v_' + c.id + '_' + k] === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
        <label>Ce qu’on a appris<textarea data-c="n_${c.id}_${k}" rows="2" placeholder="Par exemple ce qu’a dit le comptable">${ech(o['n_' + c.id + '_' + k] || '')}</textarea></label></div>`).join('')}</div>
      ${c.perso ? `<button type="button" class="lien petit danger" data-supprime-l="${c.id}" data-doc="${d}">Supprimer ce point</button>` : ''}</section>`).join('')}
    <p><button type="button" class="bouton-clair" data-ajoute-l="critere" data-doc="${d}">Ajouter un point à comparer</button></p>
    <p class="petit source">Repères généraux sur les règles de 2026, à faire confirmer par un expert-comptable ou un conseiller CCI : elles peuvent changer, et votre situation peut avoir des particularités.</p></div>`;
  ajouterPied(p, 'statuts');
  p.querySelectorAll('[data-c]').forEach(i => { i.onchange = () => enregistre(garde(d, { [i.dataset.c]: i.value.trim() }, d)); });
  brancherChiffres(p, pageStatuts);
}
const PAGES_CHIFFRES = { prevision: pagePrevision, planfi: pagePlanfi, statuts: pageStatuts };

/* ---------- Installer l'appli (mode d'emploi) ---------- */
// Chrome, Edge et Android proposent parfois d'installer en un clic : on garde cette proposition pour le bouton.
let proposition = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); proposition = e; document.querySelectorAll('.installer-direct').forEach(b => { b.hidden = false; }); });
addEventListener('appinstalled', () => { proposition = null; retenir('tuto_vu', '1'); const b = $('#blocInstaller'); if (b) b.remove(); });
const installee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function appareil() {
  const u = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'iphone';
  return /Android/.test(u) ? 'android' : 'ordi';
}
// Petits dessins : la barre du navigateur, et une flèche rouge vers l'endroit où appuyer.
const FLECHE = '<path d="M0 0l-7 -12h14z" fill="#d22d1e"/>';
const DESSINS = {
  ordi: `<svg viewBox="0 0 340 92" role="img" aria-label="La barre d’adresse, avec l’icône d’installation tout à droite">
    <rect x="1" y="34" width="338" height="56" rx="8" fill="#eef1f0" stroke="#c9d3ce"/>
    <circle cx="20" cy="62" r="4" fill="#9aa8a2"/><circle cx="36" cy="62" r="4" fill="#9aa8a2"/>
    <rect x="52" y="48" width="250" height="28" rx="14" fill="#fff" stroke="#c9d3ce"/>
    <text x="68" y="67" font-size="13" fill="#52655d">outilsmalins.github.io/…</text>
    <g transform="translate(270 52)" fill="none" stroke="#14251f" stroke-width="1.8"><rect x="0" y="2" width="20" height="14" rx="2"/><path d="M10 5v7m-3-3l3 3 3-3M6 19h8"/></g>
    <text x="320" y="67" font-size="18" fill="#52655d" text-anchor="middle">⋮</text>
    <g transform="translate(280 42)">${FLECHE}<path d="M0 -10v-24" stroke="#d22d1e" stroke-width="4"/></g>
    <text x="272" y="14" font-size="13" font-weight="700" fill="#d22d1e" text-anchor="end">cliquez ici</text></svg>`,
  iphone: `<svg viewBox="0 0 340 100" role="img" aria-label="La barre du bas de Safari, avec le bouton Partager">
    <rect x="1" y="40" width="338" height="58" rx="10" fill="#eef1f0" stroke="#c9d3ce"/>
    <g fill="none" stroke="#0e5f52" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M40 60l-9 9 9 9"/><path d="M95 60l9 9-9 9"/>
      <path d="M163 66h-5v20h24v-20h-5M170 56v20m-6 -14l6 -6 6 6"/>
      <path d="M230 62c6-3 12-3 16 0v20c-4-3-10-3-16 0zm16 0c4-3 10-3 16 0v20c-6-3-12-3-16 0"/>
      <rect x="292" y="60" width="16" height="16" rx="3"/><rect x="297" y="65" width="16" height="16" rx="3"/></g>
    <g transform="translate(170 50)">${FLECHE}<path d="M0 -10v-22" stroke="#d22d1e" stroke-width="4"/></g>
    <text x="182" y="16" font-size="13" font-weight="700" fill="#d22d1e">Partager</text></svg>`,
  android: `<svg viewBox="0 0 340 92" role="img" aria-label="La barre de Chrome, avec le menu à trois points tout à droite">
    <rect x="1" y="34" width="338" height="56" rx="8" fill="#eef1f0" stroke="#c9d3ce"/>
    <rect x="14" y="48" width="270" height="28" rx="14" fill="#fff" stroke="#c9d3ce"/>
    <text x="30" y="67" font-size="13" fill="#52655d">outilsmalins.github.io/Suivi-projet</text>
    <g fill="#14251f"><circle cx="314" cy="53" r="2.6"/><circle cx="314" cy="62" r="2.6"/><circle cx="314" cy="71" r="2.6"/></g>
    <g transform="translate(314 44)">${FLECHE}<path d="M0 -10v-26" stroke="#d22d1e" stroke-width="4"/></g>
    <text x="300" y="14" font-size="13" font-weight="700" fill="#d22d1e" text-anchor="end">touchez ici</text></svg>`
};
const ETAPES = {
  ordi: ['Ouvrez l’appli dans <b>Chrome</b> ou <b>Edge</b>. (Firefox ne sait pas installer d’appli.)',
    `Tout à droite de la barre d’adresse, cliquez sur la petite icône d’installation (un écran avec une flèche).${DESSINS.ordi}`,
    'Cliquez sur <b>Installer</b>. L’appli s’ouvre dans sa propre fenêtre et se range avec vos autres programmes. Vous pouvez l’épingler à la barre des tâches.',
    'Pas d’icône ? Ouvrez le menu <b>⋮</b> (Chrome) ou <b>…</b> (Edge) tout en haut à droite et cherchez <b>Installer</b>. Dans Chrome, c’est parfois dans <b>Caster, enregistrer et partager</b>. Dans Edge, dans <b>Applications</b>.',
    'Sur Mac avec Safari : menu <b>Fichier</b>, puis <b>Ajouter au Dock</b>.'],
  iphone: ['Ouvrez l’appli dans <b>Safari</b>.',
    `Touchez le bouton <b>Partager</b> : un carré avec une flèche vers le haut, en bas de l’écran (en haut sur iPad). Vous ne le voyez pas ? Touchez d’abord <b>⋯</b>.${DESSINS.iphone}`,
    'Faites défiler et touchez <b>Sur l’écran d’accueil</b>. Pas dans la liste ? Touchez <b>Plus</b> pour la voir en entier.',
    'Touchez <b>Ajouter</b>. L’icône « Suivi projet » apparaît sur votre écran d’accueil. La première fois, il faudra peut-être vous reconnecter.'],
  android: ['Ouvrez l’appli dans <b>Chrome</b>.',
    `Touchez le menu <b>⋮</b> tout en haut à droite.${DESSINS.android}`,
    'Touchez <b>Installer l’appli</b> ou <b>Ajouter à l’écran d’accueil</b>.',
    'Touchez <b>Installer</b>. L’icône « Suivi projet » apparaît sur votre écran d’accueil.']
};
const NOMS_APPAREILS = { ordi: 'Ordinateur', iphone: 'iPhone ou iPad', android: 'Android' };
function brancherTuto(r) { r.querySelectorAll('[data-tuto]').forEach(b => { b.onclick = () => ouvrirTuto(appareil()); }); }
function ouvrirTuto(a) {
  fiche.innerHTML = `<form method="dialog"><div class="fiche-tete"><h2>Installer l’appli</h2><button class="lien">Fermer</button></div>
    <div class="fiche-corps tuto">
      <div class="choix-appareil" role="group" aria-label="Appareil">${Object.keys(ETAPES).map(k => `<button type="button" data-appareil="${k}" aria-pressed="${k === a}">${NOMS_APPAREILS[k]}</button>`).join('')}</div>
      <p class="installer-direct"${proposition ? '' : ' hidden'}><button type="button" class="plein" id="installerDirect">Installer maintenant</button><span class="petit">Un seul clic sur cet appareil. Sinon, suivez les étapes ci-dessous.</span></p>
      <ol class="etapes">${ETAPES[a].map(e => `<li>${e}</li>`).join('')}</ol>
      ${installee() ? '<p class="petit">Vous utilisez déjà l’appli installée sur cet appareil.</p>' : ''}
    </div></form>`;
  fiche.oncancel = null;
  fiche.querySelectorAll('[data-appareil]').forEach(b => { b.onclick = () => ouvrirTuto(b.dataset.appareil); });
  $('#installerDirect').onclick = async () => {
    if (!proposition) return;
    const p = proposition; proposition = null; p.prompt();
    const { outcome } = await p.userChoice.catch(() => ({}));
    if (outcome === 'accepted') { fiche.close(); dire('Appli installée.'); }
  };
  if (!fiche.open) fiche.showModal();
}

/* ---------- Fichiers ---------- */
function pageFichiers() {
  $('#page').innerHTML = `
    <div class="titre"><h2>Fichiers</h2></div>
    <p class="aide">Toute l’équipe peut modifier un fichier : téléchargez-le, changez-le sur votre appareil, puis touchez « Remplacer » et choisissez la version modifiée.</p>
    <input type="file" id="choixR" hidden>
    <label class="depot" id="depot"><input type="file" id="choix" multiple>
      <b>Choisir des fichiers</b><span>ou les glisser ici depuis un ordinateur. ${taille(B.tailleMax)} maximum par fichier.</span></label>
    <div id="envoi" role="status"></div><div id="listeF"></div>`;
  const z = $('#depot');
  $('#choix').onchange = ev => { envoyer([...ev.target.files]); ev.target.value = ''; };
  ['dragenter', 'dragover'].forEach(n => z.addEventListener(n, ev => { ev.preventDefault(); z.classList.add('dessus'); }));
  ['dragleave', 'drop'].forEach(n => z.addEventListener(n, ev => { ev.preventDefault(); z.classList.remove('dessus'); }));
  z.addEventListener('drop', ev => envoyer([...ev.dataTransfer.files]));
  dessinerEnvoi(); listeFichiers();
}
// Un fichier lâché à côté de la zone ne doit pas remplacer la page.
['dragover', 'drop'].forEach(n => addEventListener(n, ev => ev.preventDefault()));
function dessinerEnvoi() {
  const z = $('#envoi'); if (!z) return;
  z.innerHTML = etat.envoi ? `<p>Envoi de ${ech(etat.envoi.nom)}</p><progress max="1" value="${etat.envoi.part}"></progress>` : '';
}
async function envoyer(liste) {
  if (etat.envoi) return dire('Un envoi est déjà en cours. Attendez qu’il se termine.');
  if (!navigator.onLine) return dire('Pas de connexion internet : l’envoi est impossible pour le moment.');
  let ok = 0; const rates = [];
  for (const f of liste) {
    if (f.size > B.tailleMax) { rates.push(`${f.name} dépasse ${taille(B.tailleMax)} : déposez-le sur Google Drive et collez son lien dans « Infos et liens ».`); continue; }
    if (!f.size) { rates.push(`${f.name} est vide, ou c’est un dossier.`); continue; }
    etat.envoi = { nom: f.name, part: 0 }; dessinerEnvoi();
    try {
      await B.envoieFichier(f, { nom: f.name, type: f.type, taille: f.size, note: '', par: monNom(), le: Date.now(), ordre: -Date.now() },
        p => { etat.envoi.part = p; dessinerEnvoi(); });
      ok++;
    } catch (e) { rates.push(`${f.name} : ${messageErreur(e)}`); }
  }
  etat.envoi = null; dessinerEnvoi();
  if (rates.length) { const z = $('#envoi'); if (z) z.innerHTML = rates.map(r => `<p class="alerte">${ech(r)}</p>`).join(''); else dire(rates[0]); }
  if (ok) dire(ok > 1 ? ok + ' fichiers envoyés.' : 'Fichier envoyé.');
}
/* Modifier un fichier déjà déposé : on envoie une nouvelle version, celle d'avant est gardée. */
const extension = nom => (nom.match(/\.[^.\s]+$/) || [''])[0];
const quand = le => new Date(le).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const version = f => ({ source: f.source || f.id, morceaux: f.morceaux, nom: f.nom, type: f.type || '', taille: f.taille, par: f.par, le: f.le });
const pris = {};                        // version téléchargée sur cet appareil, pour prévenir si quelqu'un a modifié entre-temps
async function remplacer(f, g) {
  if (etat.envoi) return dire('Un envoi est déjà en cours. Attendez qu’il se termine.');
  if (!navigator.onLine) return dire('Pas de connexion internet : l’envoi est impossible pour le moment.');
  if (g.size > B.tailleMax) return dire(`${g.name} dépasse ${taille(B.tailleMax)}.`);
  if (!g.size) return dire(`${g.name} est vide.`);
  const change = pris[f.id] && pris[f.id] !== f.le ? `Attention : ${f.par} a changé ce fichier depuis votre téléchargement. Ses changements ne sont pas dans votre version.\n\n` : '';
  if (!confirm(`${change}Remplacer « ${f.nom} » (version de ${f.par}, ${quand(f.le)}) par « ${g.name} » ? La version actuelle sera gardée au cas où.`)) return;
  // Un nom comme « budget (1).xlsx » vient du téléchargement : on garde le nom d'origine si c'est le même type de fichier.
  const nom = extension(g.name).toLowerCase() === extension(f.nom).toLowerCase() ? f.nom : g.name;
  etat.envoi = { nom: g.name, part: 0 }; dessinerEnvoi();
  try {
    const le = Date.now();
    await B.remplaceFichier(f, g, { nom, type: g.type, taille: g.size, par: monNom(), le, avant: version(f) }, p => { etat.envoi.part = p; dessinerEnvoi(); });
    pris[f.id] = le; dire('Nouvelle version enregistrée.');
  } catch (e) { dire(messageErreur(e)); }
  etat.envoi = null; dessinerEnvoi();
}
/* Corbeille : un fichier supprimé y reste 30 jours, puis il est effacé pour de bon par le premier appareil qui ouvre l'onglet. */
const JOURS_CORBEILLE = 30, effaces = {};
function listeFichiers() {
  const z = $('#listeF'); if (!z) return;
  if (!etat.charge.fichiers) { z.innerHTML = '<p class="attente">Chargement…</p>'; return; }
  const tout = D('fichiers'), l = tout.filter(f => !f.corbeille);
  const jetes = tout.filter(f => f.corbeille).sort((a, b) => b.corbeille.le - a.corbeille.le);
  jetes.filter(f => Date.now() - f.corbeille.le > JOURS_CORBEILLE * 864e5 && !effaces[f.id]).forEach(f => {
    effaces[f.id] = true; B.supprimeFichier(f).catch(() => { delete effaces[f.id]; });
  });
  const place = `<p class="petit">${taille(tout.reduce((s, f) => s + f.taille + (f.avant ? f.avant.taille : 0), 0))} utilisés sur 1 Go gratuit${jetes.length ? ', corbeille comprise' : ''}.</p>`;
  const corbeille = jetes.length ? `<details class="corbeille" id="corbeille"${etat.corbeilleOuverte ? ' open' : ''}><summary>Corbeille (${jetes.length})</summary>
      <p class="petit">Les fichiers supprimés restent ici ${JOURS_CORBEILLE} jours, puis ils sont effacés pour de bon.</p>
      <ul class="lignes">${jetes.map(f => `<li class="ligne"><div class="corps"><b>${ech(f.nom)}</b>
        <span class="infos"><span>${taille(f.taille)}</span><span>Supprimé par ${ech(f.corbeille.par)}, ${quand(f.corbeille.le)}</span></span></div>
        <p class="actions"><button class="lien" data-remettre="${ech(f.id)}">Remettre</button><button class="lien" data-prendre="${ech(f.id)}">Télécharger</button><button class="lien danger" data-effacer="${ech(f.id)}">Supprimer pour de bon</button></p></li>`).join('')}</ul></details>` : '';
  z.innerHTML = (l.length ? `<ul class="lignes">${l.map(f => `<li class="ligne"><button class="corps" data-voir="${ech(f.id)}"><b>${ech(f.nom)}</b>
      <span class="infos"><span>${taille(f.taille)}</span><span>${f.avant ? 'Version de' : 'Envoyé par'} ${ech(f.par)}, ${quand(f.le)}</span>${etiquetteCrea(f.crea)}${nomReunion(f.reunion) ? `<span class="etiquette-crea">Réunion : ${ech(nomReunion(f.reunion))}</span>` : ''}</span></button>
      ${notesDe(f).map(n => `<p class="note"><span class="note-t">${ech(n.par || 'Note')} :</span> ${avecLiens(n.texte)}</p>`).join('')}
      <p class="actions">${genreVue(f) ? `<button class="lien" data-voir="${ech(f.id)}">Visionner</button>` : ''}<button class="lien" data-prendre="${ech(f.id)}">Télécharger</button><button class="lien" data-ranger="${ech(f.id)}">Ranger</button><button class="lien" data-remplacer="${ech(f.id)}">Remplacer</button>${f.avant ? `<button class="lien" data-avant="${ech(f.id)}">Remettre la version d’avant</button>` : ''}<button class="lien" data-renommer="${ech(f.id)}">Renommer</button><button class="lien" data-note="${ech(f.id)}">${notesDe(f).length ? `Notes (${notesDe(f).length})` : 'Ajouter une note'}</button><button class="lien danger" data-oter="${ech(f.id)}">Supprimer</button></p></li>`).join('')}</ul>
      ${place}`
    : `<p class="vide">Aucun fichier pour le moment. Ceux que vous envoyez sont visibles par toute l’équipe.</p>${jetes.length ? place : ''}`) + corbeille;
  const trouve = id => tout.find(f => f.id === id);
  const cb = $('#corbeille'); if (cb) cb.ontoggle = () => { etat.corbeilleOuverte = cb.open; };
  z.querySelectorAll('[data-prendre]').forEach(b => { b.onclick = () => prendre(trouve(b.dataset.prendre)); });
  z.querySelectorAll('[data-voir]').forEach(b => { b.onclick = () => voirOuPrendre(trouve(b.dataset.voir)); });
  z.querySelectorAll('[data-ranger]').forEach(b => { b.onclick = () => { const f = trouve(b.dataset.ranger);
    rangerDans(f.nom, f.crea, f.reunion || '', (crea, reunion) => enregistre(B.modifie('fichiers', f.id, { crea, reunion }), 'Rangé.')); }; });
  z.querySelectorAll('[data-remplacer]').forEach(b => { b.onclick = () => {
    const c = $('#choixR'), id = b.dataset.remplacer;
    c.onchange = () => { const g = c.files[0], f = D('fichiers').find(x => x.id === id); c.value = ''; if (g && f) remplacer(f, g); };
    c.click();
  }; });
  z.querySelectorAll('[data-avant]').forEach(b => { b.onclick = () => {
    const f = trouve(b.dataset.avant), a = f.avant;
    if (confirm(`Remettre la version de ${a.par}, ${quand(a.le)} ? La version actuelle sera gardée à sa place.`)) enregistre(B.modifie('fichiers', f.id, Object.assign({}, a, { nom: extension(a.nom).toLowerCase() === extension(f.nom).toLowerCase() ? f.nom : a.nom, avant: version(f) })), 'Version d’avant remise.');
  }; });
  z.querySelectorAll('[data-renommer]').forEach(b => { b.onclick = () => {
    const f = trouve(b.dataset.renommer), n = (prompt('Nouveau nom du fichier', f.nom) || '').trim(), e = extension(f.nom);
    if (n && n !== f.nom) enregistre(B.modifie('fichiers', f.id, { nom: n.toLowerCase().endsWith(e.toLowerCase()) ? n : n + e }), 'Fichier renommé.');
  }; });
  z.querySelectorAll('[data-note]').forEach(b => { b.onclick = () => voir(trouve(b.dataset.note), true); });
  z.querySelectorAll('[data-oter]').forEach(b => { b.onclick = () => {
    const f = trouve(b.dataset.oter), jete = c => B.modifie('fichiers', f.id, { corbeille: c });
    enregistre(jete({ par: monNom(), le: Date.now() }));
    if (navigator.onLine) dire('Fichier mis à la corbeille.', 'Annuler', () => enregistre(jete(null), 'Fichier remis.'));
  }; });
  z.querySelectorAll('[data-remettre]').forEach(b => { b.onclick = () => enregistre(B.modifie('fichiers', b.dataset.remettre, { corbeille: null }), 'Fichier remis.'); });
  z.querySelectorAll('[data-effacer]').forEach(b => { b.onclick = () => {
    const f = trouve(b.dataset.effacer);
    if (confirm(`Supprimer « ${f.nom} » pour de bon ? On ne pourra plus le récupérer.`)) enregistre(B.supprimeFichier(f), 'Fichier supprimé pour de bon.');
  }; });
}
/* Voir un fichier dans l'appli, sans le télécharger : PDF, images et textes. Les autres (Word, Excel…) se téléchargent. */
// Les PDF sont dessinés par pdf.js (lib/pdfjs-…), chargé seulement à ce moment-là : il marche aussi sur iPhone et Android.
const PDFJS = 'lib/pdfjs-4.10.38/';
function genreVue(f) {
  const t = String(f.type || '').toLowerCase(), e = String(f.nom || '').split('.').pop().toLowerCase();
  if (t === 'application/pdf' || e === 'pdf') return 'pdf';
  if (/^image\/(png|jpeg|gif|webp|bmp|avif)$/.test(t) || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'avif'].includes(e)) return 'image';
  if (/^text\/(plain|csv|markdown)$/.test(t) || ['txt', 'csv', 'md'].includes(e)) return 'texte';
  return '';
}
const voirOuPrendre = f => genreVue(f) ? voir(f) : prendre(f);
// Les notes d'un fichier : chacun ajoute les siennes (n_<id> = { texte, par, cle, le, modifLe }), et ne modifie ou ne supprime que les siennes.
// L'ancienne note unique (note) s'affiche comme une note de plus, que tout le monde peut encore modifier, comme avant.
const notesDe = f => Object.keys(f).filter(k => k.startsWith('n_') && f[k] && f[k].texte).map(k => Object.assign({}, f[k], { k }))
  .concat(String(f.note || '').trim() ? [{ k: 'note', texte: f.note, par: f.notePar || '', le: f.noteLe || 0, ancienne: true }] : [])
  .sort((a, b) => (a.le || 0) - (b.le || 0));
const aMoi = n => n.ancienne || n.cle === cleAvis(etat.qui.mail);
const enteteNote = n => `<span class="qui">${ech(n.par || 'Note')}</span>${n.le ? ', ' + new Date(n.le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : ''}${n.modifLe ? ' (modifiée)' : ''}`;
function ecrisNote(f, n, texte) {
  const maintenant = Date.now();
  if (n && n.ancienne) return B.modifie('fichiers', f.id, { note: texte, notePar: monNom(), noteLe: maintenant });
  if (n) { const v = Object.assign({}, n); delete v.k; return B.modifie('fichiers', f.id, { [n.k]: texte ? Object.assign(v, { texte, modifLe: maintenant }) : null }); }
  return B.modifie('fichiers', f.id, { ['n_' + maintenant.toString(36) + Math.random().toString(36).slice(2, 6)]: { texte, par: monNom(), cle: cleAvis(etat.qui.mail), le: maintenant } });
}
// La fenêtre d'un fichier : on le visionne (PDF, image, texte) et on lit ou écrit les notes sans le quitter.
// Un fichier qui ne s'affiche pas (Word, Excel…) s'ouvre ici pour ses notes seulement.
async function voir(f, versNotes) {
  const g = genreVue(f), id = f.id, actuel = () => D('fichiers').find(x => x.id === id) || f;
  fiche.innerHTML = `<form method="dialog" id="fVoir"><div class="fiche-tete"><h2>${ech(f.nom)}</h2><button type="button" class="lien" id="fermer">Fermer</button></div>
    <div class="fiche-corps" id="vue">${g ? '<p class="attente">Chargement…</p>' : '<p class="petit">Ce type de fichier ne s’affiche pas dans l’appli. Téléchargez-le pour l’ouvrir.</p>'}</div>
    <div class="vue-note" id="vueNote"><h3>Notes</h3><ul class="notes" id="notesListe"></ul>
      <label>Ajouter une note<textarea id="noteTexte" rows="2" maxlength="2000" placeholder="Ce que vous en retenez, une question…"></textarea></label>
      <p class="note-actions"><span class="petit" id="noteEtat" aria-live="polite"></span><button type="button" class="bouton-clair" id="noteAjout">Ajouter la note</button></p></div>
    <div class="fiche-pied"><button type="button" class="lien" id="noteBouton"${g ? '' : ' hidden'}></button><button type="button" class="plein" id="vuePrendre">Télécharger</button></div></form>`;
  const urls = [], vue = { fini: false }, ta = $('#noteTexte'), etatN = $('#noteEtat'), zoneN = $('#vueNote'), boutonN = $('#noteBouton'), liste = $('#notesListe');
  const suivre = (promesse, ok) => {
    etatN.textContent = navigator.onLine ? 'Enregistrement…' : 'Pas de réseau : ça partira au retour de la connexion.';
    promesse.then(() => { etatN.textContent = ok; }, e => { etatN.textContent = messageErreur(e); dire(messageErreur(e)); });
  };
  const nomBouton = () => { const n = notesDe(actuel()).length; boutonN.textContent = zoneN.hidden ? (n ? `Notes (${n})` : 'Ajouter une note') : 'Cacher les notes'; };
  const dessiner = () => {
    if (vue.fini || liste.querySelector('textarea')) return;   // une note en cours de modification n'est pas effacée
    const l = notesDe(actuel());
    liste.innerHTML = l.length ? l.map(n => `<li data-n="${ech(n.k)}"><p class="note-tete">${enteteNote(n)}</p><p class="note-texte">${avecLiens(n.texte)}</p>
      ${aMoi(n) ? `<p class="actions"><button type="button" class="lien" data-modnote="${ech(n.k)}">Modifier</button><button type="button" class="lien danger" data-supnote="${ech(n.k)}">Supprimer</button></p>` : ''}</li>`).join('')
      : '<li class="petit">Pas encore de note.</li>';
    nomBouton();
    liste.querySelectorAll('[data-supnote]').forEach(b => { b.onclick = () => {
      const n = notesDe(actuel()).find(x => x.k === b.dataset.supnote);
      if (n && confirm('Supprimer cette note ?')) suivre(ecrisNote(actuel(), n, ''), 'Note supprimée.');
    }; });
    liste.querySelectorAll('[data-modnote]').forEach(b => { b.onclick = () => {
      const n = notesDe(actuel()).find(x => x.k === b.dataset.modnote), li = b.closest('li'); if (!n) return;
      li.innerHTML = `<p class="note-tete">${enteteNote(n)}</p><textarea rows="3" maxlength="2000" aria-label="Modifier la note"></textarea>
        <p class="actions"><button type="button" class="lien" data-garde>Enregistrer</button><button type="button" class="lien" data-annule>Annuler</button></p>`;
      const t = $('textarea', li); t.value = n.texte; t.focus();
      $('[data-annule]', li).onclick = () => { li.innerHTML = ''; dessiner(); };
      $('[data-garde]', li).onclick = () => { const v = t.value.trim(); if (!v) return t.focus(); li.innerHTML = ''; if (v !== n.texte.trim()) suivre(ecrisNote(actuel(), n, v), 'Note modifiée.'); dessiner(); };
    }; });
  };
  const ajouter = () => { const v = ta.value.trim(); if (!v) return; ta.value = ''; suivre(ecrisNote(actuel(), null, v), 'Note ajoutée.'); };
  $('#noteAjout').onclick = () => { if (!ta.value.trim()) return ta.focus(); ajouter(); };
  boutonN.onclick = () => { zoneN.hidden = !zoneN.hidden; nomBouton(); if (!zoneN.hidden) ta.focus(); };
  zoneN.hidden = g && !versNotes && !notesDe(f).length;
  etat.vueNotes = dessiner; dessiner();
  // Une note tapée mais pas encore ajoutée n'est pas perdue à la fermeture.
  const fin = () => { ajouter(); vue.fini = true; etat.vueNotes = null; urls.forEach(u => URL.revokeObjectURL(u)); if (vue.doc) vue.doc.destroy(); };
  fiche.addEventListener('close', fin, { once: true });
  $('#fermer').onclick = () => fiche.close(); fiche.oncancel = null;
  $('#vuePrendre').onclick = () => prendre(actuel());
  if (g) { fiche.classList.add('large'); fiche.addEventListener('close', () => fiche.classList.remove('large'), { once: true }); }
  fiche.showModal();
  if (versNotes) ta.focus();
  if (!g) return;
  const z = $('#vue');
  try {
    const blob = await B.lisFichier(f, p => { if (!vue.fini && f.morceaux > 1) $('.attente', z).textContent = `Chargement… ${Math.round(p * 100)} %`; });
    if (vue.fini) return;
    if (g === 'image') { urls.push(URL.createObjectURL(blob)); z.innerHTML = `<img class="vue-page" src="${urls[0]}" alt="${ech(f.nom)}">`; }
    else if (g === 'texte') { z.innerHTML = '<pre class="vue-texte"></pre>'; $('pre', z).textContent = await blob.text(); }
    else await pagesPdf(blob, z, vue, urls);
  } catch (e) {
    if (!vue.fini) z.innerHTML = `<p class="erreur">Ce fichier ne peut pas s’afficher ici${e && e.name === 'InvalidPDFException' ? ' : il est peut-être abîmé' : ''}. Téléchargez-le pour l’ouvrir.</p>`;
  }
}
// Chaque page est dessinée puis gardée en image : la mémoire du téléphone ne garde pas toutes les pages dessinées.
async function pagesPdf(blob, z, vue, urls) {
  const pdfjs = await import('./' + PDFJS + 'pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
  const doc = vue.doc = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise;
  if (vue.fini) return;
  z.innerHTML = `<p class="petit">${pluriel(doc.numPages, 'page', 'pages')}</p>`;
  const toile = document.createElement('canvas'), largeur = Math.max(280, z.clientWidth - 36), dpr = Math.min(window.devicePixelRatio || 1, 2);
  for (let i = 1; i <= doc.numPages && !vue.fini; i++) {
    const page = await doc.getPage(i), v = page.getViewport({ scale: largeur / page.getViewport({ scale: 1 }).width * dpr });
    toile.width = Math.floor(v.width); toile.height = Math.floor(v.height);
    await page.render({ canvasContext: toile.getContext('2d'), viewport: v }).promise;
    const image = await new Promise(ok => toile.toBlob(ok, 'image/png'));
    if (vue.fini) return;
    urls.push(URL.createObjectURL(image));
    z.insertAdjacentHTML('beforeend', `<img class="vue-page" src="${urls[urls.length - 1]}" alt="Page ${i}">`);
    page.cleanup();
  }
  toile.width = toile.height = 0;
}
async function prendre(f) {
  dire('Téléchargement…');
  try {
    const blob = await B.lisFichier(f, () => {});
    pris[f.id] = f.le; remettre(blob, f.nom);
  } catch (e) { dire(messageErreur(e)); }
}
// Sur iPhone, le téléchargement direct marche mal dans une appli posée sur l'écran d'accueil : on passe par « Partager ».
function remettre(blob, nom) {
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (iphone && navigator.canShare) {
    const f = new File([blob], nom, { type: blob.type });
    if (navigator.canShare({ files: [f] })) return dire('Le fichier est prêt.', 'Ouvrir ou enregistrer', () => navigator.share({ files: [f] }).catch(() => {}));
  }
  const a = document.createElement('a'), u = URL.createObjectURL(blob);
  a.href = u; a.download = nom; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  dire('Fichier téléchargé.');
}

/* ---------- Équipe et compte ---------- */
const adresseAppli = () => location.href.split('#')[0].split('?')[0];
function pageEquipe() {
  const chef = etat.moi.role === 'createur', l = D('membres');
  $('#page').innerHTML = `
    <div class="titre"><h2>Équipe</h2></div>
    <ul class="lignes">${l.map(m => `<li class="ligne"><div class="corps"><b>${ech(m.nom || 'Prénom à ajouter')}</b><span class="infos"><span>${ech(m.id)}</span><span>${m.role === 'createur' ? 'Créateur' : 'Éditeur'}</span></span></div>
      ${chef && m.role !== 'createur' ? `<p class="actions"><button class="lien" data-message="${ech(m.id)}">Envoyer l’invitation</button><button class="lien danger" data-retirer="${ech(m.id)}">Retirer de l’équipe</button></p>` : ''}</li>`).join('')}</ul>
    ${chef ? `<section><h2>Inviter quelqu’un</h2>
      <form id="fInvite"><label>Prénom<input name="nom" required maxlength="30"></label><label>Adresse mail<input name="mail" type="email" required></label>
      <button class="plein">Inviter comme éditeur</button></form>
      <p class="petit">Un éditeur peut tout lire, ajouter, modifier et supprimer. Il crée son compte avec cette adresse mail.</p></section>` : ''}
    ${chef ? `<section><h2>Copie de secours</h2>
      <p>Une copie de tous les onglets, que vous seul voyez ici. Les fichiers envoyés ne sont pas dedans.</p>
      <p class="actions"><button class="lien" id="copie">Télécharger la copie</button><label class="lien">Importer une copie<input type="file" id="import" accept=".json,application/json" hidden></label></p>
      <h3 class="sous-titre">Copie automatique</h3><div id="auto"></div></section>` : ''}
    <section><h2>Installer l’appli</h2><p>${installee() ? 'L’appli est installée sur cet appareil.' : 'Pour avoir une icône sur votre ordinateur ou votre téléphone, comme une vraie appli.'}</p>
      <p class="actions"><button class="lien" data-tuto>Voir comment faire</button></p></section>
    <section><h2>Mon compte</h2><p>Connecté avec ${ech(etat.qui.mail)}.</p><p class="actions"><button class="lien" id="sortir">Me déconnecter</button></p></section>`;
  if ($('#copie')) { $('#copie').onclick = sauvegarder; dessinerAuto(); }
  brancherTuto($('#page'));
  $('#sortir').onclick = () => { history.replaceState(null, '', location.pathname); B.deconnexion(); };
  const im = $('#import'); if (im) im.onchange = () => importer(im.files[0]);
  const f = $('#fInvite');
  if (f) f.onsubmit = ev => {
    ev.preventDefault();
    const m = f.mail.value.trim().toLowerCase(), nom = f.nom.value.trim();
    if (l.some(x => x.id === m)) return dire('Cette adresse est déjà dans l’équipe.');
    enregistre(B.ecris('membres', m, { nom, role: 'editeur', le: Date.now() }).then(() => invitation(m, nom)));
  };
  document.querySelectorAll('[data-message]').forEach(b => { b.onclick = () => invitation(b.dataset.message, (l.find(x => x.id === b.dataset.message) || {}).nom); });
  document.querySelectorAll('[data-retirer]').forEach(b => { b.onclick = () => {
    if (confirm(`Retirer ${b.dataset.retirer} de l’équipe ? Cette personne ne verra plus rien. Ce qu’elle a noté reste.`)) enregistre(B.supprime('membres', b.dataset.retirer), 'Personne retirée.');
  }; });
}
function invitation(m, nom) {
  const texte = `Bonjour ${nom || ''},\n\nVoici l'appli où on suit notre projet à trois : ${adresseAppli()}\n\nPour entrer :\n1. Ouvre le lien et choisis « Créer mon compte », avec cette adresse mail : ${m}\n2. Ouvre le mail de confirmation que tu reçois (regarde aussi dans les indésirables).\n3. Reviens sur l'appli et appuie sur « C'est fait, continuer ».\n\n${monNom()}`.replace('Bonjour ,', 'Bonjour,').replace(' à trois', '');
  fiche.innerHTML = `<form method="dialog"><div class="fiche-tete"><h2>${ech(nom || m)} a maintenant accès</h2><button class="lien">Fermer</button></div>
    <div class="fiche-corps"><p>Envoyez-lui ce message pour lui donner le lien :</p><textarea id="texte" rows="12" readonly>${ech(texte)}</textarea></div>
    <div class="fiche-pied"><button type="button" class="lien" id="copier">Copier le texte</button><a class="bouton plein" href="mailto:${encodeURIComponent(m)}?subject=${encodeURIComponent('Notre appli de suivi du projet')}&body=${encodeURIComponent(texte)}">Ouvrir dans mes mails</a></div></form>`;
  fiche.oncancel = null;
  $('#copier').onclick = () => navigator.clipboard.writeText(texte).then(() => dire('Texte copié.'), () => { $('#texte').select(); dire('Sélectionnez le texte pour le copier.'); });
  fiche.showModal();
}

/* ---------- Copie de secours ---------- */
const A_COPIER = Object.keys(ONGLETS).concat(['reglages']);
function contenuCopie() {
  const onglets = {};
  A_COPIER.forEach(c => { onglets[c] = D(c); });
  return JSON.stringify({ appli: 'suivi-projet', version: 1, le: new Date().toISOString(), onglets }, null, 1);
}
function sauvegarder() {
  remettre(new Blob([contenuCopie()], { type: 'application/json' }), `suivi-projet-${aujourdhui()}.json`);
}

/* Copie automatique, pour le créateur, sur un ordinateur avec Chrome ou Edge : quand l'appli s'ouvre,
   elle écrit la copie dans un dossier choisi une fois. Le navigateur se souvient du dossier, sur cet ordinateur seulement. */
const NOM_COPIE = 'copie-suivi.json', NOM_AVANT = 'copie-suivi-avant.json';
const FREQUENCES = { ouverture: 'À chaque ouverture de l’appli', jour: 'Une fois par jour', semaine: 'Une fois par semaine' };
const copieAutoPossible = () => 'showDirectoryPicker' in window && 'indexedDB' in window;
function rangement(mode, f) {
  return new Promise((ok, ko) => {
    const r = indexedDB.open('suivi-projet', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('dossiers');
    r.onerror = () => ko(r.error);
    r.onsuccess = () => {
      const t = r.result.transaction('dossiers', mode), q = f(t.objectStore('dossiers'));
      t.oncomplete = () => { r.result.close(); ok(q.result); }; t.onerror = () => ko(t.error);
    };
  });
}
const dossierLu = () => rangement('readonly', s => s.get(etat.qui.mail)).catch(() => null);
const dossierGarde = d => rangement('readwrite', s => d ? s.put(d, etat.qui.mail) : s.delete(etat.qui.mail));
function reglageAuto(v) {
  const k = 'copie_' + etat.qui.mail;
  if (v !== undefined) return retenir(k, JSON.stringify(v));
  try { return JSON.parse(retenir(k)) || {}; } catch (e) { return {}; }
}
async function ecrisFichierLocal(dossier, nom, texte) {
  const w = await (await dossier.getFileHandle(nom, { create: true })).createWritable();
  await w.write(texte); await w.close();
}
async function ecrisCopie(dossier) {
  // La copie d'un jour précédent est gardée à part : si la nouvelle est mauvaise, il reste celle-là.
  try {
    const ancienne = await (await dossier.getFileHandle(NOM_COPIE)).getFile();
    if (jourISO(new Date(ancienne.lastModified)) !== aujourdhui()) await ecrisFichierLocal(dossier, NOM_AVANT, await ancienne.text());
  } catch (e) { if (e.name !== 'NotFoundError') throw e; }
  await ecrisFichierLocal(dossier, NOM_COPIE, contenuCopie());
  reglageAuto(Object.assign(reglageAuto(), { derniere: Date.now() }));
  etat.copie = { faite: true };
}
function copieDue() {
  const r = reglageAuto();
  if (!r.frequence) return false;
  if (!r.derniere || r.frequence === 'ouverture') return true;
  if (r.frequence === 'jour') return jourISO(new Date(r.derniere)) !== aujourdhui();
  return Date.now() - r.derniere > 6.5 * 864e5;
}
// Appelée à chaque arrivée de données : n'agit qu'une fois par ouverture, quand tous les onglets sont chargés.
async function copieAuto() {
  if (!etat.moi || etat.moi.role !== 'createur' || !copieAutoPossible() || etat.copie.essayee || !A_COPIER.every(c => etat.charge[c])) return;
  etat.copie.essayee = true;
  if (!copieDue() || !A_COPIER.some(c => D(c).length)) return;
  try {
    const d = await dossierLu();
    if (!d) return;
    if (await d.queryPermission({ mode: 'readwrite' }) !== 'granted') { etat.copie.attente = { nom: d.name || 'choisi' }; if (etat.onglet === 'accueil') pageAccueil(); return; }
    await ecrisCopie(d); dire(`Copie de secours enregistrée dans « ${d.name || 'choisi'} ».`);
  } catch (e) { dire('Copie de secours automatique impossible : ' + messageErreur(e)); }
  if (etat.onglet === 'equipe') dessinerAuto();
}
// Après un clic : le navigateur peut alors demander l'accord pour écrire dans le dossier.
async function copieAvecAccord() {
  try {
    const d = await dossierLu();
    if (!d) return dire('Aucun dossier choisi. Allez dans Équipe et compte.');
    if (await d.requestPermission({ mode: 'readwrite' }) !== 'granted') return dire('Sans votre accord, la copie ne peut pas être enregistrée.');
    await ecrisCopie(d); dire(`Copie de secours enregistrée dans « ${d.name || 'choisi'} ».`);
  } catch (e) { dire('Copie impossible : ' + messageErreur(e)); }
  if (etat.onglet === 'accueil') pageAccueil(); else if (etat.onglet === 'equipe') dessinerAuto();
}
async function dessinerAuto() {
  const z = $('#auto'); if (!z) return;
  if (!copieAutoPossible()) { z.innerHTML = '<p class="petit">Elle marche sur ordinateur, avec Chrome ou Edge. Sur cet appareil, utilisez « Télécharger la copie ».</p>'; return; }
  const d = await dossierLu(), r = reglageAuto();
  // La page a pu être redessinée pendant l'attente : ce bloc n'est alors plus affiché.
  if (!z.isConnected) return;
  z.innerHTML = !d ? `<p>Quand vous ouvrez l’appli sur cet ordinateur, elle enregistre la copie toute seule dans un dossier de votre choix.</p>
      <p class="actions"><button class="plein" id="choisirDossier">Choisir le dossier</button></p>`
    : `<p>Dossier : <b>${ech(d.name || 'choisi')}</b>. Dernière copie : ${r.derniere ? quand(r.derniere) : 'pas encore faite'}.</p>
      <label>Quand faire la copie<select id="frequence">${Object.entries(FREQUENCES).map(([k, v]) => `<option value="${k}"${k === r.frequence ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
      <p class="actions"><button class="lien" id="copieMaintenant">Faire la copie maintenant</button><button class="lien" id="choisirDossier">Changer de dossier</button><button class="lien danger" id="arreterAuto">Arrêter la copie automatique</button></p>
      <p class="petit">Le fichier « ${NOM_COPIE} » est remplacé à chaque copie. Celui d’un jour précédent est gardé sous le nom « ${NOM_AVANT} ». La copie se fait seulement quand l’appli est ouverte sur cet ordinateur.</p>`;
  $('#choisirDossier').onclick = async () => {
    try {
      const n = await showDirectoryPicker({ id: 'copie-suivi', mode: 'readwrite' });
      await dossierGarde(n);
      if (!reglageAuto().frequence) reglageAuto({ frequence: 'jour' });
      await ecrisCopie(n); dire(`Copie de secours enregistrée dans « ${n.name || 'choisi'} ».`);
    } catch (e) { if (e.name !== 'AbortError') dire('Ce dossier ne peut pas être utilisé : ' + messageErreur(e)); }
    dessinerAuto();
  };
  if (!d) return;
  $('#frequence').onchange = ev => { reglageAuto(Object.assign(reglageAuto(), { frequence: ev.target.value })); dire('Réglage enregistré.'); };
  $('#copieMaintenant').onclick = copieAvecAccord;
  $('#arreterAuto').onclick = async () => { await dossierGarde(null); reglageAuto({}); dire('Copie automatique arrêtée.'); dessinerAuto(); };
}
// Un fichier de rangement ({appli, rangement: [{coll, id, crea}]}) ne change que l'étape de la création des lignes qui existent.
// Pas de signature : ranger n'est pas modifier, et 40 lignes n'ont pas à remplir « Ce qui a changé ».
// Lignes possibles : demarches, questions, bibliotheque, brouillons, fichiers (avec « reunion » en plus), outils (bmc, soncase, site, creneaux, tableau-…).
async function rangerDepuis(l) {
  const bonnes = x => typeof x.crea === 'string' && creaDe(x.crea).join(' ') === x.crea.trim().split(/\s+/).filter(Boolean).join(' ');
  const ok = l.filter(x => bonnes(x) && (x.coll === 'outils' ? outilsPresents().some(t => t.id === x.id)
    : ['demarches', 'questions', 'bibliotheque', 'brouillons', 'fichiers'].includes(x.coll) && D(x.coll).some(y => y.id === x.id)));
  if (!ok.length) throw new Error('Rien à ranger dans ce fichier : les lignes n’existent pas dans l’appli.');
  if (!confirm(`${pluriel(ok.length, 'élément va être rangé', 'éléments vont être rangés')} dans les étapes de la création. Rien d’autre ne change. Continuer ?`)) return;
  const lignes = ok.filter(x => x.coll !== 'outils').map(x => ({ coll: x.coll, id: x.id, champs: Object.assign({ crea: creaDe(x.crea).join(' ') },
    x.coll === 'fichiers' && typeof x.reunion === 'string' && (!x.reunion || reunions().some(r => r.id === x.reunion)) ? { reunion: x.reunion } : {}) }));
  const outils = ok.filter(x => x.coll === 'outils');
  if (lignes.length) await B.modifieTout(lignes);
  if (outils.length) await garde('outils', Object.fromEntries(outils.map(x => ['e_' + x.id, creaDe(x.crea).join(' ')])), 'outils');
  dire(`Rangement terminé : ${pluriel(ok.length, 'élément rangé', 'éléments rangés')}.`);
}
async function importer(f) {
  if (!f) return;
  try {
    let j; try { j = JSON.parse(await f.text()); } catch (e) { throw new Error('Ce fichier n’est pas une copie du suivi.'); }
    if (j.appli === 'suivi-projet' && Array.isArray(j.rangement)) return await rangerDepuis(j.rangement);
    if (j.appli !== 'suivi-projet' || !j.onglets) throw new Error('Ce fichier n’est pas une copie du suivi.');
    const l = [];
    A_COPIER.forEach(c => (j.onglets[c] || []).forEach(x => { const d = Object.assign({}, x); delete d.id; l.push({ coll: c, id: x.id, donnees: d }); }));
    if (D('demarches').length && !confirm('Les lignes de la copie vont remplacer les mêmes lignes de l’appli. Les lignes ajoutées depuis restent. Continuer ?')) return;
    dire('Import en cours…');
    await B.ecrisTout(l);
    dire(`Import terminé : ${l.filter(x => x.coll !== 'reglages').length} lignes.`);
  } catch (e) { dire(messageErreur(e)); }
}

/* ---------- Départ ---------- */
if (!B) {
  cadreEntree('<h2>L’appli n’est pas encore reliée</h2><p>Il reste à créer le projet Firebase et à remplir le fichier config.js. Les étapes sont dans le fichier README du dépôt.</p>');
} else {
  B.surConnexion(u => {
    etat.qui = u;
    if (!u) return ecranConnexion();
    if (!u.confirme) return ecranConfirmation();
    entrer();
  });
}
})();
