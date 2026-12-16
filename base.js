/* Lien avec Firebase : comptes, données partagées, fichiers.
   app.js n'appelle que les fonctions de window.BASE. */
(function () {
  'use strict';
  if (!window.CONFIG_FIREBASE) { window.BASE = null; return; }

  firebase.initializeApp(window.CONFIG_FIREBASE);
  const auth = firebase.auth(), db = firebase.firestore();
  auth.languageCode = 'fr';
  const MORCEAU = 900 * 1024;           // un document Firestore ne dépasse pas 1 Mo
  const mail = () => auth.currentUser.email.toLowerCase();

  window.BASE = {
    tailleMax: 10 * 1024 * 1024,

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

    ecoute(coll, f, erreur) {
      return db.collection(coll).onSnapshot(
        s => f(s.docs.map(d => Object.assign({}, d.data(), { id: d.id }))), erreur);
    },
    nouvelId: coll => db.collection(coll).doc().id,
    ecris: (coll, id, donnees) => db.collection(coll).doc(id).set(donnees),
    modifie: (coll, id, champs) => db.collection(coll).doc(id).update(champs),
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
    async envoieFichier(fichier, fiche, avance) {
      const ref = db.collection('fichiers').doc();
      const octets = new Uint8Array(await fichier.arrayBuffer());
      const n = Math.max(1, Math.ceil(octets.length / MORCEAU));
      let i = 0;
      try {
        for (; i < n; i++) {
          const bout = octets.slice(i * MORCEAU, (i + 1) * MORCEAU);
          await ref.collection('morceaux').doc(String(i)).set({ d: firebase.firestore.Blob.fromUint8Array(bout) });
          avance((i + 1) / n);
        }
        await ref.set(Object.assign({}, fiche, { morceaux: n }));
      } catch (e) {
        for (let k = 0; k <= Math.min(i, n - 1); k++) ref.collection('morceaux').doc(String(k)).delete().catch(() => {});
        throw e;
      }
    },
    async lisFichier(f, avance) {
      const bouts = [];
      for (let i = 0; i < f.morceaux; i++) {
        const d = await db.collection('fichiers').doc(f.id).collection('morceaux').doc(String(i)).get();
        if (!d.exists) throw new Error('Ce fichier est incomplet. Demandez à la personne de le renvoyer.');
        bouts.push(d.data().d.toUint8Array());
        avance((i + 1) / f.morceaux);
      }
      return new Blob(bouts, { type: f.type || 'application/octet-stream' });
    },
    async supprimeFichier(f) {
      const lot = db.batch(), ref = db.collection('fichiers').doc(f.id);
      for (let i = 0; i < f.morceaux; i++) lot.delete(ref.collection('morceaux').doc(String(i)));
      lot.delete(ref);
      await lot.commit();
    }
  };
})();
