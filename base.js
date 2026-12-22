/* Lien avec Firebase : comptes, données partagées, fichiers.
   app.js n'appelle que les fonctions de window.BASE. */
(function () {
  'use strict';
  if (!window.CONFIG_FIREBASE) { window.BASE = null; return; }

  firebase.initializeApp(window.CONFIG_FIREBASE);
  const auth = firebase.auth(), db = firebase.firestore();
  auth.languageCode = 'fr';
  if (window.EMULATEUR) { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8080); }   // essais seulement
  // Ce qui est changé sans réseau est gardé sur l'appareil, même si l'appli est fermée, et part au retour du réseau.
  // Si le navigateur refuse (navigation privée…), l'appli marche comme avant : il faut alors la laisser ouverte.
  let garde = false;
  db.enablePersistence({ synchronizeTabs: true }).then(() => { garde = true; }, () => {});
  const MORCEAU = 900 * 1024;           // un document Firestore ne dépasse pas 1 Mo
  const mail = () => auth.currentUser.email.toLowerCase();

  const morceaux = id => db.collection('fichiers').doc(id).collection('morceaux');
  const oteMorceaux = (lot, id, n) => { for (let i = 0; i < n; i++) lot.delete(morceaux(id).doc(String(i))); };
  // Envoie les morceaux, puis appelle fin(nombre). Si quelque chose échoue, les morceaux déjà envoyés sont retirés.
  async function range(id, fichier, avance, fin) {
    const octets = new Uint8Array(await fichier.arrayBuffer());
    const n = Math.max(1, Math.ceil(octets.length / MORCEAU));
    let i = 0;
    try {
      for (; i < n; i++) {
        const bout = octets.slice(i * MORCEAU, (i + 1) * MORCEAU);
        await morceaux(id).doc(String(i)).set({ d: firebase.firestore.Blob.fromUint8Array(bout) });
        avance((i + 1) / n);
      }
      await fin(n);
    } catch (e) {
      for (let k = 0; k <= Math.min(i, n - 1); k++) morceaux(id).doc(String(k)).delete().catch(() => {});
      throw e;
    }
  }

  window.BASE = {
    tailleMax: 10 * 1024 * 1024,
    gardeHorsLigne: () => garde,

    surConnexion(f) {
      auth.onAuthStateChanged(u => f(u ? { mail: u.email.toLowerCase(), confirme: u.emailVerified } : null));
    },
    connexion: (m, p) => auth.signInWithEmailAndPassword(m, p),
    async inscription(m, p) {
      const r = await auth.createUserWithEmailAndPassword(m, p);
      await r.user.sendEmailVerification();
    },
    motDePasseOublie: m => auth.sendPasswordResetEmail(m),
    renvoyerConfirmation: () => auth.currentUser.sendEmailVerification(),
    async verifierConfirmation() {
      await auth.currentUser.reload();
      if (auth.currentUser.emailVerified) await auth.currentUser.getIdToken(true);
      return auth.currentUser.emailVerified;
    },
    deconnexion: () => auth.signOut(),

    // Renvoie la fiche de la personne connectée, ou null si elle n'est pas invitée.
    async monAcces() {
      await auth.currentUser.getIdToken(true);
      const ref = db.collection('membres').doc(mail());
      const d = await ref.get();
      if (d.exists) return d.data();
      // Première ouverture : seul le créateur a le droit d'écrire ici (voir firestore.rules).
      const moi = { nom: '', role: 'createur', le: Date.now() };
      try { await ref.set(moi); return moi; }
      catch (e) { if (e.code === 'permission-denied') return null; throw e; }
    },

    // f(liste, { cache }) : cache = vrai si les données viennent de l'appareil et pas encore du serveur.
    // On est prévenu quand les données changent, et aussi quand elles passent de « appareil » à « serveur » (ou l'inverse).
    ecoute(coll, f, erreur) {
      let cache = null;
      return db.collection(coll).onSnapshot({ includeMetadataChanges: true }, s => {
        const c = s.metadata.fromCache;
        if (cache === null || c !== cache || s.docChanges().length) f(s.docs.map(d => Object.assign({}, d.data(), { id: d.id })), { cache: c });
        cache = c;
      }, erreur);
    },
    nouvelId: coll => db.collection(coll).doc().id,
    ecris: (coll, id, donnees) => db.collection(coll).doc(id).set(donnees),
    modifie: (coll, id, champs) => db.collection(coll).doc(id).update(champs),
    fusionne: (coll, id, champs) => db.collection(coll).doc(id).set(champs, { merge: true }),
    supprime: (coll, id) => db.collection(coll).doc(id).delete(),
    async ecrisTout(liste) {            // [{coll, id, donnees}]
      for (let i = 0; i < liste.length; i += 400) {
        const lot = db.batch();
        liste.slice(i, i + 400).forEach(x => lot.set(db.collection(x.coll).doc(x.id), x.donnees));
        await lot.commit();
      }
    },

    async modifieTout(liste) {          // [{coll, id, champs}]
      for (let i = 0; i < liste.length; i += 400) {
        const lot = db.batch();
        liste.slice(i, i + 400).forEach(x => lot.update(db.collection(x.coll).doc(x.id), x.champs));
        await lot.commit();
      }
    },

    // Un fichier est rangé en morceaux. Sa fiche est écrite en dernier :
    // un envoi coupé en route n'apparaît donc jamais dans la liste.
    envoieFichier(fichier, fiche, avance) {
      const ref = db.collection('fichiers').doc();
      return range(ref.id, fichier, avance, n => ref.set(Object.assign({}, fiche, { morceaux: n })));
    },
    // Nouvelle version d'un fichier : ses morceaux vont ailleurs (« source »), la version d'avant est gardée (« avant »).
    remplaceFichier(f, fichier, champs, avance) {
      const ref = db.collection('fichiers').doc(f.id), source = db.collection('fichiers').doc().id;
      return range(source, fichier, avance, async n => {
        const d = await ref.get();
        if (!d.exists || d.data().le !== f.le) throw new Error('Quelqu’un a changé ce fichier pendant votre envoi. Regardez sa version avant de recommencer.');
        const lot = db.batch();
        if (f.avant) oteMorceaux(lot, f.avant.source, f.avant.morceaux);
        lot.update(ref, Object.assign({}, champs, { source, morceaux: n }));
        await lot.commit();
      });
    },
    async lisFichier(f, avance) {
      const bouts = [];
      for (let i = 0; i < f.morceaux; i++) {
        const d = await morceaux(f.source || f.id).doc(String(i)).get();
        if (!d.exists) throw new Error('Ce fichier est incomplet. Demandez à la personne de le renvoyer.');
        bouts.push(d.data().d.toUint8Array());
        avance((i + 1) / f.morceaux);
      }
      return new Blob(bouts, { type: f.type || 'application/octet-stream' });
    },
    async supprimeFichier(f) {
      const lot = db.batch();
      oteMorceaux(lot, f.source || f.id, f.morceaux);
      if (f.avant) oteMorceaux(lot, f.avant.source, f.avant.morceaux);
      lot.delete(db.collection('fichiers').doc(f.id));
      await lot.commit();
    }
  };
})();
