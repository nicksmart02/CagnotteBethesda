/* =========================================================================
   CONFIGURATION DE LA CAGNOTTE
   -------------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour mettre à jour le site :
   numéros, objectif, montant collecté, liste des donateurs, etc.
   Les valeurs marquées  ⚠️ À REMPLACER  sont des exemples.
   ========================================================================= */

window.CAGNOTTE = {
  // ---- Informations générales ------------------------------------------
  titre: "Équipe Multimédia",
  paroisse: "Paroisse Bethesda Bè",
  eglise: "Église Méthodiste du Togo",
  devise: "FCFA",

  // ---- Objectif & progression (à mettre à jour à la main) ---------------
  objectif: 2500000,          // montant visé en FCFA
  collecte: 685000,           // ⚠️ À REMPLACER : montant déjà reçu
  nombreDonateurs: 37,        // ⚠️ À REMPLACER
  dateFin: "2027-02-28",      // date de clôture (AAAA-MM-JJ)

  // ---- Contact pour confirmer un don (WhatsApp, format international) ---
  whatsapp: "22892502272",    // ⚠️ À REMPLACER : sans "+" ni espaces
  nomTresorier: "Trésorier de l'équipe multimédia", // ⚠️ nom affiché

  // ---- Montants proposés -------------------------------------------------
  montants: [1000, 2000, 5000, 10000, 25000, 50000, 100000],
  montantParDefaut: 5000,

  // ---- Ce que la cagnotte va financer ------------------------------------
  besoins: [
    { icone: "camera", nom: "Caméra 4K", detail: "Pour filmer les cultes et les événements en haute qualité.", prix: 850000 },
    { icone: "mic", nom: "Micros sans fil", detail: "Un son clair pour les prédications et la chorale.", prix: 420000 },
    { icone: "light", nom: "Éclairage LED", detail: "Des images nettes, même le soir.", prix: 300000 },
    { icone: "laptop", nom: "Ordinateur de montage", detail: "Pour monter les vidéos TikTok, YouTube et Facebook.", prix: 780000 },
    { icone: "tripod", nom: "Trépieds & stabilisateur", detail: "Des plans stables pour le direct et les reportages.", prix: 150000 },
  ],

  // ---- Moyens de paiement -----------------------------------------------
  // type : "mobile" | "lien" | "banque" | "transfert" | "especes"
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
      id: "carte", actif: true, type: "lien",
      nom: "Carte bancaire", sous: "Visa · Mastercard", couleur: "#1f2937",
      // Lien de paiement (FedaPay, CinetPay, PayDunya, Stripe…). Laissez vide
      // tant qu'il n'existe pas : le site proposera PayPal à la place.
      lien: "",
    },
    {
      id: "paypal", actif: true, type: "lien",
      nom: "PayPal", sous: "Diaspora & international", couleur: "#003087",
      lien: "https://www.paypal.me/VOTRE-COMPTE", // ⚠️ À REMPLACER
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
    {
      id: "especes", actif: true, type: "especes",
      nom: "Espèces", sous: "À la paroisse", couleur: "#6d28d9",
      lieu: "Paroisse Bethesda Bè, Lomé — auprès de l'équipe multimédia après le culte du dimanche.",
    },
  ],

  // ---- Mur des remerciements (les plus récents en premier) --------------
  donateurs: [
    { nom: "Famille A.", montant: 50000, message: "Que Dieu bénisse ce ministère !" },
    { nom: "Anonyme", montant: 10000, message: "" },
    { nom: "Komi D.", montant: 25000, message: "Pour que la Parole aille plus loin." },
    { nom: "Groupe des jeunes", montant: 100000, message: "Fiers de notre équipe multimédia 🙌" },
    { nom: "Ama K.", montant: 5000, message: "Courage à toute l'équipe." },
    { nom: "Anonyme", montant: 20000, message: "" },
  ],
};
