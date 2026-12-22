/* Imitation de Firebase pour les tests : comptes, données et droits, dans localStorage.
   Les droits recopient firestore.rules à la main : ce test ne remplace pas un essai sur le vrai Firebase. */
(function () {
  const CREATEUR = 'alix@test.fr';
  const lis = () => JSON.parse(localStorage.faux || '{"comptes":{},"docs":{},"session":null}');
  const garde = e => { localStorage.faux = JSON.stringify(e); };
  const erreur = c => Object.assign(new Error(c), { code: c });
  const pause = () => new Promise(r => setTimeout(r, 1));
  class Octets { constructor(a) { this.a = a; } static fromUint8Array(a) { return new Octets(a); } toUint8Array() { return this.a; } }
  const code = d => JSON.stringify(d, (k, v) => v instanceof Octets ? { __o: btoa(Array.from(v.a, x => String.fromCharCode(x)).join('')) } : v);
  const decode = t => JSON.parse(t, (k, v) => v && v.__o ? new Octets(Uint8Array.from(atob(v.__o), x => x.charCodeAt(0))) : v);

  let ecoutesAuth = [], ecoutes = [];
  const utilisateur = () => {
    const e = lis(); if (!e.session) return null;
    const m = e.session, c = e.comptes[m];
    return { email: m, emailVerified: moi.verifie, sendEmailVerification: async () => { const x = lis(); x.comptes[m].mails = (x.comptes[m].mails || 0) + 1; garde(x); },
      reload: async () => { moi.verifie = lis().comptes[m].verifie; }, getIdToken: async () => { moi.jeton = moi.verifie; } };
  };
  const moi = { verifie: false, jeton: false };
  const ouvre = m => { const e = lis(); e.session = m; garde(e); moi.verifie = moi.jeton = m ? e.comptes[m].verifie : false; ecoutesAuth.forEach(f => f(utilisateur())); };
  const auth = { get currentUser() { return utilisateur(); },
    onAuthStateChanged(f) { ecoutesAuth.push(f); const s = lis().session; if (s) moi.verifie = moi.jeton = lis().comptes[s].verifie; setTimeout(() => f(utilisateur()), 0); },
    async createUserWithEmailAndPassword(m, p) { m = m.toLowerCase(); const e = lis(); if (e.comptes[m]) throw erreur('auth/email-already-in-use'); e.comptes[m] = { p, verifie: false }; garde(e); ouvre(m); return { user: utilisateur() }; },
    async signInWithEmailAndPassword(m, p) { m = m.toLowerCase(); const c = lis().comptes[m]; if (!c || c.p !== p) throw erreur('auth/invalid-credential'); ouvre(m); },
    async sendPasswordResetEmail() {}, async signOut() { ecoutes = []; ouvre(null); } };

  // action : get, list, create, update ou delete. nouveau : ce qui va être écrit ; ancien : ce qui était là.
  function droit(action, chemin, nouveau, ancien) {
    const m = lis().session, connecte = !!m && moi.jeton, createur = connecte && m === CREATEUR;
    const equipe = createur || (connecte && !!lis().docs['membres/' + m]);
    const [c, id, sous] = chemin.split('/'), lire = action === 'get' || action === 'list';
    const message = () => !!nouveau && nouveau.de === m && typeof nouveau.texte === 'string' && nouveau.texte.length <= 4000;
    const ecrire = () => action === 'create' ? message() : action === 'delete' && !!ancien && ancien.de === m;
    let ok = false;
    if (c === 'membres') ok = !lire ? createur : action === 'list' ? equipe : connecte && (m === id || equipe);
    else if (['demarches', 'rendezvous', 'questions', 'bibliotheque', 'brouillons', 'clients', 'reglages', 'fichiers'].includes(c)) ok = equipe;
    else if (c === 'discussion') ok = equipe && (lire || ecrire());
    else if (c === 'prives' && sous === 'messages') ok = equipe && (action === 'delete' ? ecrire() : id.split(',').includes(m) && (lire || ecrire()));
    else if (c === 'perso' && sous === 'notes') ok = equipe && id === m && (lire || action === 'delete' || (!!nouveau && typeof nouveau.texte === 'string' && nouveau.texte.length <= 20000));
    if (window.FAUX && FAUX.refuse && FAUX.refuse.includes(c)) ok = false;
    if (!ok) throw erreur('permission-denied');
  }
  const liste = c => Object.entries(lis().docs).filter(([k]) => k.startsWith(c + '/') && k.split('/').length === c.split('/').length + 1).map(([k, t]) => ({ id: k.split('/').pop(), data: () => decode(t) }));
  const cliche = c => ({ docs: liste(c), metadata: { fromCache: false }, docChanges: () => [1] });
  const previens = () => ecoutes.slice().forEach(e => { try { droit('list', e.c + '/x'); e.f(cliche(e.c)); } catch (x) { ecoutes = ecoutes.filter(y => y !== e); e.err(x); } });
  const ecrit = (k, t) => { const e = lis(); if (t === null) delete e.docs[k]; else { if (t.length * 0.75 > 1048576) throw erreur('invalid-argument'); e.docs[k] = t; } garde(e); };
  const doc = k => ({ id: k.split('/').pop(), chemin: k, collection: c => coll(k + '/' + c),
    async get() { await pause(); droit('get', k); const t = lis().docs[k]; return { exists: t !== undefined, data: () => decode(t) }; },
    async set(d, o) { await pause(); const t = lis().docs[k]; droit(t === undefined ? 'create' : 'update', k, d, t && decode(t)); ecrit(k, code(o && o.merge && t !== undefined ? Object.assign(decode(t), d) : d)); previens(); },
    async update(d) { await pause(); const t = lis().docs[k]; droit('update', k, d, t && decode(t)); if (t === undefined) throw erreur('not-found'); ecrit(k, code(Object.assign(decode(t), d))); previens(); },
    async delete() { await pause(); const t = lis().docs[k]; droit('delete', k, null, t && decode(t)); ecrit(k, null); previens(); } });
  const coll = c => ({ doc: id => doc(c + '/' + (id || 'a' + Math.random().toString(36).slice(2))),
    onSnapshot(a, b, d) { const [f, err] = typeof a === 'function' ? [a, b] : [b, d]; const e = { c, f, err }; ecoutes.push(e);
      // localStorage.fauxLent : d'abord les données de l'appareil (fromCache), celles du serveur 1,5 seconde après.
      if (localStorage.fauxLent) { setTimeout(() => f(Object.assign(cliche(c), { metadata: { fromCache: true } })), 0); setTimeout(() => { if (ecoutes.includes(e)) f(cliche(c)); }, 1500); return () => { ecoutes = ecoutes.filter(x => x !== e); }; }
      setTimeout(() => { try { droit('list', c + '/x'); f(cliche(c)); } catch (x) { err(x); } }, 0); return () => { ecoutes = ecoutes.filter(x => x !== e); }; } });
  const db = { collection: coll, enablePersistence: async () => {}, batch() { const l = []; return { set: (d, v) => l.push(() => d.set(v)), update: (d, v) => l.push(() => d.update(v)), delete: d => l.push(() => d.delete()), commit: async () => { for (const f of l) await f(); } }; } };
  window.firebase = { initializeApp() {}, auth: () => auth, firestore: Object.assign(() => db, { Blob: Octets }) };
  // FAUX.refuse : collections refusées, pour imiter des règles pas encore publiées.
  window.FAUX = { refuse: JSON.parse(localStorage.fauxRefuse || '[]'), confirme: m => { const e = lis(); e.comptes[m].verifie = true; garde(e); }, docs: () => lis().docs, relance: previens };
})();
