/* Remplace base.js pour l'aperçu et les tests : tout reste en mémoire, rien n'est enregistré. */
(function () {
  'use strict';
  const base = {}, ecoutes = [], fichiers = {};
  const copie = x => JSON.parse(JSON.stringify(x));
  const coll = c => (base[c] = base[c] || {});
  const previens = c => ecoutes.filter(e => e.c === c).forEach(e => e.f(Object.entries(coll(c)).map(([id, d]) => Object.assign(copie(d), { id }))));
  const charge = j => Object.entries(j.onglets).forEach(([c, l]) => l.forEach(x => { const d = copie(x); delete d.id; coll(c)[x.id] = d; }));
  const apres = f => new Promise(ok => setTimeout(() => ok(f()), 0));
  if (window.DONNEES_APERCU) charge(window.DONNEES_APERCU);
  coll('membres')['alix@exemple.fr'] = { nom: 'Alix', role: 'createur' };
  coll('membres')['basile@exemple.fr'] = { nom: 'Basile', role: 'editeur' };
  coll('membres')['carole@exemple.fr'] = { nom: 'Carole', role: 'editeur' };
  let surConnexion;
  window.BASE = {
    apercu: true, tailleMax: 10 * 1024 * 1024,
    surConnexion(f) { surConnexion = f; setTimeout(() => f({ mail: 'alix@exemple.fr', confirme: true }), 0); },
    connexion: () => apres(() => surConnexion({ mail: 'alix@exemple.fr', confirme: true })),
    inscription: () => apres(() => surConnexion({ mail: 'alix@exemple.fr', confirme: true })),
    motDePasseOublie: () => apres(() => {}), renvoyerConfirmation: () => apres(() => {}),
    verifierConfirmation: () => apres(() => true), deconnexion: () => apres(() => surConnexion(null)),
    monAcces: () => apres(() => copie(coll('membres')['alix@exemple.fr'])),
    ecoute(c, f) { const e = { c, f }; ecoutes.push(e); setTimeout(() => previens(c), 0); return () => ecoutes.splice(ecoutes.indexOf(e), 1); },
    nouvelId: () => 'n' + Math.random().toString(36).slice(2),
    ecris: (c, id, d) => apres(() => { coll(c)[id] = copie(d); previens(c); }),
    fusionne: (c, id, d) => apres(() => { coll(c)[id] = Object.assign(coll(c)[id] || {}, copie(d)); previens(c); }),
    modifie: (c, id, d) => apres(() => { Object.assign(coll(c)[id], copie(d)); previens(c); }),
    supprime: (c, id) => apres(() => { delete coll(c)[id]; previens(c); }),
    ecrisTout: l => apres(() => { l.forEach(x => { coll(x.coll)[x.id] = copie(x.donnees); }); new Set(l.map(x => x.coll)).forEach(previens); }),
    modifieTout: l => apres(() => { l.forEach(x => { Object.assign(coll(x.coll)[x.id], copie(x.champs)); }); new Set(l.map(x => x.coll)).forEach(previens); }),
    envoieFichier: (f, fiche, avance) => apres(() => { const id = 'f' + Date.now() + Math.random(); fichiers[id] = f; avance(1); coll('fichiers')[id] = Object.assign({}, fiche, { morceaux: 1 }); previens('fichiers'); }),
    remplaceFichier: (f, g, champs, avance) => apres(() => { const s = 'f' + Date.now() + Math.random(); fichiers[s] = g; avance(1); Object.assign(coll('fichiers')[f.id], copie(champs), { source: s, morceaux: 1 }); previens('fichiers'); }),
    lisFichier: f => apres(() => fichiers[f.source || f.id]),
    supprimeFichier: f => apres(() => { delete coll('fichiers')[f.id]; previens('fichiers'); })
  };
})();
