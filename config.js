/* =========================================================================
   CONFIGURATION DU SITE DE DONS
   -------------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour mettre à jour le site :
   numéros, trésorier, réseaux, mur des remerciements, etc.
   Les valeurs marquées  ⚠️ À REMPLACER  sont des exemples.
   ========================================================================= */

window.DONS = {
  // ---- Informations générales ------------------------------------------
  titre: "Équipe Multimédia",
  paroisse: "Paroisse Bethesda Bè",
  eglise: "Église Méthodiste du Togo",
  devise: "FCFA",

  // ---- Mur des remerciements automatique (Google Sheets) -----------------
  // Collez ici l'URL de l'application web Google Apps Script (elle finit par
  // "/exec"). Voir google-apps-script/INSTALLATION.md.
  // Tant que c'est vide, le mur affiche seulement la liste "donateurs" plus bas.
  urlDons: "",
  dureeAffichageJours: 30,    // durée d'affichage d'un don sur le mur
  actualisationSecondes: 120, // le mur se recharge tout seul toutes les 2 min

  // ---- Contact pour confirmer un don (WhatsApp, format international) ---
  whatsapp: "22892502272",    // ⚠️ À REMPLACER : sans "+" ni espaces

  // ---- Trésorier (pour les dons en espèces) ------------------------------
  tresorier: {
    nom: "",        // ⚠️ À COMPLÉTER : ex. "Frère Koffi A."
    telephone: "",  // ⚠️ À COMPLÉTER : ex. "+228 90 00 00 00"
  },

  // ---- Réseaux sociaux de l'équipe ----------------------------------------
  reseaux: {
    tiktok:   "https://vt.tiktok.com/ZSGMMDbQM/",
    youtube:  "https://youtube.com/@ujmbethesda-emt?si=x8B4QZdSrRDACNSZ",
    facebook: "https://www.facebook.com/share/r/1DjpnBiwno/",
  },

  // ---- Montant du don ------------------------------------------------------
  // Le donateur tape lui-même son montant ; voici le minimum accepté.
  montantMinimum: 1000,

  // ---- Ce que la cagnotte va financer ------------------------------------
  besoins: [
    { icone: "camera", nom: "Caméra 4K", detail: "Pour filmer les cultes et les événements en haute qualité.", prix: 850000 },
    { icone: "mic", nom: "Micros sans fil", detail: "Un son clair pour les prédications et la chorale.", prix: 420000 },
    { icone: "light", nom: "Éclairage LED", detail: "Des images nettes, même le soir.", prix: 300000 },
    { icone: "laptop", nom: "Ordinateur de montage", detail: "Pour monter les vidéos TikTok, YouTube et Facebook.", prix: 780000 },
    { icone: "tripod", nom: "Trépieds & stabilisateur", detail: "Des plans stables pour le direct et les reportages.", prix: 150000 },
  ],

  // ---- Moyens de paiement -----------------------------------------------
  // type : "mobile" | "banque" | "transfert"
  // Mettez  actif: false  pour masquer un moyen de paiement.
  paiements: [
    {
      id: "flooz", actif: true, type: "mobile",
      nom: "Flooz", sous: "Moov Africa", couleur: "#0a5fb4",
      numero: "+228 99 00 00 00",          // ⚠️ À REMPLACER
      titulaire: "Nom du titulaire",       // ⚠️ À REMPLACER
      ussd: "*155#",
    },
    {
      id: "mixx", actif: true, type: "mobile",
      nom: "Mixx by Yas", sous: "ex T-Money", couleur: "#f2c400",
      numero: "+228 90 00 00 00",          // ⚠️ À REMPLACER
      titulaire: "Nom du titulaire",       // ⚠️ À REMPLACER
      ussd: "*145#",
    },
    {
      id: "virement", actif: true, type: "banque",
      nom: "Virement bancaire", sous: "RIB / IBAN", couleur: "#0f766e",
      banque: "Nom de la banque",          // ⚠️ À REMPLACER
      titulaire: "Paroisse Bethesda Bè",   // ⚠️ À REMPLACER
      iban: "TG00 0000 0000 0000 0000 0000 000", // ⚠️ À REMPLACER
      swift: "XXXXTGTG",                   // ⚠️ À REMPLACER
    },
    {
      id: "transfert", actif: true, type: "transfert",
      nom: "Transfert d'argent", sous: "Western Union · RIA · MoneyGram", couleur: "#b45309",
      beneficiaire: "Nom complet du bénéficiaire", // ⚠️ À REMPLACER
      ville: "Lomé, Togo",
    },
  ],

  // ---- Dons ajoutés à la main sur le mur ---------------------------------
  // (en plus de ceux validés dans la Google Sheet)
  // - montant: null        → aucune somme affichée
  // - paroisse: true       → logo de la paroisse à la place des initiales
  // - permanent: true      → reste toujours affiché
  // - date: "AAAA-MM-JJ"   → sinon, affiché pendant 30 jours à partir de cette date
  donateurs: [
    { nom: "Contribution de la paroisse pour achats de matériels", montant: null, message: "", paroisse: true, permanent: true },
  ],
};
