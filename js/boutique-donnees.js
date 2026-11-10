// =====================================================================
//  BOUTIQUE — CE QUI SE VEND ET À QUEL PRIX
//  Tu peux changer les prix ici sans toucher au reste du code.
//  cur : "gold" = payé en or, "dia" = payé en diamants,
//        "free" = offert dès le début, "lock" = débloqué en battant le Chef Sushi.
//  Les couleurs servent à dessiner l'ourson avec la tenue.
// =====================================================================
window.BOUTIQUE = {

  // Offre du jour : une tenue payée en or, moins chère pendant 24 h.
  offreRabais: 0.25,          // 0.25 = −25 %
  offreTenues: ["panda", "fraise", "nuit"],

  // Coffre de l'atelier
  coffrePrix: 300,            // en or
  // Échange : 1 diamant contre cet or
  echangeOr: 100,

  tenues: [
    { id: "classique", price: 0, cur: "free",
      name:  { fr: "Ourson cousu", en: "Stitched Bear", es: "Osito cosido" },
      blurb: { fr: "Le vrai, celui du jeu. Toujours là pour toi.", en: "The real one, from the game. Always there for you.", es: "El de siempre, el del juego. Siempre contigo." },
      colors: { body:"#8b5cf6", bodyStroke:"#5b21b6", head:"#d7f651", headStroke:"#8fb31d", belly:"#e9f97e", paw:"#d7f651", pawStroke:"#8fb31d", ear:"#8b5cf6", earIn:"#ff8ac2", feet:"#7c3aed", patch:"#a78bfa", eyePatch:"none", glow:"#d7f651" } },

    { id: "panda", price: 600, cur: "gold",
      name:  { fr: "Panda gourmand", en: "Hungry Panda", es: "Panda glotón" },
      blurb: { fr: "Clin d'œil à « Trop de sushis ! », en taille normale.", en: "A nod to “Too Much Sushi!”, in normal size.", es: "Un guiño a «¡Demasiado sushi!», en tamaño normal." },
      colors: { body:"#fdfaff", bodyStroke:"#4a3f5c", head:"#fdfaff", headStroke:"#4a3f5c", belly:"#efe6f7", paw:"#2e2438", pawStroke:"#171021", ear:"#2e2438", earIn:"#57496b", feet:"#2e2438", patch:"#a78bfa", eyePatch:"#2e2438", glow:"#ffffff" } },

    { id: "fraise", price: 400, cur: "gold",
      name:  { fr: "Ourson fraise", en: "Strawberry Bear", es: "Osito fresa" },
      blurb: { fr: "Rose bonbon, avec une pièce verte recousue.", en: "Candy pink, with a green patch sewn on.", es: "Rosa caramelo, con un parche verde cosido." },
      colors: { body:"#ff5ca2", bodyStroke:"#b31257", head:"#ffe3f0", headStroke:"#e07aa8", belly:"#fff3f8", paw:"#ffe3f0", pawStroke:"#e07aa8", ear:"#ff5ca2", earIn:"#ffe3f0", feet:"#e0337e", patch:"#bfe62e", eyePatch:"none", glow:"#ff5ca2" } },

    { id: "nuit", price: 800, cur: "gold",
      name:  { fr: "Ourson de nuit", en: "Night Bear", es: "Osito nocturno" },
      blurb: { fr: "Pour jouer tard, sous les cœurs en diamant.", en: "For late games, under the diamond hearts.", es: "Para jugar tarde, bajo los corazones de diamante." },
      colors: { body:"#3b2a6b", bodyStroke:"#a78bfa", head:"#c9b8e8", headStroke:"#7c6aa8", belly:"#ddd0f7", paw:"#c9b8e8", pawStroke:"#7c6aa8", ear:"#3b2a6b", earIn:"#5ee6f5", feet:"#2a1c52", patch:"#5ee6f5", eyePatch:"none", glow:"#5ee6f5" } },

    { id: "wasabi", price: 0, cur: "lock",
      name:  { fr: "Ourson wasabi", en: "Wasabi Bear", es: "Osito wasabi" },
      blurb: { fr: "Ça pique ! Se débloque en battant le Chef Sushi.", en: "It burns! Unlocked by beating the Sushi Chef.", es: "¡Pica! Se desbloquea al vencer al Chef Sushi." },
      colors: { body:"#7ccf3a", bodyStroke:"#3f7a12", head:"#e9f97e", headStroke:"#8fb31d", belly:"#f4ffc2", paw:"#e9f97e", pawStroke:"#8fb31d", ear:"#7ccf3a", earIn:"#ff8ac2", feet:"#5ea826", patch:"#ff5ca2", eyePatch:"none", glow:"#7ccf3a" } },

    { id: "dore", price: 8, cur: "dia",
      name:  { fr: "Ourson doré", en: "Golden Bear", es: "Osito dorado" },
      blurb: { fr: "Brillant comme le super ourson, tout le temps.", en: "Shiny like the super bear, all the time.", es: "Brillante como el súper osito, todo el tiempo." },
      colors: { body:"#ffb520", bodyStroke:"#b97a00", head:"#ffe08a", headStroke:"#d98a00", belly:"#fff3cf", paw:"#ffe08a", pawStroke:"#d98a00", ear:"#ffb520", earIn:"#fff3cf", feet:"#d98a00", patch:"#ff5ca2", eyePatch:"none", glow:"#ffcf4d" } }
  ],

  // Coups de pouce : valables pour UNE partie, utilisés au prochain « Commencer ».
  coupsDePouce: [
    { id: "shield", price: 150, cur: "gold",
      name: { fr: "Bouclier de départ", en: "Starting shield", es: "Escudo inicial" },
      desc: { fr: "Pas de minuteur : il se brise au premier objet négatif (couperet, cœur brisé, wasabi).", en: "No timer: it breaks on the first harmful object (cleaver, broken heart, wasabi).", es: "Sin temporizador: se rompe con el primer objeto dañino (cuchillo, corazón roto, wasabi)." } },
    { id: "life", price: 250, cur: "gold",
      name: { fr: "Une vie en plus", en: "One extra life", es: "Una vida extra" },
      desc: { fr: "4 vies au départ.", en: "Start with 4 lives.", es: "Empiezas con 4 vidas." } },
    { id: "magnet", price: 120, cur: "gold",
      name: { fr: "Aimant de départ", en: "Starting magnet", es: "Imán inicial" },
      desc: { fr: "+1 d'aimant, niveaux 1 à 3.", en: "+1 magnet, levels 1 to 3.", es: "+1 de imán, niveles 1 a 3." } },
    { id: "scroll", price: 2, cur: "dia",
      name: { fr: "Parchemin", en: "Scroll", es: "Pergamino" },
      desc: { fr: "+1 point de skill au niveau 1.", en: "+1 skill point at level 1.", es: "+1 punto de skill en el nivel 1." } }
  ]
};
