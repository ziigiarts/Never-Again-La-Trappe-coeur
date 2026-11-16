// Never Again : La Trappe-cœur — code du jeu
    (function(){
"use strict";

// =====================================================================
//  DESSINS DES BOSS — FACILES À REMPLACER
//  Chaque ligne contient une image. Pour mettre un nouveau dessin :
//  remplace tout le texte entre les guillemets par le lien de ton image
//  (ex. "https://…/mon-boss.png") ou par une image en data:image/…
//  Conseil : PNG ou WEBP à fond transparent, environ 300 px de large.
//  Laisse "" (vide) pour revenir au dessin de base, fait en code.
//  Les règles utilisent automatiquement les mêmes images.
// =====================================================================
var BOSS_IMAGES = {
  butcher: "images/boucher-aveugle.webp", // Le Boucher aveugle — dessin « L'amour aveugle »
  chef:    "images/chef-sushi.webp",   // Le Chef Sushi — dessin « Trop de sushis ! »
  final:   "images/boss-final.webp", // Le Gardien des petits bouts de toi (chapitre 3) — dessin de l'auteur
  spool:   "images/objets/bobine.webp",    // Bobine de fil (on l'attrape pour blesser le boss) — dessin de l'auteur
  chopsticks: "images/objets/baguettes.webp", // Baguettes du Chef Sushi (pointes vers le bas) — dessin de l'auteur
  wasabi:  ""                 // (la boule de wasabi est maintenant dans ITEM_IMAGES, plus bas)
};

// Aperçus des chapitres (écran « Choisis ton aventure ») : tant que le boss
// n'est pas battu, la carte montre sa silhouette noire avec un « ? ». Une fois
// battu, elle montre son égoportrait dessiné par l'auteur (s'il manque : le dessin du boss).
var CHAPTER_PREVIEWS = {
  butcher: "images/apercus/chapitre-1.webp", // Chapitre 1 — Le Boucher aveugle
  chef:    "images/apercus/chapitre-2.webp", // Chapitre 2 — Le Chef Sushi
  final:   "images/apercus/chapitre-3.webp"  // Chapitre 3 — Le Gardien des petits bouts de toi
};

// =====================================================================
//  DESSINS DES OBJETS ET DES ICÔNES — FACILES À REMPLACER
//  Même principe que pour les boss : une image par ligne (PNG ou WEBP à
//  fond transparent, carrée). Ces images servent pour les objets qui
//  tombent ET pour les icônes (vies, porte-monnaie, règles, boutique).
//  Laisse "" (vide) pour revenir au dessin de base, fait en code.
// =====================================================================
var ITEM_IMAGES = {
  heart:  "images/objets/coeur.webp",          // Cœur rouge (+ les vies et le compteur de cœurs)
  gold:   "images/objets/coeur-dore.webp",     // Cœur doré
  broken: "images/objets/coeur-brise.webp",    // Cœur brisé
  magic:  "images/objets/coeur-magique.webp",  // Cœur magique : il redonne 1 vie
  life:   "images/objets/coeur-plus-un.webp",  // « Une vie en plus » à la boutique (icône seulement)
  coin:   "images/objets/piece-bouton.webp",   // Pièce d'or (+ l'or du porte-monnaie)
  diamond:"images/objets/coeur-diamant.webp",  // Cœur en diamant (+ les diamants du porte-monnaie)
  gift:   "images/objets/cadeau.webp",         // Boîte cadeau
  scroll: "images/objets/parchemin.webp",      // Parchemin (+1 point de talent)
  sushi:  "images/objets/sushi.webp",          // Sushi (gros panda)
  cleaver:"images/objets/couperet.webp",       // Couperet
  wasabi: "images/objets/wasabi.webp",         // Boule de wasabi (lancée par le Chef Sushi)
  reborn: "images/objets/revivre.webp",        // Revivre (icône seulement)
  drop:   "images/objets/goutte.webp",         // Gardien : goutte de cœur
  bone:   "images/objets/os.webp",             // Gardien : petit os arraché du sac
  buttonOrange: "images/objets/bouton-orange.webp", // Gardien : bouton orange arraché du sac
  buttonViolet: "images/objets/bouton-violet.webp", // Gardien : bouton violet arraché du sac
  levelUp: "images/objets/coeur-niveau.webp",  // Règles : « Le niveau monte » (icône seulement)
  combo:  "images/objets/combo.webp",          // Règles : « Combo » (icône seulement)
  petal:  "images/objets/petale-cerisier.webp",// Chapitre 2 : pétales de cerisier qui tombent (dessin de l'auteur)
  flower: "images/objets/fleur.webp",         // Chapitre 1 : fleurs qui tombent (dessin de l'auteur)
  bgHeart:"images/objets/coeur-fond.webp"      // Chapitre 3 : cœurs qui flottent derrière le jeu
};
// =====================================================================
//  FONDS DES CHAPITRES — MOTIFS QUI DÉFILENT DU HAUT VERS LE BAS
//  Une image par chapitre (motif qui se répète sans couture). Le motif
//  prend toute la largeur de la scène et se répète vers le bas.
//  Laisse "" pour revenir aux petits cœurs flottants de base.
//  En mode infini, les fonds changent à chaque boss (1, 2, 3, 1, 2…).
// =====================================================================
var CHAPTER_BACKGROUNDS = [
  "images/fonds/chapitre-1-fleurs.webp",  // Chapitre 1 — fleurs
  "images/fonds/chapitre-2-sushi.webp",   // Chapitre 2 — sushis
  "images/fonds/chapitre-3-coeurs.webp"   // Chapitre 3 — cœurs
];
var BG_OPACITY = 0.30;   // visibilité du motif sur le fond violet (0 = caché, 1 = motif plein, blanc)
var BG_SPEED = 0;        // vitesse de défilement, en pixels par seconde (0 = immobile ; 22 = ancien défilement)
// Chef Sushi : il lance ses couperets annoncés une attaque sur 3 (mets 2 pour plus souvent).
var CHEF_CLEAVER_EVERY = 3;
// =====================================================================
//  LE GARDIEN DES PETITS BOUTS DE TOI (Boss final, chapitre 3)
//  Il alterne 3 attaques tirées du dessin :
//   1. Pluie de cœurs : un éventail de cœurs rouges (à attraper) et brisés.
//   2. Gouttes de cœur : annoncées par une ligne et une ombre au sol ; elles laissent une
//      flaque qui ralentit Bouton (le dash aide à en sortir).
//   3. Bouts arrachés : boutons et petits os de son sac « Toi », à esquiver
//      comme des couperets (−1 vie).
//  À moitié blessé, il serre son sac : il attaque plus vite et plus fort.
// =====================================================================
var GARDIEN = {
  attackEvery: 1.6,   // secondes entre deux attaques
  rageAt: 0.5,        // à moitié blessé (0,5) : il serre son sac
  rageFaster: 1.4,    // ... et attaque 1,4 fois plus souvent
  rainHearts: 5,      // cœurs dans la pluie (7 quand il est en colère)
  brokenShare: 0.4,   // part de cœurs brisés dans la pluie
  drops: 1,           // gouttes par attaque (2 quand il est en colère)
  dropWarn: 0.9,      // l'ombre annonce la goutte pendant 0,9 s
  puddleTime: 4,      // la flaque reste 4 s
  puddleSlow: 0.45,   // vitesse de Bouton dans la flaque (0,45 = un peu moins de la moitié)
  bits: 2             // bouts arrachés par attaque (3 quand il est en colère)
};
var puddles = [];          // flaques de cœur au sol
var puddleSlowUntil = 0;   // Bouton est ralenti par une flaque jusqu'à ce moment
// Un boss tous les 10 niveaux. Pour tester vite, mets 2 : un boss au niveau 2.
var BOSS_EVERY = 10;

// =====================================================================
//  MODE HISTOIRE — 3 CHAPITRES DE 10 NIVEAUX
//  Chaque chapitre se termine par un boss. Battre ce boss débloque le
//  chapitre suivant pour toujours : si Bouton perd, on reprend au début
//  du chapitre. Battre le Boss final (chapitre 3) montre la fin et
//  débloque le mode infini (le jeu sans fin, avec le classement).
// =====================================================================
var STORY_CHAPTERS = [
  { boss: "butcher", name: "ch1Name" },   // niveaux 1 à 10
  { boss: "chef",    name: "ch2Name" },   // niveaux 11 à 20
  { boss: "final",   name: "ch3Name" }    // niveaux 21 à 30
];
var FINAL_BOSS_HP = 10;          // points de vie du Boss final (les autres en ont 6)
var STORY_REWARD_FIRST = 10;     // diamants pour la 1re victoire (+ tenue Bouton héros + mode infini)
var STORY_REWARD_AGAIN = 3;      // diamants pour chaque victoire suivante
// Talents et bonus (12 novembre) : quand on enchaîne les chapitres dans la même
// partie, on GARDE ses talents et ses bonus. Une partie lancée depuis le menu
// (n'importe quel chapitre) ou « Rejouer » repart toujours de zéro.
// false = l'ancien fonctionnement (tout remis à zéro à chaque chapitre).
var CHAPTER_KEEP_TALENTS = true;
// Points de talent offerts au départ de chaque chapitre : 0 pour l'instant (ex. [0, 1, 2] pour en donner).
var CHAPTER_START_POINTS = [0, 0, 0];
// Mode Difficile : un chapitre déjà terminé peut se rejouer 2 fois plus dur,
// et l'or et les diamants gagnés pendant la partie comptent 4 fois.
var HARD_MODE = {
  fallSpeed: 1.35,        // les objets tombent 35 % plus vite
  spawnFaster: 1.5,       // il en tombe 1,5 fois plus souvent
  bossHp: 2,              // le boss a 2 fois plus de points de vie
  bossAttackFaster: 1.5,  // le boss attaque 1,5 fois plus souvent
  rewardMult: 4           // or et diamants gagnés × 4
};

// ---------- État du jeu ----------
var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d");
var hudScore = document.getElementById("hudScore");
var hudLevel = document.getElementById("hudLevel");
var hudLives = document.getElementById("hudLives");
var hudGold = document.getElementById("hudGold");
var hudDiamonds = document.getElementById("hudDiamonds");
var pandaIndicator = document.getElementById("pandaIndicator");
var pandaSecondsEl = document.getElementById("pandaSeconds");
var bonusShieldIndicator = document.getElementById("bonusShieldIndicator");
var bonusShieldSecondsEl = document.getElementById("bonusShieldSeconds");
var superPandaIndicator = document.getElementById("superPandaIndicator");
var superPandaSecondsEl = document.getElementById("superPandaSeconds");
var statusPill = document.getElementById("statusPill");
var overlayStart = document.getElementById("overlayStart");
var overlayOver = document.getElementById("overlayOver");
var finalScore = document.getElementById("finalScore");
var gameHud = document.getElementById("gameHud");
var stageWrap = document.getElementById("stageWrap");
var gameControls = document.getElementById("gameControls");
var howtoLine = document.getElementById("howtoLine") || { hidden: true };
var introMaxLevel = document.getElementById("introMaxLevel");
var btnStart = document.getElementById("btnStart");
var btnAgain = document.getElementById("btnAgain");
var btnMenu = document.getElementById("btnMenu");
var btnPause = document.getElementById("btnPause");
var btnRestart = document.getElementById("btnRestart");
var btnSound = document.getElementById("btnSound");
var btnReborn = document.getElementById("btnReborn");
function setRebornLabel(txt){ // garde l'icône Revivre devant le texte
  var l = btnReborn && btnReborn.querySelector("[data-reborn-label]");
  if (l) l.textContent = txt; else if (btnReborn) btnReborn.textContent = txt;
}
var rebornInfo = document.getElementById("rebornInfo");
var totalsBox = document.getElementById("totalsBox");
var totalsGrid = document.getElementById("totalsGrid");
var overlayBonus = document.getElementById("overlayBonus");
var bonusSub = document.getElementById("bonusSub");
var bonusCards = document.getElementById("bonusCards");
var bonusBar = document.getElementById("bonusRail");
var bonusChips = document.getElementById("bonusSlots");
var overlayBoard = document.getElementById("overlayBoard");
var overlayRules = document.getElementById("overlayRules");
var overlaySkills = document.getElementById("overlaySkills") || { hidden: true };
var overlaySkill = document.getElementById("overlaySkill");
var skillGridHome = document.getElementById("skillGridHome");
var skillGridGame = document.getElementById("skillGridGame");
var skillPointsHome = document.getElementById("skillPointsHome");
var skillPointsGame = document.getElementById("skillPointsGame");
var skillBar = document.getElementById("skillRail");
var skillChips = document.getElementById("skillSlots");
var btnBoard = document.getElementById("btnBoard");
var btnRules = document.getElementById("btnRules");
var btnSkills = document.getElementById("btnSkills");
var btnSkillsBack = document.getElementById("btnSkillsBack");
var btnBoardBack = document.getElementById("btnBoardBack");
var btnRulesBack = document.getElementById("btnRulesBack");
var btnRulesBackTop = document.getElementById("btnRulesBackTop");
var boardList = document.getElementById("boardList");
var boardEmpty = document.getElementById("boardEmpty");

var W = 420, H = 540, DPR = 1;
var S = 1; // facteur d'échelle par rapport à 420 de large
var state = "idle"; // idle | playing | paused | over | bonus | skill
var score = 0, caught = 0, lives = 3, maxLives = 3, level = 1, best = 0, bestLevel = 1;
var goldCoins = 0, diamonds = 0;
// Le cœur magique ne donne QUE des vies : +1 vie s'il en manque une, rien du
// tout si les vies sont pleines — jamais de bouclier. Le seul bouclier du jeu
// est le bouclier BONUS (cartes bonus, sans minuteur : 1/2/3 coups).
var pandaShownSecond = -1;
// Totaux cumulatifs de tous les objets ramassés depuis le début (toutes parties confondues)
var totals = { heart:0, gold:0, broken:0, sushi:0, coin:0, diamond:0, magic:0, gift:0, scroll:0, spool:0, wasabi:0, boss:0 };
// Copie des totaux au début de la partie : la fin de partie montre seulement ce qui a été ramassé dans CETTE partie.
var totalsAtStart = null;
var rebornsUsed = 0;
var gameHistory = [], runEntry = null; // parties jouées, pour le classement
var lang = "fr";
// Mode de jeu : "story" (3 chapitres) ou "endless" (mode infini, débloqué à la fin de l'histoire)
var playMode = "story";
var storyChapter = 1;     // chapitre choisi au départ de la partie
var storyChapterNow = 1;  // chapitre en cours pendant la partie
var levelOffset = 0;      // niveau = score/100 + 1 + levelOffset (départ au chapitre 2 ou 3)
var runTested = false;     // le bouton de test a servi pendant la partie
var runCleanStreak = 0;   // niveaux d'affilée sans perdre de vie
var runStartLevel = 1;    // niveau de départ de la partie (missions de niveau : seulement depuis le niveau 1)
var story = { unlocked: 1, done: false, wins: 0, hard: {} };
var storyHard = false;    // Difficile choisi sur l'écran des chapitres
var hardNow = false;      // la partie en cours est en Difficile
var runSeq = 0;           // numéro de la partie (les petits délais d'une ancienne partie s'ignorent)
var items = [], popups = [], bgHearts = [], particles = [];
var spawnTimer = 0, lastTime = 0;
var pandaUntil = 0, hurtUntil = 0, shakeUntil = 0, slowUntil = 0;
var soundOn = true, audioCtx = null;
var keys = { left:false, right:false };
// =====================================================================
//  DASH : un élan rapide de Bouton
//  Téléphone : glisse le doigt très vite vers la gauche ou la droite.
//  Clavier : Maj (Shift), ou appuie deux fois vite sur une flèche.
// =====================================================================
var DASH = {
  distance: 125,     // distance du dash (en pixels de jeu)
  duration: 0.14,    // durée du dash, en secondes
  cooldown: 2.5,     // temps avant de pouvoir refaire un dash, en secondes (un futur talent pourra le réduire)
  swipeSpeed: 1.2    // vitesse du doigt qui déclenche le dash (pixels par milliseconde)
};
var dashT = 0, dashFrom = 0, dashTo = 0, dashDir = 1, dashReadyAt = 0, dashLastDir = 1, dashFlashT = 0;
var lastArrowKey = "", lastArrowT = 0;
var bear = { x: 210, targetX: 210 };
var pointerActive = false, activePointerId = null;
// Position du canvas à l'écran, mise en cache (lue au redimensionnement et
// au défilement, plus à chaque image) : évite de forcer un recalcul de mise
// en page à chaque image, et le tremblement de l'écran ne décale plus le doigt.
var canvasLeft = 0, canvasWidth = 0;
var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

// ---------- Sauvegarde sur l'appareil ----------
// Or, diamants, totaux, records, classement, langue et son sont gardés
// d'une visite à l'autre (localStorage). Skills et bonus, eux, repartent
// toujours à zéro à chaque partie, comme prévu.
var SAVE_KEY = "neverAgain.trappeCoeur.v1";
function saveProgress(){
  try {
    var hist = gameHistory.slice().sort(function(a, b){ return b.score - a.score; }).slice(0, 10);
    // Pendant une partie, ce qui vient d'être ramassé n'est pas encore enregistré :
    // si l'application se ferme avant la fin, on le perd.
    var rg = (typeof runGold === "number") ? runGold : 0, rd = (typeof runDia === "number") ? runDia : 0;
    var progSave = prog;
    if (rg || rd){
      progSave = {};
      for (var pk in prog) progSave[pk] = prog[pk];
      progSave.goldEarned = Math.max(0, prog.goldEarned - rg);
      progSave.diaEarned = Math.max(0, prog.diaEarned - rd);
    }
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      gold: Math.max(0, goldCoins - rg), diamonds: Math.max(0, diamonds - rd), totals: totals, best: best, bestLevel: bestLevel,
      history: hist, lang: lang, sound: soundOn, missions: missions, shop: shop, prog: progSave, story: story
    }));
  } catch (e) { /* stockage indisponible : le jeu continue sans sauvegarde */ }
}
function loadSave(){
  try {
    var raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    var d = JSON.parse(raw);
    if (!d || typeof d !== "object") return;
    var num = function(v){ v = Number(v); return (isFinite(v) && v >= 0) ? Math.floor(v) : 0; };
    goldCoins = num(d.gold); diamonds = num(d.diamonds);
    best = num(d.best); bestLevel = Math.max(1, num(d.bestLevel));
    if (d.totals) for (var k in totals) totals[k] = num(d.totals[k]);
    if (Array.isArray(d.history)){
      gameHistory = d.history.slice(0, 10).map(function(g){
        return { score: num(g && g.score), hearts: num(g && g.hearts), level: Math.max(1, num(g && g.level)) };
      });
    }
    if (typeof d.lang === "string" && T[d.lang]) lang = d.lang;
    if (typeof d.sound === "boolean") soundOn = d.sound;
    if (d.missions && d.missions.week === weekKey()){
      var ms = freshMissionStats();
      for (var mk in ms) ms[mk] = num(d.missions.stats && d.missions.stats[mk]);
      var mc = {};
      if (d.missions.claimed) for (var ck in d.missions.claimed) if (d.missions.claimed[ck]) mc[ck] = true;
      missions = { week: d.missions.week, stats: ms, claimed: mc, lastDay: typeof d.missions.lastDay === "string" ? d.missions.lastDay : "" };
    }
    // Boutique : tenues achetées, tenue portée, coups de pouce en réserve
    if (d.shop && typeof d.shop === "object"){
      if (d.shop.owned) for (var ok in d.shop.owned) if (d.shop.owned[ok] === true) shop.owned[ok] = true;
      if (d.shop.stock) for (var sk in d.shop.stock) shop.stock[sk] = num(d.shop.stock[sk]);
      shop.wasabi = d.shop.wasabi === true;
      if (typeof d.shop.equipped === "string" && shopSkinById(d.shop.equipped) && shopOwns(d.shop.equipped)) shop.equipped = d.shop.equipped;
    }
    // Progression : stats pour toujours et défis réclamés
    if (d.prog && typeof d.prog === "object"){
      for (var pk in prog) if (pk !== "claimed") prog[pk] = num(d.prog[pk]);
      if (d.prog.claimed) for (var dk in d.prog.claimed) if (d.prog.claimed[dk] === true) prog.claimed[dk] = true;
    }
    // Anciennes sauvegardes : on estime ce qui a déjà été gagné (au moins ce qu'on a, et les pièces/diamants attrapés)
    if (!d.prog || d.prog.goldEarned === undefined) prog.goldEarned = Math.max(goldCoins, totals.coin * 10);
    if (!d.prog || d.prog.diaEarned === undefined) prog.diaEarned = Math.max(diamonds, totals.diamond);
    // Mode Histoire : chapitres débloqués et fin vue
    if (d.story && typeof d.story === "object"){
      story.unlocked = Math.max(1, Math.min(STORY_CHAPTERS.length, num(d.story.unlocked)));
      story.done = d.story.done === true;
      story.wins = num(d.story.wins);
      story.hard = {};
      if (d.story.hard && typeof d.story.hard === "object") for (var hk in d.story.hard) if (d.story.hard[hk] === true) story.hard[hk] = true;
    } else {
      // Ancienne sauvegarde : les boss déjà battus débloquent les chapitres qui suivent
      story.unlocked = prog.chef > 0 ? 3 : (prog.butcher > 0 ? 2 : 1);
    }
    if (story.done) story.unlocked = STORY_CHAPTERS.length;
  } catch (e) { /* sauvegarde illisible : on repart de zéro */ }
}

// ---------- Traductions (FR / EN / ES) ----------
var T = {
  fr: {
    collection: "Collection Never Again · Le jeu",
    titleHtml: 'La Trappe-<span class="coeur">cœur</span>',
    docTitle: "Never Again : La Trappe-cœur",
    intro: "Bouton a besoin de cœurs pour recoudre le sien. Fais-le glisser, attrape les cœurs qui tombent… et esquive tout ce qui peut lui faire mal.",
    lScore: "Score", lLevel: "Niveau", lLives: "Vies", lGold: "Or", lDiamonds: "Diamants",
    shieldBadge: "Bouclier bonus actif — coups restants",
    startTitle: "Prêt à aider l'ourson ?",
    play: "Commencer", playAgain: "Rejouer", menuBtn: "Menu principal",
    overTitle: "Ouille !\nLe cœur est brisé…", overText: "Bouton va se recoudre un petit peu et revenir.\nBelle partie !",
    pauseTitle: "Pause", pauseSummary: "Ce que tu as ramassé dans cette partie", pauseScore: "Score : {score} · Niveau {level}", pauseWarn: "Si tu quittes maintenant (Menu principal ou Recommencer), tu perds {g} or et {d} diamant(s) ramassés dans cette partie.",
    pause: "Pause", resume: "Reprendre", restart: "Recommencer", soundOn: "Son : oui", soundOff: "Son : non",
    language: "Langue",
    legendTitle: "Ce qui tombe du ciel",
    i1t: "Cœur rouge", i1p: "+10 points", i1d: "C'est celui-là qu'il faut attraper.",
    i2t: "Cœur doré", i2p: "+30 points", i2d: "Il tombe plus vite que les autres, alors ouvre l'œil (le gros, pas le bouton).",
    i3t: "Cœur brisé", i3p: "−10 points", i3d: "Il ressemble à un vrai cœur, mais il casse ton score : laisse-le tomber.",
    i4t: "Sushi", i4p: "Gros panda 5 sec.", i4d: "Clin d'œil à « Trop de sushis ! » : Bouton devient un gros panda, comme dans le dessin. Plus large pour attraper les cœurs, mais plus lourd à déplacer !",
    i5t: "Couperet", i5p: "−1 vie", i5d: "Directement sorti de « L'amour aveugle ». Celui-là, on n'y touche pas, jamais.",
    i6t: "Pièce d'or", i6p: "+10 or · rare", i6d: "Une pièce en forme de bouton, qui brille. Elle ne donne pas de points, elle remplit ton compteur d'or.",
    i7t: "Cœur en diamant", i7p: "+1 diamant · très rare", i7d: "Le trésor du jeu : il scintille en bleu.",
    i8t: "Cœur magique", i8p: "+1 vie · rare", i8d: "Le cœur magique qui soigne : il te redonne 1 vie s'il t'en manque une, sinon rien.",
    i9t: "Boîte cadeau", i9p: "Surprise ! · rare", i9d: "Qu'est-ce qu'il y a dedans ? Au hasard : 1 diamant, +20 or ou 1 vie (rien si tes vies sont pleines).",
    parchT: "Parchemin", parchP: "Cartes bonus · très rare", parchD: "Environ 1 objet sur 100. Attrape-le : le jeu se met en pause et tu choisis 1 carte bonus parmi 3.",
    i10t: "Le niveau monte", i10d: "Tous les 100 points, tu montes d'un niveau : tout tombe un peu plus vite, et les couperets de plus en plus souvent.",
    originHtml: "<strong>D'où viennent les obstacles ?</strong> De la collection elle-même : le couperet traînait près de l'ours dans <strong>« L'amour aveugle »</strong>, les sushis débordaient dans <strong>« Trop de sushis ! »</strong>, et les cœurs brisés… c'est toute l'histoire de <strong>Never Again</strong>.",
    footerHtml: 'Un petit jeu de ZiiGi Arts <span class="sig">@ziigi.arts</span> — Bouton te dit merci.',
    totalsTitle: "Tout ce que tu as ramassé dans cette partie",
    totHeart: "Cœurs rouges", totGoldHeart: "Cœurs dorés", totBroken: "Cœurs brisés", totSushi: "Sushis",
    totCoin: "Pièces d'or", totDiamond: "Cœurs en diamant", totMagic: "Cœurs magiques", totGift: "Boîtes cadeaux", totScroll: "Parchemins",
    totSpool: "Bobines de fil", totBoss: "Boss vaincus",
    popLife: "+1 vie !", popCoin: "+10 or", popDiamond: "+1 diamant !",
    popSurpriseDiamond: "Surprise : +1 diamant !", popSurpriseGold: "Surprise : +20 or !",
    popSurpriseLife: "Surprise : +1 vie !",
    popShieldProtected: "Bouclier ! Protégé !", popShieldBroken: "Bouclier brisé !", popOuch: "Aïe !", popPanda: "Gros panda !", pillPanda: "Gros panda !",
    popLevel: "Niveau {n} !", popScroll: "+1 point de talent !", bonusSubScroll: "Parchemin attrapé !",
    finalScore: "Score : {score} · Record : {best} · Combo max : {combo}",
    rebornBtnGold: "Revivre — 100 or", rebornBtnDiamond: "Revivre — 5 diamants",
    rebornReady: "Tu repars au niveau {level}, avec toutes tes vies.",
    rebornPayDiamond: "Pas assez d'or, mais tu peux payer avec tes diamants ! Tu repars au niveau {level}, avec toutes tes vies.",
    rebornNoDiamond: "Pas assez de diamants : il en faut 5, tu en as {x}.",
    rebornNoEither: "Pas assez pour revenir : il faut 100 or (tu en as {g}) ou 5 diamants (tu en as {d}).",
    rebornDone: "Plus de retour possible pour cette partie — tu as déjà revécu 2 fois !",
    bonusTitle: "Bonus !\nChoisis une carte",
    bonusBarLabel: "Bonus actifs",
    bonusSub: "Niveau {n} atteint !",
    bonusLvl: "Niveau {n}", bonusNext: "Passera au niveau {n}", bonusNew: "Nouveau bonus !",
    bonusChosen: "{name} — niveau {n} !",
    bSlowName: "Temps ralenti", bSlowDesc: "Les objets qui tombent sont ralentis pendant {d} secondes. Respire !",
    pillSlow: "Temps ralenti !",
    bPointsName: "Bonus X2", bPointsDesc: "Les points des cœurs sont doublés pendant {d} secondes.",
    bShieldName: "Bouclier", bShieldDesc1: "Il se brise au premier objet négatif (couperet, cœur brisé ou wasabi).", bShieldDesc: "Il bloque {d} objets négatifs (couperet, cœur brisé ou wasabi), puis se brise.",
    bPandaName: "Super Bouton", bPandaDesc: "Bouton devient gros et invincible : aucun dégât pendant {d} secondes.",
    pillSuperPanda: "Super Bouton !", popInvincible: "Invincible !", popFullLives: "Vies déjà pleines !",
    rbShield: "Il bloque le couperet, le cœur brisé et le wasabi, puis se brise. Il tient 1, 2 puis 3 coups selon son niveau. Le cœur magique ne donne jamais de bouclier.",
    rbPanda: "Bouton devient gros et invincible : aucun dégât.",
    i11t: "Cartes bonus", i11d: "Quand Bouton attrape un parchemin, le jeu se met en pause : choisis 1 carte parmi 3. Chaque bonus monte jusqu'au niveau 3 et dure 5, 10 puis 15 secondes — sauf le bouclier, qui n'a pas de minuteur. Les icônes des bonus actifs s'affichent dans la fenêtre de jeu : à droite pour le temps ralenti et le X2, en haut pour le bouclier et le Super Bouton.",
    boardBtn: "Classement", rulesBtn: "Règles", backBtn: "Retour",
    boardTitle: "Classement",
    boardSub: "Les 10 meilleurs joueurs. Tes parties sont en rose : à toi de grimper !",
    boardYou: "Toi",
    boardEmpty: "Aucune partie jouée pour l'instant — lance ta première partie et reviens voir ton classement !",
    boardMeta: "{hearts} cœurs · niveau {level}",
    rulesTitle: "Règles du jeu",
    rHowTitle: "Comment jouer",
    rHowText: "Touche l'écran et glisse ton doigt : Bouton suit, et s'arrête dès que tu lèves le doigt. Sur ordinateur : la souris ou les flèches ← →, et Espace ou P pour la pause. Attrape les cœurs, esquive le reste : ce que tu laisses tomber par terre ne te coûte rien.",
    rLivesTitle: "Vies et niveaux",
    rLivesText: "Tu commences avec 3 vies. Seul le couperet t'en fait perdre une. Le visage de Bouton montre comment il va : sourire en pleine forme, pansement quand il est blessé, larme et coutures défaites à 1 vie.",
    rMoneyTitle: "Or et diamants",
    rMoneyText: "L'or et les diamants se gardent d'une partie à l'autre. Ils servent à revenir à la vie et à acheter dans la boutique.",
    rRebornTitle: "Revivre",
    rRebornText: "Partie terminée ? Reviens au même niveau, avec toutes tes vies et tes bonus. 1re fois : 100 or, ou 5 diamants si l'or ne suffit pas. 2e fois : 5 diamants. Deux fois maximum par partie.",
    rbPoints: "Les points des cœurs sont doublés.",
    rbSlow: "Les objets tombent moins vite.", skillsTitle: "Arbre de talents",
    skillPickSub: "Mets ton point dans 1 talent.",
    skillPointsLabel: "{n} point disponible", skillPointsLabelN: "{n} points disponibles",
    skillPointsNone: "Aucun point pour l'instant — tu gagnes 1 point tous les 5 niveaux pendant une partie.",
    skillBarLabel: "Talents actifs",
    skillLvl: "Nv {n}",
    skillMaxed: "MAX",
    skillLocked: "Verrouillé",
    skillReqOne: "Verrouillé — 1 point dans {name} pour débloquer",
    skillReqEither: "Verrouillé — 1 point dans {a} ou {b} pour débloquer",
    skillChosen: "{name} — niveau {n} !",
    sSolidName: "Robustesse", sSolidDesc: "+1 vie et +1 vie maximum par point. Tes vies max passent à {max}.",
    sSpeedName: "Vitesse de mouvement", sSpeedDesc: "Bouton se déplace plus vite : +1 de vitesse par point.",
    sMagnetName: "Aimant", sMagnetDesc: "Les cœurs sont attirés vers Bouton de plus loin : +1 d'aimant par point.",
    sChanceName: "Chance", sChanceDesc: "+1 de chance par point : +2 % de cœurs dorés et de diamants.",
    rSkillsTitle: "Talents : permanents pendant la partie",
    rSkillsText: "Contrairement aux bonus, un talent dure jusqu'à la fin de la partie, même quand tu passes au chapitre suivant. Tous les 5 niveaux, tu gagnes 1 point à placer, et chaque talent monte jusqu'au niveau 4. Leurs icônes s'affichent à gauche de la fenêtre de jeu. Talents et bonus repartent à zéro à chaque nouvelle partie. L'arbre se débloque dans l'ordre : Robustesse d'abord, puis Vitesse et Aimant (1 point dans Robustesse), puis Chance (1 point dans Vitesse ou Aimant). Cadenas : verrouillé. Branche dorée : palier suivant débloqué.",
    rsSolid: "+1 vie et +1 vie maximum par point.",
    rsSpeed: "Bouton se déplace plus vite.",
    rsMagnet: "Attire les cœurs de plus loin.",
    rsChance: "Les cœurs dorés et les cœurs en diamant tombent plus souvent.",
    comboT: "Combo", comboP: "jusqu'à ×3", comboD: "Attrape des cœurs d'affilée : tous les 10 cœurs, les points montent (×1,5, ×2, ×2,5, puis ×3). Ça se cumule avec le bonus X2. Un cœur raté, un cœur brisé ou un couperet remet le combo à zéro, sauf si tu es protégé.",
    popCombo: "Combo ×{m} !", popComboLost: "Combo perdu",
    rOriginTitle: "L'histoire derrière le jeu",
    missionsBtn: "Missions", missionsTitle: "Missions de la semaine",
    missionsSub: "Tes progrès se cumulent sur toutes tes parties de la semaine.",
    missionsReset: "Nouvelles missions dans {d} jour(s)", mClaim: "Récupérer", mClaimed: "Récupéré ✓", popMission: "Mission accomplie !",
    tierEasy: "Facile", tierMid: "Moyenne", tierHard: "Difficile", tierBoss: "Boss",
    mBossWin: "Battre {n} boss", mDays: "Jouer {n} jours différents cette semaine", mGoldHearts: "Attraper {n} cœurs dorés", mDiamonds: "Attraper {n} diamants", mScrolls: "Attraper {n} parchemins", mCombo3: "Atteindre le combo ×3 ({n} cœurs d'affilée) {t} fois", mCleanStreak: "Passer {n} niveaux d'affilée sans perdre de vie", mChefWins: "Battre le Chef Sushi {n} fois", mChefNoHit: "Battre le Chef Sushi sans te faire toucher", mButcherNoHit: "Battre le Boucher aveugle sans te faire toucher", mHardBoss: "Battre un boss en difficulté ×2", mSpools: "Attraper {n} bobines de fil", mBossFast: "Battre un boss en moins de {n} secondes", mBossNoHit: "Battre un boss sans te faire toucher",
    mGames: "Jouer {n} parties", mHearts: "Attraper {n} cœurs", mCoins: "Ramasser {n} pièces d'or",
    mLevel: "Atteindre le niveau {n}", mCombo: "Faire un combo de {n}", mGifts: "Ouvrir {n} boîtes cadeaux",
    mCleavers: "Laisser tomber {n} couperets au sol", mComboMax: "Atteindre le combo ×3 ({n} cœurs d'affilée)", mLevelNR: "Atteindre le niveau {n} sans revivre",
    lHeartsTotal: "Cœurs",
    lHeartsGame: "Cœurs",
    lMaxLevel: "Niveau max",
    livesOne: "vie", livesMany: "vies",
    bossButcher: "Le Boucher aveugle", bossChef: "Le Chef Sushi",
    popBossIn: "Boss : {name} !", popSpool: "Recousu !", popBossDown: "{name} vaincu !", popBossReward: "+100 points · +3 diamants !",
    popWasabi: "Wasabi ! Ça pique !", pillWasabi: "Wasabi ! Ralenti",
    rBossTitle: "Boss : tous les 10 niveaux",
    rBossText: "Aux niveaux 10, 20, 30… un boss arrive en haut de l'écran et les objets normaux arrêtent de tomber. Attrape les bobines de fil qu'il laisse tomber pour vider sa barre de vie. Victoire : +100 points, +3 diamants et un parchemin. Le Boucher aveugle et le Chef Sushi viennent à tour de rôle, un peu plus solides à chaque retour.",
    bButcherP: "Niveaux 10, 30, 50…", bButcherD: "Sorti de « L'amour aveugle ». Il ne voit rien, alors il lance ses couperets un peu au hasard. Une ligne rouge et une ombre montrent où chacun va tomber : sors de la zone ! Plus il est blessé, plus il en lance.",
    bChefP: "Niveaux 20, 40, 60…", bChefD: "Sorti de « Trop de sushis ! ». Il fait pleuvoir des sushis (gros panda, donc plus facile à toucher) et des boules de wasabi. De temps en temps, il lance aussi ses baguettes : une ligne rouge montre où elles vont tomber. Plus il est blessé, plus il en lance.",
    chopT: "Baguettes du Chef", chopP: "−1 vie", chopD: "Le Chef Sushi lance ses baguettes comme le Boucher lance ses couperets : une ligne rouge montre où elles vont tomber. Écarte-toi ! Elles se plantent dans le sol un instant, sans danger. Pour le blesser, attrape les bobines de fil.",
    spoolT: "Bobine de fil", spoolP: "−1 vie au boss", spoolD: "Elle tombe seulement pendant un boss. Attrape-la pour recoudre ton cœur… et blesser le boss.",
    wasabiT: "Boule de wasabi", wasabiP: "Ralenti 3 sec. · −5 points", wasabiD: "Lancée par le Chef Sushi. Ça pique ! Bouton avance 2 fois moins vite et ton combo retombe à zéro. Lancée contre un mur, elle descend en zigzag d'un mur à l'autre, puis s'écrase au sol : suis sa trajectoire et écarte-toi. Une fois le Chef vaincu, il en tombe parfois jusqu'à la fin de la partie."
  },
  en: {
    collection: "Never Again Collection · The game",
    titleHtml: 'Heart <span class="coeur">Trap</span>',
    docTitle: "Never Again: Heart Trap",
    intro: "Button needs hearts to mend his own. Slide him around, catch the falling hearts… and dodge everything that can hurt him.",
    lScore: "Score", lLevel: "Level", lLives: "Lives", lGold: "Gold", lDiamonds: "Diamonds",
    shieldBadge: "Bonus shield active — hits left",
    startTitle: "Ready to help the bear?",
    play: "Start", playAgain: "Play again", menuBtn: "Main menu",
    overTitle: "Ouch!\nThat heart is broken…", overText: "Button will stitch himself up a little and come back.\nGreat game!",
    pauseTitle: "Paused", pauseSummary: "What you collected this game", pauseScore: "Score: {score} · Level {level}", pauseWarn: "If you quit now (Main menu or Restart), you lose the {g} gold and {d} diamond(s) from this game.",
    pause: "Pause", resume: "Resume", restart: "Restart", soundOn: "Sound: on", soundOff: "Sound: off",
    language: "Language",
    legendTitle: "What falls from the sky",
    i1t: "Red heart", i1p: "+10 points", i1d: "This is the one to catch.",
    i2t: "Golden heart", i2p: "+30 points", i2d: "It falls faster than the others, so keep your eyes open (the big one, not the button).",
    i3t: "Broken heart", i3p: "−10 points", i3d: "It looks like a real heart, but it breaks your score: let it fall.",
    i4t: "Sushi", i4p: "Big panda 5 sec.", i4d: "A nod to “Too Much Sushi!”: Button turns into a big panda, just like in the drawing. Wider to catch hearts, but heavier to move!",
    i5t: "Cleaver", i5p: "−1 life", i5d: "Straight out of “Blind Love”. This one, we never, ever touch.",
    i6t: "Gold coin", i6p: "+10 gold · rare", i6d: "A shiny button-shaped coin. It gives no points, it fills your gold counter.",
    i7t: "Diamond heart", i7p: "+1 diamond · very rare", i7d: "The game's treasure: it sparkles blue.",
    i8t: "Magic heart", i8p: "+1 life · rare", i8d: "The healing magic heart: it gives you 1 life back if you're missing one, otherwise nothing.",
    i9t: "Gift box", i9p: "Surprise! · rare", i9d: "What's inside? At random: 1 diamond, +20 gold or 1 life (nothing if your lives are full).",
    parchT: "Scroll", parchP: "Bonus cards · very rare", parchD: "About 1 object in 100. Catch it: the game pauses and you pick 1 bonus card out of 3.",
    i10t: "Level up", i10d: "Every 100 points, you level up: everything falls a little faster, and cleavers more and more often.",
    originHtml: "<strong>Where do the obstacles come from?</strong> From the collection itself: the cleaver was lying near Button in <strong>“Blind Love”</strong>, the sushi overflowed in <strong>“Too Much Sushi!”</strong>, and broken hearts… that's the whole story of <strong>Never Again</strong>.",
    footerHtml: 'A little game by ZiiGi Arts <span class="sig">@ziigi.arts</span> — Button says thank you.',
    totalsTitle: "Everything you collected this game",
    totHeart: "Red hearts", totGoldHeart: "Golden hearts", totBroken: "Broken hearts", totSushi: "Sushi",
    totCoin: "Gold coins", totDiamond: "Diamond hearts", totMagic: "Magic hearts", totGift: "Gift boxes", totScroll: "Scrolls",
    totSpool: "Thread spools", totBoss: "Bosses beaten",
    popLife: "+1 life!", popCoin: "+10 gold", popDiamond: "+1 diamond!",
    popSurpriseDiamond: "Surprise: +1 diamond!", popSurpriseGold: "Surprise: +20 gold!",
    popSurpriseLife: "Surprise: +1 life!",
    popShieldProtected: "Shield! Protected!", popShieldBroken: "Shield broken!", popOuch: "Ouch!", popPanda: "Big panda!", pillPanda: "Big panda!",
    popLevel: "Level {n}!", popScroll: "+1 skill point!", bonusSubScroll: "Scroll caught!",
    finalScore: "Score: {score} · Best: {best} · Best combo: {combo}",
    rebornBtnGold: "Come back to life — 100 gold", rebornBtnDiamond: "Come back to life — 5 diamonds",
    rebornReady: "You restart at level {level}, with all your lives.",
    rebornPayDiamond: "Not enough gold, but you can pay with your diamonds! You restart at level {level}, with all your lives.",
    rebornNoDiamond: "Not enough diamonds: you need 5, you have {x}.",
    rebornNoEither: "Not enough to come back: you need 100 gold (you have {g}) or 5 diamonds (you have {d}).",
    rebornDone: "No reborns left for this game — that was your last one!",
    bonusTitle: "Bonus!\nPick a card",
    bonusBarLabel: "Active bonuses",
    bonusSub: "Level {n} reached!",
    bonusLvl: "Level {n}", bonusNext: "Will reach level {n}", bonusNew: "New bonus!",
    bonusChosen: "{name} — level {n}!",
    bSlowName: "Slow time", bSlowDesc: "Falling objects slow down for {d} seconds. Breathe!",
    pillSlow: "Slow time!",
    bPointsName: "X2 Bonus", bPointsDesc: "Heart points are doubled for {d} seconds.",
    bShieldName: "Shield", bShieldDesc1: "It breaks on the first harmful object (cleaver, broken heart or wasabi).", bShieldDesc: "It blocks {d} harmful objects (cleaver, broken heart or wasabi), then breaks.",
    bPandaName: "Super Button", bPandaDesc: "Button turns big and invincible: no damage for {d} seconds.",
    pillSuperPanda: "Super Button!", popInvincible: "Invincible!", popFullLives: "Lives already full!",
    rbShield: "It blocks the cleaver, the broken heart and wasabi, then breaks. It takes 1, 2, then 3 hits depending on its level. The magic heart never gives a shield.",
    rbPanda: "Button turns big and invincible: no damage.",
    i11t: "Bonus cards", i11d: "When Button catches a scroll, the game pauses: pick 1 card out of 3. Each bonus goes up to level 3 and lasts 5, 10, then 15 seconds — except the shield, which has no timer. Active bonus icons show in the game window: on the right for slow time and X2, at the top for the shield and Super Button.",
    boardBtn: "Leaderboard", rulesBtn: "Rules", backBtn: "Back",
    boardTitle: "Leaderboard",
    boardSub: "The 10 best players. Your games are in pink: time to climb!",
    boardYou: "You",
    boardEmpty: "No games played yet — play your first game and come back to see your ranking!",
    boardMeta: "{hearts} hearts · level {level}",
    rulesTitle: "Game rules",
    rHowTitle: "How to play",
    rHowText: "Touch the screen and slide your finger: Button follows, and stops as soon as you lift it. On a computer: the mouse or the ← → arrow keys, and Space or P to pause. Catch the hearts, dodge the rest: whatever you let hit the ground costs you nothing.",
    rLivesTitle: "Lives and levels",
    rLivesText: "You start with 3 lives. Only the cleaver costs you one. Button's face shows how he feels: a smile at full health, a bandage when he's hurt, a tear and loose stitches at 1 life.",
    rMoneyTitle: "Gold and diamonds",
    rMoneyText: "Gold and diamonds carry over from game to game. Use them to come back to life and to buy things in the shop.",
    rRebornTitle: "Reborn: back to life",
    rRebornText: "Game over? Come back at the same level, with all your lives and bonuses. First reborn: 100 gold, or 5 diamonds if you're short on gold. Second reborn: 5 diamonds. Two max per game.",
    rbPoints: "Heart points are doubled.",
    rbSlow: "Objects fall more slowly.", skillsTitle: "Skill tree",
    skillPickSub: "Put your point into 1 skill.",
    skillPointsLabel: "{n} skill point available", skillPointsLabelN: "{n} skill points available",
    skillPointsNone: "No points yet — you earn 1 point every 5 levels during a game.",
    skillBarLabel: "Active skills",
    skillLvl: "Lv {n}",
    skillMaxed: "MAX",
    skillLocked: "Locked",
    skillReqOne: "Locked — 1 point in {name} to unlock",
    skillReqEither: "Locked — 1 point in {a} or {b} to unlock",
    skillChosen: "{name} — level {n}!",
    sSolidName: "Toughness", sSolidDesc: "+1 life and +1 maximum life per point. Your max lives go up to {max}.",
    sSpeedName: "Move speed", sSpeedDesc: "Button moves faster: +1 speed per point.",
    sMagnetName: "Magnet", sMagnetDesc: "Hearts are pulled toward Button from farther away: +1 magnet per point.",
    sChanceName: "Luck", sChanceDesc: "+1 luck per point: +2% golden hearts and diamond hearts.",
    rSkillsTitle: "Skills: last for the whole game",
    rSkillsText: "Unlike bonuses, a skill lasts until the end of the game, even when you move on to the next chapter. Every 5 levels, you get 1 point to place, and each skill goes up to level 4. Their icons show on the left of the game window. Skills and bonuses start over at zero each new game. The tree unlocks in order: Toughness first, then Move speed and Magnet (1 point in Toughness), then Luck (1 point in Move speed or Magnet). Padlock: locked. Gold branch: next tier unlocked.",
    rsSolid: "+1 life and +1 maximum life per point.",
    rsSpeed: "Button moves faster.",
    rsMagnet: "Pulls hearts from farther away.",
    rsChance: "Golden hearts and diamond hearts fall more often.",
    comboT: "Combo", comboP: "up to ×3", comboD: "Catch hearts in a row: every 10 hearts, points go up (×1.5, ×2, ×2.5, then ×3). It stacks with the X2 bonus. A missed heart, a broken heart or a cleaver resets the combo, unless you're protected.",
    popCombo: "Combo ×{m}!", popComboLost: "Combo lost",
    rOriginTitle: "The story behind the game",
    missionsBtn: "Missions", missionsTitle: "Weekly missions",
    missionsSub: "Your progress adds up across all your games of the week.",
    missionsReset: "New missions in {d} day(s)", mClaim: "Claim", mClaimed: "Claimed ✓", popMission: "Mission complete!",
    tierEasy: "Easy", tierMid: "Medium", tierHard: "Hard", tierBoss: "Boss",
    mBossWin: "Beat {n} boss", mDays: "Play on {n} different days this week", mGoldHearts: "Catch {n} golden hearts", mDiamonds: "Catch {n} diamonds", mScrolls: "Catch {n} scrolls", mCombo3: "Reach the ×3 combo ({n} hearts in a row) {t} times", mCleanStreak: "Clear {n} levels in a row without losing a life", mChefWins: "Beat the Sushi Chef {n} times", mChefNoHit: "Beat the Sushi Chef without getting hit", mButcherNoHit: "Beat the Blind Butcher without getting hit", mHardBoss: "Beat a boss on ×2 difficulty", mSpools: "Catch {n} thread spools", mBossFast: "Beat a boss in under {n} seconds", mBossNoHit: "Beat a boss without getting hit",
    mGames: "Play {n} games", mHearts: "Catch {n} hearts", mCoins: "Collect {n} gold coins",
    mLevel: "Reach level {n}", mCombo: "Get a {n} combo", mGifts: "Open {n} gift boxes",
    mCleavers: "Let {n} cleavers hit the ground", mComboMax: "Reach the ×3 combo ({n} hearts in a row)", mLevelNR: "Reach level {n} without a reborn",
    lHeartsTotal: "Hearts",
    lHeartsGame: "Hearts",
    lMaxLevel: "Best level",
    livesOne: "life", livesMany: "lives",
    bossButcher: "The Blind Butcher", bossChef: "The Sushi Chef",
    popBossIn: "Boss: {name}!", popSpool: "Stitched!", popBossDown: "{name} defeated!", popBossReward: "+100 points · +3 diamonds!",
    popWasabi: "Wasabi! It burns!", pillWasabi: "Wasabi! Slowed",
    rBossTitle: "Bosses: every 10 levels",
    rBossText: "At levels 10, 20, 30… a boss appears at the top of the screen and normal objects stop falling. Catch the thread spools it drops to empty its health bar. Victory: +100 points, +3 diamonds and a scroll. The Blind Butcher and the Sushi Chef take turns, a little tougher each time they come back.",
    bButcherP: "Levels 10, 30, 50…", bButcherD: "Straight out of “Blind Love”. He can't see a thing, so he throws his cleavers almost at random. A red line and a shadow show where each one will land: get out of the way! The more hurt he is, the more he throws.",
    bChefP: "Levels 20, 40, 60…", bChefD: "Straight out of “Too Much Sushi!”. He rains down sushi (big panda, so easier to hit) and wasabi balls. Now and then he also throws his chopsticks: a red line shows where they will land. The more hurt he is, the more he throws.",
    chopT: "Chef's chopsticks", chopP: "−1 life", chopD: "The Sushi Chef throws his chopsticks like the Butcher throws his cleavers: a red line shows where they will land. Step aside! They stick in the ground for a moment, harmless. To hurt him, catch the spools of thread.",
    spoolT: "Thread spool", spoolP: "−1 boss health", spoolD: "It only falls during a boss. Catch it to stitch your heart… and hurt the boss.",
    wasabiT: "Wasabi ball", wasabiP: "Slowed 3 sec. · −5 points", wasabiD: "Thrown by the Sushi Chef. It burns! Button moves half as fast and your combo drops to zero. Thrown at a wall, it zigzags down from wall to wall, then goes splat on the floor: follow its path and step aside. Once the Chef is beaten, one sometimes falls until the end of the game."
  },
  es: {
    collection: "Colección Never Again · El juego",
    titleHtml: 'La Trampa de <span class="coeur">Corazones</span>',
    docTitle: "Never Again: La Trampa de Corazones",
    intro: "Botón necesita corazones para remendar el suyo. Deslízalo, atrapa los corazones que caen… y esquiva todo lo que pueda hacerle daño.",
    lScore: "Puntos", lLevel: "Nivel", lLives: "Vidas", lGold: "Oro", lDiamonds: "Diamantes",
    shieldBadge: "Escudo bonus activo — golpes restantes",
    startTitle: "¿Listo para ayudar al osito?",
    play: "Empezar", playAgain: "Jugar otra vez", menuBtn: "Menú principal",
    overTitle: "¡Ay!\nEse corazón está roto…", overText: "Botón se coserá un poquito y volverá.\n¡Buena partida!",
    pauseTitle: "Pausa", pauseSummary: "Lo que recogiste en esta partida", pauseScore: "Puntos: {score} · Nivel {level}", pauseWarn: "Si sales ahora (Menú principal o Reiniciar), pierdes {g} de oro y {d} diamante(s) recogidos en esta partida.",
    pause: "Pausa", resume: "Continuar", restart: "Reiniciar", soundOn: "Sonido: sí", soundOff: "Sonido: no",
    language: "Idioma",
    legendTitle: "Lo que cae del cielo",
    i1t: "Corazón rojo", i1p: "+10 puntos", i1d: "Este es el que hay que atrapar.",
    i2t: "Corazón dorado", i2p: "+30 puntos", i2d: "Cae más rápido que los demás, así que abre bien el ojo (el grande, no el botón).",
    i3t: "Corazón roto", i3p: "−10 puntos", i3d: "Parece un corazón de verdad, pero rompe tu puntaje: déjalo caer.",
    i4t: "Sushi", i4p: "Panda gigante 5 seg.", i4d: "Un guiño a «¡Demasiado sushi!»: Botón se convierte en un panda gigante, como en el dibujo. ¡Más ancho para atrapar corazones, pero más pesado de mover!",
    i5t: "Cuchillo", i5p: "−1 vida", i5d: "Directo de «Amor ciego». Ese no se toca, nunca.",
    i6t: "Moneda de oro", i6p: "+10 oro · raro", i6d: "Una moneda con forma de botón que brilla. No da puntos, llena tu contador de oro.",
    i7t: "Corazón de diamante", i7p: "+1 diamante · muy raro", i7d: "El tesoro del juego: brilla en azul.",
    i8t: "Corazón mágico", i8p: "+1 vida · raro", i8d: "El corazón mágico que cura: te devuelve 1 vida si te falta una; si no, nada.",
    i9t: "Caja de regalo", i9p: "¡Sorpresa! · raro", i9d: "¿Qué hay dentro? Al azar: 1 diamante, +20 oro o 1 vida (nada si tus vidas están llenas).",
    parchT: "Pergamino", parchP: "Cartas bonus · muy raro", parchD: "Aproximadamente 1 objeto de cada 100. Atrápalo: el juego se pausa y eliges 1 carta bonus de 3.",
    i10t: "Subida de nivel", i10d: "Cada 100 puntos subes de nivel: todo cae un poco más rápido, y los cuchillos cada vez más seguido.",
    originHtml: "<strong>¿De dónde vienen los obstáculos?</strong> De la propia colección: el cuchillo estaba junto al oso en <strong>«Amor ciego»</strong>, el sushi rebosaba en <strong>«¡Demasiado sushi!»</strong>, y los corazones rotos… esa es toda la historia de <strong>Never Again</strong>.",
    footerHtml: 'Un jueguito de ZiiGi Arts <span class="sig">@ziigi.arts</span> — Botón te dice gracias.',
    totalsTitle: "Todo lo que recogiste en esta partida",
    totHeart: "Corazones rojos", totGoldHeart: "Corazones dorados", totBroken: "Corazones rotos", totSushi: "Sushi",
    totCoin: "Monedas de oro", totDiamond: "Corazones de diamante", totMagic: "Corazones mágicos", totGift: "Cajas de regalo", totScroll: "Pergaminos",
    totSpool: "Carretes de hilo", totBoss: "Jefes vencidos",
    popLife: "¡+1 vida!", popCoin: "+10 oro", popDiamond: "¡+1 diamante!",
    popSurpriseDiamond: "¡Sorpresa: +1 diamante!", popSurpriseGold: "¡Sorpresa: +20 oro!",
    popSurpriseLife: "¡Sorpresa: +1 vida!",
    popShieldProtected: "¡Escudo! ¡Protegido!", popShieldBroken: "¡Escudo roto!", popOuch: "¡Ay!", popPanda: "¡Panda gigante!", pillPanda: "¡Panda gigante!",
    popLevel: "¡Nivel {n}!", popScroll: "¡+1 punto de skill!", bonusSubScroll: "¡Pergamino atrapado!",
    finalScore: "Puntos: {score} · Récord: {best} · Combo máx.: {combo}",
    rebornBtnGold: "Volver a la vida — 100 oro", rebornBtnDiamond: "Volver a la vida — 5 diamantes",
    rebornReady: "Vuelves al nivel {level}, con todas tus vidas.",
    rebornPayDiamond: "No tienes suficiente oro, ¡pero puedes pagar con tus diamantes! Vuelves al nivel {level}, con todas tus vidas.",
    rebornNoDiamond: "No tienes suficientes diamantes: necesitas 5, tienes {x}.",
    rebornNoEither: "No tienes suficiente para volver: necesitas 100 oro (tienes {g}) o 5 diamantes (tienes {d}).",
    rebornDone: "Ya no quedan retornos para esta partida — ¡era el último!",
    bonusTitle: "¡Bonus!\nElige una carta",
    bonusBarLabel: "Bonus activos",
    bonusSub: "¡Nivel {n} alcanzado!",
    bonusLvl: "Nivel {n}", bonusNext: "Pasará al nivel {n}", bonusNew: "¡Bonus nuevo!",
    bonusChosen: "¡{name} — nivel {n}!",
    bSlowName: "Tiempo lento", bSlowDesc: "Los objetos que caen se ralentizan durante {d} segundos. ¡Respira!",
    pillSlow: "¡Tiempo lento!",
    bPointsName: "Bonus X2", bPointsDesc: "Los puntos de los corazones se duplican durante {d} segundos.",
    bShieldName: "Escudo", bShieldDesc1: "Se rompe con el primer objeto dañino (cuchillo, corazón roto o wasabi).", bShieldDesc: "Bloquea {d} objetos dañinos (cuchillo, corazón roto o wasabi) y luego se rompe.",
    bPandaName: "Súper Botón", bPandaDesc: "Botón se vuelve grande e invencible: ningún daño durante {d} segundos.",
    pillSuperPanda: "¡Súper Botón!", popInvincible: "¡Invencible!", popFullLives: "¡Vidas ya llenas!",
    rbShield: "Bloquea el cuchillo, el corazón roto y el wasabi, y luego se rompe. Aguanta 1, 2 y luego 3 golpes según su nivel. El corazón mágico nunca da un escudo.",
    rbPanda: "Botón se vuelve grande e invencible: ningún daño.",
    i11t: "Cartas bonus", i11d: "Cuando Botón atrapa un pergamino, el juego se pausa: elige 1 carta de 3. Cada bonus sube hasta el nivel 3 y dura 5, 10 y luego 15 segundos — salvo el escudo, que no tiene temporizador. Los iconos de los bonus activos se muestran en la ventana de juego: a la derecha el tiempo lento y el X2, arriba el escudo y el Súper Botón.",
    boardBtn: "Clasificación", rulesBtn: "Reglas", backBtn: "Volver",
    boardTitle: "Clasificación",
    boardSub: "Los 10 mejores jugadores. Tus partidas están en rosa: ¡a escalar!",
    boardYou: "Tú",
    boardEmpty: "Todavía no has jugado ninguna partida — ¡juega la primera y vuelve a ver tu clasificación!",
    boardMeta: "{hearts} corazones · nivel {level}",
    rulesTitle: "Reglas del juego",
    rHowTitle: "Cómo jugar",
    rHowText: "Toca la pantalla y desliza tu dedo: Botón te sigue y se detiene en cuanto levantas el dedo. En la computadora: el ratón o las flechas ← →, y Espacio o P para pausar. Atrapa los corazones, esquiva lo demás: lo que dejas caer al suelo no te cuesta nada.",
    rLivesTitle: "Vidas y niveles",
    rLivesText: "Empiezas con 3 vidas. Solo el cuchillo te quita una. La cara de Botón muestra cómo se siente: sonrisa con la salud llena, una curita cuando está herido, una lágrima y costuras sueltas con 1 vida.",
    rMoneyTitle: "Oro y diamantes",
    rMoneyText: "El oro y los diamantes se guardan de una partida a otra. Sirven para volver a la vida y para comprar en la tienda.",
    rRebornTitle: "Revivir",
    rRebornText: "¿Fin de la partida? Vuelve al mismo nivel, con todas tus vidas y tus bonus. 1.ª vez: 100 de oro, o 5 diamantes si el oro no alcanza. 2.ª vez: 5 diamantes. Máximo dos veces por partida.",
    rbPoints: "Los puntos de los corazones se duplican.",
    rbSlow: "Los objetos caen más despacio.", skillsTitle: "Árbol de skills",
    skillPickSub: "Pon tu punto en 1 skill.",
    skillPointsLabel: "{n} punto disponible", skillPointsLabelN: "{n} puntos disponibles",
    skillPointsNone: "Todavía no tienes puntos — ganas 1 punto cada 5 niveles durante una partida.",
    skillBarLabel: "Skills activos",
    skillLvl: "Nv {n}",
    skillMaxed: "MÁX",
    skillLocked: "Bloqueado",
    skillReqOne: "Bloqueado — 1 punto en {name} para desbloquear",
    skillReqEither: "Bloqueado — 1 punto en {a} o {b} para desbloquear",
    skillChosen: "¡{name} — nivel {n}!",
    sSolidName: "Robustez", sSolidDesc: "+1 vida y +1 vida máxima por punto. Tus vidas máximas suben a {max}.",
    sSpeedName: "Velocidad de movimiento", sSpeedDesc: "Botón se mueve más rápido: +1 de velocidad por punto.",
    sMagnetName: "Imán", sMagnetDesc: "Los corazones son atraídos hacia Botón desde más lejos: +1 de imán por punto.",
    sChanceName: "Suerte", sChanceDesc: "+1 de suerte por punto: +2 % de corazones dorados y de diamante.",
    rSkillsTitle: "Skills: duran toda la partida",
    rSkillsText: "A diferencia de los bonus, un skill dura hasta el final de la partida, incluso cuando pasas al capítulo siguiente. Cada 5 niveles ganas 1 punto para colocar, y cada skill sube hasta el nivel 4. Sus iconos se muestran a la izquierda de la ventana de juego. Skills y bonus vuelven a cero en cada partida nueva. El árbol se desbloquea en orden: Robustez primero, luego Velocidad e Imán (1 punto en Robustez), luego Suerte (1 punto en Velocidad o Imán). Candado: bloqueado. Rama dorada: siguiente nivel desbloqueado.",
    rsSolid: "+1 vida y +1 vida máxima por punto.",
    rsSpeed: "Botón se mueve más rápido.",
    rsMagnet: "Atrae los corazones desde más lejos.",
    rsChance: "Los corazones dorados y de diamante caen más seguido.",
    comboT: "Combo", comboP: "hasta ×3", comboD: "Atrapa corazones seguidos: cada 10 corazones, los puntos suben (×1,5, ×2, ×2,5 y luego ×3). Se suma al bonus X2. Un corazón perdido, un corazón roto o un cuchillo reinicia el combo, salvo si estás protegido.",
    popCombo: "¡Combo ×{m}!", popComboLost: "Combo perdido",
    rOriginTitle: "La historia detrás del juego",
    missionsBtn: "Misiones", missionsTitle: "Misiones de la semana",
    missionsSub: "Tu progreso se suma en todas tus partidas de la semana.",
    missionsReset: "Nuevas misiones en {d} día(s)", mClaim: "Recoger", mClaimed: "Recogido ✓", popMission: "¡Misión cumplida!",
    tierEasy: "Fácil", tierMid: "Media", tierHard: "Difícil", tierBoss: "Jefe",
    mBossWin: "Vencer {n} jefes", mDays: "Jugar {n} días distintos esta semana", mGoldHearts: "Atrapar {n} corazones dorados", mDiamonds: "Atrapar {n} diamantes", mScrolls: "Atrapar {n} pergaminos", mCombo3: "Llegar al combo ×3 ({n} corazones seguidos) {t} veces", mCleanStreak: "Pasar {n} niveles seguidos sin perder una vida", mChefWins: "Vencer al Chef Sushi {n} veces", mChefNoHit: "Vencer al Chef Sushi sin que te toquen", mButcherNoHit: "Vencer al Carnicero Ciego sin que te toquen", mHardBoss: "Vencer a un jefe en dificultad ×2", mSpools: "Atrapar {n} carretes de hilo", mBossFast: "Vencer a un jefe en menos de {n} segundos", mBossNoHit: "Vencer a un jefe sin que te toquen",
    mGames: "Jugar {n} partidas", mHearts: "Atrapar {n} corazones", mCoins: "Recoger {n} monedas de oro",
    mLevel: "Llegar al nivel {n}", mCombo: "Hacer un combo de {n}", mGifts: "Abrir {n} cajas de regalo",
    mCleavers: "Dejar caer {n} cuchillos al suelo", mComboMax: "Llegar al combo ×3 ({n} corazones seguidos)", mLevelNR: "Llegar al nivel {n} sin revivir",
    lHeartsTotal: "Corazones",
    lHeartsGame: "Corazones",
    lMaxLevel: "Nivel máx.",
    livesOne: "vida", livesMany: "vidas",
    bossButcher: "El Carnicero Ciego", bossChef: "El Chef Sushi",
    popBossIn: "¡Jefe: {name}!", popSpool: "¡Cosido!", popBossDown: "¡{name} vencido!", popBossReward: "¡+100 puntos · +3 diamantes!",
    popWasabi: "¡Wasabi! ¡Pica!", pillWasabi: "¡Wasabi! Lento",
    rBossTitle: "Jefes: cada 10 niveles",
    rBossText: "En los niveles 10, 20, 30… aparece un jefe arriba de la pantalla y los objetos normales dejan de caer. Atrapa los carretes de hilo que deja caer para vaciar su barra de vida. Victoria: +100 puntos, +3 diamantes y un pergamino. El Carnicero Ciego y el Chef Sushi se turnan, un poco más fuertes cada vez que vuelven.",
    bButcherP: "Niveles 10, 30, 50…", bButcherD: "Directo de «Amor ciego». No ve nada, así que lanza sus cuchillos casi al azar. Una línea roja y una sombra muestran dónde caerá cada uno: ¡apártate! Cuanto más herido está, más lanza.",
    bChefP: "Niveles 20, 40, 60…", bChefD: "Directo de «¡Demasiado sushi!». Hace llover sushi (panda gigante, así que es más fácil que te den) y bolas de wasabi. De vez en cuando también lanza sus palillos: una línea roja muestra dónde caerán. Cuanto más herido está, más lanza.",
    chopT: "Palillos del Chef", chopP: "−1 vida", chopD: "El Chef Sushi lanza sus palillos como el Carnicero lanza sus cuchillos: una línea roja muestra dónde caerán. ¡Apártate! Se clavan en el suelo un momento, sin peligro. Para herirlo, atrapa los carretes de hilo.",
    spoolT: "Carrete de hilo", spoolP: "−1 vida al jefe", spoolD: "Solo cae durante un jefe. Atrápalo para coser tu corazón… y herir al jefe.",
    wasabiT: "Bola de wasabi", wasabiP: "Lento 3 seg. · −5 puntos", wasabiD: "La lanza el Chef Sushi. ¡Pica! Botón avanza la mitad de rápido y tu combo vuelve a cero. Lanzada contra una pared, baja en zigzag de una pared a otra y luego se aplasta en el suelo: sigue su trayectoria y apártate. Una vez vencido el Chef, a veces cae alguna hasta el final de la partida."
  }
};

function t(key){ return (T[lang] && T[lang][key]) || T.fr[key] || key; }

function fmt(str, vars){
  return String(str).replace(/\{(\w+)\}/g, function(m, k){ return (vars && vars[k] != null) ? vars[k] : m; });
}

// Texte avec \n : la 1re ligne reste grande, la suite va sur une ligne à part.
function setLines(el, txt){
  var parts = String(txt).split("\n");
  el.textContent = parts[0];
  for (var i = 1; i < parts.length; i++){
    var s = document.createElement("span");
    s.className = "line-2";
    s.textContent = parts[i];
    el.appendChild(s);
  }
}

function applyLanguage(){
  document.documentElement.lang = lang;
  var nodes = document.querySelectorAll("[data-i18n]");
  for (var i = 0; i < nodes.length; i++){
    var key = nodes[i].getAttribute("data-i18n");
    if (!T[lang][key]) continue;
    if (nodes[i].hasAttribute("data-i18n-lines")) setLines(nodes[i], T[lang][key]);
    else nodes[i].textContent = T[lang][key];
  }
  document.getElementById("gameTitle").innerHTML = t("titleHtml");
  if (T[lang].docTitle) document.title = T[lang].docTitle;
  document.getElementById("originBox").innerHTML = t("originHtml");
  document.getElementById("siteFooter").innerHTML = t("footerHtml");
  btnStart.textContent = t("play");
  btnAgain.textContent = t("playAgain");
  btnRestart.textContent = t("restart");
  btnSound.textContent = soundOn ? t("soundOn") : t("soundOff");
  btnSound.setAttribute("aria-pressed", soundOn ? "true" : "false");
  btnPause.textContent = (state === "paused") ? t("resume") : t("pause");
  var lb = document.querySelectorAll(".lang-btn");
  for (var j = 0; j < lb.length; j++) lb[j].classList.toggle("is-active", lb[j].getAttribute("data-lang") === lang);
  if (state === "over"){ renderTotals(); updateRebornUI(); finalScore.textContent = finalScoreText(); renderOverStoryNote(); }
  if (state === "won") renderStoryEnd();
  if (overlayStory && !overlayStory.hidden) renderStory();
  if (state === "bonus") renderBonusCards(currentBonusChoices);
  if (state === "skill" || !overlaySkills.hidden) renderSkillGrids();
  if (!overlayBoard.hidden) renderBoard();
  if (overlayMissions && !overlayMissions.hidden) renderMissions();
  if (overlayShop && !overlayShop.hidden) renderShop();
  if (overlayProgress && !overlayProgress.hidden) renderProgress();
  if (shopUI.confirm) renderShopConfirm();
  livesKey = ""; // pour réécrire l'étiquette des vies dans la nouvelle langue
  renderHUD();
  lastBonusRailHtml = null;
  renderBonusBar(performance.now());
  renderSkillRail();
}


// ---------- Objets qui tombent ----------
// Images des objets (ITEM_IMAGES). Quand une image a fini de charger, les
// objets pré-rendus sont refaits pour l'utiliser.
var itemArt = {};
var ITEM_IMG_BOX = { heart: 2.3, gold: 2.3, broken: 2.3, magic: 2.3, coin: 1.85, wasabi: 1.9, diamond: 2.4, gift: 2.7, scroll: 2.8, sushi: 2.9, cleaver: 3.2 }; // taille de l'image × it.s
var ITEM_IMG_GLOW = { gold: "rgba(255,181,32,.85)", magic: "rgba(255,92,162,.9)", coin: "rgba(255,181,32,.8)", diamond: "rgba(94,230,245,.9)", scroll: "rgba(243,226,184,.75)" };
var ITEM_IMG_ROT = { coin: .4, wasabi: 0, scroll: .6 };
var itemArtTimer = 0;
function loadItemArt(){
  for (var k in ITEM_IMAGES){
    if (!ITEM_IMAGES[k]) continue;
    var im = new Image();
    im.onload = function(){
      clearTimeout(itemArtTimer);
      itemArtTimer = setTimeout(function(){ buildItemSprites(); fillBossArtSpans(); }, 30);
    };
    im.src = ITEM_IMAGES[k];
    itemArt[k] = im;
  }
}
function itemImg(key, size, cls){
  if (!ITEM_IMAGES[key]) return "";
  return '<img class="obj-ico' + (cls ? " " + cls : "") + '" src="' + ITEM_IMAGES[key] + '" width="' + size + '" height="' + size + '" alt="" aria-hidden="true">';
}
// Dessine l'image de l'objet s'il y en a une ; sinon retourne false (dessin de base).
function drawItemImage(it){
  var im = itemArt[it.type];
  if (!im || !im.complete || !im.naturalWidth) return false;
  var box = it.s * (ITEM_IMG_BOX[it.type] || 2.2);
  var rf = ITEM_IMG_ROT[it.type] !== undefined ? ITEM_IMG_ROT[it.type] : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  if (rf) ctx.rotate((it.rot || 0) * rf);
  if (ITEM_IMG_GLOW[it.type]){ ctx.shadowColor = ITEM_IMG_GLOW[it.type]; ctx.shadowBlur = 16; }
  ctx.drawImage(im, -box/2, -box/2, box, box);
  ctx.restore();
  return true;
}

function heartPath(x, y, s){
  ctx.beginPath();
  ctx.moveTo(x, y + s*0.92);
  ctx.bezierCurveTo(x - s*1.05, y + s*0.28, x - s*0.92, y - s*0.62, x - s*0.42, y - s*0.62);
  ctx.bezierCurveTo(x - s*0.14, y - s*0.62, x, y - s*0.34, x, y - s*0.12);
  ctx.bezierCurveTo(x, y - s*0.34, x + s*0.14, y - s*0.62, x + s*0.42, y - s*0.62);
  ctx.bezierCurveTo(x + s*0.92, y - s*0.62, x + s*1.05, y + s*0.28, x, y + s*0.92);
  ctx.closePath();
}

function drawHeartItem(it){
  if (drawItemImage(it)) return;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.rot);
  if (it.type === "gold"){
    ctx.shadowColor = "rgba(255,181,32,.85)"; ctx.shadowBlur = 16;
    heartPath(0, 0, it.s); ctx.fillStyle = "#ffb520"; ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2; ctx.strokeStyle = "#d98a00"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-it.s*.45, -it.s*.3); ctx.lineTo(-it.s*.28, it.s*.05);
    ctx.strokeStyle = "rgba(255,243,207,.9)"; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.stroke();
  } else if (it.type === "broken"){
    heartPath(0, 0, it.s); ctx.fillStyle = "#8d7bb5"; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#5d4a86"; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -it.s*.45); ctx.lineTo(-it.s*.18, -it.s*.05); ctx.lineTo(it.s*.08, it.s*.22); ctx.lineTo(-it.s*.12, it.s*.5); ctx.lineTo(0, it.s*.78);
    ctx.strokeStyle = "#2c1c4d"; ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.stroke();
  } else {
    heartPath(0, 0, it.s); ctx.fillStyle = "#ff3b5c"; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#c2183f"; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-it.s*.45, -it.s*.28); ctx.lineTo(-it.s*.3, it.s*.02);
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.stroke();
  }
  ctx.restore();
}

// Graphiques temporaires des nouveaux objets, dans le même style plat que le reste.
function drawCoin(it){
  if (drawItemImage(it)) return;
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot * .4);
  ctx.shadowColor = "rgba(255,181,32,.8)"; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(0, 0, it.s * .82, 0, Math.PI * 2);
  ctx.fillStyle = "#ffb520"; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.2; ctx.strokeStyle = "#d98a00"; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, it.s * .55, 0, Math.PI * 2);
  ctx.lineWidth = 1.8; ctx.strokeStyle = "#d98a00"; ctx.stroke();
  // Petite étoile au centre
  ctx.beginPath();
  var r1 = it.s * .34, r2 = it.s * .15;
  for (var i = 0; i < 10; i++){
    var a = -Math.PI/2 + i * Math.PI/5, r = (i % 2 === 0) ? r1 : r2;
    if (i === 0) ctx.moveTo(Math.cos(a)*r, Math.sin(a)*r); else ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
  }
  ctx.closePath(); ctx.fillStyle = "#fff3cf"; ctx.fill();
  ctx.restore();
}

function drawDiamondHeart(it){
  if (drawItemImage(it)) return;
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot);
  ctx.shadowColor = "rgba(94,230,245,.9)"; ctx.shadowBlur = 16;
  heartPath(0, 0, it.s); ctx.fillStyle = "#7ce7f4"; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2; ctx.strokeStyle = "#0e9bb5"; ctx.stroke();
  // Facettes façon diamant
  ctx.beginPath();
  ctx.moveTo(-it.s*.82, -it.s*.18); ctx.lineTo(it.s*.82, -it.s*.18);
  ctx.moveTo(0, -it.s*.5); ctx.lineTo(-it.s*.34, -it.s*.18); ctx.lineTo(0, it.s*.72); ctx.lineTo(it.s*.34, -it.s*.18); ctx.lineTo(0, -it.s*.5);
  ctx.strokeStyle = "rgba(230,251,255,.9)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
}

function drawMagicHeart(it){
  if (drawItemImage(it)) return;
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot);
  ctx.shadowColor = "rgba(255,92,162,.9)"; ctx.shadowBlur = 16;
  heartPath(0, 0, it.s); ctx.fillStyle = "#ff5ca2"; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2; ctx.strokeStyle = "#d61c69"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-it.s*.45, -it.s*.28); ctx.lineTo(-it.s*.3, it.s*.02);
  ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.stroke();
  // Étincelles autour
  ctx.fillStyle = "#fff0f7";
  var tw = .7 + Math.sin(it.sway * 6) * .3;
  [[-1.05,-.75,.20],[1.0,-.55,.15],[.85,.45,.13]].forEach(function(sp){
    var sx = sp[0]*it.s, sy = sp[1]*it.s, r = sp[2]*it.s*tw;
    ctx.beginPath();
    ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r*.32, sy - r*.32); ctx.lineTo(sx + r, sy); ctx.lineTo(sx + r*.32, sy + r*.32); ctx.lineTo(sx, sy + r); ctx.lineTo(sx - r*.32, sy + r*.32); ctx.lineTo(sx - r, sy); ctx.lineTo(sx - r*.32, sy - r*.32);
    ctx.closePath(); ctx.fill();
  });
  ctx.restore();
}

function drawGift(it){
  if (drawItemImage(it)) return;
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot);
  var w = it.s * 1.9, h = it.s * 1.55;
  // Boîte violette
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-w/2, -h*.18, w, h*.68, 3); else ctx.rect(-w/2, -h*.18, w, h*.68);
  ctx.fillStyle = "#7c3aed"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#5b21b6"; ctx.stroke();
  // Couvercle rose
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-w*.56, -h*.5, w*1.12, h*.36, 4); else ctx.rect(-w*.56, -h*.5, w*1.12, h*.36);
  ctx.fillStyle = "#ff2e88"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#c2185b"; ctx.stroke();
  // Ruban doré vertical
  ctx.fillStyle = "#ffb520";
  ctx.fillRect(-it.s*.16, -h*.5, it.s*.32, h);
  // Boucle du ruban
  ctx.beginPath(); ctx.ellipse(-it.s*.3, -h*.62, it.s*.3, it.s*.17, -.5, 0, Math.PI*2); ctx.fill();
  ctx.lineWidth = 1.6; ctx.strokeStyle = "#d98a00"; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(it.s*.3, -h*.62, it.s*.3, it.s*.17, .5, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// Parchemin : un rouleau beige noué d'un ruban rouge, avec des lignes d'écriture.
// C'est lui qui donne les points de skill (voir la capture dans la boucle de jeu).
function drawScroll(it){
  if (drawItemImage(it)) return;
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot * .6);
  var w = it.s * 1.75, h = it.s * 2.05;
  ctx.shadowColor = "rgba(243,226,184,.75)"; ctx.shadowBlur = 13;
  // Corps du parchemin
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-w/2, -h/2 + it.s*.18, w, h - it.s*.36, 3); else ctx.rect(-w/2, -h/2 + it.s*.18, w, h - it.s*.36);
  ctx.fillStyle = "#f3e2b8"; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2; ctx.strokeStyle = "#c9a45c"; ctx.stroke();
  // Rouleaux en haut et en bas (ellipses)
  ctx.beginPath(); ctx.ellipse(0, -h/2 + it.s*.18, w/2, it.s*.30, 0, 0, Math.PI*2);
  ctx.fillStyle = "#e8cf96"; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -h/2 + it.s*.18, w*.26, it.s*.15, 0, 0, Math.PI*2);
  ctx.fillStyle = "#d9b96e"; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, h/2 - it.s*.18, w/2, it.s*.30, 0, 0, Math.PI*2);
  ctx.fillStyle = "#e8cf96"; ctx.fill(); ctx.stroke();
  // Lignes d'écriture
  ctx.beginPath();
  ctx.moveTo(-w*.3, -h*.12); ctx.lineTo(w*.3, -h*.12);
  ctx.moveTo(-w*.3, h*.06); ctx.lineTo(w*.3, h*.06);
  ctx.moveTo(-w*.3, h*.24); ctx.lineTo(w*.12, h*.24);
  ctx.strokeStyle = "rgba(150,110,50,.75)"; ctx.lineWidth = 1.8; ctx.lineCap = "round"; ctx.stroke();
  // Ruban rouge noué au milieu
  ctx.fillStyle = "#ff3b5c";
  ctx.fillRect(-w/2, -it.s*.13, w, it.s*.26);
  ctx.beginPath(); ctx.arc(0, 0, it.s*.17, 0, Math.PI*2);
  ctx.fillStyle = "#ffb520"; ctx.fill();
  ctx.lineWidth = 1.4; ctx.strokeStyle = "#d98a00"; ctx.stroke();
  ctx.restore();
}

function drawSushi(it){
  if (drawItemImage(it)) return;
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot);
  var w = it.s*2.1, h = it.s*1.15;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-w/2, -h*0.1, w, h*0.85, h*0.4); else ctx.rect(-w/2, -h*0.1, w, h*0.85);
  ctx.fillStyle = "#ffffff"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#d9d2e8"; ctx.stroke();
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-w*0.36, -h*0.62, w*0.72, h*0.68, h*0.3); else ctx.rect(-w*0.36, -h*0.62, w*0.72, h*0.68);
  ctx.fillStyle = "#ff8a4c"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#e56a26"; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-w*0.16, -h*0.55); ctx.lineTo(-w*0.18, h*0.0);
  ctx.moveTo(0, -h*0.58); ctx.lineTo(-w*0.02, h*0.02);
  ctx.moveTo(w*0.16, -h*0.55); ctx.lineTo(w*0.14, h*0.0);
  ctx.strokeStyle = "rgba(255,217,189,.95)"; ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.stroke();
  ctx.restore();
}

function drawCleaver(it){
  if (drawItemImage(it)) return;
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot);
  var w = it.s*2.2, h = it.s*1.5;
  ctx.beginPath();
  ctx.moveTo(-w/2, -h/2);
  ctx.lineTo(w*0.18, -h/2);
  ctx.lineTo(w*0.18, h*0.08);
  ctx.quadraticCurveTo(w*0.18, h/2, -w*0.08, h/2);
  ctx.lineTo(-w/2, h/2);
  ctx.closePath();
  ctx.fillStyle = "#cfd6e4"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#8b96ad"; ctx.stroke();
  ctx.beginPath(); ctx.arc(-w*0.32, -h*0.26, it.s*0.14, 0, Math.PI*2);
  ctx.fillStyle = "#221038"; ctx.fill();
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(w*0.18, -h*0.4, w*0.34, h*0.3, h*0.14); else ctx.rect(w*0.18, -h*0.4, w*0.34, h*0.3);
  ctx.fillStyle = "#8a5a2b"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#5f3c17"; ctx.stroke();
  ctx.restore();
}

// Bobine de fil (boss) : c'est en l'attrapant qu'on blesse le boss.
// Dessin de base — remplaçable par une image dans BOSS_IMAGES.spool.
function drawSpool(it){
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot * .5);
  var s = it.s;
  ctx.shadowColor = "rgba(215,246,81,.85)"; ctx.shadowBlur = 14;
  ctx.fillStyle = "#ff5ca2"; ctx.strokeStyle = "#d61c69"; ctx.lineWidth = 2;
  ctx.fillRect(-s*.6, -s*.6, s*1.2, s*1.2);
  ctx.shadowBlur = 0;
  ctx.strokeRect(-s*.6, -s*.6, s*1.2, s*1.2);
  ctx.beginPath();
  for (var i = -2; i <= 2; i++){ ctx.moveTo(-s*.6, i*s*.22 - s*.05); ctx.lineTo(s*.6, i*s*.22 + s*.05); }
  ctx.strokeStyle = "rgba(255,240,247,.85)"; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = "#c98a4b"; ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 2;
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-s*.92, -s*.98, s*1.84, s*.4, 4); else ctx.rect(-s*.92, -s*.98, s*1.84, s*.4);
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-s*.92, s*.58, s*1.84, s*.4, 4); else ctx.rect(-s*.92, s*.58, s*1.84, s*.4);
  ctx.fill(); ctx.stroke();
  // aiguille plantée dans la bobine
  ctx.beginPath(); ctx.moveTo(s*.2, -s*.2); ctx.lineTo(s*1.05, -s*1.05);
  ctx.strokeStyle = "#e6ebf5"; ctx.lineWidth = 2.2; ctx.lineCap = "round"; ctx.stroke();
  ctx.restore();
}

// Baguettes (Chef Sushi) : il les lance comme des couperets annoncés (−1 vie).
// Lancées en l'air, elles se plantent dans le sol si on les rate ; Bouton
// peut alors aller les ramasser. Dessin de base — remplaçable par
// une image dans BOSS_IMAGES.chopsticks (pointes vers le bas).
var CHOPSTICKS_STAY = 1.5;   // secondes plantées dans le sol (sans danger) avant de disparaître
function chopLen(it){ return it.s * 4; }
function drawChopsticks(it){
  var s = it.s, L = chopLen(it);
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot);
  if (it.planted && it.plantT < 1) ctx.globalAlpha = (Math.floor(it.plantT * 8) % 2) ? .35 : 1; // clignote avant de partir
  if (!drawArt("chopsticks", 0, 0, L)){
    ctx.shadowColor = "rgba(215,246,81,.85)"; ctx.shadowBlur = 12;
    for (var k = -1; k <= 1; k += 2){
      ctx.save();
      ctx.rotate(k * .07);
      ctx.translate(k * s * .22, 0);
      // baguette : large en haut, fine en bas
      ctx.beginPath();
      ctx.moveTo(-s*.19, -L/2); ctx.lineTo(s*.19, -L/2);
      ctx.lineTo(s*.07, L/2); ctx.lineTo(-s*.07, L/2); ctx.closePath();
      ctx.fillStyle = "#b9773a"; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.6; ctx.strokeStyle = "#3b1d0c"; ctx.stroke();
      // bout décoré (bleu, puis bande orange) comme sur ton motif
      ctx.fillStyle = "#3d8fb5"; ctx.fillRect(-s*.17, -L/2 + 1, s*.34, L*.09);
      ctx.fillStyle = "#ff8a2b"; ctx.fillRect(-s*.16, -L/2 + L*.09, s*.32, L*.035);
      ctx.restore();
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// Boule de wasabi (lancée par le Chef Sushi) — remplaçable par BOSS_IMAGES.wasabi.
// Un vrai monticule de wasabi : une spirale comme la pâte qu'on pose à côté
// des sushis, pas une simple boule verte.
function drawWasabi(it){
  if (drawItemImage(it)) return;
  ctx.save();
  ctx.translate(it.x, it.y);
  var s = it.s;
  ctx.lineCap = "round";
  // monticule en spirale : base large, pointe recourbée en haut
  ctx.beginPath();
  ctx.moveTo(-s*.8, s*.55);
  ctx.bezierCurveTo(-s*.82, -s*.15, -s*.5, -s*.5, -s*.12, -s*.62);
  ctx.quadraticCurveTo(s*.05, -s*.95, s*.22, -s*.7);
  ctx.bezierCurveTo(s*.55, -s*.55, s*.82, -s*.1, s*.8, s*.55);
  ctx.quadraticCurveTo(0, s*.8, -s*.8, s*.55);
  ctx.closePath();
  ctx.fillStyle = "#7ccf3a"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#3f8a14"; ctx.stroke();
  // spirale de la pâte
  ctx.beginPath();
  ctx.moveTo(-s*.55, s*.15); ctx.quadraticCurveTo(-s*.1, -s*.05, s*.4, s*.05);
  ctx.moveTo(-s*.4, s*0.4); ctx.quadraticCurveTo(0, s*.25, s*.5, s*.35);
  ctx.strokeStyle = "rgba(63,138,20,.55)"; ctx.lineWidth = 1.8; ctx.stroke();
  // reflet
  ctx.beginPath(); ctx.arc(-s*.38, -s*.32, s*.16, 0, Math.PI*2);
  ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill();
  // petits yeux fâchés
  ctx.fillStyle = "#1d3a08";
  ctx.beginPath(); ctx.arc(-s*.25, s*.1, s*.09, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(s*.25, s*.1, s*.09, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-s*.42, -s*.08); ctx.lineTo(-s*.1, s*.02); ctx.moveTo(s*.42, -s*.08); ctx.lineTo(s*.1, s*.02);
  ctx.strokeStyle = "#1d3a08"; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
}

// ---------- Sprites pré-rendus des objets qui tombent ----------
// Chaque objet est dessiné UNE seule fois, au démarrage, dans un canvas hors
// écran (halo compris), puis la boucle ne fait que poser l'image toute prête.
// Taille réduite de 512 à 320 px (zoom 2,5) : même rendu à l'écran, même
// sur écran Retina, mais environ 2,5× moins de mémoire graphique — utile
// sur les petits téléphones. En cas de souci, itemSprites reste à null et
// la boucle retombe sur le dessin vectoriel d'origine.
var SPR_SIZE = 320, SPR_S = 26, SPR_ZOOM = 2.5;
var itemSprites = null;
function buildItemSprites(){
  var realCtx = ctx;
  try {
    var drawFns = { heart: drawHeartItem, gold: drawHeartItem, broken: drawHeartItem, coin: drawCoin, diamond: drawDiamondHeart, magic: drawMagicHeart, gift: drawGift, scroll: drawScroll, sushi: drawSushi, cleaver: drawCleaver, spool: drawSpool, wasabi: drawWasabi };
    var built = {};
    for (var key in drawFns){
      var c = document.createElement("canvas");
      c.width = SPR_SIZE; c.height = SPR_SIZE;
      var sctx = c.getContext("2d");
      sctx.translate(SPR_SIZE / 2, SPR_SIZE / 2);
      sctx.scale(SPR_ZOOM, SPR_ZOOM);
      ctx = sctx;
      drawFns[key]({ type: key, x: 0, y: 0, s: SPR_S, rot: 0, sway: 1.3 });
      built[key] = c;
    }
    itemSprites = built;
  } catch (err) { itemSprites = null; }
  ctx = realCtx;
}
function drawItemSprite(it){
  var disp = SPR_SIZE * it.s / (SPR_S * SPR_ZOOM);
  var rotF = it.type === "coin" ? .4 : (it.type === "scroll" ? .6 : (it.type === "spool" ? .5 : (it.type === "wasabi" ? 0 : 1)));
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.rot * rotF);
  if (it.splatT !== undefined){
    // Écrapoutie : elle s'aplatit d'un coup contre le sol, tremble, puis s'efface
    var st = it.splatT, flat = Math.min(1, st / .1);
    var wob = st > .1 ? Math.sin((st - .1) * 38) * .08 * Math.max(0, 1 - (st - .1) * 4) : 0;
    var sx = 1 + .75 * flat + wob, sy = 1 - .62 * flat - wob;
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, st - .35) / (WASABI_BALL.splatTime - .35));
    ctx.translate(0, it.s * .9 * (1 - sy)); // le bas reste collé au sol
    ctx.scale(sx, sy);
  } else if (it.squash > 0){ // la balle s'écrase un peu en rebondissant
    var sq = .28 * it.squash;
    if (it.sqWall) ctx.scale(1 - sq, 1 + sq); else ctx.scale(1 + sq, 1 - sq);
  }
  ctx.drawImage(itemSprites[it.type], -disp / 2, -disp / 2, disp, disp);
  ctx.restore();
}

function pickType(){
  // Chance : le SKILL Chance ajoute +2 % par point, pour toute la partie,
  // pris sur la part des cœurs rouges.
  var luckSkill = skillLevels.chancePerm * 0.02;
  var goldP = 0.06 + luckSkill;    // cœur doré : 6 % de base
  var diamondP = 0.01 + luckSkill; // diamant : 1 % de base
  var heartP = 0.47 - (goldP - 0.06) - (diamondP - 0.01) - (chefBeaten ? 0.03 : 0); // 47 % : les 2 % retirés au parchemin vont aux cœurs rouges
  // Couperets : leur part augmente avec le niveau (+2 points de % par
  // niveau : 12 % au niveau 1, 20 % au niveau 5, plafond de 30 % à
  // partir du niveau 10). La part gagnée est prise sur les cœurs rouges.
  var cleaverP = Math.min(0.30, 0.12 + (level - 1) * 0.02);
  heartP -= (cleaverP - 0.12);
  if (heartP < 0.10) heartP = 0.10;
  var r = Math.random(), acc = 0;
  acc += heartP;   if (r < acc) return "heart";
  acc += goldP;    if (r < acc) return "gold";
  acc += 0.14;     if (r < acc) return "broken";
  acc += 0.10;     if (r < acc) return "sushi";
  acc += cleaverP; if (r < acc) return "cleaver";
  acc += 0.05;     if (r < acc) return "coin";    // rare : +10 or
  acc += diamondP; if (r < acc) return "diamond"; // très rare : +1 diamant
  acc += 0.03;     if (r < acc) return "magic";   // rare : +1 vie seulement, jamais de bouclier
  acc += 0.01;     if (r < acc) return "scroll";  // très rare : +1 point de skill (1 %)
  // Wasabi : rare (3 %), seulement une fois le Chef Sushi vaincu dans la partie
  if (chefBeaten){ acc += 0.03; if (r < acc) return wasabiCount() < WASABI_BALL.maxOnScreen ? "wasabi" : "heart"; }
  return "gift";                                  // rare : surprise au hasard
}

// ---------- Placement juste des objets ----------
// Avant de faire apparaître un objet, on vérifie qu'un joueur parfait
// pourrait encore attraper TOUS les cœurs à l'écran sans toucher un
// couperet ni un cœur brisé : on suit, dans le temps, toutes les
// positions que l'ourson peut atteindre (avec la vitesse du clavier,
// la plus lente) et on teste plusieurs positions de départ pour le
// nouvel objet. Résultat : ça peut être difficile, jamais impossible,
// et un cœur ne tombe jamais pile en face d'un mauvais objet.
var lastCatchInfo = null;
function isGoodHeart(type){ return type === "heart" || type === "gold" || type === "magic" || type === "diamond"; }
function isHazard(type){ return type === "cleaver" || type === "broken" || type === "bit" || type === "chopsticks"; }

function fairGeometry(){
  var ci = lastCatchInfo;
  var halfW = ci ? ci.halfW : 52*S;
  return {
    y: ci ? ci.y : H - 110*S,
    winH: ci ? ci.winH : 58*S,
    catchR: Math.max(12*S, halfW - 12*S),   // marge : pas besoin d'être au pixel près
    hazardR: halfW + 10*S,                  // marge pour le balancement des objets
    speed: 170 * S * (1 + skillLevels.speed * 0.25) * 0.85 * (lastLoopNow < wasabiUntil ? 0.5 : 1),
    minX: Math.min(W/2, 46*S), maxX: Math.max(W/2, W - 46*S)
  };
}

// Instants (en secondes) où l'objet entre et sort de la zone d'attrapage.
function itemWindow(it, g){
  if (it.vy <= 0) return null;
  var tIn = (g.y - it.y) / it.vy, tOut = (g.y + g.winH - it.y) / it.vy;
  if (tOut < 0) return null; // déjà passé
  return { tIn: Math.max(0, tIn), tOut: tOut, tRaw: tIn };
}

function scheduleFeasible(list, g, startLo, startHi){
  var ev = [];
  for (var i=0;i<list.length;i++){
    var it = list[i], good = isGoodHeart(it.type), bad = isHazard(it.type);
    if ((!good && !bad) || it.dead) continue;
    // Objets lancés en arc par le Chef Sushi : trajectoire trop variable, on ne les compte pas.
    if (it.vx) continue;
    var w = itemWindow(it, g); if (!w) continue;
    // Un cœur est attrapé dès qu'il entre dans la zone. S'il y est déjà,
    // c'est trop tard pour lui : on ne le compte plus.
    if (good){ if (w.tRaw >= 0) ev.push({ t: w.tRaw, x: it.x, kind: 1 }); }
    else {
      // Un mauvais objet reste dangereux pendant toute sa traversée de la zone.
      ev.push({ t: w.tIn, x: it.x, kind: 0, id: i });
      ev.push({ t: w.tOut, x: it.x, kind: 2, id: i });
    }
  }
  // À temps égal : le danger commence avant le cœur, et finit après.
  ev.sort(function(a, b){ return (a.t - b.t) || (a.kind - b.kind); });
  var ivs = [[startLo, startHi]], tPrev = 0, active = [];
  for (var k=0;k<ev.length;k++){
    var e = ev[k], grow = g.speed * Math.max(0, e.t - tPrev);
    tPrev = Math.max(tPrev, e.t);
    // L'ourson peut s'être déplacé, mais sans traverser un danger actif.
    var grown = [];
    for (var a=0;a<ivs.length;a++){
      var o0 = ivs[a][0], o1 = ivs[a][1];
      var lo = Math.max(g.minX, o0 - grow), hi = Math.min(g.maxX, o1 + grow);
      for (var h=0;h<active.length;h++){
        var hx = active[h].x;
        if (o1 <= hx - g.hazardR) hi = Math.min(hi, hx - g.hazardR);
        else if (o0 >= hx + g.hazardR) lo = Math.max(lo, hx + g.hazardR);
      }
      if (lo <= hi) grown.push([lo, hi]);
    }
    grown.sort(function(p, q){ return p[0] - q[0]; });
    var merged = [];
    for (var m=0;m<grown.length;m++){
      if (merged.length && grown[m][0] <= merged[merged.length-1][1]) merged[merged.length-1][1] = Math.max(merged[merged.length-1][1], grown[m][1]);
      else merged.push(grown[m]);
    }
    var next = [];
    if (e.kind === 2){
      for (var r=0;r<active.length;r++) if (active[r].id === e.id){ active.splice(r, 1); break; }
      next = merged;
    } else {
      for (var b=0;b<merged.length;b++){
        var L = merged[b][0], Hh = merged[b][1];
        if (e.kind === 1){
          // Il doit être sous le cœur.
          L = Math.max(L, e.x - g.catchR); Hh = Math.min(Hh, e.x + g.catchR);
          if (L <= Hh) next.push([L, Hh]);
        } else {
          // Il doit être hors de portée du mauvais objet qui arrive.
          var cL = e.x - g.hazardR, cH = e.x + g.hazardR;
          if (L <= cL) next.push([L, Math.min(Hh, cL)]);
          if (Hh >= cH) next.push([Math.max(L, cH), Hh]);
        }
      }
      if (e.kind === 0) active.push({ id: e.id, x: e.x });
    }
    if (!next.length) return false;
    ivs = next;
  }
  return true;
}

// =====================================================================
//  BOULE DE WASABI : UNE BALLE QUI REBONDIT
//  Elle est toujours lancée contre le mur de gauche ou de droite, puis
//  descend en zigzag en rebondissant d'un mur à l'autre. Elle s'écrase
//  dès qu'elle touche le sol (« écrapoutie ») et disparaît. Elle touche Bouton n'importe où sur le corps.
// =====================================================================
var WASABI_BALL = {
  gravity: 0.35,       // force de la chute (× hauteur de la scène par seconde²)
  maxFall: 0.55,       // vitesse de chute maximale (× hauteur de la scène par seconde)
  speed: 190,          // vitesse de côté au lancer (+ un peu de hasard)
  wallBounce: 0.92,    // garde 92 % de sa vitesse en rebondissant sur un mur
  floorBounce: 0.72,   // garde 72 % de sa vitesse en rebondissant sur le sol
  bounces: 0,          // rebonds au sol avant de s'écraser : 0 = zigzag entre les murs, écrasée au sol
  bossBounces: 0,      // pareil pour une boule lancée par un boss
  maxOnScreen: 2,      // jamais plus de 2 boules de wasabi en même temps
  splatTime: 0.75      // durée de l'animation d'écrasement, en secondes
};
function wasabiCount(){
  var n = 0;
  for (var i = 0; i < items.length; i++) if (items[i].type === "wasabi" && !items[i].dead && items[i].splatT === undefined) n++;
  return n;
}
function wasabiFloorY(it){ return H - 12*S - it.s * .85; }
function makeWasabiBall(it, side, power){
  it.ball = true; it.bounces = 0; it.squash = 0; it.sqWall = false;
  it.maxBounces = it.fromBoss ? WASABI_BALL.bossBounces : WASABI_BALL.bounces;
  it.s = 15*S;
  it.vx = (side || (Math.random() < .5 ? -1 : 1)) * (WASABI_BALL.speed + Math.random() * 90 + (power || 0)) * S;
  it.vy = (30 + Math.random() * 70) * (H/540);
  it.rot = 0; it.vr = 0;
}
function updateWasabiBall(it, dt){
  if (it.splatT !== undefined){ // en train de s'écraser : elle ne bouge plus
    it.splatT += dt;
    if (it.splatT >= WASABI_BALL.splatTime) it.dead = true;
    return;
  }
  it.vy = Math.min(it.vy + WASABI_BALL.gravity * H * dt, WASABI_BALL.maxFall * H);
  it.x += it.vx * dt;
  it.y += it.vy * dt;
  var r = it.s * .85;
  if (it.x < r){ it.x = r; it.vx = Math.abs(it.vx) * WASABI_BALL.wallBounce; it.squash = 1; it.sqWall = true; }
  if (it.x > W - r){ it.x = W - r; it.vx = -Math.abs(it.vx) * WASABI_BALL.wallBounce; it.squash = 1; it.sqWall = true; }
  var floor = wasabiFloorY(it);
  if (it.y > floor && it.vy > 0){
    if (it.bounces < it.maxBounces){
      it.y = floor; it.vy = -it.vy * WASABI_BALL.floorBounce; it.bounces++;
      it.squash = 1; it.sqWall = false;
    } else {
      // dernier contact avec le sol : la boule s'écrase (« écrapoutie »)
      it.y = floor; it.vx = 0; it.vy = 0; it.squash = 0;
      it.splatT = 0;
      burstHeart(it.x, floor + r * .6, ["#22e01f", "#7ccf3a", "#c8ff9a"]);
    }
  }
  if (it.squash > 0) it.squash = Math.max(0, it.squash - dt * 7);
}

function spawn(forcedType){
  var type = forcedType || pickType();
  // La vitesse de chute monte de 16 % par niveau, plafonnée au niveau 15
  // (×3,24) : au-delà, les objets devenaient trop rapides pour être lisibles.
  var speedBase = (95 + Math.random()*55) * (1 + Math.min(level - 1, 14)*0.16);
  if (type === "gold") speedBase *= 1.3;
  if (hardNow) speedBase *= HARD_MODE.fallSpeed;
  var it = {
    type: type,
    x: 30*S + Math.random() * (W - 60*S),
    y: -30,
    vy: speedBase * (H/540),
    s: (type === "sushi" || type === "cleaver" || type === "gift") ? 15*S + Math.random()*3*S : 17*S + Math.random()*4*S,
    rot: (Math.random() - .5) * .3,
    vr: (Math.random() - .5) * .8,
    sway: Math.random() * Math.PI * 2
  };
  // Le wasabi est lancé contre un mur et rebondit comme une balle
  if (type === "wasabi") makeWasabiBall(it, 0, 0);

  if (isGoodHeart(type) || isHazard(type)){
    var g = fairGeometry();
    // Petite réserve de sécurité au moment du placement.
    g.speed *= 0.9; g.catchR -= 4*S; g.hazardR += 4*S;
    var trial = items.concat(bossWarningItems(), [it]);
    var xMin = 30*S, xMax = W - 30*S;
    // D'abord depuis la vraie position de l'ourson ; si le joueur a déjà
    // laissé filer un cœur, on vérifie au moins qu'un joueur parfait
    // placé n'importe où pourrait s'en sortir.
    var starts = [[bear.x, bear.x], [g.minX, g.maxX]];
    var found = false;
    for (var st=0; st<starts.length && !found; st++){
      // 16 essais au hasard, puis une grille régulière pour ne rien rater.
      for (var tries=0; tries<16+36; tries++){
        if ((tries > 0 || st > 0) && tries < 16) it.x = xMin + Math.random() * (xMax - xMin);
        else if (tries >= 16) it.x = xMin + ((tries - 16 + Math.random()) / 36) * (xMax - xMin);
        if (scheduleFeasible(trial, g, starts[st][0], starts[st][1])){ found = true; break; }
      }
    }
    if (!found){
      // Aucun endroit sûr pour ce mauvais objet : on ne le lance pas.
      if (isHazard(type)) return;
      // Pour un cœur : on le place au moins loin de tout mauvais objet
      // qui arrive au même moment.
      var w0 = itemWindow(it, g), bestX = it.x, bestD = -1;
      for (var c=0;c<28;c++){
        var cx = xMin + Math.random() * (xMax - xMin), dmin = Infinity;
        for (var q=0;q<items.length;q++){
          var o = items[q]; if (!isHazard(o.type)) continue;
          var wo = itemWindow(o, g); if (!wo || !w0) continue;
          if (wo.tOut + 0.3 < w0.tIn || w0.tOut + 0.3 < wo.tIn) continue;
          dmin = Math.min(dmin, Math.abs(o.x - cx));
        }
        if (dmin > bestD){ bestD = dmin; bestX = cx; }
      }
      it.x = bestX;
    }
  }
  items.push(it);
}

// Avertissements du Boucher : le couperet n'est pas encore lancé, mais on
// sait déjà où et quand il tombera. On le compte comme un vrai couperet.
function bossWarningItems(){
  var out = [];
  if (!boss || !boss.warnings) return out;
  var vy = 600 * (H/540), y0 = bossCenterY() + 20*S;
  for (var i=0;i<boss.warnings.length;i++){
    var w = boss.warnings[i];
    out.push({ type: "cleaver", x: w.x, y: y0 - vy * Math.max(0, w.t), vy: vy });
  }
  return out;
}

// Trouve une position x juste pour un objet du boss (cœur ou couperet du
// Boucher) ; renvoie null s'il n'y a aucun endroit sûr.
function fairBossX(probe, preferX){
  var g = fairGeometry();
  g.speed *= 0.9; g.catchR -= 4*S; g.hazardR += 4*S;
  var trial = items.concat(bossWarningItems(), [probe]);
  var margin = 30*S, starts = [[bear.x, bear.x], [g.minX, g.maxX]];
  for (var st=0; st<starts.length; st++){
    for (var k=0; k<16+36; k++){
      if (k === 0 && st === 0 && preferX != null) probe.x = preferX;
      else if (k < 16) probe.x = margin + Math.random() * (W - 2*margin);
      else probe.x = margin + ((k - 16 + Math.random()) / 36) * (W - 2*margin);
      if (scheduleFeasible(trial, g, starts[st][0], starts[st][1])) return probe.x;
    }
  }
  return null;
}

function addPopup(x, y, text, color){
  popups.push({ x:x, y:y, text:text, color:color, t:0 });
}

// ---------- Particules : petite explosion de cœurs quand on en attrape un ----------
// colors : couleurs des petits cœurs. shards = true : éclats qui tombent (cœur brisé).
function burstHeart(x, y, colors, shards){
  var n = reduceMotion ? 5 : (shards ? 9 : 14);
  if (particles.length > 260) particles.splice(0, particles.length - 260); // garde le jeu fluide
  for (var i = 0; i < n; i++){
    var a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
    var v = (shards ? 70 : 110 + Math.random() * 110) * S;
    particles.push({
      x: x, y: y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - (shards ? 30 : 70) * S,
      s: (shards ? 4.5 : 5 + Math.random() * 4) * S,
      rot: Math.random() * 6.28, vr: (Math.random() - .5) * 8,
      color: colors[i % colors.length],
      dot: !shards && i % 3 === 2,   // quelques étincelles rondes au milieu des cœurs
      shard: !!shards,
      t: 0, life: 0.55 + Math.random() * 0.35
    });
  }
}

function drawParticles(dt){
  if (!particles.length) return;
  var keep = [];
  for (var i = 0; i < particles.length; i++){
    var p = particles[i];
    p.t += dt;
    if (p.t >= p.life) continue;
    p.vy += 420 * S * dt;                 // gravité
    p.vx *= (1 - 1.8 * dt);               // freinage
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    var k = 1 - p.t / p.life;
    ctx.globalAlpha = Math.min(1, k * 1.6);
    ctx.fillStyle = p.color;
    if (p.dot){
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 0.55 * (0.5 + k * 0.5), 0, 6.283); ctx.fill();
    } else {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.shard){
        ctx.beginPath(); ctx.moveTo(-p.s, -p.s*0.6); ctx.lineTo(p.s, -p.s*0.2); ctx.lineTo(-p.s*0.2, p.s); ctx.closePath(); ctx.fill();
      } else {
        heartPath(0, 0, p.s * (0.6 + k * 0.4)); ctx.fill();
      }
      ctx.restore();
    }
    keep.push(p);
  }
  ctx.globalAlpha = 1;
  particles = keep;
}

// ---------- Combo ----------
// Chaque cœur (rouge ou doré) attrapé d'affilée fait monter le combo.
// Tous les 10 cœurs, le multiplicateur de points monte de 0,5 :
// ×1 (0-9), ×1,5 (10-19), ×2 (20-29), ×2,5 (30-39), ×3 maximum (40+).
// Il se cumule avec le bonus X2. Un cœur raté, un cœur brisé attrapé ou
// un couperet qui touche l'ourson remet le combo à zéro — sauf si le
// bouclier ou le super ourson le protège.
var combo = 0, bestComboRun = 0;
function comboMult(){ return Math.min(3, 1 + Math.floor(combo / 10) * 0.5); }
function fmtMult(m){
  var str = (m % 1) ? m.toFixed(1) : String(m);
  return lang === "en" ? str : str.replace(".", ",");
}
function addCombo(){
  var before = comboMult();
  combo++;
  if (combo > bestComboRun) bestComboRun = combo;
  if (combo > prog.bestCombo) prog.bestCombo = combo;
  mTrack("combo", combo, true);
  if (combo === 40) mTrack("combo3", 1); // combo ×3 atteint
  var after = comboMult();
  if (after > before){
    addPopup(W/2, H*0.42, fmt(t("popCombo"), { m: fmtMult(after) }), "#d7f651");
    sndCombo();
  }
}
function breakCombo(x, y){
  if (combo >= 5) addPopup(x, y, t("popComboLost"), "#c9b8e8");
  combo = 0;
}
// Compteur de combo dessiné en bas à gauche de la scène (derrière l'ourson).
function drawCombo(){
  if (combo < 2) return;
  var m = comboMult(), size = Math.round(15*S + 4);
  ctx.save();
  ctx.textAlign = "left";
  ctx.lineWidth = 4; ctx.strokeStyle = "rgba(23,11,42,.85)";
  ctx.font = "400 " + size + "px 'Chewy', sans-serif";
  var line1 = "Combo " + combo, y1 = H - 16;
  ctx.globalAlpha = .9;
  ctx.strokeText(line1, 12, y1);
  ctx.fillStyle = "#ffffff"; ctx.fillText(line1, 12, y1);
  if (m > 1){
    ctx.font = "400 " + Math.round(size * 1.35) + "px 'Chewy', sans-serif";
    var line2 = "×" + fmtMult(m), y2 = y1 - size - 4;
    ctx.strokeText(line2, 12, y2);
    ctx.fillStyle = "#d7f651"; ctx.fillText(line2, 12, y2);
  }
  ctx.restore();
}


// ---------- Boss : Le Boucher aveugle et le Chef Sushi ----------
// Tous les BOSS_EVERY niveaux (10, 20, 30…), un boss arrive en haut de la
// scène. Les objets normaux arrêtent de tomber pendant le combat. Le boss
// laisse tomber des BOBINES DE FIL : chaque bobine attrapée lui enlève
// 1 point de vie. Les deux boss viennent à tour de rôle (Boucher, Chef,
// Boucher…), avec +2 points de vie à chaque nouveau tour.
//  - Boucher aveugle : une ligne rouge + une ombre au sol annoncent où
//    chaque couperet va tomber ; plus il est blessé, plus il en lance.
//  - Chef Sushi : lance des sushis (gros panda) et des boules de wasabi
//    (ourson ralenti 3 s) en arc ; plus il est blessé, plus il en lance.
// Victoire : +100 points, +3 diamants, et un parchemin tombe du boss.
// Le temps du boss avance avec dt : il est donc figé pendant les pauses.
var bossArt = {};
function loadBossArt(){
  for (var k in BOSS_IMAGES){
    if (!BOSS_IMAGES[k]) continue;
    var im = new Image();
    im.src = BOSS_IMAGES[k];
    bossArt[k] = im;
  }
}
function artReady(key){
  var im = bossArt[key];
  return !!(im && im.complete && im.naturalWidth > 0);
}
// Dessine l'image perso centrée sur x,y (taille max = size). Retourne false s'il n'y en a pas.
function drawArt(key, x, y, size){
  if (!artReady(key)) return false;
  var im = bossArt[key], r = im.naturalWidth / im.naturalHeight;
  var w = r >= 1 ? size : size * r, h = r >= 1 ? size / r : size;
  ctx.drawImage(im, x - w/2, y - h/2, w, h);
  return true;
}

var boss = null, bossCount = 0, nextBossLevel = BOSS_EVERY, wasabiUntil = 0, bossOnShown = false;
var chefBeaten = false; // le Chef Sushi a été vaincu dans cette partie → wasabis rares ensuite
var lastLoopNow = 0;

function bossNameKey(kind){ return kind === "butcher" ? "bossButcher" : (kind === "final" ? "bossFinal" : "bossChef"); }
// Le boss est un peu plus bas pour laisser la place aux icônes du haut au-dessus de sa barre de vie.
function bossCenterY(){ return BOSS_BAR_Y + 40 + (boss && boss.kind === "final" ? 82 : 58)*S; }

function spawnBossItem(type, x, y, vy, vx){
  if (type === "wasabi" && wasabiCount() >= WASABI_BALL.maxOnScreen) return; // 2 au maximum
  var big = (type === "cleaver" || type === "sushi");
  items.push({
    type: type, x: x, y: y,
    vy: vy * (H/540), vx: (vx || 0) * S,
    s: big ? 16*S : (type === "spool" || type === "chopsticks" ? 17*S : 15*S),
    rot: (Math.random() - .5) * .3, vr: (Math.random() - .5) * .8,
    sway: Math.random() * Math.PI * 2, fromBoss: true
  });
  if (type === "wasabi") makeWasabiBall(items[items.length - 1], vx < 0 ? -1 : (vx > 0 ? 1 : 0), Math.max(0, Math.abs(vx || 0) - 200) * .5);
}

function startBoss(){
  while (nextBossLevel <= level) nextBossLevel += BOSS_EVERY;
  var kind = (bossCount % 2 === 0) ? "butcher" : "chef";
  var cycle = Math.floor(bossCount / 2);
  bossCount++;
  var hp = 6 + cycle * 2;
  // Mode Histoire : le boss du chapitre en cours (Boucher, Chef, puis Boss final)
  if (playMode === "story"){
    kind = STORY_CHAPTERS[storyChapterNow - 1].boss;
    hp = kind === "final" ? FINAL_BOSS_HP : 6;
    if (hardNow) hp = Math.round(hp * HARD_MODE.bossHp);
  }
  boss = { kind: kind, hp: hp, maxHp: hp, t: 0, phase: "enter", phaseT: 0, attackT: 1.0, spoolT: 1.6, warnings: [], hitT: 0, x: W/2, hits: 0 };
  // On fait de la place : les couperets normaux encore en l'air disparaissent
  for (var i = 0; i < items.length; i++) if (!items[i].fromBoss && items[i].type === "cleaver") items[i].dead = true;
  addPopup(W/2, H*0.5, fmt(t("popBossIn"), { name: t(bossNameKey(kind)) }), "#ff5ca2");
  sndBoss();
}

function updateBoss(dt){
  if (!boss) return;
  boss.t += dt; boss.phaseT += dt;
  if (boss.hitT > 0) boss.hitT -= dt;
  var range = Math.max(0, W/2 - 72*S);
  boss.x = W/2 + Math.sin(boss.t * (boss.kind === "chef" ? 1.05 : 0.7)) * range;
  if (boss.phase === "enter"){
    if (boss.phaseT > 1.4){ boss.phase = "fight"; boss.phaseT = 0; }
    return;
  }
  if (boss.phase === "leave"){
    if (boss.phaseT > 1.3){
      var leftKind = boss.kind;
      boss = null; spawnTimer = 0.8;
      if (playMode === "story"){
        if (leftKind === "final") showStoryEnd();   // la fin de l'histoire
        else advanceChapter();                      // chapitre suivant, dans la même partie
      }
    }
    return;
  }
  var by = bossCenterY();
  var rage = 1 - boss.hp / boss.maxHp; // 0 au début → presque 1 quand il est très blessé
  // Bobines de fil : c'est en les attrapant qu'on blesse le boss
  boss.spoolT -= dt;
  if (boss.spoolT <= 0){
    // Bobine de fil (tous les boss) : l'attraper blesse le boss
    spawnBossItem("spool", boss.x, by + 40*S, 125, (Math.random() - .5) * 70);
    boss.spoolT = 2.3 + Math.random() * 0.8;
  }
  // Boucher : quand l'avertissement est fini, le couperet tombe pile à cet endroit
  for (var i = boss.warnings.length - 1; i >= 0; i--){
    var w = boss.warnings[i];
    w.t -= dt;
    if (w.t <= 0){
      // Chef Sushi : des baguettes au lieu des couperets (elles se plantent dans le sol)
      var wType = boss.kind === "chef" ? "chopsticks" : "cleaver";
      spawnBossItem(wType, w.x, by + 20*S, 600, 0);
      if (wType === "chopsticks"){ var cs = items[items.length - 1]; cs.vr = 0; cs.rot = 0; }
      boss.warnings.splice(i, 1);
    }
  }
  // Gardien : quand l'ombre a fini d'annoncer, la goutte de cœur tombe
  if (boss.drops){
    for (var di = boss.drops.length - 1; di >= 0; di--){
      var dw = boss.drops[di];
      dw.t -= dt;
      if (dw.t <= 0){ spawnBossItem("drop", dw.x, by + 30*S, 520, 0); items[items.length - 1].s = 12*S; boss.drops.splice(di, 1); }
    }
  }
  boss.attackT -= dt * (hardNow ? HARD_MODE.bossAttackFaster : 1);
  if (boss.attackT > 0) return;
  var margin = 30*S;
  if (boss.kind === "butcher"){
    var n = 1 + Math.min(2, Math.floor(rage * 3)); // 1, puis 2, puis 3 couperets à la fois
    for (var k = 0; k < n; k++){
      // Il est aveugle mais il entend : un couperet sur deux vise à peu près l'ourson
      var x = (k === 0 && Math.random() < 0.5) ? bear.x + (Math.random() - .5) * 50*S : margin + Math.random() * (W - 2*margin);
      x = Math.max(margin, Math.min(W - margin, x));
      // Jamais pile sur un cœur qu'on pourrait encore attraper
      var cvy = 600 * (H/540);
      var fx = fairBossX({ type: "cleaver", x: x, y: by + 20*S - cvy * 0.95, vy: cvy }, x);
      if (fx !== null) boss.warnings.push({ x: fx, t: 0.95, total: 0.95 });
    }
    // De temps en temps, un cœur rouge tombe quand même — à un endroit atteignable
    if (Math.random() < 0.4){
      var hx = fairBossX({ type: "heart", x: 0, y: -20, vy: 140 * (H/540) }, null);
      if (hx !== null) spawnBossItem("heart", hx, -20, 140, 0);
    }
    boss.attackT = 1.75 - rage * 0.6;
    sndWarn();
  } else if (boss.kind === "final"){
    gardienAttack(by, rage, margin);
  } else {
    // Chef Sushi : une attaque sur trois, il lance ses baguettes (comme des couperets),
    // annoncés par une ligne rouge comme ceux du Boucher (1, puis 2 quand il
    // est à moitié blessé). Le reste du temps, sushis et wasabi.
    boss.pattern = (boss.pattern || 0) + 1;
    if (boss.pattern % CHEF_CLEAVER_EVERY === 0){
      var nc = 1 + (rage >= 0.5 ? 1 : 0);
      for (var c = 0; c < nc; c++){
        var cx0 = (c === 0) ? bear.x + (Math.random() - .5) * 60*S : margin + Math.random() * (W - 2*margin);
        cx0 = Math.max(margin, Math.min(W - margin, cx0));
        var cvy2 = 600 * (H/540);
        var cfx = fairBossX({ type: "cleaver", x: cx0, y: by + 20*S - cvy2 * 0.95, vy: cvy2 }, cx0);
        if (cfx !== null) boss.warnings.push({ x: cfx, t: 0.95, total: 0.95 });
      }
      sndWarn();
      boss.attackT = 1.2 - rage * 0.3;
      return;
    }
    var throws = rage >= 0.5 ? 2 : 1;
    // Un wasabi en plus, une attaque sur deux
    if (Math.random() < 0.5) spawnBossItem("wasabi", boss.x, by + 30*S, 160 + Math.random()*50 + rage*60, (Math.random() < .5 ? -1 : 1) * (150 + Math.random() * 110));
    for (var q = 0; q < throws; q++){
      var r = Math.random();
      // Plus de wasabi qu'avant : 55 % (avant 35 %), sushi 30 %, cœur 15 %
      var type = r < 0.30 ? "sushi" : (r < 0.85 ? "wasabi" : "heart");
      // Le wasabi part fort sur le côté pour rebondir sur les bords
      var tvx = type === "wasabi" ? (Math.random() < .5 ? -1 : 1) * (140 + Math.random() * 120) : (Math.random() - .5) * 230;
      spawnBossItem(type, boss.x, by + 30*S, 170 + Math.random()*60 + rage*70, tvx);
    }
    boss.attackT = 1.05 - rage * 0.35;
  }
}

// Le Gardien des petits bouts de toi : une attaque (voir GARDIEN plus haut)
function gardienAttack(by, rage, margin){
  var angry = rage >= GARDIEN.rageAt;
  if (angry && !boss.rageShown){
    boss.rageShown = true;
    addPopup(W/2, H*0.42, t("popGardienRage"), "#ff8ac2");
    shakeUntil = performance.now() + 350;
  }
  boss.pattern = (boss.pattern || 0) + 1;
  // Calme : toujours dans l'ordre. En colère : au hasard.
  var kindA = angry ? Math.floor(Math.random() * 3) : (boss.pattern - 1) % 3;
  if (kindA === 0){
    // 1. Pluie de cœurs, en éventail
    var nh = GARDIEN.rainHearts + (angry ? 2 : 0);
    for (var h = 0; h < nh; h++){
      var spread = nh > 1 ? (h / (nh - 1)) * 2 - 1 : 0;
      var typeH = Math.random() < GARDIEN.brokenShare ? "broken" : "heart";
      spawnBossItem(typeH, boss.x, by + 10*S, 150 + Math.random() * 40 + rage * 50, spread * 210 + (Math.random() - .5) * 30);
    }
  } else if (kindA === 1){
    // 2. Gouttes de cœur, annoncées par une ligne et une ombre
    var nd = GARDIEN.drops + (angry ? 1 : 0);
    for (var d = 0; d < nd; d++){
      var dx = d === 0 ? bear.x + (Math.random() - .5) * 70*S : margin + Math.random() * (W - 2*margin);
      dx = Math.max(margin, Math.min(W - margin, dx));
      boss.drops = boss.drops || [];
      boss.drops.push({ x: dx, t: GARDIEN.dropWarn, total: GARDIEN.dropWarn });
    }
    sndWarn();
  } else {
    // 3. Bouts arrachés de son sac : boutons et petits os
    var nb = GARDIEN.bits + (angry ? 1 : 0);
    for (var b = 0; b < nb; b++){
      spawnBossItem("bit", boss.x + (Math.random() - .5) * 30*S, by + 30*S, 190 + Math.random() * 50 + rage * 50, (Math.random() - .5) * 300);
      var bi = items[items.length - 1];
      bi.variant = Math.floor(Math.random() * 3); bi.s = 13*S; bi.vr = (Math.random() - .5) * 6;
    }
  }
  boss.attackT = GARDIEN.attackEvery / (angry ? GARDIEN.rageFaster : 1);
}

// Une goutte de cœur touche le sol : elle laisse une flaque
function makePuddle(x){
  puddles.push({ x: x, t: GARDIEN.puddleTime, w: 54*S, shown: false });
  burstHeart(x, H - 10*S, ["#ff3b5c", "#c2183f", "#ff8a8a"], true);
}
function updatePuddles(dt, now){
  if (!puddles.length) return;
  var keep = [];
  for (var i = 0; i < puddles.length; i++){
    var p = puddles[i];
    if (state === "playing") p.t -= dt;
    if (p.t <= 0) continue;
    if (state === "playing" && dashT <= 0 && Math.abs(bear.x - p.x) < p.w / 2 + 14*S){
      puddleSlowUntil = now + 250;
      if (!p.shown){ p.shown = true; addPopup(p.x, H - 70*S, t("popSticky"), "#ff8a8a"); }
    }
    keep.push(p);
  }
  puddles = keep;
}
function drawPuddles(){
  for (var i = 0; i < puddles.length; i++){
    var p = puddles[i];
    var a = Math.min(1, p.t / 0.6) * Math.min(1, (GARDIEN.puddleTime - p.t) / 0.15 + .2);
    ctx.save();
    ctx.globalAlpha = a * .9;
    ctx.beginPath(); ctx.ellipse(p.x, H - 8*S, p.w / 2, 7*S, 0, 0, Math.PI*2);
    ctx.fillStyle = "#c2183f"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(p.x - p.w*.12, H - 9.5*S, p.w * .3, 3.6*S, 0, 0, Math.PI*2);
    ctx.fillStyle = "#ff3b5c"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(p.x - p.w*.2, H - 11*S, p.w * .08, 1.6*S, 0, 0, Math.PI*2);
    ctx.fillStyle = "rgba(255,220,225,.85)"; ctx.fill();
    ctx.restore();
  }
}
// Goutte de cœur (rouge, en forme de larme)
function drawDrop(it){
  ctx.save();
  ctx.translate(it.x, it.y);
  var s = it.s;
  var dIm = itemArt.drop;
  if (dIm && dIm.complete && dIm.naturalWidth){
    // goutte : dessin de l'auteur
    var dh = s * 2.3, dw = dh * dIm.naturalWidth / dIm.naturalHeight;
    ctx.drawImage(dIm, -dw/2, -s*1.15, dw, dh);
    ctx.restore();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(0, -s*1.1);
  ctx.bezierCurveTo(s*.2, -s*.5, s*.75, -s*.05, s*.75, s*.35);
  ctx.arc(0, s*.35, s*.75, 0, Math.PI);
  ctx.bezierCurveTo(-s*.75, -s*.05, -s*.2, -s*.5, 0, -s*1.1);
  ctx.fillStyle = "#e0233f"; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = "#7a0a22"; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-s*.28, s*.15, s*.14, s*.26, -.4, 0, Math.PI*2);
  ctx.fillStyle = "rgba(255,230,235,.85)"; ctx.fill();
  ctx.restore();
}
// Bout arraché : bouton (2 couleurs) ou petit os
function drawBit(it){
  ctx.save();
  ctx.translate(it.x, it.y); ctx.rotate(it.rot);
  var s = it.s;
  if (it.variant === 2 && itemArt.bone && itemArt.bone.complete && itemArt.bone.naturalWidth){
    // petit os : dessin de l'auteur
    var bw = s * 2.5, bh = bw * itemArt.bone.naturalHeight / itemArt.bone.naturalWidth;
    ctx.drawImage(itemArt.bone, -bw/2, -bh/2, bw, bh);
  } else if (it.variant === 2){
    // petit os
    ctx.fillStyle = "#f4efe6"; ctx.strokeStyle = "#3a2a3a"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-s*.9, -s*.22, s*1.8, s*.44, s*.2) : ctx.rect(-s*.9, -s*.22, s*1.8, s*.44);
    ctx.fill(); ctx.stroke();
    var ends = [[-s*.9, -s*.3], [-s*.9, s*.3], [s*.9, -s*.3], [s*.9, s*.3]];
    for (var e = 0; e < 4; e++){ ctx.beginPath(); ctx.arc(ends[e][0], ends[e][1], s*.3, 0, Math.PI*2); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.rect(-s*.85, -s*.18, s*1.7, s*.36); ctx.fill();
  } else if (itemArt[it.variant === 0 ? "buttonOrange" : "buttonViolet"] && itemArt[it.variant === 0 ? "buttonOrange" : "buttonViolet"].naturalWidth){
    // bouton : dessin de l'auteur
    var bim = itemArt[it.variant === 0 ? "buttonOrange" : "buttonViolet"];
    ctx.drawImage(bim, -s*.95, -s*.95, s*1.9, s*1.9);
  } else {
    // bouton
    var col = it.variant === 0 ? ["#ff8a1c", "#b34d00"] : ["#8a3fd1", "#4b1d7a"];
    ctx.beginPath(); ctx.arc(0, 0, s*.85, 0, Math.PI*2);
    ctx.fillStyle = col[0]; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = "#1a0b2e"; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s*.62, 0, Math.PI*2);
    ctx.lineWidth = 1.6; ctx.strokeStyle = col[1]; ctx.stroke();
    ctx.fillStyle = "#1a0b2e";
    var hs = [[-.22, -.22], [.22, -.22], [-.22, .22], [.22, .22]];
    for (var k = 0; k < 4; k++){ ctx.beginPath(); ctx.arc(hs[k][0]*s, hs[k][1]*s, s*.11, 0, Math.PI*2); ctx.fill(); }
    ctx.beginPath(); ctx.arc(-s*.35, -s*.42, s*.14, 0, Math.PI*2); ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fill();
  }
  ctx.restore();
}

function hitBoss(x, y){
  addPopup(x, y - 14, t("popSpool"), "#d7f651");
  if (!boss || boss.phase !== "fight") return;
  boss.hp--;
  boss.hitT = 0.35;
  sndBossHit();
  if (boss.hp <= 0){
    boss.phase = "leave"; boss.phaseT = 0; boss.warnings = [];
    // Les attaques du boss encore en l'air disparaissent (les cœurs restent)
    for (var i = 0; i < items.length; i++) if (items[i].fromBoss && items[i].type !== "heart") items[i].dead = true;
    totals.boss++;
    // Missions de boss : victoire, victoire rapide, victoire sans être touché
    var fightTime = boss.t - 1.4; // temps de combat, sans l'entrée du boss
    mTrack("bossWins", 1);
    if (fightTime <= BOSS_FAST_SECONDS) mTrack("bossFast", 1);
    if (boss.hits === 0) mTrack("bossNoHit", 1);
    if (boss.kind === "chef"){ mTrack("chefWins", 1); if (boss.hits === 0) mTrack("chefNoHit", 1); }
    else if (boss.kind === "butcher"){ mTrack("butcherWins", 1); if (boss.hits === 0) mTrack("butcherNoHit", 1); }
    if (hardNow) mTrack("hardBoss", 1);
    if (boss.kind === "chef") prog.chef++; else if (boss.kind === "final") prog.finalBoss++; else prog.butcher++;
    if (boss.kind === "chef"){ chefBeaten = true; shop.wasabi = true; } // débloque l'Ourson wasabi à la boutique
    gainRun(0, 3);
    if (hardNow && playMode === "story"){ story.hard[storyChapterNow] = true; }
    score += 100;
    addPopup(W/2, H*0.36, fmt(t("popBossDown"), { name: t(bossNameKey(boss.kind)) }), "#ffb520");
    addPopup(W/2, H*0.36 + 28, hardPop(t("popBossReward")), "#5ee6f5");
    // Mode Histoire : le chapitre suivant se débloque tout de suite (gardé même si Bouton meurt après)
    if (playMode === "story" && boss.kind !== "final"){
      story.unlocked = Math.max(story.unlocked, Math.min(STORY_CHAPTERS.length, storyChapterNow + 1));
      addPopup(W/2, H*0.36 + 56, fmt(t("popChapterDone"), { n: storyChapterNow }), "#d7f651");
    }
    // Parchemin du boss. En mode Histoire, il tombe au début du chapitre suivant
    // (après la remise à zéro des talents) ; pas de parchemin après le Boss final.
    if (playMode !== "story") spawnBossItem("scroll", boss.x, bossCenterY() + 30*S, 130, 0);
    sndGold();
    saveProgress();
  }
}

function rr(x, y, w, h, r){
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
}

// Dessins de base des boss (utilisés seulement si BOSS_IMAGES est vide ou ne charge pas).
function drawBossFallback(kind, x, y, s){
  ctx.save();
  ctx.translate(x, y);
  if (kind === "butcher"){
    rr(-40*s, 4*s, 80*s, 56*s, 18*s); ctx.fillStyle = "#8b5cf6"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#5b21b6"; ctx.stroke();
    rr(-26*s, 12*s, 52*s, 48*s, 10*s); ctx.fillStyle = "#fdfaff"; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -26*s, 34*s, 0, Math.PI*2); ctx.fillStyle = "#d7f651"; ctx.fill(); ctx.strokeStyle = "#8fb31d"; ctx.stroke();
    ctx.fillStyle = "#241536"; ctx.fillRect(-35*s, -38*s, 70*s, 13*s); // bandeau sur les yeux
    ctx.beginPath(); ctx.moveTo(-10*s, -6*s); ctx.quadraticCurveTo(0, -12*s, 10*s, -6*s);
    ctx.strokeStyle = "#4a5c08"; ctx.lineWidth = 2.4; ctx.stroke();
    drawCleaver({ x: 54*s, y: -6*s, s: 18*s, rot: -0.6 });
  } else if (kind === "final"){
    // Dessin TEMPORAIRE du Boss final : un grand cœur sombre, fendu et recousu
    // de travers, avec des yeux fâchés. À remplacer par BOSS_IMAGES.final.
    ctx.beginPath();
    ctx.moveTo(0, 52*s);
    ctx.bezierCurveTo(-62*s, 14*s, -66*s, -26*s, -46*s, -44*s);
    ctx.bezierCurveTo(-28*s, -60*s, -6*s, -52*s, 0, -34*s);
    ctx.bezierCurveTo(6*s, -52*s, 28*s, -60*s, 46*s, -44*s);
    ctx.bezierCurveTo(66*s, -26*s, 62*s, 14*s, 0, 52*s);
    ctx.closePath();
    ctx.fillStyle = "#3b1f5e"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#a78bfa"; ctx.stroke();
    // Fente et coutures
    ctx.beginPath(); ctx.moveTo(0, -34*s); ctx.lineTo(-8*s, -14*s); ctx.lineTo(6*s, 4*s); ctx.lineTo(-6*s, 24*s); ctx.lineTo(0, 50*s);
    ctx.strokeStyle = "#ff3b5c"; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "#ffd1dc"; ctx.lineWidth = 2;
    var st = [[-8,-14],[6,4],[-6,24]];
    for (var q = 0; q < st.length; q++){ ctx.beginPath(); ctx.moveTo((st[q][0]-8)*s, (st[q][1]-4)*s); ctx.lineTo((st[q][0]+8)*s, (st[q][1]+4)*s); ctx.stroke(); }
    // Yeux fâchés
    ctx.fillStyle = "#ffe14d";
    ctx.beginPath(); ctx.ellipse(-24*s, -14*s, 9*s, 7*s, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(24*s, -14*s, 9*s, 7*s, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = "#1d1030";
    ctx.beginPath(); ctx.arc(-22*s, -13*s, 3.6*s, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(22*s, -13*s, 3.6*s, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = "#1d1030"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-36*s, -28*s); ctx.lineTo(-14*s, -20*s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36*s, -28*s); ctx.lineTo(14*s, -20*s); ctx.stroke();
    // Bouche en zigzag
    ctx.beginPath(); ctx.moveTo(-18*s, 14*s); ctx.lineTo(-9*s, 8*s); ctx.lineTo(0, 14*s); ctx.lineTo(9*s, 8*s); ctx.lineTo(18*s, 14*s);
    ctx.strokeStyle = "#ffd1dc"; ctx.lineWidth = 2.6; ctx.stroke();
    // Une couronne de couperets miniatures
    drawCleaver({ x: -30*s, y: -62*s, s: 10*s, rot: -0.5 });
    drawCleaver({ x: 30*s, y: -62*s, s: 10*s, rot: 0.5 });
  } else {
    ctx.beginPath(); ctx.ellipse(0, 6*s, 58*s, 46*s, 0, 0, Math.PI*2); ctx.fillStyle = "#fdfaff"; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = "#241536"; ctx.stroke();
    ctx.fillStyle = "#241536";
    ctx.beginPath(); ctx.ellipse(-24*s, 0, 15*s, 19*s, 0.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(24*s, 0, 15*s, 19*s, -0.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(24*s, 0, 9*s, 0, Math.PI*2); ctx.fillStyle = "#e6d84a"; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(-26*s, -66*s, 52*s, 22*s); // toque de chef
    ctx.beginPath(); ctx.arc(-16*s, -66*s, 13*s, 0, Math.PI*2); ctx.arc(0, -72*s, 15*s, 0, Math.PI*2); ctx.arc(16*s, -66*s, 13*s, 0, Math.PI*2); ctx.fill();
    drawSushi({ x: 0, y: 40*s, s: 14*s, rot: 0 });
  }
  ctx.restore();
}

function drawBoss(now){
  if (!boss) return;
  var by = bossCenterY();
  // Avertissements du Boucher : ligne rouge clignotante + ombre au sol qui grossit
  for (var i = 0; i < boss.warnings.length; i++){
    var w = boss.warnings[i], p = 1 - w.t / w.total;
    ctx.save();
    ctx.globalAlpha = .35 + .5 * Math.abs(Math.sin(p * 13));
    ctx.setLineDash([10, 8]); ctx.strokeStyle = "#ff3b5c"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(w.x, by + 40*S); ctx.lineTo(w.x, H - 10); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = .3 + .5 * p;
    ctx.beginPath(); ctx.ellipse(w.x, H - 10, (14 + 24*p) * S, (5 + 4*p) * S, 0, 0, Math.PI*2);
    ctx.fillStyle = "#ff3b5c"; ctx.fill();
    ctx.restore();
  }
  // Gardien : ombre rose au sol qui annonce une goutte de cœur
  if (boss.drops){
    for (var dI = 0; dI < boss.drops.length; dI++){
      var dW = boss.drops[dI], dp = 1 - dW.t / dW.total;
      ctx.save();
      ctx.globalAlpha = .25 + .55 * dp;
      ctx.beginPath(); ctx.ellipse(dW.x, H - 9*S, (10 + 20*dp) * S, (3 + 4*dp) * S, 0, 0, Math.PI*2);
      ctx.fillStyle = "#ff3b5c"; ctx.fill();
      // Ligne clignotante sur toute la hauteur, comme pour les couperets (demandé le 12 novembre)
      ctx.globalAlpha = .35 + .5 * Math.abs(Math.sin(dp * 13));
      ctx.setLineDash([10, 8]); ctx.strokeStyle = "#ff5c7a"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(dW.x, by + 40*S); ctx.lineTo(dW.x, H - 14*S); ctx.stroke();
      ctx.restore();
    }
  }
  var off = 0, alpha = 1;
  if (boss.phase === "enter") off = -(1 - Math.min(1, boss.phaseT / 1.4)) * 190*S;
  if (boss.phase === "leave"){ var lp = Math.min(1, boss.phaseT / 1.3); off = -lp * 190*S; alpha = 1 - lp * .7; }
  var bob = Math.sin(boss.t * 3) * 4*S;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (boss.hitT > 0 && Math.floor(now / 60) % 2 === 0) ctx.globalAlpha = alpha * .4;
  var size = (boss.kind === "final" ? 210 : (boss.kind === "butcher" ? 160 : 140)) * S; // le Boss final est grand et étroit
  if (!drawArt(boss.kind, boss.x, by + off + bob, size)) drawBossFallback(boss.kind, boss.x, by + off + bob, S);
  ctx.restore();
  // Barre de vie + nom du boss, en haut de la scène
  if (boss.phase !== "leave"){
    var bw = Math.min(W * 0.62, 270*S), bx = W/2 - bw/2, barY = BOSS_BAR_Y, bh = 16;
    var fill = boss.phase === "enter" ? Math.min(1, boss.phaseT / 1.2) : boss.hp / boss.maxHp;
    ctx.save();
    rr(bx - 3, barY - 3, bw + 6, bh + 6, 10); ctx.fillStyle = "rgba(18,7,34,.8)"; ctx.fill();
    rr(bx, barY, bw, bh, 8); ctx.fillStyle = "#3a2060"; ctx.fill();
    if (fill > 0){ rr(bx, barY, Math.max(bh, bw * fill), bh, 8); ctx.fillStyle = boss.kind === "butcher" ? "#ff3b5c" : (boss.kind === "final" ? "#a78bfa" : "#7ccf3a"); ctx.fill(); }
    ctx.font = "400 12px 'Chewy', sans-serif"; ctx.textAlign = "center";
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(18,7,34,.9)";
    var label = t(bossNameKey(boss.kind));
    var fsz = 12; while (fsz > 8 && ctx.measureText(label).width > bw - 14){ fsz -= 1; ctx.font = "400 " + fsz + "px 'Chewy', sans-serif"; }
    ctx.strokeText(label, W/2, barY + 12); ctx.fillStyle = "#ffffff"; ctx.fillText(label, W/2, barY + 12);
    ctx.restore();
  }
}

// Images des boss dans les règles : les mêmes que BOSS_IMAGES
// (ou un petit dessin de base si l'image est vide).
function fillBossArtSpans(){
  var spans = document.querySelectorAll("[data-boss-art]");
  for (var i = 0; i < spans.length; i++){
    var key = spans[i].getAttribute("data-boss-art");
    if (BOSS_IMAGES[key]){
      spans[i].innerHTML = '<img class="boss-art" alt="" src="' + BOSS_IMAGES[key] + '">';
    } else {
      var c = document.createElement("canvas");
      c.width = 96; c.height = 96;
      c.style.width = "40px"; c.style.height = "40px";
      var realCtx = ctx;
      ctx = c.getContext("2d");
      try {
        if (key === "spool") drawSpool({ x: 48, y: 48, s: 30, rot: 0 });
        else if (key === "chopsticks") drawChopsticks({ x: 48, y: 48, s: 24, rot: .5 });
        else if (key === "wasabi") drawWasabi({ type: "wasabi", x: 48, y: 48, s: 40, rot: 0 });
        else { ctx.translate(48, 52); ctx.scale(.55, .55); drawBossFallback(key, 0, 0, 1); }
      } catch (e) {}
      ctx = realCtx;
      spans[i].innerHTML = "";
      spans[i].appendChild(c);
    }
  }
}


// ---------- Missions de la semaine ----------
// Mission de boss « rapide » : battre un boss en moins de X secondes de combat.
var BOSS_FAST_SECONDS = 25;
// Hauteur de la barre de vie du boss : sous les icônes du haut (bouclier, super ourson, panda), avec un espace.
var BOSS_BAR_Y = 10; // barre de vie du boss : tout en haut de la scène
// Bouton « Test : +5 niveaux » sous les boutons du jeu, pour essayer vite les cartes bonus et les boss.
// Mets true pour le montrer pendant tes essais (false quand le jeu est partagé).
var TEST_LEVEL_BUTTON = false;
// Missions de la semaine : un mélange de missions à cumuler (il faut revenir jouer plusieurs
// jours) et d'exploits difficiles à réussir en une seule partie. Chaque lundi (heure locale),
// le jeu tire au hasard de nouvelles missions dans les listes ci-dessous : la même semaine
// donne toujours le même tirage. Les progrès se cumulent sur toutes les parties de la semaine.
// stat = compteur suivi ; les stats « max » (niveau, combo, série) gardent la meilleure valeur.
// « n » = nombre affiché dans le texte quand il diffère de l'objectif.
// Toujours présente : jouer plusieurs jours différents dans la semaine.
var MISSION_FIXED = [
  { id:"w_days", tier:"easy", stat:"playDays", target:4, gold:100, dia:1, txt:"mDays" }
];
// Combien de missions tirer dans chaque liste.
var MISSION_DRAW = { easy:3, mid:3, hard:2, boss:2 };
var MISSION_POOL = {
  // Facile : à cumuler sur la semaine
  easy: [
    { id:"e_games",    stat:"games",      target:15,   gold:80,  dia:0, txt:"mGames" },
    { id:"e_hearts",   stat:"hearts",     target:1200, gold:80,  dia:0, txt:"mHearts" },
    { id:"e_coins",    stat:"coins",      target:80,   gold:80,  dia:0, txt:"mCoins" },
    { id:"e_gold",     stat:"goldHearts", target:120,  gold:80,  dia:0, txt:"mGoldHearts" },
    { id:"e_cleavers", stat:"cleavers",   target:300,  gold:80,  dia:0, txt:"mCleavers" }
  ],
  // Moyenne : à cumuler, plus long
  mid: [
    { id:"m_hearts",   stat:"hearts",     target:2500, gold:150, dia:1, txt:"mHearts" },
    { id:"m_games",    stat:"games",      target:25,   gold:150, dia:1, txt:"mGames" },
    { id:"m_gifts",    stat:"gifts",      target:20,   gold:150, dia:1, txt:"mGifts" },
    { id:"m_dia",      stat:"diamondsC",  target:20,   gold:150, dia:1, txt:"mDiamonds" },
    { id:"m_scrolls",  stat:"scrolls",    target:15,   gold:150, dia:1, txt:"mScrolls" },
    { id:"m_combo3",   stat:"combo3",     target:5,    n:40, gold:150, dia:1, txt:"mCombo3" }
  ],
  // Difficile : exploits en une seule partie
  hard: [
    { id:"h_levelNR",  stat:"levelNR",    target:20,   gold:0,   dia:6, txt:"mLevelNR" },
    { id:"h_combo",    stat:"combo",      target:80,   gold:250, dia:4, txt:"mCombo" },
    { id:"h_clean",    stat:"cleanStreak",target:8,    gold:250, dia:4, txt:"mCleanStreak" },
    { id:"h_level",    stat:"level",      target:25,   gold:250, dia:4, txt:"mLevel" }
  ],
  // Boss
  boss: [
    { id:"b_wins",     stat:"bossWins",   target:5,    gold:200, dia:2, txt:"mBossWin" },
    { id:"b_chef",     stat:"chefWins",   target:2,    gold:200, dia:2, txt:"mChefWins" },
    { id:"b_fast",     stat:"bossFast",   target:1,    n:BOSS_FAST_SECONDS, gold:150, dia:3, txt:"mBossFast" },
    { id:"b_noHitB",   stat:"butcherNoHit", target:1,  gold:0,   dia:5, txt:"mButcherNoHit" },
    { id:"b_noHitC",   stat:"chefNoHit",  target:1,    gold:0,   dia:6, txt:"mChefNoHit" },
    { id:"b_hard",     stat:"hardBoss",   target:1,    gold:0,   dia:6, txt:"mHardBoss" }
  ]
};
// Tirage de la semaine : toujours le même pour une même semaine.
function drawMissions(wk){
  var h = 2166136261;
  for (var i = 0; i < wk.length; i++){ h ^= wk.charCodeAt(i); h = Math.imul(h, 16777619); }
  function rnd(){ h = (h + 0x6D2B79F5) | 0; var x = Math.imul(h ^ (h >>> 15), 1 | h); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }
  var list = MISSION_FIXED.slice();
  ["easy", "mid", "hard", "boss"].forEach(function(tier){
    var pool = MISSION_POOL[tier].slice(), usedStats = {};
    for (var k = 0; k < list.length; k++) usedStats[list[k].stat] = true;
    var picked = 0;
    while (pool.length && picked < MISSION_DRAW[tier]){
      var m = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
      if (usedStats[m.stat]) continue; // pas deux missions sur le même compteur
      usedStats[m.stat] = true;
      var c = {}; for (var key in m) c[key] = m[key]; c.tier = tier;
      list.push(c); picked++;
    }
  });
  return list;
}
var MISSIONS = drawMissions(weekKey());
var overlayMissions = document.getElementById("overlayMissions");
var missionList = document.getElementById("missionList");
var missionsResetEl = document.getElementById("missionsReset");
var btnMissions = document.getElementById("btnMissions");
var btnMissionsBack = document.getElementById("btnMissionsBack");
function freshMissionStats(){ return { games:0, hearts:0, coins:0, level:0, combo:0, gifts:0, cleavers:0, levelNR:0, bossWins:0, spools:0, bossFast:0, bossNoHit:0,
  playDays:0, goldHearts:0, diamondsC:0, scrolls:0, combo3:0, cleanStreak:0, chefWins:0, butcherWins:0, chefNoHit:0, butcherNoHit:0, hardBoss:0 }; }
function dayKey(){ var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function weekKey(){
  var d = new Date(); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // lundi de la semaine
  return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
}
var missions = { week: weekKey(), stats: freshMissionStats(), claimed: {} };
function missionsCheckWeek(){
  var wk = weekKey();
  if (missions.week !== wk) missions = { week: wk, stats: freshMissionStats(), claimed: {}, lastDay: "" };
  if (MISSIONS.week !== wk){ MISSIONS = drawMissions(wk); MISSIONS.week = wk; }
}
function missionDone(m){ return (missions.stats[m.stat] || 0) >= m.target; }
// Ajoute à un compteur (ou garde le max) et annonce les missions qui viennent d'être réussies.
function mTrack(stat, value, isMax){
  if (runTested) return; // partie où le bouton de test a servi : les missions ne comptent pas
  var before = missions.stats[stat] || 0;
  var after = isMax ? Math.max(before, value) : before + value;
  if (after === before) return;
  missions.stats[stat] = after;
  var newly = false;
  for (var i = 0; i < MISSIONS.length; i++){
    var m = MISSIONS[i];
    if (m.stat === stat && before < m.target && after >= m.target) newly = true;
  }
  if (newly){
    if (state === "playing") addPopup(W/2, H*0.22, t("popMission"), "#ffcf4d");
    updateMissionBadge();
    saveProgress();
  }
}
function daysToReset(){ return 7 - ((new Date().getDay() + 6) % 7); }
var MINI_COIN = itemImg("coin", 16);
var MINI_DIA = itemImg("diamond", 17);
function renderMissions(){
  missionsCheckWeek();
  missionsResetEl.textContent = fmt(t("missionsReset"), { d: daysToReset() });
  var html = "";
  for (var i = 0; i < MISSIONS.length; i++){
    var m = MISSIONS[i], val = Math.min(missions.stats[m.stat] || 0, m.target);
    var done = missionDone(m), cl = !!missions.claimed[m.id];
    var reward = (m.gold ? '<span>' + m.gold + " " + MINI_COIN + '</span>' : '') + (m.dia ? '<span>' + m.dia + " " + MINI_DIA + '</span>' : '');
    var tierKey = { easy:"tierEasy", mid:"tierMid", hard:"tierHard", boss:"tierBoss" }[m.tier];
    html += '<div class="mission-row tier-' + m.tier + (done ? " done" : "") + (cl ? " claimed" : "") + '">' +
      '<div class="m-top"><span class="m-tier">' + t(tierKey) + '</span><span class="m-reward">' + reward + '</span></div>' +
      '<div class="m-name">' + fmt(t(m.txt), { n: m.n || m.target, t: m.target }) + '</div>' +
      '<div class="m-bar" aria-hidden="true"><span style="width:' + Math.round(val / m.target * 100) + '%"></span></div>' +
      '<div class="m-bottom"><span class="m-prog">' + val + ' / ' + m.target + '</span>' +
      (cl ? '<span class="m-claimed">' + t("mClaimed") + '</span>'
          : (done ? '<button class="m-claim" type="button" data-mission="' + m.id + '">' + t("mClaim") + '</button>' : '')) +
      '</div></div>';
  }
  missionList.innerHTML = html;
}
function claimMission(id){
  var m = null;
  for (var i = 0; i < MISSIONS.length; i++) if (MISSIONS[i].id === id) m = MISSIONS[i];
  if (!m || missions.claimed[id] || !missionDone(m)) return;
  missions.claimed[id] = true;
  goldCoins += m.gold; diamonds += m.dia; earn(m.gold, m.dia);
  sndGift();
  saveProgress();
  renderMissions();
  renderHUD();
  updateMissionBadge();
}
// Pastille rose sur le bouton Missions quand une récompense attend.
function updateMissionBadge(){
  missionsCheckWeek();
  var any = false;
  for (var i = 0; i < MISSIONS.length; i++) if (missionDone(MISSIONS[i]) && !missions.claimed[MISSIONS[i].id]) any = true;
  btnMissions.classList.toggle("has-badge", any);
}
missionList.addEventListener("click", function(e){
  var b = e.target && e.target.closest ? e.target.closest(".m-claim") : null;
  if (b) claimMission(b.getAttribute("data-mission"));
});


// ---------- Skills — permanents pendant la partie ----------
// Les 4 skills de ZiiGi, 4 levels maximum chacun. Les points de skill
// viennent du PARCHEMIN, un objet rare. Quand l'ourson l'attrape, le joueur
// gagne 1 point, la partie se met en pause et l'arbre s'ouvre pour placer
// le point. L'effet reste actif jusqu'à la fin de la partie en cours, puis
// tout repart à zéro à la partie suivante.
var SKILL_KEYS = ["solid", "speed", "magnetPerm", "chancePerm"];
var SKILL_MAX = { solid:4, speed:4, magnetPerm:4, chancePerm:4 };
var skillLevels = { solid:0, speed:0, magnetPerm:0, chancePerm:0 };
var skillPoints = 0;

// Prérequis de l'arbre, dans l'ordre : Robustesse (solid) est disponible
// dès le début. Vitesse et Aimant se débloquent avec 1 point dans
// Robustesse. Chance se débloque avec 1 point dans Vitesse OU Aimant.
function skillUnlocked(key){
  if (key === "solid") return true;
  if (key === "speed" || key === "magnetPerm") return skillLevels.solid >= 1;
  if (key === "chancePerm") return skillLevels.speed >= 1 || skillLevels.magnetPerm >= 1;
  return true;
}

// Le prérequis manquant d'un nœud verrouillé, dans la langue du jeu.
function skillReqText(key){
  if (key === "speed" || key === "magnetPerm") return fmt(t("skillReqOne"), { name: t("sSolidName") });
  if (key === "chancePerm") return fmt(t("skillReqEither"), { a: t("sSpeedName"), b: t("sMagnetName") });
  return t("skillLocked");
}

// Petit cadenas affiché sur les nœuds verrouillés (dessin images/objets/cadenas.webp).
var SKILL_LOCK_SVG = '<img class="ico-art" src="images/objets/cadenas.webp" width="34" height="34" alt="" draggable="false">';

// Icônes des bonus et des talents dessinées par l'auteur (les autres restent en dessin de code)
var ICON_ART = {
  slowmo: "images/objets/icone-ralenti.webp",   // bonus Temps ralenti
  shield: "images/objets/icone-bouclier.webp",  // bonus Bouclier (et bouclier de départ)
  solid:  "images/objets/icone-robustesse.webp" // talent Robustesse
};
function iconArt(key, s){
  return ICON_ART[key] ? '<img class="ico-art" src="' + ICON_ART[key] + '" width="' + s + '" height="' + s + '" alt="" draggable="false">' : "";
}
function skillIcon(key, size){
  var s = size || 40;
  if (ICON_ART[key]) return iconArt(key, s);
  if (key === "solid") return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 46 42" aria-hidden="true"><path d="M23 39 C8 27 3 19 3 12.5 C3 6 8 2.5 13.5 2.5 C18 2.5 21.5 5 23 8.5 C24.5 5 28 2.5 32.5 2.5 C38 2.5 43 6 43 12.5 C43 19 38 27 23 39 Z" fill="#ff3b5c" stroke="#c2183f" stroke-width="2"/><path d="M23 12 V26 M16 19 H30" stroke="#ffffff" stroke-width="3.4" stroke-linecap="round"/></svg>';
  if (key === "speed") return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 46 42" aria-hidden="true"><path d="M4 12 H22 M2 21 H26 M4 30 H22" stroke="#0e9bb5" stroke-width="3.4" stroke-linecap="round"/><path d="M30 8 L42 21 L30 34 L33 21 Z" fill="#ffb520" stroke="#d98a00" stroke-width="2" stroke-linejoin="round"/></svg>';
  if (key === "magnetPerm") return bonusIcon("magnet", s);
  // chancePerm : trèfle
  return bonusIcon("luck", s);
}

function skillNameKey(key){
  return { solid:"sSolidName", speed:"sSpeedName", magnetPerm:"sMagnetName", chancePerm:"sChanceName" }[key];
}

function skillDescFor(key, next){
  if (key === "solid") return fmt(t("sSolidDesc"), { max: 3 + next });
  return t({ speed:"sSpeedDesc", magnetPerm:"sMagnetDesc", chancePerm:"sChanceDesc" }[key]);
}

// Icônes des skills choisis, à gauche de la scène : permanents
// pendant la partie, donc AUCUN minuteur — juste le niveau du skill.
function renderSkillRail(){
  var html = "";
  for (var i = 0; i < SKILL_KEYS.length; i++){
    var key = SKILL_KEYS[i], lvl = skillLevels[key];
    if (lvl <= 0) continue;
    var label = t(skillNameKey(key)) + " — " + fmt(t("skillLvl"), { n: lvl });
    html += '<span class="skill-slot" role="img" aria-label="' + label + '" title="' + label + '">' +
            skillIcon(key, 22) +
            '<span class="slot-lvl" aria-hidden="true">' + fmt(t("skillLvl"), { n: lvl }) + '</span></span>';
  }
  skillChips.innerHTML = html;
  skillBar.setAttribute("aria-label", t("skillBarLabel"));
  if (html) skillBar.classList.add("show"); else skillBar.classList.remove("show");
}

// Un NŒUD de l'arbre : médaillon rond (icône + anneau de progression), nom,
// description et 4 petits points de level qui se remplissent un par un.
function skillNodeHtml(key){
  var lvl = skillLevels[key], max = SKILL_MAX[key], maxed = lvl >= max;
  var locked = !maxed && !skillUnlocked(key);
  var pips = "";
  for (var p = 1; p <= max; p++) pips += '<span class="pip' + (p <= lvl ? " on" : "") + '"></span>';
  var canPick = skillPoints > 0 && !maxed && !locked;
  var cls = "skill-node" + (maxed ? " is-maxed" : (locked ? " is-locked" : (canPick ? " is-available" : "")));
  var stateHtml = maxed ? t("skillMaxed") : (locked ? skillReqText(key) : fmt(t("skillLvl"), { n: lvl }) + " / " + max);
  var label = t(skillNameKey(key)) + " — " + stateHtml;
  return '<button class="' + cls + '" type="button" data-skill="' + key + '"' + (canPick ? "" : " disabled") + ' aria-label="' + label + '">' +
    (locked ? '<span class="node-lock" aria-hidden="true">' + SKILL_LOCK_SVG + '</span>' : '') +
    '<span class="node-medallion" style="--pct:' + (lvl * 25) + '%" aria-hidden="true"><span class="node-medallion-in">' + skillIcon(key, 34) + '</span></span>' +
    '<span class="node-name">' + t(skillNameKey(key)) + '</span>' +
    '<p>' + skillDescFor(key, lvl + 1) + '</p>' +
    '<span class="lvl-pips" aria-hidden="true">' + pips + '</span>' +
    '<span class="node-state' + (locked ? " req" : "") + '" aria-hidden="true">' + stateHtml + '</span>' +
    '</button>';
}

// Branches de l'arbre (SVG) : « split » sépare le tronc vers les 2 nœuds du
// milieu, « join » les rassemble vers le nœud du bas.
function treeBranchSplit(lit){
  return '<div class="tree-branch' + (lit ? " is-lit" : "") + '" aria-hidden="true"><svg viewBox="0 0 200 36" preserveAspectRatio="none"><path d="M100 0 V11 M100 11 C100 23, 50 19, 50 36 M100 11 C100 23, 150 19, 150 36" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></div>';
}
function treeBranchJoin(lit){
  return '<div class="tree-branch' + (lit ? " is-lit" : "") + '" aria-hidden="true"><svg viewBox="0 0 200 36" preserveAspectRatio="none"><path d="M50 0 C50 13, 100 9, 100 21 M150 0 C150 13, 100 9, 100 21 M100 21 V36" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></div>';
}
var TREE_BRANCH_TRUNK = '<div class="tree-branch trunk" aria-hidden="true"><svg viewBox="0 0 200 24" preserveAspectRatio="none"><path d="M100 0 V24" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></div>';

function renderSkillGrids(){
  var badge = skillPoints > 0 ? fmt(t(skillPoints > 1 ? "skillPointsLabelN" : "skillPointsLabel"), { n: skillPoints }) : t("skillPointsNone");
  if (skillPointsHome) skillPointsHome.textContent = badge;
  if (skillPointsGame) skillPointsGame.textContent = badge;
  var html =
    '<div class="tree-row single">' + skillNodeHtml("solid") + '</div>' +
    treeBranchSplit(skillLevels.solid >= 1) +
    '<div class="tree-row double">' + skillNodeHtml("speed") + skillNodeHtml("magnetPerm") + '</div>' +
    treeBranchJoin(skillLevels.speed >= 1 || skillLevels.magnetPerm >= 1) +
    '<div class="tree-row single">' + skillNodeHtml("chancePerm") + '</div>' +
    TREE_BRANCH_TRUNK +
    '<div class="tree-root" aria-hidden="true"><svg width="26" height="24" viewBox="0 0 46 42"><path d="M23 39 C8 27 3 19 3 12.5 C3 6 8 2.5 13.5 2.5 C18 2.5 21.5 5 23 8.5 C24.5 5 28 2.5 32.5 2.5 C38 2.5 43 6 43 12.5 C43 19 38 27 23 39 Z" fill="#ff2e88" stroke="#c2185b" stroke-width="2"/></svg></div>';
  if (skillGridHome) skillGridHome.innerHTML = html;
  if (skillGridGame) skillGridGame.innerHTML = html;
}
// Un seul écouteur par arbre (délégation) au lieu d'en recréer un par nœud
// à chaque affichage.
function onSkillTreeClick(e){
  var node = e.target && e.target.closest ? e.target.closest(".skill-node") : null;
  if (node && !node.disabled) pickSkill(node.getAttribute("data-skill"));
}
if (skillGridHome) skillGridHome.addEventListener("click", onSkillTreeClick);
if (skillGridGame) skillGridGame.addEventListener("click", onSkillTreeClick);

function openSkillChoice(){
  if (skillPoints <= 0) return false;
  var anyOpen = false;
  for (var i = 0; i < SKILL_KEYS.length; i++) if (skillUnlocked(SKILL_KEYS[i]) && skillLevels[SKILL_KEYS[i]] < SKILL_MAX[SKILL_KEYS[i]]) anyOpen = true;
  if (!anyOpen){ skillPoints = 0; return false; } // tous les skills au max : pas de pause
  state = "skill";
  syncHud();
  statusPill.classList.remove("show"); pillText = null;
  btnPause.disabled = true;
  renderSkillGrids();
  overlaySkill.hidden = false;
  sndLevel();
  return true;
}

function pickSkill(key){
  if (!key || skillPoints <= 0 || skillLevels[key] >= SKILL_MAX[key]) return;
  if (!skillUnlocked(key)) return;
  var inGame = (state === "skill");
  skillLevels[key]++;
  skillPoints--;
  if (key === "solid"){
    maxLives++; lives++; // Robustesse : +1 vie, tout de suite et jusqu'à la fin de la partie
  }
  renderSkillRail();
  renderHUD();
  renderSkillGrids();
  if (inGame){
    addPopup(W/2, H*0.3, fmt(t("skillChosen"), { name: t(skillNameKey(key)), n: skillLevels[key] }), "#d7f651");
    if (skillPoints > 0) return; // plusieurs points en banque : on reste dans l'arbre
    overlaySkill.hidden = true;
    state = "playing";
    syncHud();
    btnPause.disabled = false;
    btnPause.textContent = t("pause");
    sndGift();
    maybeOpenReward();
  }
}


// ---------- Bonus — éphémères pendant la partie ----------
var BONUS_KEYS = ["slowmo", "points", "shield", "panda"];
var bonusLevels = { slowmo:0, points:0, shield:0, panda:0 };
var bonusTimers = { points:0, shield:0 }; // fin d'effet (timestamp) par bonus actif
var bonusActiveLevels = { points:0, shield:0, panda:0, slowmo:0 }; // palier de l'effet en cours
var superPandaUntil = 0;
var bonusShieldShownSecond = -1, superPandaShownSecond = -1;
// Bouclier bonus : le seul bonus SANS minuteur. Il compte des coups (1, 2 ou 3
// selon son niveau) et se brise au premier objet négatif qui le touche.
var bonusShieldHits = 0;
// Bouclier de départ (boutique) pas encore brisé : il traverse les chapitres
// du mode Histoire jusqu'à ce qu'un objet le brise.
var shopShieldAlive = false;
var nextBonusLevel = 5;
// Talents et bonus échangés (13 novembre) : tous les 5 niveaux, on gagne 1 point
// de talent (l'arbre s'ouvre) ; un parchemin attrapé ouvre les cartes bonus.
// false = l'ancien fonctionnement (cartes bonus tous les 5 niveaux, parchemin = 1 point de talent).
var SWAP_REWARDS = true;
var bonusFromScroll = false;
var lastBonusRailHtml = null;

function bonusDuration(key, lvl){
  return 5 * lvl; // les 4 bonus : 5 / 10 / 15 s selon le niveau
}

function pointsMult(now){
  return (now < bonusTimers.points) ? 2 : 1;
}

function bonusShieldActive(now){ return bonusShieldHits > 0; }

// Un objet négatif (couperet, cœur brisé, wasabi) touche le bouclier : un coup en moins.
function useBonusShield(x, y){
  bonusShieldHits = Math.max(0, bonusShieldHits - 1);
  if (bonusShieldHits === 0) shopShieldAlive = false; // le bouclier est brisé
  prog.shields++;
  addPopup(x, y - 14, t(bonusShieldHits > 0 ? "popShieldProtected" : "popShieldBroken"), "#ffb520");
  sndShieldBreak();
}

function superPandaActive(now){ return now < superPandaUntil; }

// Minuteurs GELÉS pendant les pauses : avant, le bouton Pause, l'arbre de
// skills ou les cartes bonus laissaient filer le temps des bonus et du mode
// panda — on revenait au jeu avec un bonus déjà terminé. Ici, tant que le
// jeu n'est pas en cours, chaque image repousse leur fin d'autant.
function freezeTimers(ms, now){
  if (pandaUntil > now) pandaUntil += ms;
  if (slowUntil > now) slowUntil += ms;
  if (superPandaUntil > now) superPandaUntil += ms;
  if (bonusTimers.points > now) bonusTimers.points += ms;
  if (bonusTimers.shield > now) bonusTimers.shield += ms;
  if (wasabiUntil > now) wasabiUntil += ms;
}

// Icônes d'état en haut du cadre (panda, bouclier, super panda) avec les
// secondes restantes. Le DOM n'est touché que quand la seconde affichée
// change, plus à chaque image.
function renderPandaIndicator(now){
  if (now < pandaUntil){
    var secsP = Math.max(0, Math.ceil((pandaUntil - now) / 1000));
    if (secsP !== pandaShownSecond){
      if (pandaShownSecond < 0) pandaIndicator.classList.add("show");
      pandaShownSecond = secsP;
      pandaSecondsEl.textContent = secsP + " s";
      pandaIndicator.setAttribute("aria-label", t("pillPanda") + " — " + secsP + " s");
    }
  } else if (pandaShownSecond !== -1){
    pandaIndicator.classList.remove("show");
    pandaShownSecond = -1;
  }
}

function renderBonusShieldIndicator(now){
  if (bonusShieldActive(now)){
    var secs = bonusShieldHits; // coups restants (plus de secondes)
    if (secs !== bonusShieldShownSecond){
      if (bonusShieldShownSecond < 0) bonusShieldIndicator.classList.add("show");
      bonusShieldShownSecond = secs;
      bonusShieldSecondsEl.textContent = "×" + secs;
      bonusShieldIndicator.setAttribute("aria-label", t("shieldBadge") + " — " + secs);
    }
  } else if (bonusShieldShownSecond !== -1){
    bonusShieldIndicator.classList.remove("show");
    bonusShieldShownSecond = -1;
  }
}

function renderSuperPandaIndicator(now){
  if (superPandaActive(now)){
    var secs2 = Math.max(0, Math.ceil((superPandaUntil - now) / 1000));
    if (secs2 !== superPandaShownSecond){
      if (superPandaShownSecond < 0) superPandaIndicator.classList.add("show");
      superPandaShownSecond = secs2;
      superPandaSecondsEl.textContent = secs2 + " s";
      superPandaIndicator.setAttribute("aria-label", t("pillSuperPanda") + " — " + secs2 + " s");
    }
  } else if (superPandaShownSecond !== -1){
    superPandaIndicator.classList.remove("show");
    superPandaShownSecond = -1;
  }
}

// Bandeau d'état (super panda / temps ralenti / wasabi) : texte réécrit
// seulement quand il change.
var pillText = null;
function setPill(txt){
  if (txt === null){
    if (pillText !== null){ statusPill.classList.remove("show"); pillText = null; }
    return;
  }
  if (txt !== pillText){
    statusPill.textContent = txt;
    if (pillText === null) statusPill.classList.add("show");
    pillText = txt;
  }
}

var currentBonusChoices = [];

function bonusIcon(key, size){
  var s = size || 40;
  if (ICON_ART[key]) return iconArt(key, s);
  if (key === "slowmo") return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 46 42" aria-hidden="true"><path d="M18 2 h10 v4 h-10 Z" fill="#5b21b6"/><circle cx="23" cy="23" r="16" fill="#ffffff" stroke="#5b21b6" stroke-width="2.5"/><path d="M23 14 V23 L30 27" fill="none" stroke="#7c3aed" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="23" cy="23" r="2.4" fill="#ff2e88"/></svg>';
  if (key === "points") return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 46 42" aria-hidden="true"><text x="23" y="31" text-anchor="middle" font-family="\'Chewy\',sans-serif" font-weight="800" font-size="26" fill="#7c3aed">×2</text></svg>';
  if (key === "shield") return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 46 42" aria-hidden="true"><path d="M23 3 L38 8.5 V21 C38 30.5 32.5 36.5 23 40 C13.5 36.5 8 30.5 8 21 V8.5 Z" fill="#ffb520" stroke="#d98a00" stroke-width="2.2"/><path d="M23 12.5 C21.6 10.6 19 10.1 17.3 11.4 C15.3 12.9 15.2 15.9 17.1 18.3 C18.8 20.4 21.2 22.3 23 23.6 C24.8 22.3 27.2 20.4 28.9 18.3 C30.8 15.9 30.7 12.9 28.7 11.4 C27 10.1 24.4 10.6 23 12.5 Z" fill="#fff3cf"/></svg>';
  if (key === "panda") return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 48 48" aria-hidden="true"><circle cx="11" cy="14" r="7" fill="#8b5cf6" stroke="#5b21b6" stroke-width="2"/><circle cx="37" cy="14" r="7" fill="#8b5cf6" stroke="#5b21b6" stroke-width="2"/><circle cx="24" cy="28" r="16" fill="#d7f651" stroke="#8fb31d" stroke-width="2.2"/><circle cx="18" cy="26" r="3.6" fill="#3b2b20"/><circle cx="30.5" cy="26" r="4.4" fill="#1d1030"/><circle cx="32" cy="24.5" r="1.4" fill="#fff"/><ellipse cx="24" cy="34" rx="5.5" ry="4" fill="#f2ffb0"/><ellipse cx="24" cy="32.5" rx="2" ry="1.5" fill="#ff5ca2"/><path d="M24 1 L25.6 5 L29.8 5.3 L26.6 8 L27.6 12.1 L24 9.8 L20.4 12.1 L21.4 8 L18.2 5.3 L22.4 5 Z" fill="#ffb520" stroke="#d98a00" stroke-width="1"/></svg>';
  // Icônes réservées aux SKILLS (aimant et chance permanents) :
  if (key === "magnet") return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 46 42" aria-hidden="true"><path d="M11 4 h9 v13 a3 3 0 0 0 6 0 V4 h9 v13 a12 12 0 0 1 -24 0 Z" fill="#e63950" stroke="#b3122e" stroke-width="2"/><rect x="11" y="4" width="9" height="7" fill="#cfd6e4"/><rect x="26" y="4" width="9" height="7" fill="#cfd6e4"/></svg>';
  // luck (skill chance)
  return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 46 42" aria-hidden="true"><path d="M23 24 C23 30 21 35 17 39" fill="none" stroke="#2e7d1e" stroke-width="3" stroke-linecap="round"/><circle cx="14" cy="13" r="8" fill="#57b52a" stroke="#2e7d1e" stroke-width="2"/><circle cx="32" cy="13" r="8" fill="#57b52a" stroke="#2e7d1e" stroke-width="2"/><circle cx="14" cy="27" r="8" fill="#57b52a" stroke="#2e7d1e" stroke-width="2"/><circle cx="32" cy="27" r="8" fill="#3d9b1f" stroke="#2e7d1e" stroke-width="2"/></svg>';
}

function bonusNameKey(key){
  return { slowmo:"bSlowName", points:"bPointsName", shield:"bShieldName", panda:"bPandaName" }[key];
}

function bonusDescFor(key, next){
  if (key === "shield") return fmt(t(next > 1 ? "bShieldDesc" : "bShieldDesc1"), { d: next }); // en coups, pas en secondes
  return fmt(t({ slowmo:"bSlowDesc", points:"bPointsDesc", shield:"bShieldDesc", panda:"bPandaDesc" }[key]), { d: bonusDuration(key, next) });
}

// Icônes des bonus ACTIFS temps ralenti et points x2, à DROITE de la scène.
function renderBonusBar(now){
  var active = [
    { key:"slowmo", until: slowUntil,          lvl: bonusActiveLevels.slowmo },
    { key:"points", until: bonusTimers.points, lvl: bonusActiveLevels.points }
  ];
  var html = "";
  for (var i = 0; i < active.length; i++){
    var a = active[i];
    if (!(now < a.until) || a.lvl <= 0) continue;
    var secs = Math.max(0, Math.ceil((a.until - now) / 1000));
    var label = t(bonusNameKey(a.key)) + " — " + fmt(t("bonusLvl"), { n: a.lvl }) + " — " + secs + " s";
    html += '<span class="bonus-slot" role="img" aria-label="' + label + '" title="' + label + '">' +
            bonusIcon(a.key, 22) +
            '<span class="slot-seconds" aria-hidden="true">' + secs + " s</span></span>";
  }
  if (html === lastBonusRailHtml) return;
  lastBonusRailHtml = html;
  bonusChips.innerHTML = html;
  bonusBar.setAttribute("aria-label", t("bonusBarLabel"));
  if (html) bonusBar.classList.add("show"); else bonusBar.classList.remove("show");
}

function renderBonusCards(choices){
  bonusSub.textContent = bonusFromScroll ? t("bonusSubScroll") : fmt(t("bonusSub"), { n: level });
  var html = "";
  for (var i = 0; i < choices.length; i++){
    var key = choices[i], cur = bonusLevels[key], next = cur + 1;
    html += '<button class="bonus-card" type="button" data-bonus="' + key + '">' +
      '<span class="bonus-art">' + bonusIcon(key, 40) + '</span>' +
      '<h3>' + t(bonusNameKey(key)) + '</h3>' +
      '<p>' + bonusDescFor(key, next) + '</p>' +
      '<span class="bonus-next">' + (cur > 0 ? fmt(t("bonusNext"), { n: next }) : t("bonusNew")) + '</span>' +
      (cur > 0 ? '<span class="bonus-cur">' + fmt(t("bonusLvl"), { n: cur }) + '</span>' : '') +
      '</button>';
  }
  bonusCards.innerHTML = html;
}
bonusCards.addEventListener("click", function(e){
  var card = e.target && e.target.closest ? e.target.closest(".bonus-card") : null;
  if (card) pickBonus(card.getAttribute("data-bonus"));
});

function openBonusChoice(fromScroll){
  var pool = [];
  for (var i = 0; i < BONUS_KEYS.length; i++) if (bonusLevels[BONUS_KEYS[i]] < 3) pool.push(BONUS_KEYS[i]);
  bonusFromScroll = !!fromScroll;
  if (!fromScroll) while (nextBonusLevel <= level) nextBonusLevel += 5;
  if (!pool.length) return false; // tous les bonus sont au niveau 3 : on continue sans pause
  for (var s = pool.length - 1; s > 0; s--){
    var r = Math.floor(Math.random() * (s + 1)), tmp = pool[s]; pool[s] = pool[r]; pool[r] = tmp;
  }
  currentBonusChoices = pool.slice(0, 3);
  state = "bonus";
  syncHud();
  statusPill.classList.remove("show"); pillText = null;
  btnPause.disabled = true;
  renderBonusCards(currentBonusChoices);
  overlayBonus.hidden = false;
  sndLevel();
  return true;
}

function pickBonus(key){
  if (state !== "bonus" || !key || bonusLevels[key] >= 3) return;
  var next = bonusLevels[key] + 1;
  bonusLevels[key] = next;
  var nowMs = performance.now();
  if (key === "slowmo"){
    bonusActiveLevels.slowmo = next;
    slowUntil = nowMs + bonusDuration("slowmo", next) * 1000;
  } else if (key === "points"){
    bonusActiveLevels.points = next;
    bonusTimers.points = nowMs + bonusDuration("points", next) * 1000;
  } else if (key === "shield"){
    bonusActiveLevels.shield = next;
    bonusShieldHits = next; // niveau 1 : 1 coup, niveau 2 : 2 coups, niveau 3 : 3 coups
  } else if (key === "panda"){
    bonusActiveLevels.panda = next;
    superPandaUntil = nowMs + bonusDuration("panda", next) * 1000;
  }
  overlayBonus.hidden = true;
  state = "playing";
  syncHud();
  btnPause.disabled = false;
  btnPause.textContent = t("pause");
  addPopup(W/2, H*0.3, fmt(t("bonusChosen"), { name: t(bonusNameKey(key)), n: next }), "#ffb520");
  renderHUD();
  lastBonusRailHtml = null;
  renderBonusBar(nowMs);
  sndGift();
  maybeOpenReward();
}

// Aux niveaux 5, 10, 15, 20… : cartes bonus. Aux niveaux 10, 20, 30… : boss
// (après la carte bonus si les deux tombent au même niveau).
function maybeOpenReward(){
  if (state !== "playing" || lives <= 0) return;
  if (level >= nextBonusLevel){
    if (SWAP_REWARDS){
      while (nextBonusLevel <= level) nextBonusLevel += 5;
      skillPoints++;
      addPopup(W/2, H*0.36, t("popScroll"), "#ffb520");
      if (openSkillChoice()) return;
    } else if (openBonusChoice()) return;
  }
  if (!boss && level >= nextBossLevel) startBoss();
}


// ---------- Écrans et affichage ----------
function heartSVG(off){
  if (ITEM_IMAGES.heart) return itemImg("heart", 22, off ? "off" : "");
  return '<svg viewBox="0 0 46 42" class="'+(off?"off":"")+'" aria-hidden="true"><path d="M23 39 C8 27 3 19 3 12.5 C3 6 8 2.5 13.5 2.5 C18 2.5 21.5 5 23 8.5 C24.5 5 28 2.5 32.5 2.5 C38 2.5 43 6 43 12.5 C43 19 38 27 23 39 Z" fill="#ff3b5c"/></svg>';
}

// Les cœurs de vie ne sont reconstruits que si les vies ont changé
// (avant : à chaque objet attrapé).
var livesKey = "";
function renderLives(){
  var shown = Math.max(maxLives, lives);
  var key = lives + "/" + shown;
  if (key === livesKey) return;
  livesKey = key;
  var html = "";
  for (var i=0;i<shown;i++) html += heartSVG(i >= lives);
  hudLives.innerHTML = html;
  hudLives.setAttribute("aria-label", lives + " " + (lives > 1 ? t("livesMany") : t("livesOne")));
}

function renderHUD(){
  hudScore.textContent = score;
  hudLevel.textContent = level;
  hudGold.textContent = goldCoins;
  hudDiamonds.textContent = diamonds;
  renderWallet();
  renderLives();
}

// Porte-monnaie : les éléments sont cherchés une seule fois puis gardés.
var walletEls = null;
function renderWallet(){
  if (!walletEls){
    walletEls = {
      g: document.querySelectorAll(".js-gold"), d: document.querySelectorAll(".js-diamonds"),
      h: document.querySelectorAll(".js-hearts"), hg: document.querySelectorAll(".js-hearts-game")
    };
  }
  var heartsTotal = totals.heart + totals.gold, i;
  for (i = 0; i < walletEls.g.length; i++) walletEls.g[i].textContent = goldCoins;
  for (i = 0; i < walletEls.d.length; i++) walletEls.d[i].textContent = diamonds;
  for (i = 0; i < walletEls.h.length; i++) walletEls.h[i].textContent = heartsTotal;
  for (i = 0; i < walletEls.hg.length; i++) walletEls.hg[i].textContent = caught;
  if (introMaxLevel) introMaxLevel.textContent = bestLevel;
}

function syncHud(){
  gameHud.hidden = !(state === "playing" || state === "paused" || state === "bonus" || state === "skill");
}

// Cœur magique et surprise de la boîte cadeau : +1 vie SEULEMENT, et seulement
// s'il en manque une. Retourne vrai si une vie a été gagnée.
function gainLife(x, y){
  if (lives < maxLives){
    lives++;
    addPopup(x, y - 14, t("popLife"), "#ff8ac2");
    return true;
  }
  addPopup(x, y - 14, t("popFullLives"), "#ff8ac2");
  return false;
}

function totalsHtml(){
  var g = {};
  for (var key in totals) g[key] = Math.max(0, totals[key] - ((totalsAtStart && totalsAtStart[key]) || 0));
  var rows = [
    ["totHeart", g.heart], ["totGoldHeart", g.gold],
    ["totBroken", g.broken], ["totSushi", g.sushi],
    ["totCoin", g.coin], ["totDiamond", g.diamond],
    ["totMagic", g.magic], ["totGift", g.gift],
    ["totScroll", g.scroll], ["totSpool", g.spool],
    ["totBoss", g.boss]
  ];
  var html = "";
  for (var i = 0; i < rows.length; i++){
    html += '<div class="tot-row"><span>' + t(rows[i][0]) + '</span><b>' + rows[i][1] + '</b></div>';
  }
  return html;
}

function renderTotals(){
  totalsGrid.innerHTML = totalsHtml();
  totalsBox.hidden = false;
}

// Faux classement : des joueurs inventés, en attendant le vrai classement
// partagé. Les parties du joueur se glissent entre eux. Pour l'enlever,
// vider la liste : FAUX_CLASSEMENT = [];
var FAUX_CLASSEMENT = [
  { name: "Mimi-Recousue",    score: 4820, hearts: 402, level: 31 },
  { name: "Capitaine Bobine", score: 3960, hearts: 331, level: 27 },
  { name: "PandaGourmand",    score: 3215, hearts: 268, level: 23 },
  { name: "Lulu_Wasabi",      score: 2540, hearts: 212, level: 19 },
  { name: "CœurDeFil",        score: 1980, hearts: 165, level: 15 },
  { name: "Nounours_Ninja",   score: 1430, hearts: 119, level: 11 },
  { name: "Pique-Aiguille",   score: 960,  hearts: 80,  level: 8 },
  { name: "Petit Bouton",     score: 610,  hearts: 51,  level: 5 },
  { name: "Sushi_Lover",      score: 340,  hearts: 28,  level: 3 },
  { name: "Doudou",           score: 150,  hearts: 13,  level: 2 }
];
function escHtml(v){ return String(v).replace(/[&<>"']/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]; }); }
function renderBoard(){
  var rows = [];
  for (var i = 0; i < FAUX_CLASSEMENT.length; i++) rows.push(FAUX_CLASSEMENT[i]);
  for (var j = 0; j < gameHistory.length; j++){
    var g = gameHistory[j];
    rows.push({ name: t("boardYou"), score: g.score, hearts: g.hearts, level: g.level, me: true });
  }
  rows.sort(function(a, b){ return b.score - a.score; });
  boardEmpty.hidden = rows.length > 0;
  var html = "";
  for (var k = 0; k < Math.min(rows.length, 10); k++){
    var r = rows[k];
    html += '<div class="board-row' + (r.me ? ' me' : '') + '"><span class="board-rank">' + (k + 1) + '</span>' +
            '<span class="board-who"><b class="board-name">' + escHtml(r.name) + '</b>' +
            '<span class="board-meta">' + fmt(t("boardMeta"), { hearts: r.hearts, level: r.level }) + '</span></span>' +
            '<span class="board-score">' + r.score + '</span></div>';
  }
  boardList.innerHTML = html;
}

function showIntro(){
  document.body.classList.remove("in-game");
  overlayBoard.hidden = true;
  overlayRules.hidden = true;
  overlaySkills.hidden = true;
  overlayMissions.hidden = true;
  if (overlayShop) overlayShop.hidden = true;
  if (overlayProgress) overlayProgress.hidden = true;
  if (overlayStory) overlayStory.hidden = true;
  overlayStart.hidden = false;
  updateMissionBadge();
  updateProgressBadge();
  stageWrap.hidden = true;
  gameControls.hidden = true;
  howtoLine.hidden = true;
}

// Retour à l'écran d'accueil depuis l'écran de fin : avant, une fois la
// première partie finie, l'accueil (et donc le classement, les règles et
// l'arbre de skills) n'était plus jamais accessible sans recharger la page.
function goToMenu(){
  forfeitRun(); // partie quittée avant la fin : l'or et les diamants ramassés sont perdus
  state = "idle";
  items = []; popups = []; particles = [];
  boss = null;
  if (overlayPause) overlayPause.hidden = true;
  if (overlayEnd) overlayEnd.hidden = true;
  if (chapterBanner) chapterBanner.hidden = true;
  overlayOver.hidden = true;
  overlayBonus.hidden = true;
  overlaySkill.hidden = true;
  setPill(null);
  btnPause.disabled = true;
  btnRestart.disabled = true;
  syncHud();
  renderHUD();
  showIntro();
  scrollCenterOn(overlayStart, !reduceMotion);
}

// Centre un élément dans la fenêtre, entièrement visible sans défiler.
function scrollCenterOn(el, smooth){
  if (!el) return;
  var rect = el.getBoundingClientRect();
  var vh = window.innerHeight || document.documentElement.clientHeight || 0;
  var target = (window.pageYOffset || 0) + rect.top - Math.max(0, (vh - rect.height) / 2);
  if (target < 0) target = 0;
  try { window.scrollTo({ top: target, left: 0, behavior: smooth ? "smooth" : "auto" }); }
  catch(e){ window.scrollTo(0, target); }
}

function centerGameFrame(){
  if (!stageWrap || stageWrap.hidden) return;
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){ scrollCenterOn(stageWrap, !reduceMotion); updateCanvasRect(); });
  });
}

function centerOnOpen(){
  if (stageWrap && !stageWrap.hidden){ scrollCenterOn(stageWrap, false); return; }
  if (overlayStart && !overlayStart.hidden) scrollCenterOn(overlayStart, false);
}


// ---------- Audio ----------
function beep(freq, dur, type, vol){
  if (!soundOn) return;
  try{
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    var o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  }catch(e){ /* le jeu continue sans son */ }
}

function sndCatch(){ beep(660, .12, "sine", .12); setTimeout(function(){ beep(990, .14, "sine", .10); }, 55); }
function sndGold(){ beep(880, .1, "triangle", .13); setTimeout(function(){ beep(1174, .1, "triangle", .13); }, 70); setTimeout(function(){ beep(1568, .18, "triangle", .12); }, 140); }
function sndCombo(){ beep(784, .08, "triangle", .11); setTimeout(function(){ beep(988, .08, "triangle", .11); }, 60); setTimeout(function(){ beep(1318, .16, "triangle", .11); }, 120); }
function sndHurt(){ beep(180, .25, "sawtooth", .10); }
function sndPanda(){ beep(392, .12, "triangle", .12); setTimeout(function(){ beep(523, .12, "triangle", .12); }, 90); setTimeout(function(){ beep(659, .2, "triangle", .12); }, 180); }
function sndLevel(){ beep(523, .1, "triangle", .12); setTimeout(function(){ beep(784, .16, "triangle", .12); }, 90); }
function sndCoin(){ beep(1318, .09, "square", .07); setTimeout(function(){ beep(1760, .16, "square", .06); }, 65); }
function sndDiamond(){ beep(1046, .1, "sine", .11); setTimeout(function(){ beep(1318, .1, "sine", .11); }, 70); setTimeout(function(){ beep(1568, .1, "sine", .11); }, 140); setTimeout(function(){ beep(2093, .2, "sine", .10); }, 210); }
function sndMagic(){ beep(587, .11, "sine", .11); setTimeout(function(){ beep(880, .11, "sine", .11); }, 80); setTimeout(function(){ beep(1174, .2, "sine", .11); }, 160); }
function sndShieldBreak(){ beep(740, .1, "triangle", .12); setTimeout(function(){ beep(494, .18, "triangle", .11); }, 80); }
function sndGift(){ beep(659, .09, "triangle", .12); setTimeout(function(){ beep(880, .09, "triangle", .12); }, 70); setTimeout(function(){ beep(1108, .09, "triangle", .12); }, 140); setTimeout(function(){ beep(1479, .22, "triangle", .12); }, 210); }
function sndBoss(){ beep(196, .25, "sawtooth", .09); setTimeout(function(){ beep(165, .25, "sawtooth", .09); }, 220); setTimeout(function(){ beep(131, .45, "sawtooth", .09); }, 440); }
function sndDash(){ beep(320, .07, "triangle", .08); setTimeout(function(){ beep(640, .09, "triangle", .07); }, 40); }
function sndWarn(){ beep(880, .06, "square", .05); }
function sndBossHit(){ beep(523, .08, "square", .08); setTimeout(function(){ beep(392, .14, "square", .08); }, 60); }


// ---------- Dessin de l'ourson, fond et boucle de jeu ----------
function updateCanvasRect(){
  var r = canvas.getBoundingClientRect();
  canvasLeft = r.left; canvasWidth = r.width;
}

function resize(){
  var rect = canvas.getBoundingClientRect();
  if (rect.width <= 0) return; // scène cachée : rien à mesurer
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = rect.width; H = rect.height;
  canvasLeft = rect.left; canvasWidth = rect.width;
  canvas.width = Math.round(W * DPR);
  canvas.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  S = W / 420;
  if (bear.x > W) bear.x = W / 2;
  bear.targetX = Math.max(40*S, Math.min(W - 40*S, bear.targetX));
}

window.addEventListener("resize", resize);
window.addEventListener("scroll", updateCanvasRect, { passive: true });

// ---------- Fonds des chapitres (motifs défilants) ----------
// Chaque motif est préparé une fois à la bonne taille (et déjà adouci),
// puis simplement recopié à chaque image : léger pour les téléphones.
var bgImgs = CHAPTER_BACKGROUNDS.map(function(src){
  if (!src) return null;
  var im = new Image(); im.src = src; return im;
});
var bgTiles = [];          // motifs prêts, par chapitre
var bgScroll = 0;          // décalage vertical actuel, en px
var bgShown = -1, bgPrev = -1, bgFadeStart = 0;
// Voile sombre sur le fond de chaque chapitre (13 novembre) : les objets qui tombent
// ressortent mieux. 0 = fond tel quel, 0.6 = très sombre. [chapitre 1, 2, 3]
var BG_DIM = [0.42, 0.3, 0.45];
var BG_FADE_MS = 1200;     // fondu entre deux fonds quand le chapitre change

function bgIndexNow(){
  var n = CHAPTER_BACKGROUNDS.length;
  if (!n) return -1;
  if (playMode === "story") return Math.max(0, Math.min(n - 1, storyChapterNow - 1));
  return Math.floor((Math.max(1, level) - 1) / BOSS_EVERY) % n; // mode infini : change à chaque boss
}

function bgTile(i){
  var im = bgImgs[i];
  if (!im || !im.complete || !im.naturalWidth) return null;
  var t = bgTiles[i];
  var pw = Math.max(1, Math.round(W * DPR));
  if (t && t.pw === pw) return t;
  var ph = Math.max(1, Math.round(im.naturalHeight * pw / im.naturalWidth));
  var c = document.createElement("canvas"); c.width = pw; c.height = ph;
  var g = c.getContext("2d");
  g.globalAlpha = BG_OPACITY;
  g.drawImage(im, 0, 0, pw, ph);
  t = bgTiles[i] = { c: c, pw: pw, h: ph / DPR };
  return t;
}

function drawBgTile(t, alpha){
  if (!t || alpha <= 0) return;
  // Dessiné en vrais pixels de l'écran, à des positions entières : aucune
  // ligne fine ne se voit à la jonction de deux motifs.
  var ph = t.c.height, hp = Math.round(H * DPR);
  var off = Math.round(bgScroll * DPR) % ph;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  for (var y = off - ph; y < hp; y += ph) ctx.drawImage(t.c, 0, y);
  ctx.restore();
}

// Couleurs de l'interface selon le monde (12 novembre) : chaque chapitre prend la
// palette de son fond (voir les blocs body[data-monde] à la fin de css/style.css).
// -1 = couleurs normales (accueil, menus).
var worldThemeShown = -2;
function applyWorldTheme(idx){
  if (idx === worldThemeShown) return;
  worldThemeShown = idx;
  if (idx >= 0) document.body.setAttribute("data-monde", String(idx + 1));
  else document.body.removeAttribute("data-monde");
}

function drawChapterBg(now, dt){
  var idx = bgIndexNow();
  if (idx < 0) return false;
  if (idx !== bgShown){ bgPrev = bgShown; bgShown = idx; bgFadeStart = now; }
  var cur = bgTile(idx);
  if (!cur) return false;
  if (state !== "paused") bgScroll += BG_SPEED * S * dt; // vers le bas
  var f = Math.min(1, (now - bgFadeStart) / BG_FADE_MS);
  if (f < 1 && bgPrev >= 0) drawBgTile(bgTile(bgPrev), 1 - f);
  drawBgTile(cur, bgPrev >= 0 ? f : 1);
  var dim = BG_DIM[idx] || 0;
  if (dim > 0){ ctx.save(); ctx.globalAlpha = dim; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  return true;
}

// ---------- Pétales qui tombent doucement par-dessus le fond fixe ----------
// Peu nombreux, pâles et chacun à sa vitesse : comme les anciens petits cœurs,
// ils ne donnent pas l'impression que tout l'écran bouge.
var CHAPTER_PETALS = ["flower", "cherry", ""]; // chapitre 1 (fleur), 2 (pétale de cerisier) : dessins de l'auteur ; 3 ("" = petits cœurs flottants)
var PETAL_COUNT = 12;                           // combien de pétales à l'écran
var bgPetals = [];
function newPetal(top){
  return {
    x: Math.random(), y: top ? -0.05 - Math.random() * .1 : Math.random(),
    s: 5 + Math.random() * 5,
    a: .28 + Math.random() * .25,
    v: .05 + Math.random() * .06,          // en hauteurs d'écran par seconde
    rot: Math.random() * Math.PI * 2, vr: (Math.random() - .5) * 1.2,
    ph: Math.random() * Math.PI * 2, sw: .6 + Math.random() * .8
  };
}
function drawPetals(kind, dt, now){
  while (bgPetals.length < PETAL_COUNT) bgPetals.push(newPetal(false));
  var moving = state !== "paused";
  for (var i = 0; i < bgPetals.length; i++){
    var p = bgPetals[i];
    if (moving){
      p.y += p.v * dt;
      p.rot += p.vr * dt;
      p.ph += p.sw * dt;
      if (p.y > 1.06) bgPetals[i] = p = newPetal(true);
    }
    var x = p.x * W + Math.sin(p.ph) * 18 * S, y = p.y * H, s = p.s * S;
    ctx.save();
    ctx.globalAlpha = p.a;
    ctx.translate(x, y); ctx.rotate(p.rot);
    ctx.scale(.45 + .55 * Math.abs(Math.cos(p.ph * .8)), 1); // le pétale se retourne en tombant
    ctx.beginPath();
    var pim = kind === "cherry" ? itemArt.petal : (kind === "flower" ? itemArt.flower : null);
    if (pim && pim.complete && pim.naturalWidth){
      // chapitre 1 (fleur) et 2 (pétale de cerisier) : dessins de l'auteur
      ctx.globalAlpha = Math.min(1, p.a * 1.7);
      var pw = s * (kind === "flower" ? 4.2 : 2.1), ph2 = pw * pim.naturalHeight / pim.naturalWidth;
      ctx.drawImage(pim, -pw/2, -ph2/2, pw, ph2);
    } else if (kind === "cherry"){
      // pétale de cerisier : rond, avec la petite encoche en haut
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.1, s * .3, -s * .9, -s * 1.0, -s * .25, -s * .85);
      ctx.lineTo(0, -s * .55);
      ctx.lineTo(s * .25, -s * .85);
      ctx.bezierCurveTo(s * .9, -s * 1.0, s * 1.1, s * .3, 0, s);
      ctx.fillStyle = "#ffc4de"; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = "#ff7fb8"; ctx.stroke();
    } else {
      // pétale de marguerite : long et blanc, bord lavande
      ctx.ellipse(0, 0, s * .38, s * 1.15, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#f3f1ff"; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = "#8a7fe0"; ctx.stroke();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function initBg(){
  bgHearts = [];
  for (var i=0;i<14;i++){
    bgHearts.push({
      x: Math.random(), y: Math.random(),
      s: 6 + Math.random()*10,
      a: .10 + Math.random()*.16,
      v: .008 + Math.random()*.02,
      c: Math.random() < .5 ? "#ff5ca2" : "#a78bfa"
    });
  }
}

// L'ourson cousu : grosse tête jaune, patch violet, œil bouton, corps violet, cœur dans les pattes.
// En mode panda (après un sushi) : pelage blanc et noir, oreilles noires, taches autour
// des yeux, et nettement plus gros.
// Lance un dash vers la gauche (-1) ou la droite (1)
function tryDash(dir, now){
  if (state !== "playing" || dashT > 0 || now < dashReadyAt || !dir) return false;
  var isPanda = now < pandaUntil || superPandaActive(now);
  var half = Math.min(W / 2, (isPanda ? 64 : 46) * S);
  var to = Math.max(half, Math.min(W - half, bear.x + dir * DASH.distance * S));
  if (Math.abs(to - bear.x) < 10 * S) return false; // collé au mur : pas de dash
  dashFrom = bear.x; dashTo = to; dashDir = dir; dashLastDir = dir;
  dashT = DASH.duration;
  dashReadyAt = now + (DASH.duration + DASH.cooldown) * 1000;
  burstHeart(bear.x, H - 16*S, ["#ffffff", "#e6dcff", "#c9b8e8"], true);
  sndDash();
  return true;
}
// Traînées derrière Bouton pendant le dash, et petite jauge de recharge sous ses pieds
function drawDashFx(now){
  if (dashT > 0){
    var k = dashT / DASH.duration;
    ctx.save();
    ctx.lineCap = "round";
    for (var i = 0; i < 4; i++){
      var y = H - (30 + i * 22) * S;
      var len = (40 + i * 8) * S * (0.4 + k);
      ctx.beginPath();
      ctx.moveTo(bear.x - dashDir * 34 * S, y);
      ctx.lineTo(bear.x - dashDir * (34 * S + len), y);
      ctx.strokeStyle = "rgba(200,248,255," + (0.85 * k).toFixed(3) + ")";
      ctx.lineWidth = (4 - i * .6) * S;
      ctx.stroke();
    }
    ctx.restore();
  }
}
function drawDashBar(now){
  if (state !== "playing") return;
  var total = (DASH.duration + DASH.cooldown) * 1000;
  var left = dashReadyAt - now;
  var w = 44 * S, y2 = H - 9 * S;
  if (left > 0){
    var f = 1 - left / total;
    ctx.save();
    ctx.globalAlpha = .85;
    rr(bear.x - w/2, y2 - 2.5*S, w, 5*S, 2.5*S); ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fill();
    rr(bear.x - w/2, y2 - 2.5*S, Math.max(5*S, w * f), 5*S, 2.5*S); ctx.fillStyle = "#5ee6f5"; ctx.fill();
    ctx.restore();
    dashFlashT = 1;
  } else if (dashFlashT > 0){
    // le dash est prêt : petit éclair bleu
    dashFlashT = Math.max(0, dashFlashT - 0.06);
    ctx.save();
    ctx.globalAlpha = dashFlashT;
    rr(bear.x - w/2, y2 - 2.5*S, w, 5*S, 2.5*S); ctx.fillStyle = "#c8f8ff"; ctx.fill();
    ctx.restore();
  }
}

function drawBear(now){
  // Super ourson (bonus) : l'ourson garde ses couleurs, devient géant et doré.
  // Gros panda (sushi) : pelage panda. Le super ourson l'emporte s'ils se cumulent.
  var superB = superPandaActive(now);
  var panda = now < pandaUntil && !superB;
  var sk = equippedColors(); // tenue choisie à la boutique (le gros panda du sushi l'emporte)
  var s = S * (superB ? 1.5 : (panda ? 1.38 : 1));
  var baseY = H - 12*S;
  var x = bear.x;
  var mood = lives <= 0 ? "dead" : (lives === 1 ? "critical" : (lives >= maxLives ? "ok" : "hurt"));
  var bob = mood === "dead" ? 0 : (state === "playing" ? Math.sin(now/280)*2*s : Math.sin(now/600)*2.5*s);
  var hurt = now < hurtUntil;
  ctx.save();
  ctx.translate(x, baseY + bob);
  if (mood === "dead") ctx.rotate(-1.25); // allongé sur le côté
  if (hurt && Math.floor(now/70) % 2 === 0) ctx.globalAlpha = .45;

  // Bulle du bouclier BONUS autour de l'ourson (tant qu'il lui reste des coups)
  if (bonusShieldActive(now)){
    ctx.beginPath(); ctx.arc(0, -62*s, 100*s, 0, Math.PI*2);
    ctx.fillStyle = "rgba(94,230,245,.10)"; ctx.fill();
    ctx.setLineDash([9*s, 7*s]); ctx.lineWidth = 2.6; ctx.strokeStyle = "rgba(94,230,245,.85)"; ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(-100*s*.72, -62*s - 100*s*.68, 5*s, 0, Math.PI*2);
    ctx.fillStyle = "rgba(230,251,255,.9)"; ctx.fill();
  }

  var headR = 40*s;
  var bodyW = 56*s, bodyH = 52*s;
  var headY = -bodyH - headR + 16*s;

  // Super ourson : halo doré qui pulse derrière lui
  if (superB){
    var pulse = .75 + Math.sin(now/180) * .25;
    var aura = ctx.createRadialGradient(0, -62*s, 10*s, 0, -62*s, 92*s);
    aura.addColorStop(0, "rgba(255,207,77," + (.55 * pulse) + ")");
    aura.addColorStop(1, "rgba(255,181,32,0)");
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(0, -62*s, 92*s, 0, Math.PI*2); ctx.fill();
  }

  // Pieds lisses (pas d'orteils)
  ctx.fillStyle = panda ? "#2e2438" : sk.feet;
  ctx.beginPath(); ctx.ellipse(-26*s, -4*s, 17*s, 9*s, 0, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(26*s, -4*s, 17*s, 9*s, 0, 0, Math.PI*2); ctx.fill();
  ctx.strokeStyle = "rgba(46,16,84,.5)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(-26*s, -4*s, 17*s, 9*s, 0, 0, Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(26*s, -4*s, 17*s, 9*s, 0, 0, Math.PI*2); ctx.stroke();

  // Corps violet
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-bodyW/2, -bodyH, bodyW, bodyH, 22*s); else ctx.rect(-bodyW/2, -bodyH, bodyW, bodyH);
  ctx.fillStyle = panda ? "#fdfaff" : sk.body; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = panda ? "#4a3f5c" : sk.bodyStroke; ctx.stroke();
  // Ventre jaune (clair en mode panda)
  ctx.beginPath(); ctx.ellipse(0, -bodyH*0.42, bodyW*0.30, bodyH*0.32, 0, 0, Math.PI*2);
  ctx.fillStyle = panda ? "#efe6f7" : sk.belly; ctx.fill();
  ctx.setLineDash([4*s, 4*s]); ctx.strokeStyle = panda ? "rgba(74,63,92,.55)" : "rgba(91,33,182,.65)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.setLineDash([]);

  // Pattes lisses (pas de doigts), levées pour attraper
  ctx.fillStyle = panda ? "#2e2438" : sk.paw;
  ctx.strokeStyle = panda ? "#171021" : sk.pawStroke; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(-bodyW/2 - 6*s, -bodyH + 8*s, 11*s, 15*s, 0.6, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(bodyW/2 + 6*s, -bodyH + 8*s, 11*s, 15*s, -0.6, 0, Math.PI*2); ctx.fill(); ctx.stroke();

  // Oreilles
  ctx.fillStyle = panda ? "#2e2438" : sk.ear; ctx.strokeStyle = panda ? "#171021" : sk.bodyStroke; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-headR*0.72, headY - headR*0.68, 13*s, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(headR*0.72, headY - headR*0.68, 13*s, 0, Math.PI*2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = panda ? "#57496b" : sk.earIn;
  ctx.beginPath(); ctx.arc(-headR*0.72, headY - headR*0.68, 6.5*s, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(headR*0.72, headY - headR*0.68, 6.5*s, 0, Math.PI*2); ctx.fill();

  // Tête jaune (grosse) — blanche en mode panda ; légèrement verte quand le wasabi pique
  ctx.beginPath(); ctx.arc(0, headY, headR, 0, Math.PI*2);
  ctx.fillStyle = panda ? "#fdfaff" : sk.head; ctx.fill();
  ctx.lineWidth = 2.2; ctx.strokeStyle = panda ? "#4a3f5c" : sk.headStroke; ctx.stroke();
  if (now < wasabiUntil){
    ctx.beginPath(); ctx.arc(0, headY, headR, 0, Math.PI*2);
    ctx.fillStyle = "rgba(124,207,58,.35)"; ctx.fill();
  }

  // Patch violet cousu sur un côté de la tête
  ctx.save();
  ctx.beginPath(); ctx.arc(0, headY, headR, 0, Math.PI*2); ctx.clip();
  ctx.beginPath(); ctx.arc(headR*0.95, headY - headR*0.55, headR*0.52, 0, Math.PI*2);
  ctx.fillStyle = sk.patch; ctx.fill();
  ctx.setLineDash([5*s, 4*s]); ctx.strokeStyle = sk.bodyStroke; ctx.lineWidth = 2; ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Couture sur le front
  ctx.beginPath(); ctx.moveTo(-headR*0.35, headY - headR*0.62); ctx.lineTo(-headR*0.05, headY - headR*0.78);
  ctx.setLineDash([4*s, 3.5*s]); ctx.strokeStyle = "rgba(90,110,10,.75)"; ctx.lineWidth = 1.8; ctx.stroke(); ctx.setLineDash([]);

  // Pansement sur le front quand l'ourson est blessé ou très blessé
  if (mood === "hurt" || mood === "critical"){
    ctx.save();
    ctx.translate(-headR*0.44, headY - headR*0.58); ctx.rotate(-0.45);
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-13*s, -6*s, 26*s, 12*s, 6*s); else ctx.rect(-13*s, -6*s, 26*s, 12*s);
    ctx.fillStyle = "#ffe3b3"; ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = "#d9a45c"; ctx.stroke();
    ctx.fillStyle = "#d9a45c";
    ctx.beginPath(); ctx.arc(-6.5*s, 0, 1.6*s, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(6.5*s, 0, 1.6*s, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 2.1*s, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }
  // Très blessé : un fil pend de la couture du front, elle se défait
  if (mood === "critical"){
    ctx.beginPath();
    ctx.moveTo(-headR*0.05, headY - headR*0.78);
    ctx.quadraticCurveTo(-headR*0.01, headY - headR*0.55, -headR*0.14, headY - headR*0.42);
    ctx.quadraticCurveTo(-headR*0.23, headY - headR*0.31, -headR*0.12, headY - headR*0.27);
    ctx.strokeStyle = "#5b21b6"; ctx.lineWidth = 1.8; ctx.lineCap = "round"; ctx.stroke();
  }

  // Taches noires de panda autour des yeux (gros panda du sushi ou tenue Panda gourmand)
  if (panda || (sk.eyePatch && sk.eyePatch !== "none")){
    ctx.fillStyle = "#2e2438";
    ctx.beginPath(); ctx.ellipse(-headR*0.38, headY - headR*0.08, 13.5*s, 17*s, 0.35, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(headR*0.36, headY - headR*0.08, 14.5*s, 18*s, -0.35, 0, Math.PI*2); ctx.fill();
  }

  // Œil bouton (gauche) : rond foncé avec croix de fil — un X quand l'ourson est mort
  var bx = -headR*0.38, by = headY - headR*0.08;
  if (mood === "dead"){
    ctx.beginPath();
    ctx.moveTo(bx - 6*s, by - 6*s); ctx.lineTo(bx + 6*s, by + 6*s);
    ctx.moveTo(bx + 6*s, by - 6*s); ctx.lineTo(bx - 6*s, by + 6*s);
    ctx.strokeStyle = "#241708"; ctx.lineWidth = 2.6; ctx.lineCap = "round"; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(bx, by, 8.5*s, 0, Math.PI*2);
    ctx.fillStyle = "#3b2b20"; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#241708"; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 4.5*s, by - 4.5*s); ctx.lineTo(bx + 4.5*s, by + 4.5*s);
    ctx.moveTo(bx + 4.5*s, by - 4.5*s); ctx.lineTo(bx - 4.5*s, by + 4.5*s);
    ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 1.8; ctx.stroke();
  }

  // Gros œil noir (droite) — un X quand l'ourson est mort
  var ex = headR*0.36, ey = headY - headR*0.08;
  if (mood === "dead"){
    ctx.beginPath();
    ctx.moveTo(ex - 7*s, ey - 7*s); ctx.lineTo(ex + 7*s, ey + 7*s);
    ctx.moveTo(ex + 7*s, ey - 7*s); ctx.lineTo(ex - 7*s, ey + 7*s);
    ctx.strokeStyle = "#1d1030"; ctx.lineWidth = 2.8; ctx.lineCap = "round"; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(ex, ey, 10.5*s, 0, Math.PI*2);
    ctx.fillStyle = "#1d1030"; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 3.5*s, ey - 3.5*s, 3.4*s, 0, Math.PI*2);
    ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.beginPath(); ctx.arc(ex - 2.5*s, ey + 3*s, 1.7*s, 0, Math.PI*2);
    ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fill();
    // Très blessé : une petite larme sous le gros œil
    if (mood === "critical"){
      ctx.beginPath();
      ctx.moveTo(ex + 5*s, ey + 13*s);
      ctx.quadraticCurveTo(ex + 10*s, ey + 21*s, ex + 5*s, ey + 24*s);
      ctx.quadraticCurveTo(ex, ey + 21*s, ex + 5*s, ey + 13*s);
      ctx.fillStyle = "#7ce7f4"; ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = "#0e9bb5"; ctx.stroke();
    }
  }

  // Sourcils tristes quand l'ourson est blessé (plus marqués quand il est très blessé)
  if (mood === "hurt" || mood === "critical"){
    var browLift = mood === "critical" ? 2.5*s : 0;
    ctx.beginPath();
    ctx.moveTo(bx - 9*s, by - 14*s); ctx.lineTo(bx + 8*s, by - 17*s - browLift);
    ctx.moveTo(ex + 9*s, ey - 14*s); ctx.lineTo(ex - 8*s, ey - 17*s - browLift);
    ctx.strokeStyle = panda ? "#fdfaff" : "#4a5c08"; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.stroke();
  }

  // Museau + bouche cousue
  ctx.beginPath(); ctx.ellipse(0, headY + headR*0.34, 15*s, 10.5*s, 0, 0, Math.PI*2);
  ctx.fillStyle = panda ? "#ffffff" : "#f2ffb0"; ctx.fill();
  ctx.setLineDash([3.5*s, 3.5*s]); ctx.strokeStyle = panda ? "rgba(74,63,92,.6)" : "rgba(143,179,29,.8)"; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.ellipse(0, headY + headR*0.24, 4.6*s, 3.4*s, 0, 0, Math.PI*2);
  ctx.fillStyle = "#ff5ca2"; ctx.fill();
  ctx.strokeStyle = panda ? "#4a3f5c" : "#4a5c08"; ctx.lineWidth = 2; ctx.lineCap = "round";
  if (mood === "critical"){
    ctx.beginPath();
    ctx.moveTo(-9*s, headY + headR*0.50);
    ctx.quadraticCurveTo(-4.5*s, headY + headR*0.40, 0, headY + headR*0.50);
    ctx.quadraticCurveTo(4.5*s, headY + headR*0.40, 9*s, headY + headR*0.50);
    ctx.stroke();
  } else if (mood === "dead"){
    ctx.beginPath(); ctx.moveTo(-8*s, headY + headR*0.47); ctx.lineTo(8*s, headY + headR*0.47);
    ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-9*s, headY + headR*0.44); ctx.quadraticCurveTo(0, headY + headR*(mood === "hurt" ? 0.475 : 0.56), 9*s, headY + headR*0.44);
    ctx.stroke();
    for (var i=-1;i<=1;i++){
      ctx.beginPath();
      ctx.moveTo(i*6*s, headY + headR*0.44 + (i===0?4.4:2.6)*s);
      ctx.lineTo(i*6*s, headY + headR*0.44 + (i===0?9.5:7.5)*s);
      ctx.stroke();
    }
  }

  // Super ourson : une étoile dorée qui flotte au-dessus de la tête
  if (superB){
    var sy0 = headY - headR - 16*s + Math.sin(now/220) * 3*s, sr1 = 13*s, sr2 = 5.5*s;
    ctx.beginPath();
    for (var si = 0; si < 10; si++){
      var sa = -Math.PI/2 + si * Math.PI/5, sr = (si % 2 === 0) ? sr1 : sr2;
      if (si === 0) ctx.moveTo(Math.cos(sa)*sr, sy0 + Math.sin(sa)*sr); else ctx.lineTo(Math.cos(sa)*sr, sy0 + Math.sin(sa)*sr);
    }
    ctx.closePath();
    ctx.fillStyle = "#ffcf4d"; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#d98a00"; ctx.lineJoin = "round"; ctx.stroke();
  }

  // Cœur tenu sur le ventre : fissuré quand l'ourson est très blessé, terne quand il est mort
  heartPath(0, -bodyH*0.46, 11*s);
  ctx.fillStyle = mood === "dead" ? "#8d84a3" : "#ff3b5c"; ctx.fill();
  ctx.lineWidth = 1.8; ctx.strokeStyle = mood === "dead" ? "#5d5470" : "#c2183f"; ctx.stroke();
  if (mood === "critical"){
    ctx.beginPath();
    ctx.moveTo(0, -bodyH*0.46 - 6*s); ctx.lineTo(-2.5*s, -bodyH*0.46); ctx.lineTo(1.5*s, -bodyH*0.46 + 4*s); ctx.lineTo(0, -bodyH*0.46 + 8*s);
    ctx.strokeStyle = "#7a1030"; ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bodyW/2 - 3*s, -bodyH*0.74);
    ctx.quadraticCurveTo(bodyW/2 + 8*s, -bodyH*0.56, bodyW/2 + 2*s, -bodyH*0.40);
    ctx.quadraticCurveTo(bodyW/2 - 3*s, -bodyH*0.28, bodyW/2 + 4*s, -bodyH*0.23);
    ctx.strokeStyle = "#3d1470"; ctx.lineWidth = 1.8; ctx.stroke();
  }

  ctx.restore();

  // Zone d'attrapage (utilisée pour les collisions)
  return { x: x, y: baseY + bob + headY - headR - 6*s, halfW: 52*s, winH: 58*s };
}

function loop(ts){
  if (!lastTime) lastTime = ts;
  var rawMs = ts - lastTime;
  var dt = Math.min(rawMs/1000, 0.05);
  lastTime = ts;
  var now = ts;
  lastLoopNow = now;

  // Pause, cartes bonus, arbre de skills : les minuteurs ne s'écoulent pas.
  if (state === "paused" || state === "bonus" || state === "skill") freezeTimers(rawMs, now);
  if (state === "playing") prog.playMs += Math.min(rawMs, 250); // temps de jeu (sans les pauses)

  // Accueil (scène cachée) : on ne dessine rien — avant, la boucle dessinait
  // tout le jeu en continu dans un canvas invisible et vidait la batterie.
  if (stageWrap.hidden){ requestAnimationFrame(loop); return; }

  renderPandaIndicator(now);
  renderBonusShieldIndicator(now);
  renderSuperPandaIndicator(now);
  renderBonusBar(now);
  // Pendant un boss, la pastille d'état descend en bas de la scène (le haut est au boss)
  if (!!boss !== bossOnShown){ bossOnShown = !!boss; stageWrap.classList.toggle("boss-on", bossOnShown); }

  ctx.clearRect(0, 0, W, H);

  // Fond du chapitre : motif qui défile vers le bas (sinon, les cœurs flottants)
  var bgDrawn = drawChapterBg(now, dt);
  applyWorldTheme(bgDrawn && state !== "idle" ? bgShown : -1);
  var petalKind = bgDrawn ? CHAPTER_PETALS[bgShown] : "";
  if (petalKind) drawPetals(petalKind, dt, now);
  // Cœurs décoratifs du fond (chapitre 3, ou quand il n'y a pas de pétales)
  for (var i=0;i<bgHearts.length && !petalKind;i++){
    var b = bgHearts[i];
    b.y -= b.v * dt * 8;
    if (b.y < -0.05){ b.y = 1.05; b.x = Math.random(); }
    ctx.globalAlpha = b.a;
    var hIm = (bgDrawn && bgShown === 2) ? itemArt.bgHeart : null; // chapitre 3 : cœur dessiné par l'auteur
    if (hIm && hIm.complete && hIm.naturalWidth){
      ctx.globalAlpha = Math.min(1, b.a * 2.4);
      var hh = b.s * S * 2.4, hw = hh * hIm.naturalWidth / hIm.naturalHeight;
      ctx.drawImage(hIm, b.x * W - hw/2, b.y * H - hh/2, hw, hh);
    } else {
      heartPath(b.x * W, b.y * H, b.s * S);
      ctx.fillStyle = b.c; ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Sol en points de couture
  ctx.beginPath(); ctx.moveTo(10, H - 4); ctx.lineTo(W - 10, H - 4);
  ctx.setLineDash([8, 7]); ctx.strokeStyle = "rgba(255,92,162,.4)"; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);

  // Déplacement de l'ourson
  if (state === "playing"){
    // Skill Vitesse de mouvement : +25 % par point (×1,00 → ×2,00).
    // Wasabi (boss Chef Sushi) : ×0,5 pendant 3 s.
    var speedMult = (1 + skillLevels.speed * 0.25) * (now < wasabiUntil ? 0.5 : 1) * (now < puddleSlowUntil ? GARDIEN.puddleSlow : 1);
    // Clavier : base 170 px/s, × speedMult.
    var keySpeed = 170 * S * speedMult;
    if (keys.left) bear.targetX -= keySpeed * dt;
    if (keys.right) bear.targetX += keySpeed * dt;
    var isPanda = now < pandaUntil || superPandaActive(now);
    var half = (isPanda ? 64 : 46)*S;
    if (half > W / 2) half = W / 2;
    bear.targetX = Math.max(half, Math.min(W - half, bear.targetX));
    // Suivi du doigt / de la souris : les événements ne font qu'enregistrer
    // la position la plus fraîche ; la boucle avance l'ourson vers elle à
    // chaque image (amorti exponentiel rapide + plafond de vitesse).
    // Dash en cours : Bouton file vers sa destination (ralenti à la fin)
    if (dashT > 0){
      dashT = Math.max(0, dashT - dt);
      var kD = 1 - dashT / DASH.duration; kD = 1 - (1 - kD) * (1 - kD);
      bear.x = Math.max(half, Math.min(W - half, dashFrom + (dashTo - dashFrom) * kD));
      bear.targetX = bear.x;
    }
    var following = dashT <= 0 && followActive(now);
    if (following){
      if (canvasWidth > 0){
        var scaleF = W / canvasWidth;
        var pxF = (inputX - canvasLeft) * scaleF;
        var aimF = Math.max(half, Math.min(W - half, pxF));
        var kF = 1 - Math.exp(-dt * 30);
        var stepF = (aimF - bear.x) * kF;
        // Plafond de glissement : 350 px/s × speedMult.
        var maxStepF = 350 * S * speedMult * dt;
        if (stepF > maxStepF) stepF = maxStepF;
        else if (stepF < -maxStepF) stepF = -maxStepF;
        bear.x += stepF;
        if (Math.abs(aimF - bear.x) < 0.4) bear.x = aimF;
        bear.targetX = bear.x; // le clavier repart d'ici si le doigt se lève
      }
    } else if (dashT <= 0) {
      if (followWas) bear.targetX = bear.x;
      bear.x = bear.targetX;
    }
    followWas = following;
    if (superPandaActive(now)){
      setPill("⭐ " + t("pillSuperPanda") + " " + Math.ceil((superPandaUntil - now)/1000) + " s");
    } else if (now < slowUntil){
      setPill("🐌 " + t("pillSlow") + " " + Math.ceil((slowUntil - now)/1000) + " s");
    } else if (now < wasabiUntil){
      setPill("🌶️ " + t("pillWasabi") + " " + Math.ceil((wasabiUntil - now)/1000) + " s");
    } else setPill(null);

    // Apparition des objets : pendant un boss, c'est le boss qui lance tout
    if (boss){
      updateBoss(dt);
    } else {
      spawnTimer -= dt;
      var interval = Math.max(0.42, 0.95 - (level-1)*0.07) / (hardNow ? HARD_MODE.spawnFaster : 1);
      if (spawnTimer <= 0){ spawn(); spawnTimer = interval * (0.75 + Math.random()*0.5); }
    }
  }

  // Le boss est dessiné derrière le combo, l'ourson et les objets
  drawBoss(now);
  drawCombo();
  updatePuddles(dt, now);
  drawPuddles();
  drawDashFx(now);
  var catchInfo = drawBear(now);
  drawDashBar(now);
  lastCatchInfo = catchInfo;

  // Objets qui tombent
  var remaining = [];
  var slowF = now < slowUntil ? 0.5 : 1; // bonus temps ralenti : tout tombe 2× plus lentement
  var magnetLvl = skillLevels.magnetPerm + (shopMagnetRun && level <= 3 ? 1 : 0); // + aimant de départ (boutique)
  for (var j=0;j<items.length;j++){
    var it = items[j];
    if (it.dead) continue; // retiré (arrivée ou fin d'un boss)
    if (state === "playing" && it.ball){
      updateWasabiBall(it, dt * slowF);
      if (it.dead) continue;
    } else if (state === "playing" && it.planted){
      it.plantT -= dt;
      if (it.plantT <= 0) continue; // les baguettes repartent
    } else if (state === "playing"){
      it.y += it.vy * dt * slowF;
      it.rot += it.vr * dt * .4;
      it.x += Math.sin(now/500 + it.sway) * 12 * dt;
      // Objets lancés en arc par le Chef Sushi : vitesse de côté, rebond sur les bords
      if (it.vx){
        it.x += it.vx * dt * slowF;
        if (it.x < 20*S){ it.x = 20*S; it.vx = -it.vx; }
        if (it.x > W - 20*S){ it.x = W - 20*S; it.vx = -it.vx; }
        if (it.type === "chopsticks") it.rot = -Math.max(-.35, Math.min(.35, it.vx / (it.vy || 1))); // la pointe suit le vol
      }
      // Aimant (skill) : attire les cœurs rouges et dorés.
      if (magnetLvl > 0 && (it.type === "heart" || it.type === "gold")){
        var mdx = bear.x - it.x, mdy = (catchInfo.y + 20) - it.y;
        var mdist = Math.sqrt(mdx*mdx + mdy*mdy);
        var mradius = (60 + magnetLvl * 50) * S;
        if (mdist > 1 && mdist < mradius){
          var mpull = (0.75 + magnetLvl * 0.8) * (1 - mdist / (mradius * 1.6));
          it.x += mdx * Math.min(1, mpull) * dt;
        }
      }
    }
    // Baguettes : en touchant le sol, elles s'y plantent
    if (it.type === "chopsticks" && !it.planted && state === "playing"){
      var tipY = it.y + chopLen(it) * .5 * Math.cos(it.rot);
      if (tipY >= H - 4){
        it.planted = true; it.plantT = CHOPSTICKS_STAY;
        it.y -= tipY - (H - 4) - chopLen(it) * .14; // la pointe s'enfonce un peu
        it.rot *= .6; it.vx = 0;
        burstHeart(it.x, H - 6, ["#b9773a", "#8a5a2b", "#e8c99a"], true);
      }
    }
    if (it.type === "chopsticks") drawChopsticks(it);
    else if ((it.type === "spool" || it.type === "wasabi") && drawArt(it.type, it.x, it.y, it.s * 2.2)) { /* image perso */ }
    else if (itemSprites && itemSprites[it.type]) drawItemSprite(it);
    else if (it.type === "heart" || it.type === "gold" || it.type === "broken") drawHeartItem(it);
    else if (it.type === "coin") drawCoin(it);
    else if (it.type === "diamond") drawDiamondHeart(it);
    else if (it.type === "magic") drawMagicHeart(it);
    else if (it.type === "gift") drawGift(it);
    else if (it.type === "scroll") drawScroll(it);
    else if (it.type === "sushi") drawSushi(it);
    else if (it.type === "spool") drawSpool(it);
    else if (it.type === "wasabi") drawWasabi(it);
    else if (it.type === "bit") drawBit(it);
    else if (it.type === "drop") drawDrop(it);
    else drawCleaver(it);

    if (state === "playing"){
      var caughtIt = it.planted
        // baguettes plantées dans le sol : sans danger
        ? false
        : it.ball
        // la boule de wasabi touche Bouton sur le corps (pas pendant qu'elle s'écrase)
        ? (it.splatT === undefined && Math.abs(it.x - catchInfo.x) < catchInfo.halfW * .45 + it.s * .3 && it.y > catchInfo.y)
        : (Math.abs(it.x - catchInfo.x) < catchInfo.halfW && it.y > catchInfo.y && it.y < catchInfo.y + catchInfo.winH);
      if (it.type === "drop" && it.y >= H - 14*S){ makePuddle(it.x); continue; }
      var missed = it.y > H + 34;
      if (caughtIt){
        if (it.type === "heart"){
          var heartPts = Math.round(10 * pointsMult(now) * comboMult());
          score += heartPts; caught++; totals.heart++; addPopup(it.x, it.y - 14, "+" + heartPts, "#ff5ca2"); sndCatch();
          burstHeart(it.x, it.y, ["#ff3b5c", "#ff5ca2", "#ffd1dc"]);
          addCombo(); mTrack("hearts", 1);
        } else if (it.type === "gold"){
          var goldPts = Math.round(30 * pointsMult(now) * comboMult());
          score += goldPts; caught++; totals.gold++; mTrack("goldHearts", 1); addPopup(it.x, it.y - 14, "+" + goldPts, "#ffb520"); sndGold();
          burstHeart(it.x, it.y, ["#ffb520", "#ffcf4d", "#fff3b0"]);
          addCombo(); mTrack("hearts", 1);
        } else if (it.type === "broken"){
          totals.broken++;
          burstHeart(it.x, it.y, ["#8d7bb5", "#b9a9dc", "#5d4e86"], true);
          if (superPandaActive(now)){
            addPopup(it.x, it.y - 14, t("popInvincible"), "#d7f651"); sndPanda();
          } else if (bonusShieldActive(now)){
            useBonusShield(it.x, it.y);
          } else {
            score = Math.max(0, score - 10);
            addPopup(it.x, it.y - 14, "−10", "#c9b8e8"); sndHurt();
            breakCombo(it.x, it.y - 44);
          }
        } else if (it.type === "sushi"){
          totals.sushi++;
          pandaUntil = now + 5000;
          addPopup(it.x, it.y - 14, t("popPanda"), "#ffffff"); sndPanda();
        } else if (it.type === "coin"){
          gainRun(10, 0); totals.coin++; mTrack("coins", 1);
          addPopup(it.x, it.y - 14, hardPop(t("popCoin")), "#ffcf4d"); sndCoin();
        } else if (it.type === "diamond"){
          gainRun(0, 1); totals.diamond++; mTrack("diamondsC", 1);
          addPopup(it.x, it.y - 14, hardPop(t("popDiamond")), "#5ee6f5"); sndDiamond();
          burstHeart(it.x, it.y, ["#7ce7f4", "#5ee6f5", "#ffffff"]);
        } else if (it.type === "magic"){
          totals.magic++;
          burstHeart(it.x, it.y, ["#ff5ca2", "#ff8ac2", "#ffd1ec"]);
          if (gainLife(it.x, it.y)) sndMagic();
        } else if (it.type === "gift"){
          totals.gift++; mTrack("gifts", 1);
          var roll = Math.random();
          if (roll < 1/3){
            gainRun(0, 1);
            addPopup(it.x, it.y - 14, hardPop(t("popSurpriseDiamond")), "#5ee6f5");
          } else if (roll < 2/3){
            gainRun(20, 0);
            addPopup(it.x, it.y - 14, hardPop(t("popSurpriseGold")), "#ffcf4d");
          } else {
            var beforeLives = lives;
            gainLife(it.x, it.y);
            popups.pop(); // remplace le texte générique par l'annonce de la surprise
            if (lives > beforeLives) addPopup(it.x, it.y - 14, t("popSurpriseLife"), "#ff8ac2");
            else addPopup(it.x, it.y - 14, t("popFullLives"), "#ff8ac2");
          }
          sndGift();
        } else if (it.type === "scroll"){
          totals.scroll++; mTrack("scrolls", 1);
          if (SWAP_REWARDS){
            // parchemin : les cartes bonus s'ouvrent (s'il reste un bonus à monter)
            if (!openBonusChoice(true)){ score += 20; addPopup(it.x, it.y - 14, "+20", "#ffb520"); }
          } else {
            skillPoints++;
            addPopup(it.x, it.y - 14, t("popScroll"), "#ffb520");
            openSkillChoice();
          }
        } else if (it.type === "spool"){
          totals.spool++; mTrack("spools", 1);
          hitBoss(it.x, it.y); // bobine de fil : 1 point de vie en moins pour le boss
        } else if (it.type === "wasabi"){
          totals.wasabi++;
          if (superPandaActive(now)){
            addPopup(it.x, it.y - 14, t("popInvincible"), "#d7f651"); sndPanda();
          } else if (bonusShieldActive(now)){
            useBonusShield(it.x, it.y);
          } else {
            wasabiUntil = now + 3000; // ourson 2× plus lent pendant 3 s
            if (boss) boss.hits++; // touché pendant un boss (mission sans être touché)
            score = Math.max(0, score - 5);
            addPopup(it.x, it.y - 14, t("popWasabi"), "#7ccf3a"); sndHurt();
            breakCombo(it.x, it.y - 44);
          }
        } else if (it.type === "drop"){
          // goutte de cœur : collante, Bouton est ralenti un moment
          puddleSlowUntil = now + 1500;
          addPopup(it.x, it.y - 14, t("popSticky"), "#ff8a8a"); sndHurt();
          burstHeart(it.x, it.y, ["#ff3b5c", "#c2183f", "#ff8a8a"], true);
        } else if (it.type === "cleaver" || it.type === "bit" || it.type === "chopsticks"){
          if (superPandaActive(now)){
            addPopup(it.x, it.y - 14, t("popInvincible"), "#d7f651"); sndPanda();
          } else if (bonusShieldActive(now)){
            useBonusShield(it.x, it.y);
          } else {
            lives--; hurtUntil = now + 450; shakeUntil = now + 300;
            progLevelHurt = true;
            if (boss) boss.hits++; // touché pendant un boss (mission sans être touché)
            addPopup(it.x, it.y - 14, t("popOuch"), "#c9b8e8"); sndHurt();
            breakCombo(it.x, it.y - 44);
          }
        }
        var newLevel = Math.floor(score/100) + 1 + levelOffset;
        // Mode Histoire : on ne dépasse pas le dernier niveau du chapitre tant que son boss n'est pas battu
        if (playMode === "story") newLevel = Math.min(newLevel, storyChapterNow * BOSS_EVERY);
        if (newLevel < level) newLevel = level;
        if (newLevel !== level){
          if (!progLevelHurt){ prog.cleanLevels++; runCleanStreak++; mTrack("cleanStreak", runCleanStreak, true); }
          else runCleanStreak = 0;
          progLevelHurt = false;
          level = newLevel;
          if (level > bestLevel) bestLevel = level;
          // Missions de niveau : seulement pour une partie commencée au niveau 1
          if (runStartLevel === 1){
            mTrack("level", level, true);
            if (rebornsUsed === 0) mTrack("levelNR", level, true);
          }
          addPopup(W/2, H*0.3, fmt(t("popLevel"), { n: level }), "#d7f651");
          sndLevel();
        }
        renderHUD();
        if (lives <= 0){ endGame(); }
        else { maybeOpenReward(); }
        continue;
      }
      if (missed){
        // Un cœur rouge ou doré qui touche le sol casse le combo
        if (it.type === "cleaver") mTrack("cleavers", 1);
        if (it.type === "heart" || it.type === "gold") breakCombo(Math.max(60*S, Math.min(W - 60*S, it.x)), H - 60*S);
        continue;
      }
    }
    remaining.push(it);
  }
  items = remaining;

  // Flash rouge quand l'ourson est touché
  if (now < hurtUntil){
    ctx.fillStyle = "rgba(255,59,92," + (0.16 * (hurtUntil - now)/450) + ")";
    ctx.fillRect(0, 0, W, H);
  }
  // Tremblement léger (désactivé si l'appareil demande moins d'animations)
  if (now < shakeUntil && !reduceMotion){
    canvas.style.transform = "translate(" + ((Math.random()-.5)*5) + "px," + ((Math.random()-.5)*3) + "px)";
  } else if (canvas.style.transform){
    canvas.style.transform = "";
  }

  // Petites explosions de cœurs
  drawParticles(dt);

  // Popups de points
  if (popups.length){
    var pops = [];
    ctx.font = "400 " + Math.round(19*S + 3) + "px 'Chewy', sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(23,11,42,.85)";
    for (var k=0;k<popups.length;k++){
      var p = popups[k]; p.t += dt; p.y -= 42*dt;
      if (p.t < 0.9){
        ctx.globalAlpha = 1 - p.t/0.9;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
        pops.push(p);
      }
    }
    ctx.globalAlpha = 1;
    popups = pops;
  }

  requestAnimationFrame(loop);
}


// ---------- Mode Histoire : chapitres, fin et mode infini ----------
// Réglages en haut du fichier : STORY_CHAPTERS, FINAL_BOSS_HP,
// STORY_REWARD_FIRST, STORY_REWARD_AGAIN, CHAPTER_START_POINTS.
var overlayStory = document.getElementById("overlayStory");
var storyRoot = document.getElementById("storyRoot");
var overlayEnd = document.getElementById("overlayEnd");
var chapterBanner = document.getElementById("chapterBanner");
var overStoryNote = document.getElementById("overStoryNote");
var endShown = { first: false, dia: 0 }; // ce que montre l'écran de fin (pour le changement de langue)
var chapterBannerT = null;

(function addStoryTexts(){
  var add = {
    fr: {
      storyTitle: "Choisis ton aventure",
      storySub: "Trois chapitres pour recoudre le cœur de Bouton. Chaque boss battu débloque le chapitre suivant. Si tu perds, tu reprends au début du chapitre.",
      storyLabel: "Mode Histoire", chapterN: "Chapitre {n}",
      ch1Name: "L'amour aveugle", ch2Name: "Trop de sushis !", ch3Name: "Never Again",
      chLevels: "Niveaux {a} à {b} · Boss : {boss}",
      chPlay: "Jouer", chReplay: "Rejouer", chDone: "Terminé", chLocked: "Bats le boss du chapitre {n}",
      chPoints1: "Tu commences avec {n} point de talent.", chPointsN: "Tu commences avec {n} points de talent.",
      endlessName: "Mode infini",
      endlessDesc: "Le jeu sans fin : les boss reviennent de plus en plus forts. C'est ici que compte le classement.",
      endlessLocked: "Termine l'histoire pour le débloquer",
      bossFinal: "Le Gardien des petits bouts de toi",
      popChapterDone: "Chapitre {n} terminé !", popTalentsReset: "Talents et bonus remis à zéro",
      pauseScoreStory: "Chapitre {ch} · Score : {score} · Niveau {level}",
      overStoryNote: "Rejouer : tu reprends au début du chapitre {n} (niveau {level}).",
      endTitle: "Bouton est recousu !",
      endText: "Grâce à toi, son cœur est réparé, point par point. Le Boss final ne lui fera plus jamais de mal. Never Again !",
      endRewardFirst: "Récompense : +{d} diamants · tenue «\u00a0Bouton héros\u00a0» · mode infini débloqué !",
      endRewardAgain: "Récompense : +{d} diamants",
      endScore: "Score : {score} · {caught} cœurs attrapés",
      endCreditsTitle: "Générique",
      endCredits: "Un jeu de ZiiGi Arts (@ziigi.arts)\nDessins : la collection Never Again\nBouton te dit merci d'avoir joué !",
      endEndless: "Jouer au mode infini",
      rStoryTitle: "Histoire et mode infini",
      rStoryText: "Le mode Histoire a 3 chapitres de 10 niveaux. Chacun se termine par un boss : le Boucher aveugle, le Chef Sushi, puis le Boss final. Un boss battu débloque le chapitre suivant pour toujours : si tu perds, tu reprends au début du chapitre. Quand tu passes au chapitre suivant, tu gardes tes talents et tes bonus ; une partie lancée depuis le menu repart de zéro. Bats le Boss final pour voir la fin et débloquer le mode infini, où les boss reviennent sans fin.",
      bFinalP: "Chapitre 3 · niveau 30",
      bFinalD: "Il garde les petits bouts de toi dans son sac. Il fait pleuvoir des cœurs (attrape les rouges, laisse tomber les brisés), laisse couler des gouttes de cœur annoncées par une ligne et une ombre (la flaque colle et ralentit : un dash t'en sort), et lance des bouts arrachés de son sac (−1 vie). À moitié blessé, il serre son sac et attaque plus vite.",
      boardSub: "Les 10 meilleurs joueurs du mode infini. Tes parties sont en rose : à toi de grimper !",
      shopLockedStory: "Fin de l'histoire", shopBeatStory: "Termine l'histoire",
      shopToastLockedStory: "Bats le Boss final du chapitre 3 pour la gagner."
    },
    en: {
      storyTitle: "Choose your adventure",
      storySub: "Three chapters to stitch Button's heart back together. Each boss you beat unlocks the next chapter. If you lose, you start again at the beginning of the chapter.",
      storyLabel: "Story mode", chapterN: "Chapter {n}",
      ch1Name: "Blind Love", ch2Name: "Too Much Sushi!", ch3Name: "Never Again",
      chLevels: "Levels {a} to {b} · Boss: {boss}",
      chPlay: "Play", chReplay: "Replay", chDone: "Done", chLocked: "Beat the chapter {n} boss",
      chPoints1: "You start with {n} skill point.", chPointsN: "You start with {n} skill points.",
      endlessName: "Endless mode",
      endlessDesc: "The game that never ends: bosses come back stronger and stronger. This is where the leaderboard counts.",
      endlessLocked: "Finish the story to unlock it",
      bossFinal: "The Keeper of the Little Pieces of You",
      popChapterDone: "Chapter {n} complete!", popTalentsReset: "Skills and bonuses reset",
      pauseScoreStory: "Chapter {ch} · Score: {score} · Level {level}",
      overStoryNote: "Play again: you'll restart at the beginning of chapter {n} (level {level}).",
      endTitle: "Button is stitched up!",
      endText: "Thanks to you, his heart is mended, stitch by stitch. The Final Boss will never hurt him again. Never Again!",
      endRewardFirst: "Reward: +{d} diamonds · “Hero Button” outfit · endless mode unlocked!",
      endRewardAgain: "Reward: +{d} diamonds",
      endScore: "Score: {score} · {caught} hearts caught",
      endCreditsTitle: "Credits",
      endCredits: "A game by ZiiGi Arts (@ziigi.arts)\nArt: the Never Again collection\nButton thanks you for playing!",
      endEndless: "Play endless mode",
      rStoryTitle: "Story and endless mode",
      rStoryText: "Story mode has 3 chapters of 10 levels. Each one ends with a boss: the Blind Butcher, the Sushi Chef, then the Final Boss. A boss you beat unlocks the next chapter for good: if you lose, you start again at the beginning of the chapter. When you move on to the next chapter, you keep your skills and bonuses; a game started from the menu starts from zero. Beat the Final Boss to see the ending and unlock endless mode, where the bosses keep coming back.",
      bFinalP: "Chapter 3 · level 30",
      bFinalD: "He keeps the little pieces of you in his bag. He rains hearts (catch the red ones, let the broken ones fall), drips heart drops announced by a line and a shadow (the puddle is sticky and slows you: a dash gets you out), and throws pieces torn from his bag (−1 life). Once half hurt, he squeezes his bag and attacks faster.",
      boardSub: "The 10 best endless mode players. Your games are in pink: time to climb!",
      shopLockedStory: "Story ending", shopBeatStory: "Finish the story",
      shopToastLockedStory: "Beat the Final Boss in chapter 3 to win it."
    },
    es: {
      storyTitle: "Elige tu aventura",
      storySub: "Tres capítulos para coser el corazón de Botón. Cada jefe vencido desbloquea el capítulo siguiente. Si pierdes, vuelves al inicio del capítulo.",
      storyLabel: "Modo Historia", chapterN: "Capítulo {n}",
      ch1Name: "Amor ciego", ch2Name: "¡Demasiado sushi!", ch3Name: "Never Again",
      chLevels: "Niveles {a} a {b} · Jefe: {boss}",
      chPlay: "Jugar", chReplay: "Volver a jugar", chDone: "Terminado", chLocked: "Vence al jefe del capítulo {n}",
      chPoints1: "Empiezas con {n} punto de skill.", chPointsN: "Empiezas con {n} puntos de skill.",
      endlessName: "Modo infinito",
      endlessDesc: "El juego sin fin: los jefes vuelven cada vez más fuertes. Aquí cuenta la clasificación.",
      endlessLocked: "Termina la historia para desbloquearlo",
      bossFinal: "El Guardián de los pedacitos de ti",
      popChapterDone: "¡Capítulo {n} terminado!", popTalentsReset: "Skills y bonus a cero",
      pauseScoreStory: "Capítulo {ch} · Puntos: {score} · Nivel {level}",
      overStoryNote: "Volver a jugar: empiezas al inicio del capítulo {n} (nivel {level}).",
      endTitle: "¡Botón está cosido!",
      endText: "Gracias a ti, su corazón está reparado, puntada a puntada. El Jefe final nunca más le hará daño. ¡Never Again!",
      endRewardFirst: "Recompensa: +{d} diamantes · traje «Botón héroe» · ¡modo infinito desbloqueado!",
      endRewardAgain: "Recompensa: +{d} diamantes",
      endScore: "Puntos: {score} · {caught} corazones atrapados",
      endCreditsTitle: "Créditos",
      endCredits: "Un juego de ZiiGi Arts (@ziigi.arts)\nDibujos: la colección Never Again\n¡Botón te da las gracias por jugar!",
      endEndless: "Jugar al modo infinito",
      rStoryTitle: "Historia y modo infinito",
      rStoryText: "El modo Historia tiene 3 capítulos de 10 niveles. Cada uno termina con un jefe: el Carnicero Ciego, el Chef Sushi y luego el Jefe final. Un jefe vencido desbloquea el capítulo siguiente para siempre: si pierdes, vuelves al inicio del capítulo. Al pasar al capítulo siguiente, conservas tus skills y bonus; una partida empezada desde el menú vuelve a cero. Vence al Jefe final para ver el final y desbloquear el modo infinito, donde los jefes vuelven sin fin.",
      bFinalP: "Capítulo 3 · nivel 30",
      bFinalD: "Guarda los pedacitos de ti en su bolsa. Hace llover corazones (atrapa los rojos, deja caer los rotos), deja caer gotas de corazón anunciadas por una línea y una sombra (el charco es pegajoso y te frena: un dash te saca), y lanza trozos arrancados de su bolsa (−1 vida). Cuando está medio herido, aprieta su bolsa y ataca más rápido.",
      boardSub: "Los 10 mejores jugadores del modo infinito. Tus partidas están en rosa: ¡a escalar!",
      shopLockedStory: "Final de la historia", shopBeatStory: "Termina la historia",
      shopToastLockedStory: "Vence al Jefe final del capítulo 3 para ganarlo."
    }
  };
  for (var l in add) if (T[l]) for (var k in add[l]) T[l][k] = add[l][k];
})();

// Textes du Gardien (Boss final)
(function addGardienTexts(){
  var add = {
    fr: { popGardienRage: "Il serre son sac !", popSticky: "Collant !" },
    en: { popGardienRage: "He squeezes his bag!", popSticky: "Sticky!" },
    es: { popGardienRage: "¡Aprieta su bolsa!", popSticky: "¡Pegajoso!" }
  };
  for (var l in add) if (T[l]) for (var k in add[l]) T[l][k] = add[l][k];
})();

// Textes du dash
(function addDashTexts(){
  var add = {
    fr: { rDashT: "Dash", rDashD: "Glisse ton doigt très vite vers la gauche ou la droite : Bouton fait un bond rapide de ce côté. Au clavier : Maj, ou deux fois la même flèche. La petite barre bleue sous ses pieds montre quand il peut recommencer.",
          popDashHint: "Astuce : glisse vite ton doigt pour un dash !" },
    en: { rDashT: "Dash", rDashD: "Swipe your finger very fast to the left or right: Button makes a quick leap that way. On a keyboard: Shift, or the same arrow twice. The little blue bar under his feet shows when he can do it again.",
          popDashHint: "Tip: swipe fast for a dash!" },
    es: { rDashT: "Dash", rDashD: "Desliza el dedo muy rápido a la izquierda o a la derecha: Botón da un salto rápido hacia ese lado. Con teclado: Mayús, o dos veces la misma flecha. La barrita azul bajo sus pies muestra cuándo puede repetirlo.",
          popDashHint: "Consejo: ¡desliza rápido para un dash!" }
  };
  for (var l in add) if (T[l]) for (var k in add[l]) T[l][k] = add[l][k];
})();

// Textes du mode Difficile
(function addHardTexts(){
  var add = {
    fr: { hardBtn: "Difficile ×2", hardTag: "Difficile", hardDesc: "Difficile : 2 fois plus dur, mais l'or et les diamants gagnés comptent 4 fois.",
          popHardOff: "Chapitre jamais terminé : mode normal" },
    en: { hardBtn: "Hard ×2", hardTag: "Hard", hardDesc: "Hard: twice as tough, but the gold and diamonds you earn count 4 times.",
          popHardOff: "Chapter never finished: normal mode" },
    es: { hardBtn: "Difícil ×2", hardTag: "Difícil", hardDesc: "Difícil: el doble de duro, pero el oro y los diamantes que ganes cuentan 4 veces.",
          popHardOff: "Capítulo nunca terminado: modo normal" }
  };
  for (var l in add) if (T[l]) for (var k in add[l]) T[l][k] = add[l][k];
})();

// Petite image d'un boss (dessin du dossier images/, ou dessin de base fait en code)
var bossThumbCache = {};
function bossThumbHtml(kind, px){
  if (BOSS_IMAGES[kind]) return '<img alt="" src="' + BOSS_IMAGES[kind] + '" style="max-width:' + px + 'px;max-height:' + px + 'px">';
  if (!bossThumbCache[kind]){
    var c = document.createElement("canvas");
    c.width = 160; c.height = 160;
    var realCtx = ctx;
    ctx = c.getContext("2d");
    try { ctx.translate(80, 86); ctx.scale(1.05, 1.05); drawBossFallback(kind, 0, 0, 1); } catch (e) {}
    ctx = realCtx;
    try { bossThumbCache[kind] = c.toDataURL(); } catch (e2) { bossThumbCache[kind] = ""; }
  }
  return bossThumbCache[kind] ? '<img alt="" src="' + bossThumbCache[kind] + '" style="width:' + px + 'px;height:' + px + 'px">' : "";
}

// Aperçu d'un chapitre. Boss pas encore battu : sa silhouette noire avec un « ? »
// (on garde la surprise). Boss battu : l'égoportrait de l'auteur, ou le dessin
// complet du boss si l'égoportrait n'existe pas encore.
function chapterPreviewHtml(kind, px, beaten){
  var full = BOSS_IMAGES[kind] || "";
  var size = 'style="max-width:' + px + 'px;max-height:' + px + 'px"';
  if (!full) return bossThumbHtml(kind, px);
  if (!beaten) return '<img alt="" src="' + full + '" ' + size + ' class="boss-mystery">';
  if (!CHAPTER_PREVIEWS[kind]) return '<img alt="" src="' + full + '" ' + size + '>';
  return '<img alt="" src="' + CHAPTER_PREVIEWS[kind] + '" ' + size + ' data-full="' + full + '"' +
    ' onerror="this.onerror=null;this.src=this.getAttribute(\'data-full\')">';
}

function chapterDone(n){ return n < story.unlocked || (n === STORY_CHAPTERS.length && story.done); }

function renderStory(){
  if (!storyRoot) return;
  var next = 0; // le chapitre à jouer maintenant : le plus avancé débloqué et pas encore fini
  for (var n = 1; n <= STORY_CHAPTERS.length; n++) if (n <= story.unlocked && !chapterDone(n)) next = n;
  var html = '<span class="shop-label story-mode-label">' + t("storyLabel") + '</span>';
  for (var i = 0; i < STORY_CHAPTERS.length; i++){
    var ch = STORY_CHAPTERS[i], num = i + 1;
    var open = num <= story.unlocked, done = chapterDone(num), isNext = num === next;
    var a = i * BOSS_EVERY + 1, b = num * BOSS_EVERY;
    var pts = CHAPTER_START_POINTS[i] || 0;
    var btn;
    if (!open) btn = '<button class="shop-btn muted" type="button" disabled>' + SHOP_ICON.lock + fmt(t("chLocked"), { n: num - 1 }) + '</button>';
    else btn = '<button class="shop-btn ' + (isNext ? 'pink' : (done ? 'violet' : 'lime')) + '" type="button" data-story="' + num + '">' + t(done ? "chReplay" : "chPlay") + '</button>';
    // Chapitre terminé : il peut se rejouer en Difficile
    if (open && done) btn = '<div class="story-btns">' + btn + '<button class="shop-btn hard" type="button" data-story="h' + num + '">' + t("hardBtn") + '</button></div>' +
      '<div class="story-sub story-hard">' + t("hardDesc") + '</div>';
    html += '<div class="story-card' + (open ? '' : ' locked') + (isNext ? ' next' : '') + '">' +
      '<div class="story-art">' + chapterPreviewHtml(ch.boss, 70, done) + (open ? '' : '<span class="shop-lock">' + SHOP_ICON.lock + '</span>') + '</div>' +
      '<div class="story-txt">' +
        '<div class="story-top"><span class="shop-label">' + fmt(t("chapterN"), { n: num }) + '</span>' +
        (done ? '<span class="shop-tag own">✓ ' + t("chDone") + '</span>' : '') +
        (story.hard[num] ? '<span class="shop-tag hard-done">✓ ' + t("hardTag") + '</span>' : '') + '</div>' +
        '<div class="story-name">' + t(ch.name) + '</div>' +
        '<div class="story-sub">' + fmt(t("chLevels"), { a: a, b: b, boss: t(bossNameKey(ch.boss)) }) + '</div>' +
        (pts > 0 && open ? '<div class="story-sub story-pts">' + fmt(t(pts > 1 ? "chPointsN" : "chPoints1"), { n: pts }) + '</div>' : '') +
        btn +
      '</div></div>';
  }
  // Mode infini : débloqué à la fin de l'histoire
  html += '<div class="story-card endless' + (story.done ? '' : ' locked') + '">' +
    '<div class="story-art story-infinity" aria-hidden="true">∞' + (story.done ? '' : '<span class="shop-lock">' + SHOP_ICON.lock + '</span>') + '</div>' +
    '<div class="story-txt"><div class="story-name">' + t("endlessName") + '</div>' +
    '<div class="story-sub">' + t("endlessDesc") + '</div>' +
    (story.done ? '<button class="shop-btn gold" type="button" data-story="endless">' + t("chPlay") + '</button>'
                : '<button class="shop-btn muted" type="button" disabled>' + SHOP_ICON.lock + t("endlessLocked") + '</button>') +
    '</div></div>';
  storyRoot.innerHTML = html;
}

function openStory(){
  renderStory();
  overlayStart.hidden = true;
  overlayStory.hidden = false;
  overlayStory.scrollTop = 0;
  scrollCenterOn(overlayStory, false);
}

storyRoot.addEventListener("click", function(e){
  var b = e.target && e.target.closest ? e.target.closest("[data-story]") : null;
  if (!b) return;
  var v = b.getAttribute("data-story");
  if (v === "endless"){ if (!story.done) return; playMode = "endless"; storyHard = false; }
  else {
    playMode = "story";
    storyHard = v.charAt(0) === "h";
    storyChapter = Math.max(1, Math.min(story.unlocked, parseInt(storyHard ? v.slice(1) : v, 10) || 1));
  }
  overlayStory.hidden = true;
  startGame();
});
document.getElementById("btnStoryBack").addEventListener("click", showIntro);

// « Rejouer » et « Recommencer » : même mode ; en Histoire, au début du chapitre en cours
function replayGame(){
  if (playMode === "story") storyChapter = Math.min(story.unlocked, storyChapterNow);
  startGame();
}

// Grand titre du chapitre, par-dessus la scène, pendant quelques secondes
function showChapterBanner(){
  if (!chapterBanner || playMode !== "story") return;
  chapterBanner.innerHTML = '<span class="cb-label">' + fmt(t("chapterN"), { n: storyChapterNow }) + (hardNow ? ' · <span class="cb-hard">' + t("hardTag") + '</span>' : '') + '</span>' +
    '<span class="cb-name">' + t(STORY_CHAPTERS[storyChapterNow - 1].name) + '</span>';
  chapterBanner.hidden = false;
  chapterBanner.classList.remove("show");
  void chapterBanner.offsetWidth; // relance l'animation
  chapterBanner.classList.add("show");
  clearTimeout(chapterBannerT);
  chapterBannerT = setTimeout(function(){ chapterBanner.hidden = true; chapterBanner.classList.remove("show"); }, 2600);
}

// Boss du chapitre battu (et parti) : le chapitre suivant commence dans la même partie
function advanceChapter(){
  if (storyChapterNow >= STORY_CHAPTERS.length) return;
  storyChapterNow++;
  if (hardNow && !chapterDone(storyChapterNow)){
    hardNow = false; // pas encore terminé en normal : on continue en normal
    setTimeout(function(){ addPopup(W/2, H*0.54, t("popHardOff"), "#ffcf4d"); }, 1400);
  }
  if (!CHAPTER_KEEP_TALENTS) resetTalentsForChapter();
  level = (storyChapterNow - 1) * BOSS_EVERY + 1;
  levelOffset = level - (Math.floor(score / 100) + 1); // le niveau repart d'ici avec le score actuel
  nextBossLevel = storyChapterNow * BOSS_EVERY;
  if (level > bestLevel) bestLevel = level;
  if (runStartLevel === 1){ mTrack("level", level, true); if (rebornsUsed === 0) mTrack("levelNR", level, true); }
  renderHUD();
  sndLevel();
  showChapterBanner();
  // Le parchemin gagné contre le boss tombe maintenant, pour le nouveau chapitre
  spawnBossItem("scroll", W/2, H*0.18, 130, 0);
  var bonusPts = CHAPTER_START_POINTS[storyChapterNow - 1] || 0;
  if (bonusPts > 0){ skillPoints += bonusPts; setTimeout(function(){ if (state === "playing" && skillPoints > 0) openSkillChoice(); }, 1100); }
  saveProgress();
}

// Nouveau chapitre : les talents ET les bonus repartent à zéro
// (les vies en plus de Robustesse aussi)
function resetTalentsForChapter(){
  var had = 0;
  for (var k in skillLevels) had += skillLevels[k];
  for (var bk in bonusLevels) had += bonusLevels[bk];
  had += shopShieldAlive ? Math.max(0, bonusShieldHits - 1) : bonusShieldHits;
  bonusLevels = { slowmo:0, points:0, shield:0, panda:0 };
  bonusTimers = { points:0, shield:0 };
  bonusActiveLevels = { points:0, shield:0, panda:0, slowmo:0 };
  slowUntil = 0; superPandaUntil = 0;
  // Le bouclier de départ de la boutique reste tant qu'aucun objet ne l'a brisé
  bonusShieldHits = shopShieldAlive ? 1 : 0;
  bonusShieldShownSecond = -1; superPandaShownSecond = -1;
  if (!bonusShieldHits) bonusShieldIndicator.classList.remove("show");
  superPandaIndicator.classList.remove("show");
  lastBonusRailHtml = null;
  renderBonusBar(performance.now());
  maxLives = Math.max(1, maxLives - skillLevels.solid);
  lives = Math.max(1, Math.min(lives, maxLives));
  skillLevels = { solid:0, speed:0, magnetPerm:0, chancePerm:0 };
  renderSkillRail();
  renderSkillGrids();
  if (had > 0) setTimeout(function(){ addPopup(W/2, H*0.46, t("popTalentsReset"), "#ff8ac2"); }, 900);
}

function renderOverStoryNote(){
  if (!overStoryNote) return;
  if (playMode !== "story"){ overStoryNote.hidden = true; return; }
  overStoryNote.textContent = fmt(t("overStoryNote"), { n: storyChapter, level: (storyChapter - 1) * BOSS_EVERY + 1 });
  overStoryNote.hidden = false;
}

// La fin : le Boss final est battu
function showStoryEnd(){
  state = "won";
  syncHud();
  if (score > best) best = score;
  if (level > bestLevel) bestLevel = level;
  keepRun(); // l'or et les diamants de la partie sont gardés
  var first = !story.done;
  var dia = (first ? STORY_REWARD_FIRST : STORY_REWARD_AGAIN) * runMult();
  diamonds += dia; earn(0, dia);
  story.done = true; story.unlocked = STORY_CHAPTERS.length; story.wins++;
  if (first){ shop.owned.heros = true; }
  endShown = { first: first, dia: dia };
  items = [];
  renderStoryEnd();
  overlayEnd.hidden = false;
  overlayEnd.scrollTop = 0;
  btnPause.disabled = true;
  btnRestart.disabled = true;
  setPill(null);
  renderHUD();
  renderWallet();
  saveProgress();
  updateProgressBadge();
  sndGift(); setTimeout(sndGold, 380);
}

function renderStoryEnd(){
  var heros = shopSkinById("heros");
  document.getElementById("endBear").innerHTML = bearSvg((endShown.first && heros) ? heros.colors : equippedColors(), 110, "end");
  document.getElementById("endReward").textContent = fmt(t(endShown.first ? "endRewardFirst" : "endRewardAgain"), { d: endShown.dia });
  document.getElementById("endScore").textContent = fmt(t("endScore"), { score: score, caught: caught });
  var cr = document.getElementById("endCredits");
  cr.innerHTML = "";
  var lines = String(t("endCredits")).split("\n");
  for (var i = 0; i < lines.length; i++){ var s = document.createElement("span"); s.textContent = lines[i]; cr.appendChild(s); }
}

document.getElementById("btnEndEndless").addEventListener("click", function(){
  overlayEnd.hidden = true;
  playMode = "endless";
  startGame();
});
document.getElementById("btnEndMenu").addEventListener("click", function(){
  overlayEnd.hidden = true;
  goToMenu();
});


// ---------- Boutique ----------
// Les tenues achetées, la tenue portée et les coups de pouce en réserve sont
// gardés sur l'appareil (avec l'or et les diamants). Prix et tenues : voir
// js/boutique-donnees.js.
var SHOP = window.BOUTIQUE || { tenues: [], coupsDePouce: [], offreTenues: [], offreRabais: 0, coffrePrix: 300, echangeOr: 100 };
var shop = { owned: { classique: true }, equipped: "classique", stock: {}, wasabi: false };
var shopUI = { tab: "tenues", sel: null, confirm: null, clock: null, toastT: null };
var shopMagnetRun = false; // aimant de départ actif pendant cette partie
var overlayShop = document.getElementById("overlayShop");
var shopRoot = document.getElementById("shopRoot");
var shopConfirmEl = document.getElementById("shopConfirm");
var shopToastEl = document.getElementById("shopToast");
var btnShop = document.getElementById("btnShop");
var btnShopBack = document.getElementById("btnShopBack");

(function addShopTexts(){
  var add = {
    fr: {
      shopBtn: "Boutique", shopTitle: "Boutique", shopOffer: "Offre du jour", shopTry: "Essayer",
      shopTabSkins: "Tenues", shopTabBoosts: "Coups de pouce", shopTabTreasures: "Trésors", shopFitting: "Essayage",
      shopEquipped: "Équipé", shopEquip: "Équiper", shopOwned: "À toi", shopLocked: "Boss niv. 20", shopBeatChef: "Bats le Chef Sushi",
      shopBuy: "{price}", shopGold: "{n} or", shopDia1: "{n} diamant", shopDiaN: "{n} diamants", shopClock: "{h} h {m}",
      shopBoostNote: "Pour ta prochaine partie seulement. Ils s'activent dès que tu touches Commencer.",
      shopChestT: "Coffre de l'atelier", shopChestD: "Au hasard : de l'or, un coup de pouce ou, rarement, une tenue.", shopChestBtn: "Ouvrir · {price}",
      shopSwapT: "Échanger 1 diamant", shopSwapD: "contre {n} or", shopSwapBtn: "Échanger",
      shopConfirmSkin: "Acheter {name} ?", shopConfirmBoost: "Prendre {name} ?", shopConfirmChest: "Ouvrir le coffre ?",
      shopConfirmSkinD: "Une tenue pour toujours. Elle ne change rien au jeu, c'est juste pour le style.",
      shopConfirmBoostD: "Il sera actif dès ta prochaine partie.", shopConfirmChestD: "Une surprise de l'atelier !",
      shopSumPrice: "Prix", shopSumAfter: "Il te restera", shopSumHave: "Tu as",
      shopYes: "Oui, je le prends !", shopNo: "Pas maintenant", shopPoor: "Pas assez pour l'instant… encore quelques parties !",
      shopToastBought: "{name} est à toi !", shopToastEquipped: "{name} est équipé !", shopToastBoost: "{name} ajouté !",
      shopToastChestGold: "Coffre : +{n} or !", shopToastChestBoost: "Coffre : {name} !", shopToastChestSkin: "Coffre : {name}, une nouvelle tenue !",
      shopToastSwap: "+{n} or !", shopToastNoDia: "Pas assez de diamants.", shopToastLocked: "Atteins le niveau 20 et bats le Chef Sushi.",
      popBoosts: "Coups de pouce : {list}"
    },
    en: {
      shopBtn: "Shop", shopTitle: "Shop", shopOffer: "Deal of the day", shopTry: "Try on",
      shopTabSkins: "Outfits", shopTabBoosts: "Boosts", shopTabTreasures: "Treasures", shopFitting: "Fitting",
      shopEquipped: "Equipped", shopEquip: "Equip", shopOwned: "Yours", shopLocked: "Boss lv. 20", shopBeatChef: "Beat the Sushi Chef",
      shopBuy: "{price}", shopGold: "{n} gold", shopDia1: "{n} diamond", shopDiaN: "{n} diamonds", shopClock: "{h} h {m}",
      shopBoostNote: "For your next game only. They switch on as soon as you tap Start.",
      shopChestT: "Workshop chest", shopChestD: "At random: gold, a boost or, rarely, an outfit.", shopChestBtn: "Open · {price}",
      shopSwapT: "Trade 1 diamond", shopSwapD: "for {n} gold", shopSwapBtn: "Trade",
      shopConfirmSkin: "Buy {name}?", shopConfirmBoost: "Get {name}?", shopConfirmChest: "Open the chest?",
      shopConfirmSkinD: "An outfit forever. It doesn't change the game, it's just for style.",
      shopConfirmBoostD: "It will be active in your next game.", shopConfirmChestD: "A surprise from the workshop!",
      shopSumPrice: "Price", shopSumAfter: "You'll have left", shopSumHave: "You have",
      shopYes: "Yes, I'll take it!", shopNo: "Not now", shopPoor: "Not enough yet… a few more games!",
      shopToastBought: "{name} is yours!", shopToastEquipped: "{name} equipped!", shopToastBoost: "{name} added!",
      shopToastChestGold: "Chest: +{n} gold!", shopToastChestBoost: "Chest: {name}!", shopToastChestSkin: "Chest: {name}, a new outfit!",
      shopToastSwap: "+{n} gold!", shopToastNoDia: "Not enough diamonds.", shopToastLocked: "Reach level 20 and beat the Sushi Chef.",
      popBoosts: "Boosts: {list}"
    },
    es: {
      shopBtn: "Tienda", shopTitle: "Tienda", shopOffer: "Oferta del día", shopTry: "Probar",
      shopTabSkins: "Trajes", shopTabBoosts: "Empujones", shopTabTreasures: "Tesoros", shopFitting: "Probador",
      shopEquipped: "Equipado", shopEquip: "Equipar", shopOwned: "Tuyo", shopLocked: "Jefe niv. 20", shopBeatChef: "Vence al Chef Sushi",
      shopBuy: "{price}", shopGold: "{n} de oro", shopDia1: "{n} diamante", shopDiaN: "{n} diamantes", shopClock: "{h} h {m}",
      shopBoostNote: "Solo para tu próxima partida. Se activan en cuanto tocas Empezar.",
      shopChestT: "Cofre del taller", shopChestD: "Al azar: oro, un empujón o, rara vez, un traje.", shopChestBtn: "Abrir · {price}",
      shopSwapT: "Cambiar 1 diamante", shopSwapD: "por {n} de oro", shopSwapBtn: "Cambiar",
      shopConfirmSkin: "¿Comprar {name}?", shopConfirmBoost: "¿Llevar {name}?", shopConfirmChest: "¿Abrir el cofre?",
      shopConfirmSkinD: "Un traje para siempre. No cambia el juego, es solo por estilo.",
      shopConfirmBoostD: "Estará activo en tu próxima partida.", shopConfirmChestD: "¡Una sorpresa del taller!",
      shopSumPrice: "Precio", shopSumAfter: "Te quedará", shopSumHave: "Tienes",
      shopYes: "¡Sí, me lo llevo!", shopNo: "Ahora no", shopPoor: "Aún no alcanza… ¡unas partidas más!",
      shopToastBought: "¡{name} es tuyo!", shopToastEquipped: "¡{name} equipado!", shopToastBoost: "¡{name} añadido!",
      shopToastChestGold: "Cofre: ¡+{n} de oro!", shopToastChestBoost: "Cofre: ¡{name}!", shopToastChestSkin: "Cofre: ¡{name}, un traje nuevo!",
      shopToastSwap: "¡+{n} de oro!", shopToastNoDia: "No hay suficientes diamantes.", shopToastLocked: "Llega al nivel 20 y vence al Chef Sushi.",
      popBoosts: "Empujones: {list}"
    }
  };
  for (var l in add) if (T[l]) for (var k in add[l]) T[l][k] = add[l][k];
})();

function shopName(o){ return (o && o.name && (o.name[lang] || o.name.fr)) || ""; }
function shopText(o, f){ return (o && o[f] && (o[f][lang] || o[f].fr)) || ""; }
function shopSkinById(id){ for (var i = 0; i < SHOP.tenues.length; i++) if (SHOP.tenues[i].id === id) return SHOP.tenues[i]; return null; }
function shopBoostById(id){ for (var i = 0; i < SHOP.coupsDePouce.length; i++) if (SHOP.coupsDePouce[i].id === id) return SHOP.coupsDePouce[i]; return null; }
function shopNum(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
function shopMoney(cur, n){ return cur === "gold" ? fmt(t("shopGold"), { n: shopNum(n) }) : fmt(t(n > 1 ? "shopDiaN" : "shopDia1"), { n: n }); }
function shopOwns(id){ var k = shopSkinById(id); return !!shop.owned[id] || (k && k.cur === "free") || (id === "wasabi" && shop.wasabi) || (k && k.cur === "story" && story.done); }

// Couleurs de la tenue portée (utilisées par drawBear)
function equippedColors(){
  var k = shopSkinById(shop.equipped) || shopSkinById("classique");
  return (k && k.colors) || { body:"#8b5cf6", bodyStroke:"#5b21b6", head:"#d7f651", headStroke:"#8fb31d", belly:"#e9f97e", paw:"#d7f651", pawStroke:"#8fb31d", ear:"#8b5cf6", earIn:"#ff8ac2", feet:"#7c3aed", patch:"#a78bfa", eyePatch:"none" };
}

// Offre du jour : change à minuit, parmi les tenues en or pas encore achetées
function shopDayIndex(){ var d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000); }
function shopOffer(){
  var list = (SHOP.offreTenues || []).filter(function(id){ var k = shopSkinById(id); return k && k.cur === "gold" && !shopOwns(id); });
  if (!list.length) return null;
  var k = shopSkinById(list[shopDayIndex() % list.length]);
  return { skin: k, price: Math.round(k.price * (1 - (SHOP.offreRabais || 0)) / 10) * 10 };
}
function shopPrice(k){ var o = shopOffer(); return (o && o.skin.id === k.id) ? o.price : k.price; }
function shopClockText(){
  var now = new Date(), end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  var mins = Math.max(0, Math.floor((end - now) / 60000));
  var m = mins % 60;
  return fmt(t("shopClock"), { h: Math.floor(mins / 60), m: (m < 10 ? "0" : "") + m });
}

// ----- Petits dessins -----
function bearSvg(c, w, uid){
  var h = Math.round(w * 130 / 120);
  var a = '<svg class="bear" viewBox="0 0 120 130" width="' + w + '" height="' + h + '" aria-hidden="true">' +
    '<defs><clipPath id="hc-' + uid + '"><circle cx="60" cy="50" r="40"/></clipPath></defs>';
  if (c.glow) a += '<circle cx="60" cy="70" r="58" fill="' + c.glow + '" opacity=".14"/>';
  a += '<ellipse cx="34" cy="121" rx="17" ry="8" fill="' + c.feet + '"/><ellipse cx="86" cy="121" rx="17" ry="8" fill="' + c.feet + '"/>' +
    '<rect x="32" y="72" width="56" height="50" rx="22" fill="' + c.body + '" stroke="' + c.bodyStroke + '" stroke-width="2"/>' +
    '<ellipse cx="60" cy="100" rx="17" ry="16" fill="' + c.belly + '" stroke="' + c.bodyStroke + '" stroke-width="1.6" stroke-dasharray="4 4" stroke-opacity=".6"/>' +
    '<ellipse cx="25" cy="80" rx="11" ry="15" transform="rotate(34 25 80)" fill="' + c.paw + '" stroke="' + c.pawStroke + '" stroke-width="2"/>' +
    '<ellipse cx="95" cy="80" rx="11" ry="15" transform="rotate(-34 95 80)" fill="' + c.paw + '" stroke="' + c.pawStroke + '" stroke-width="2"/>' +
    '<circle cx="31" cy="23" r="13" fill="' + c.ear + '" stroke="' + c.bodyStroke + '" stroke-width="2"/><circle cx="89" cy="23" r="13" fill="' + c.ear + '" stroke="' + c.bodyStroke + '" stroke-width="2"/>' +
    '<circle cx="31" cy="23" r="6.5" fill="' + c.earIn + '"/><circle cx="89" cy="23" r="6.5" fill="' + c.earIn + '"/>' +
    '<circle cx="60" cy="50" r="40" fill="' + c.head + '" stroke="' + c.headStroke + '" stroke-width="2.2"/>' +
    '<circle cx="98" cy="28" r="21" fill="' + c.patch + '" stroke="' + c.bodyStroke + '" stroke-width="2" stroke-dasharray="5 4" clip-path="url(#hc-' + uid + ')"/>' +
    '<path d="M46 25 L58 19" stroke="' + c.headStroke + '" stroke-width="1.8" stroke-dasharray="4 3.5" fill="none"/>';
  if (c.eyePatch && c.eyePatch !== "none"){
    a += '<ellipse cx="45" cy="49" rx="13" ry="16" transform="rotate(20 45 49)" fill="' + c.eyePatch + '"/><ellipse cx="75" cy="49" rx="14" ry="17" transform="rotate(-20 75 49)" fill="' + c.eyePatch + '"/>';
  }
  a += '<circle cx="45" cy="49" r="8.5" fill="#3b2b20" stroke="#241708" stroke-width="2"/><path d="M40.5 44.5 L49.5 53.5 M49.5 44.5 L40.5 53.5" stroke="#ffe9a8" stroke-width="1.8"/>' +
    '<circle cx="75" cy="49" r="10.5" fill="#1d1030"/><circle cx="78.5" cy="45.5" r="3.4" fill="#fff"/><circle cx="72.5" cy="52" r="1.7" fill="#fff" opacity=".75"/>' +
    '<path d="M52 68 Q60 75 68 68" stroke="#3b2b20" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
  return a;
}
var SHOP_ICON = {
  gold: itemImg("coin", 14),
  dia: itemImg("diamond", 15),
  lock: '<img class="ico-art lock-art" src="images/objets/cadenas.webp" width="22" height="22" alt="" draggable="false">', // cadenas recousu (même dessin que l'arbre de talents)
  clock: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#e6dcff" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  shield: '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 L20 5.5 V11.5 C20 16.5 16.5 20 12 21.5 C7.5 20 4 16.5 4 11.5 V5.5 Z" fill="#5ee6f5" stroke="#0e7f95" stroke-width="1.6"/><path d="M8.5 11.5 L11 14 L15.5 9.5" fill="none" stroke="#0b3d4a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  life: itemImg("life", 30),
  magnet: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4 H9 V12 A3 3 0 0 0 15 12 V4 H19 V12 A7 7 0 0 1 5 12 Z" fill="#ff3b5c" stroke="#ffb3c0" stroke-width="1.2" stroke-linejoin="round"/><rect x="5" y="4" width="4" height="3" fill="#ddd0f7"/><rect x="15" y="4" width="4" height="3" fill="#ddd0f7"/></svg>',
  scroll: itemImg("scroll", 28),
  chest: '<svg width="76" height="64" viewBox="0 0 76 64" aria-hidden="true"><rect x="6" y="26" width="64" height="34" rx="6" fill="#a0612c" stroke="#5c3412" stroke-width="2.5"/><path d="M6 30 C6 14 18 6 38 6 C58 6 70 14 70 30 Z" fill="#c27a3a" stroke="#5c3412" stroke-width="2.5"/><rect x="31" y="24" width="14" height="16" rx="3" fill="#ffb520" stroke="#8a5a00" stroke-width="2"/><path d="M6 44 H70" stroke="#5c3412" stroke-width="2" stroke-dasharray="5 4"/></svg>',
  bigDia: itemImg("diamond", 40)
};
var SHOP_WALLET = '<div class="wallet" role="status">' +
  '<span class="wallet-item">' + itemImg("coin", 19) + '<span class="w-label" data-shop-label="lGold"></span><b class="w-gold js-gold"></b></span>' +
  '<span class="wallet-item">' + itemImg("diamond", 20) + '<span class="w-label" data-shop-label="lDiamonds"></span><b class="w-dia js-diamonds"></b></span>' +
  '</div>';

// ----- Affichage -----
function renderShop(){
  if (!shopRoot) return;
  if (!shopUI.sel) shopUI.sel = shop.equipped;
  var html = ''; // l'or et les diamants sont dans la barre du haut
  var offer = shopOffer();
  if (offer){
    html += '<div class="shop-offer"><div class="shop-offer-in">' + bearSvg(offer.skin.colors, 66, "offer") +
      '<div class="shop-offer-txt"><div class="shop-offer-top"><span class="shop-label">' + t("shopOffer") + '</span>' +
      '<span class="shop-clock">' + SHOP_ICON.clock + '<span id="shopClock">' + shopClockText() + '</span></span></div>' +
      '<div class="shop-offer-name">' + shopName(offer.skin) + '</div>' +
      '<div class="shop-offer-price"><s>' + shopNum(offer.skin.price) + '</s><b>' + shopMoney("gold", offer.price) + '</b></div></div>' +
      '<button class="shop-btn gold" type="button" data-act="try" data-id="' + offer.skin.id + '">' + t("shopTry") + '</button></div></div>';
  }
  var tabs = [["tenues", "shopTabSkins"], ["boost", "shopTabBoosts"], ["tresors", "shopTabTreasures"]];
  html += '<div class="shop-tabs" role="tablist">';
  for (var i = 0; i < tabs.length; i++){
    html += '<button class="shop-tab" type="button" role="tab" data-act="tab" data-id="' + tabs[i][0] + '" aria-selected="' + (shopUI.tab === tabs[i][0]) + '">' + t(tabs[i][1]) + '</button>';
  }
  html += '</div>';
  if (shopUI.tab === "tenues") html += shopSkinsHtml(offer);
  else if (shopUI.tab === "boost") html += shopBoostsHtml();
  else html += shopTreasuresHtml();
  shopRoot.innerHTML = html;
  var labels = shopRoot.querySelectorAll("[data-shop-label]");
  for (var j = 0; j < labels.length; j++) labels[j].textContent = t(labels[j].getAttribute("data-shop-label"));
  walletEls = null; // le porte-monnaie de la boutique est neuf : on le recherche
  renderWallet();
}

function shopSkinsHtml(offer){
  var k = shopSkinById(shopUI.sel) || shopSkinById("classique");
  var own = shopOwns(k.id), eq = shop.equipped === k.id, btn;
  if (eq) btn = '<button class="shop-btn done" type="button" disabled>' + t("shopEquipped") + '</button>';
  else if (own) btn = '<button class="shop-btn lime" type="button" data-act="equip" data-id="' + k.id + '">' + t("shopEquip") + '</button>';
  else if (k.cur === "lock") btn = '<button class="shop-btn muted" type="button" data-act="lockhint">' + t("shopBeatChef") + '</button>';
  else if (k.cur === "story") btn = '<button class="shop-btn muted" type="button" data-act="lockhint" data-id="story">' + t("shopBeatStory") + '</button>';
  else btn = '<button class="shop-btn ' + k.cur + '" type="button" data-act="buyskin" data-id="' + k.id + '">' + fmt(t("shopBuy"), { price: shopMoney(k.cur, shopPrice(k)) }) + '</button>';
  var html = '<div class="shop-try"><span class="shop-label">' + t("shopFitting") + '</span>' +
    '<div class="shop-try-art">' + bearSvg(k.colors, 124, "try") + '</div>' +
    '<div class="shop-try-txt"><h3>' + shopName(k) + '</h3><p>' + shopText(k, "blurb") + '</p>' + btn + '</div></div>';
  html += '<div class="shop-grid">';
  for (var i = 0; i < SHOP.tenues.length; i++){
    var s = SHOP.tenues[i], o = shopOwns(s.id), e = shop.equipped === s.id, tag;
    if (e) tag = '<span class="shop-tag eq">' + t("shopEquipped") + '</span>';
    else if (o) tag = '<span class="shop-tag own">' + t("shopOwned") + '</span>';
    else if (s.cur === "lock") tag = '<span class="shop-tag lock">' + t("shopLocked") + '</span>';
    else if (s.cur === "story") tag = '<span class="shop-tag lock">' + t("shopLockedStory") + '</span>';
    else tag = '<span class="shop-tag ' + s.cur + '">' + SHOP_ICON[s.cur] + shopNum(shopPrice(s)) + '</span>';
    var locked = !o && (s.cur === "lock" || s.cur === "story");
    html += '<button class="shop-card' + (shopUI.sel === s.id ? ' sel' : '') + '" type="button" data-act="pick" data-id="' + s.id + '" aria-pressed="' + (shopUI.sel === s.id) + '">' +
      '<span class="shop-card-art' + (locked ? ' locked' : '') + '">' + bearSvg(s.colors, 76, "g" + i) +
      (locked ? '<span class="shop-lock">' + SHOP_ICON.lock + '</span>' : '') +
      (!o && offer && offer.skin.id === s.id ? '<span class="shop-promo">−' + Math.round((SHOP.offreRabais || 0) * 100) + ' %</span>' : '') +
      '</span><span class="shop-card-name">' + shopName(s) + '</span>' + tag + '</button>';
  }
  return html + '</div>';
}

function shopBoostsHtml(){
  var html = '<p class="shop-note">' + t("shopBoostNote") + '</p><div class="shop-grid">';
  for (var i = 0; i < SHOP.coupsDePouce.length; i++){
    var b = SHOP.coupsDePouce[i], n = shop.stock[b.id] || 0;
    html += '<div class="shop-boost"><div class="shop-boost-top"><span class="shop-ico">' + (SHOP_ICON[b.id] || "") + '</span>' +
      (n > 0 ? '<span class="shop-stock">×' + n + '</span>' : '') + '</div>' +
      '<div class="shop-boost-name">' + shopName(b) + '</div><div class="shop-boost-desc">' + shopText(b, "desc") + '</div>' +
      '<button class="shop-btn ' + b.cur + '" type="button" data-act="buyboost" data-id="' + b.id + '">' + shopMoney(b.cur, b.price) + '</button></div>';
  }
  return html + '</div>';
}

function shopTreasuresHtml(){
  return '<div class="shop-chest">' + SHOP_ICON.chest + '<div style="flex:1"><div class="shop-row-title">' + t("shopChestT") + '</div>' +
    '<div class="shop-row-sub">' + t("shopChestD") + '</div>' +
    '<button class="shop-btn gold" type="button" data-act="chest">' + fmt(t("shopChestBtn"), { price: shopMoney("gold", SHOP.coffrePrix) }) + '</button></div></div>' +
    '<div class="shop-row">' + SHOP_ICON.bigDia + '<div style="flex:1"><div class="shop-row-title">' + t("shopSwapT") + '</div>' +
    '<div class="shop-row-sub">' + fmt(t("shopSwapD"), { n: SHOP.echangeOr }) + '</div></div>' +
    '<button class="shop-btn violet" type="button" data-act="swap">' + t("shopSwapBtn") + '</button></div>';
}

// ----- Confirmation -----
function shopAsk(c){ shopUI.confirm = c; renderShopConfirm(); }
function renderShopConfirm(){
  var c = shopUI.confirm;
  if (!c){ shopConfirmEl.hidden = true; shopConfirmEl.innerHTML = ""; return; }
  var have = c.cur === "gold" ? goldCoins : diamonds, ok = have >= c.price;
  var title = c.kind === "skin" ? fmt(t("shopConfirmSkin"), { name: c.name }) : c.kind === "boost" ? fmt(t("shopConfirmBoost"), { name: c.name }) : t("shopConfirmChest");
  var sub = c.kind === "skin" ? t("shopConfirmSkinD") : c.kind === "boost" ? t("shopConfirmBoostD") : t("shopConfirmChestD");
  var after = ok ? shopNum(have) + " → " + shopMoney(c.cur, have - c.price) : shopMoney(c.cur, have);
  shopConfirmEl.innerHTML = '<div class="shop-sheet" role="dialog" aria-modal="true" aria-labelledby="shopConfirmTitle">' +
    '<div class="shop-grip" aria-hidden="true"></div>' +
    (c.kind === "skin" ? bearSvg(shopSkinById(c.id).colors, 96, "cf") : "") +
    '<h3 id="shopConfirmTitle">' + title + '</h3><p>' + sub + '</p>' +
    '<div class="shop-sum"><div><span>' + t("shopSumPrice") + '</span><b style="color:' + (c.cur === "gold" ? "#ffcf4d" : "#5ee6f5") + '">' + shopMoney(c.cur, c.price) + '</b></div><hr>' +
    '<div><span>' + (ok ? t("shopSumAfter") : t("shopSumHave")) + '</span><b>' + after + '</b></div></div>' +
    (ok ? '<button class="shop-btn shop-yes" type="button" data-act="yes">' + t("shopYes") + '</button>' : '<p class="shop-poor">' + t("shopPoor") + '</p>') +
    '<button class="shop-btn shop-no" type="button" data-act="no">' + t("shopNo") + '</button></div>';
  shopConfirmEl.hidden = false;
  var focus = shopConfirmEl.querySelector('[data-act="yes"]') || shopConfirmEl.querySelector('[data-act="no"]');
  if (focus) focus.focus();
}

function shopPay(cur, price){
  if (cur === "gold"){ if (goldCoins < price) return false; goldCoins -= price; return true; }
  if (cur === "dia"){ if (diamonds < price) return false; diamonds -= price; return true; }
  return false;
}

function shopToast(msg){
  shopToastEl.textContent = msg;
  shopToastEl.hidden = false;
  clearTimeout(shopUI.toastT);
  shopUI.toastT = setTimeout(function(){ shopToastEl.hidden = true; }, 2400);
}

function shopConfirmYes(){
  var c = shopUI.confirm; if (!c) return;
  if (!shopPay(c.cur, c.price)){ renderShopConfirm(); return; }
  shopUI.confirm = null; renderShopConfirm();
  if (c.kind === "skin"){
    shop.owned[c.id] = true; shop.equipped = c.id;
    shopToast(fmt(t("shopToastBought"), { name: c.name })); sndGift();
  } else if (c.kind === "boost"){
    shop.stock[c.id] = (shop.stock[c.id] || 0) + 1;
    shopToast(fmt(t("shopToastBoost"), { name: c.name })); sndCoin();
  } else {
    openShopChest();
  }
  saveProgress(); renderShop();
}

// Coffre : rarement une tenue, sinon de l'or ou un coup de pouce
function openShopChest(){
  var skins = SHOP.tenues.filter(function(k){ return (k.cur === "gold" || k.cur === "dia") && !shopOwns(k.id); });
  var r = Math.random();
  if (skins.length && r < 0.1){
    var k = skins[Math.floor(Math.random() * skins.length)];
    shop.owned[k.id] = true;
    shopUI.sel = k.id;
    shopToast(fmt(t("shopToastChestSkin"), { name: shopName(k) }));
  } else if (r < 0.55){
    var golds = [100, 150, 200, 200, 300, 300, 500];
    var g = golds[Math.floor(Math.random() * golds.length)];
    goldCoins += g; earn(g, 0);
    shopToast(fmt(t("shopToastChestGold"), { n: g }));
  } else {
    var b = SHOP.coupsDePouce[Math.floor(Math.random() * SHOP.coupsDePouce.length)];
    shop.stock[b.id] = (shop.stock[b.id] || 0) + 1;
    shopToast(fmt(t("shopToastChestBoost"), { name: shopName(b) }));
  }
  sndGift();
}

function onShopClick(e){
  var el = e.target.closest ? e.target.closest("[data-act]") : null;
  if (!el) return;
  var act = el.getAttribute("data-act"), id = el.getAttribute("data-id");
  if (act === "tab"){ shopUI.tab = id; renderShop(); }
  else if (act === "pick"){ shopUI.sel = id; renderShop(); }
  else if (act === "try"){ shopUI.tab = "tenues"; shopUI.sel = id; renderShop(); }
  else if (act === "equip"){ shop.equipped = id; saveProgress(); shopToast(fmt(t("shopToastEquipped"), { name: shopName(shopSkinById(id)) })); renderShop(); }
  else if (act === "lockhint"){ shopToast(t(id === "story" ? "shopToastLockedStory" : "shopToastLocked")); }
  else if (act === "buyskin"){ var k = shopSkinById(id); shopAsk({ kind: "skin", id: id, name: shopName(k), cur: k.cur, price: shopPrice(k) }); }
  else if (act === "buyboost"){ var b = shopBoostById(id); shopAsk({ kind: "boost", id: id, name: shopName(b), cur: b.cur, price: b.price }); }
  else if (act === "chest"){ shopAsk({ kind: "chest", cur: "gold", price: SHOP.coffrePrix }); }
  else if (act === "swap"){
    if (diamonds < 1){ shopToast(t("shopToastNoDia")); return; }
    diamonds -= 1; goldCoins += SHOP.echangeOr; saveProgress();
    shopToast(fmt(t("shopToastSwap"), { n: SHOP.echangeOr })); sndCoin(); renderShop();
  }
  else if (act === "yes"){ shopConfirmYes(); }
  else if (act === "no"){ shopUI.confirm = null; renderShopConfirm(); }
}
shopRoot.addEventListener("click", onShopClick);
shopConfirmEl.addEventListener("click", function(e){
  if (e.target === shopConfirmEl){ shopUI.confirm = null; renderShopConfirm(); return; }
  onShopClick(e);
});
document.addEventListener("keydown", function(e){
  if (e.key === "Escape" && shopUI.confirm){ shopUI.confirm = null; renderShopConfirm(); }
});

function openShop(){
  shopUI.sel = shop.equipped; shopUI.confirm = null;
  renderShop();
  overlayStart.hidden = true; overlayShop.hidden = false; overlayShop.scrollTop = 0;
  scrollCenterOn(overlayShop, false);
  clearInterval(shopUI.clock);
  shopUI.clock = setInterval(function(){
    if (overlayShop.hidden){ clearInterval(shopUI.clock); return; }
    var el = document.getElementById("shopClock"); if (el) el.textContent = shopClockText();
  }, 30000);
}
function closeShop(){
  shopUI.confirm = null; renderShopConfirm();
  clearInterval(shopUI.clock);
  clearTimeout(shopUI.toastT); shopToastEl.hidden = true;
  walletEls = null;
  showIntro();
}
btnShop.addEventListener("click", openShop);
btnShopBack.addEventListener("click", closeShop);

// Coups de pouce : un de chaque sorte est utilisé au départ de la partie
function applyShopBoosts(){
  shopMagnetRun = false;
  var used = [];
  function take(id){ if ((shop.stock[id] || 0) > 0){ shop.stock[id]--; used.push(shopName(shopBoostById(id))); return true; } return false; }
  if (take("life")){ lives = 4; maxLives = 4; }
  shopShieldAlive = false;
  if (take("shield")){ bonusShieldHits = Math.max(bonusShieldHits, 1); shopShieldAlive = true; }
  if (take("magnet")){ shopMagnetRun = true; }
  if (take("scroll")){
    skillPoints += 1;
    setTimeout(function(){ if (state === "playing" && skillPoints > 0) openSkillChoice(); }, 900);
  }
  if (used.length){
    saveProgress();
    setTimeout(function(){ addPopup(W/2, H*0.3, fmt(t("popBoosts"), { list: used.join(", ") }), "#d7f651"); }, 50);
  }
}


// ---------- Progression : stats et défis (pour toujours) ----------
// Les défis ne repartent jamais à zéro (contrairement aux missions de la
// semaine) : chacun se réclame une seule fois. Pour changer un objectif ou
// une récompense : need = objectif, gold / dia = récompense.
var DEFIS = [
  { id:"clean",   need:1,     gold:200, dia:0, txt:"dClean",   val:function(){ return prog.cleanLevels; } },
  { id:"shields", need:10,    gold:150, dia:0, txt:"dShields", val:function(){ return prog.shields; } },
  { id:"hearts",  need:5000,  gold:0,   dia:3, txt:"dHearts",  val:function(){ return totals.heart + totals.gold; } },
  { id:"level",   need:30,    gold:0,   dia:4, txt:"dLevel",   val:function(){ return bestLevel; } },
  { id:"score",   need:15000, gold:0,   dia:3, txt:"dScore",   val:function(){ return best; } },
  { id:"combo",   need:25,    gold:300, dia:0, txt:"dCombo",   val:function(){ return prog.bestCombo; } },
  { id:"spools",  need:50,    gold:250, dia:0, txt:"dSpools",  val:function(){ return totals.spool; } },
  { id:"butcher", need:3,     gold:0,   dia:5, txt:"dButcher", val:function(){ return prog.butcher; } },
  { id:"chef",    need:3,     gold:0,   dia:5, txt:"dChef",    val:function(){ return prog.chef; } },
  { id:"games",   need:100,   gold:500, dia:0, txt:"dGames",   val:function(){ return prog.games; } }
];
var prog = { games:0, playMs:0, bestCombo:0, butcher:0, chef:0, finalBoss:0, shields:0, cleanLevels:0, goldEarned:0, diaEarned:0, claimed:{} };
// Or et diamants gagnés depuis le début (ne baissent jamais quand on dépense).
// L'échange diamant → or ne compte pas : ce n'est pas un gain.
function earn(g, d){ prog.goldEarned += g || 0; prog.diaEarned += d || 0; }

// Or et diamants ramassés PENDANT la partie en cours. Ils sont gardés quand la partie
// se termine (Bouton meurt). Si on quitte avant (Menu principal, Recommencer, fermer
// l'application), on les perd.
var runGold = 0, runDia = 0;
// Gain pendant une partie (× 4 en Difficile)
function runMult(){ return (hardNow && playMode === "story") ? HARD_MODE.rewardMult : 1; }
function gainRun(g, d){
  var m = runMult(); g = (g || 0) * m; d = (d || 0) * m;
  goldCoins += g; diamonds += d; runEarn(g, d);
}
function hardPop(txt){ return runMult() > 1 ? txt + " ×" + runMult() : txt; }
function runEarn(g, d){ runGold += g || 0; runDia += d || 0; earn(g, d); }
function keepRun(){ runGold = 0; runDia = 0; }
function forfeitRun(){
  if (!runGold && !runDia) return;
  goldCoins = Math.max(0, goldCoins - runGold);
  diamonds = Math.max(0, diamonds - runDia);
  prog.goldEarned = Math.max(0, prog.goldEarned - runGold);
  prog.diaEarned = Math.max(0, prog.diaEarned - runDia);
  keepRun();
  saveProgress();
  renderWallet();
}
var progLevelHurt = false; // une vie perdue pendant le niveau en cours ?
var overlayProgress = document.getElementById("overlayProgress");
var progressRoot = document.getElementById("progressRoot");
var btnProgress = document.getElementById("btnProgress");
var btnProgressBack = document.getElementById("btnProgressBack");

(function addProgressTexts(){
  var add = {
    fr: {
      progressBtn: "Progression", progressTitle: "Progression",
      pBest: "Meilleur score", pMaxLevel: "Niveau le plus haut : {n}", pNextBoss: "Prochain boss : {name}", pLv: "niv. {n}",
      pNumbers: "En chiffres", pHearts: "Cœurs attrapés", pGoldEarned: "Or gagné au total", pDiaEarned: "Diamants gagnés au total", pGames: "Parties jouées", pTime: "Temps de jeu", pCombo: "Meilleur combo",
      pBosses: "Boss vaincus", pBeaten: "Vaincu ×{n}", pNotYet: "Pas encore", pSkins: "Tenues", pDefis: "Défis",
      pReward: "Récompense : {r}", pClaim: "Réclamer", pDone: "Fait !", pToast: "Défi réussi : +{r} !",
      pMin: "{m} min", pHour: "{h} h {m}",
      dClean: "Finir un niveau sans perdre de vie", dShields: "Utiliser 10 boucliers", dHearts: "Attraper 5 000 cœurs",
      dLevel: "Atteindre le niveau 30", dScore: "Marquer 15 000 points en une partie", dCombo: "Faire un combo de 25",
      dSpools: "Attraper 50 bobines de fil", dButcher: "Battre le Boucher aveugle 3 fois", dChef: "Battre le Chef Sushi 3 fois",
      dGames: "Jouer 100 parties"
    },
    en: {
      progressBtn: "Progress", progressTitle: "Progress",
      pBest: "Best score", pMaxLevel: "Highest level: {n}", pNextBoss: "Next boss: {name}", pLv: "lv. {n}",
      pNumbers: "By the numbers", pHearts: "Hearts caught", pGoldEarned: "Total gold earned", pDiaEarned: "Total diamonds earned", pGames: "Games played", pTime: "Time played", pCombo: "Best combo",
      pBosses: "Bosses beaten", pBeaten: "Beaten ×{n}", pNotYet: "Not yet", pSkins: "Outfits", pDefis: "Challenges",
      pReward: "Reward: {r}", pClaim: "Claim", pDone: "Done!", pToast: "Challenge complete: +{r}!",
      pMin: "{m} min", pHour: "{h} h {m}",
      dClean: "Finish a level without losing a life", dShields: "Use 10 shields", dHearts: "Catch 5,000 hearts",
      dLevel: "Reach level 30", dScore: "Score 15,000 points in one game", dCombo: "Get a 25 combo",
      dSpools: "Catch 50 thread spools", dButcher: "Beat the Blind Butcher 3 times", dChef: "Beat the Sushi Chef 3 times",
      dGames: "Play 100 games"
    },
    es: {
      progressBtn: "Progreso", progressTitle: "Progreso",
      pBest: "Mejor puntuación", pMaxLevel: "Nivel más alto: {n}", pNextBoss: "Próximo jefe: {name}", pLv: "niv. {n}",
      pNumbers: "En cifras", pHearts: "Corazones atrapados", pGoldEarned: "Oro ganado en total", pDiaEarned: "Diamantes ganados en total", pGames: "Partidas jugadas", pTime: "Tiempo de juego", pCombo: "Mejor combo",
      pBosses: "Jefes vencidos", pBeaten: "Vencido ×{n}", pNotYet: "Todavía no", pSkins: "Trajes", pDefis: "Retos",
      pReward: "Premio: {r}", pClaim: "Recoger", pDone: "¡Hecho!", pToast: "¡Reto cumplido: +{r}!",
      pMin: "{m} min", pHour: "{h} h {m}",
      dClean: "Terminar un nivel sin perder una vida", dShields: "Usar 10 escudos", dHearts: "Atrapar 5 000 corazones",
      dLevel: "Llegar al nivel 30", dScore: "Hacer 15 000 puntos en una partida", dCombo: "Hacer un combo de 25",
      dSpools: "Atrapar 50 bobinas de hilo", dButcher: "Vencer al Carnicero Ciego 3 veces", dChef: "Vencer al Chef Sushi 3 veces",
      dGames: "Jugar 100 partidas"
    }
  };
  for (var l in add) if (T[l]) for (var k in add[l]) T[l][k] = add[l][k];
})();

function defiDone(d){ return d.val() >= d.need; }
function defiReward(d){
  var parts = [];
  if (d.gold) parts.push(shopMoney("gold", d.gold));
  if (d.dia) parts.push(shopMoney("dia", d.dia));
  return parts.join(" + ");
}
function progNum(n){ return shopNum(n); }
function progTime(ms){
  var min = Math.floor(ms / 60000);
  if (min < 60) return fmt(t("pMin"), { m: min });
  var m = min % 60;
  return fmt(t("pHour"), { h: Math.floor(min / 60), m: (m < 10 ? "0" : "") + m });
}
// Pastille rose sur le bouton Progression quand un défi attend d'être réclamé.
function updateProgressBadge(){
  if (!btnProgress) return;
  var any = false;
  for (var i = 0; i < DEFIS.length; i++) if (defiDone(DEFIS[i]) && !prog.claimed[DEFIS[i].id]) any = true;
  btnProgress.classList.toggle("has-badge", any);
}
var PROG_ICON = {
  heart: itemImg("heart", 22),
  play: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d7f651" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5 L15.5 12 L10 15.5 Z" fill="#d7f651"/></svg>',
  clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5ee6f5" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  gold: itemImg("coin", 20),
  diamond: itemImg("diamond", 22),
  combo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffcf4d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2 L4 14 H11 L10 22 L20 9 H13 Z" fill="#ffb520"/></svg>'
};
function renderProgress(){
  if (!progressRoot) return;
  var i, html = ''; // l'or et les diamants sont dans la barre du haut
  // Record + barre jusqu'au prochain boss
  var nextLv = (Math.floor(bestLevel / BOSS_EVERY) + 1) * BOSS_EVERY, prevLv = nextLv - BOSS_EVERY;
  var nextKind = ((nextLv / BOSS_EVERY) % 2 === 1) ? "butcher" : "chef";
  var pct = Math.round((bestLevel - prevLv) / BOSS_EVERY * 100);
  html += '<div class="shop-offer"><div class="prog-hero">' +
    '<div class="prog-hero-top">' + bearSvg(equippedColors(), 78, "prog") +
    '<div class="prog-hero-txt"><span class="shop-label">' + t("pBest") + '</span>' +
    '<div class="prog-best">' + progNum(best) + '</div>' +
    '<div class="prog-sub">' + fmt(t("pMaxLevel"), { n: '<b>' + bestLevel + '</b>' }) + '</div></div></div>' +
    '<div class="prog-bar-head"><span>' + fmt(t("pNextBoss"), { name: '<b>' + t(bossNameKey(nextKind)) + '</b>' }) + '</span><span>' + fmt(t("pLv"), { n: nextLv }) + '</span></div>' +
    '<div class="prog-bar"><span style="width:' + pct + '%;background:#ff5ca2"></span></div></div></div>';
  // En chiffres
  var stats = [
    [PROG_ICON.heart, progNum(totals.heart + totals.gold), "pHearts"],
    [PROG_ICON.gold, progNum(prog.goldEarned), "pGoldEarned"],
    [PROG_ICON.diamond, progNum(prog.diaEarned), "pDiaEarned"],
    [PROG_ICON.play, progNum(prog.games), "pGames"],
    [PROG_ICON.clock, progTime(prog.playMs), "pTime"],
    [PROG_ICON.combo, progNum(prog.bestCombo), "pCombo"]
  ];
  html += '<h3 class="prog-h">' + t("pNumbers") + '</h3><div class="shop-grid">';
  for (i = 0; i < stats.length; i++){
    html += '<div class="prog-stat"><div class="prog-ico">' + stats[i][0] + '</div>' +
      '<div class="prog-val">' + stats[i][1] + '</div><div class="prog-lbl">' + t(stats[i][2]) + '</div></div>';
  }
  html += '</div>';
  // Boss vaincus
  html += '<h3 class="prog-h">' + t("pBosses") + '</h3><div class="shop-grid">';
  var bosses = [["butcher", prog.butcher], ["chef", prog.chef]];
  for (i = 0; i < bosses.length; i++){
    var k = bosses[i][0], n = bosses[i][1];
    html += '<div class="prog-boss' + (n ? "" : " not-yet") + '"><div class="prog-boss-art">' +
      (BOSS_IMAGES[k] ? '<img alt="" src="' + BOSS_IMAGES[k] + '">' : '') + '</div>' +
      '<div class="shop-card-name">' + t(bossNameKey(k)) + '</div>' +
      '<span class="shop-tag ' + (n ? "eq" : "lock") + '">' + (n ? fmt(t("pBeaten"), { n: n }) : t("pNotYet")) + '</span></div>';
  }
  html += '</div>';
  // Tenues
  var skins = SHOP.tenues || [], owned = 0, dots = "";
  for (i = 0; i < skins.length; i++){
    var own = shopOwns(skins[i].id), c = skins[i].colors || {};
    if (own) owned++;
    dots += '<span class="prog-dot' + (own ? "" : " off") + '" role="img" aria-label="' + shopName(skins[i]) + '" style="background:' + c.head + ';border-color:' + c.body + '"></span>';
  }
  html += '<div class="shop-row prog-col"><div class="prog-row-head"><h3 class="prog-h">' + t("pSkins") + '</h3><b class="prog-count">' + owned + ' / ' + skins.length + '</b></div>' +
    '<div class="prog-bar"><span style="width:' + (skins.length ? Math.round(owned / skins.length * 100) : 0) + '%;background:#bfe62e"></span></div>' +
    '<div class="prog-dots">' + dots + '</div></div>';
  // Défis
  var doneCount = 0, rows = "";
  for (i = 0; i < DEFIS.length; i++){
    var d = DEFIS[i], v = Math.min(d.val(), d.need), done = defiDone(d), cl = !!prog.claimed[d.id];
    if (done) doneCount++;
    rows += '<div class="prog-defi' + (done && !cl ? " ready" : "") + '"><div class="prog-defi-top"><div class="prog-defi-txt">' +
      '<div class="prog-defi-name">' + t(d.txt) + '</div>' +
      '<div class="prog-lbl">' + fmt(t("pReward"), { r: '<b class="' + (d.gold ? "rw-gold" : "rw-dia") + '">' + defiReward(d) + '</b>' }) + '</div></div>' +
      (cl ? '<span class="shop-tag eq">' + t("pDone") + '</span>'
          : (done ? '<button class="shop-btn prog-claim" type="button" data-defi="' + d.id + '">' + t("pClaim") + '</button>'
                  : '<span class="prog-progtxt">' + progNum(v) + ' / ' + progNum(d.need) + '</span>')) +
      '</div><div class="prog-bar thin"><span style="width:' + Math.round(v / d.need * 100) + '%;background:' + (done ? "#bfe62e" : "#8b5cf6") + '"></span></div></div>';
  }
  html += '<div class="prog-row-head"><h3 class="prog-h">' + t("pDefis") + '</h3><b class="prog-count">' + doneCount + ' / ' + DEFIS.length + '</b></div>' +
    '<div class="prog-defis">' + rows + '</div>';
  progressRoot.innerHTML = html;
  var labels = progressRoot.querySelectorAll("[data-shop-label]");
  for (var j = 0; j < labels.length; j++) labels[j].textContent = t(labels[j].getAttribute("data-shop-label"));
  walletEls = null; renderWallet();
}
function claimDefi(id){
  var d = null;
  for (var i = 0; i < DEFIS.length; i++) if (DEFIS[i].id === id) d = DEFIS[i];
  if (!d || prog.claimed[id] || !defiDone(d)) return;
  prog.claimed[id] = true;
  goldCoins += d.gold; diamonds += d.dia; earn(d.gold, d.dia);
  sndGift();
  saveProgress();
  renderProgress();
  renderHUD();
  updateProgressBadge();
  shopToast(fmt(t("pToast"), { r: defiReward(d) }));
}
function openProgress(){
  renderProgress();
  overlayStart.hidden = true; overlayProgress.hidden = false; overlayProgress.scrollTop = 0;
  scrollCenterOn(overlayProgress, false);
}
function closeProgress(){
  clearTimeout(shopUI.toastT); shopToastEl.hidden = true;
  walletEls = null;
  showIntro();
}
if (btnProgress){
  btnProgress.addEventListener("click", openProgress);
  btnProgressBack.addEventListener("click", closeProgress);
  progressRoot.addEventListener("click", function(e){
    var b = e.target && e.target.closest ? e.target.closest(".prog-claim") : null;
    if (b) claimDefi(b.getAttribute("data-defi"));
  });
}

// ---------- Contrôles, navigation et démarrage ----------
function startGame(){
  document.body.classList.add("in-game");
  inputX = null; inputKind = null; inputDown = false; inputVel = 0;
  inputSettleUntil = 0; lastSampleX = null; followWas = false;
  pointerActive = false; activePointerId = null;
  keys.left = false; keys.right = false;
  forfeitRun(); // Recommencer en pleine partie : on perd ce qui a été ramassé
  score = 0; caught = 0; lives = 3; maxLives = 3;
  // Mode Histoire : on part du début du chapitre choisi (niveau 1, 11 ou 21)
  if (playMode === "endless" && !story.done) playMode = "story";
  if (playMode === "story"){
    storyChapter = Math.max(1, Math.min(story.unlocked, storyChapter));
    storyChapterNow = storyChapter;
    levelOffset = (storyChapter - 1) * BOSS_EVERY;
    hardNow = storyHard && chapterDone(storyChapter); // Difficile : seulement un chapitre déjà terminé
  } else {
    levelOffset = 0;
    hardNow = false;
  }
  level = 1 + levelOffset;
  runStartLevel = level;
  if (overlayPause) overlayPause.hidden = true;
  if (overlayEnd) overlayEnd.hidden = true;
  if (rulesFromPause) closeRulesFromPause();
  totalsAtStart = {}; for (var tk in totals) totalsAtStart[tk] = totals[tk];
  combo = 0; bestComboRun = 0;
  runTested = false; runCleanStreak = 0;
  missionsCheckWeek(); mTrack("games", 1);
  if (missions.lastDay !== dayKey()){ missions.lastDay = dayKey(); mTrack("playDays", 1); }
  prog.games++; progLevelHurt = false;
  pandaShownSecond = -1; rebornsUsed = 0; // or et diamants : gardés d'une partie à l'autre
  bonusLevels = { slowmo:0, points:0, shield:0, panda:0 };
  bonusTimers = { points:0, shield:0 };
  bonusActiveLevels = { points:0, shield:0, panda:0, slowmo:0 };
  slowUntil = 0; superPandaUntil = 0;
  bonusShieldShownSecond = -1; superPandaShownSecond = -1; bonusShieldHits = 0;
  pandaIndicator.classList.remove("show");
  bonusShieldIndicator.classList.remove("show");
  superPandaIndicator.classList.remove("show");
  nextBonusLevel = levelOffset + 5;
  // Boss : remis à zéro à chaque partie
  boss = null; bossCount = 0; nextBossLevel = levelOffset + BOSS_EVERY; wasabiUntil = 0; chefBeaten = false;
  skillLevels = { solid:0, speed:0, magnetPerm:0, chancePerm:0 };
  // Départ direct au chapitre 2 ou 3 : quelques points de talent pour ne pas partir les mains vides
  skillPoints = playMode === "story" ? (CHAPTER_START_POINTS[storyChapter - 1] || 0) : 0;
  currentBonusChoices = [];
  overlayBonus.hidden = true;
  overlaySkill.hidden = true;
  overlaySkills.hidden = true;
  lastBonusRailHtml = null;
  renderBonusBar(performance.now());
  renderSkillRail();
  renderSkillGrids();
  items = []; popups = []; particles = [];
  pandaUntil = 0; hurtUntil = 0; shakeUntil = 0;
  dashT = 0; dashReadyAt = 0; dashFlashT = 0;
  puddles = []; puddleSlowUntil = 0;
  spawnTimer = 0.3;
  setPill(null);
  applyShopBoosts(); // coups de pouce achetés à la boutique
  renderHUD();
  state = "playing";
  syncHud();
  overlayStart.hidden = true;
  stageWrap.hidden = false;
  gameControls.hidden = false;
  howtoLine.hidden = false;
  resize();
  bear.x = W/2; bear.targetX = W/2;
  overlayOver.hidden = true;
  overlayBoard.hidden = true;
  overlayRules.hidden = true;
  runEntry = null;
  btnPause.disabled = false;
  btnRestart.disabled = false;
  btnPause.textContent = t("pause");
  centerGameFrame();
  beep(520, .08, "sine", .06);
  // Titre du chapitre au début de la partie
  var thisRun = ++runSeq;
  if (playMode === "story") setTimeout(function(){ if (thisRun === runSeq && (state === "playing" || state === "skill")) showChapterBanner(); }, 120);
  // Astuce du dash : montrée au début des 3 premières parties
  try {
    var dashHints = parseInt(localStorage.getItem("neverAgain.dashHint") || "0", 10) || 0;
    if (dashHints < 3){
      localStorage.setItem("neverAgain.dashHint", String(dashHints + 1));
      setTimeout(function(){ if (thisRun === runSeq && state === "playing") addPopup(W/2, H*0.62, t("popDashHint"), "#5ee6f5"); }, 3000);
    }
  } catch (eH) {}
  // Points de talent du départ (chapitre 2 ou 3) : l'arbre s'ouvre après un court instant
  if (skillPoints > 0) setTimeout(function(){ if (thisRun === runSeq && state === "playing" && skillPoints > 0) openSkillChoice(); }, 1100);
}

function finalScoreText(){
  return fmt(t("finalScore"), { score: score, caught: caught, gold: goldCoins, diamonds: diamonds, best: best, combo: bestComboRun });
}

function endGame(){
  state = "over";
  syncHud();
  if (score > best) best = score;
  // Classement : seulement les parties du mode infini
  if (playMode === "endless"){
    if (runEntry){ runEntry.score = score; runEntry.hearts = caught; runEntry.level = level; }
    else { runEntry = { score: score, hearts: caught, level: level }; gameHistory.push(runEntry); }
  }
  // Mode Histoire : « Rejouer » reprend au début du chapitre en cours
  if (playMode === "story") storyChapter = Math.min(story.unlocked, storyChapterNow);
  renderOverStoryNote();
  finalScore.textContent = finalScoreText();
  renderTotals();
  keepRun(); // Bouton est mort : la partie est finie, on garde l'or et les diamants
  updateRebornUI();
  overlayOver.hidden = false;
  btnPause.disabled = true;
  btnRestart.disabled = true;
  setPill(null);
  saveProgress();
  updateProgressBadge();
}

function updateRebornUI(){
  if (rebornsUsed === 0){
    btnReborn.hidden = false;
    if (goldCoins >= 100){
      setRebornLabel(t("rebornBtnGold"));
      btnReborn.disabled = false;
      rebornInfo.textContent = fmt(t("rebornReady"), { level: level });
    } else {
      setRebornLabel(t("rebornBtnDiamond"));
      btnReborn.disabled = diamonds < 5;
      rebornInfo.textContent = diamonds >= 5
        ? fmt(t("rebornPayDiamond"), { level: level })
        : fmt(t("rebornNoEither"), { g: goldCoins, d: diamonds });
    }
  } else if (rebornsUsed === 1){
    btnReborn.hidden = false;
    setRebornLabel(t("rebornBtnDiamond"));
    btnReborn.disabled = diamonds < 5;
    rebornInfo.textContent = diamonds >= 5
      ? fmt(t("rebornReady"), { level: level })
      : fmt(t("rebornNoDiamond"), { x: diamonds });
  } else {
    btnReborn.hidden = true;
    rebornInfo.textContent = t("rebornDone");
  }
}

function doReborn(){
  if (state !== "over") return;
  if (rebornsUsed === 0){
    if (goldCoins >= 100){
      goldCoins -= 100;
    } else if (diamonds >= 5){
      diamonds -= 5;
    } else return;
  } else if (rebornsUsed === 1){
    if (diamonds < 5) return;
    diamonds -= 5;
  } else return;
  rebornsUsed++;
  lives = maxLives; // on repart avec toutes ses vies, bonus gardés
  combo = 0;
  items = []; popups = []; particles = [];
  pandaUntil = 0; hurtUntil = 0; shakeUntil = 0;
  dashT = 0; dashReadyAt = 0; dashFlashT = 0;
  puddles = []; puddleSlowUntil = 0; wasabiUntil = 0;
  // Si on est mort pendant un boss, le combat reprend (même vie du boss), avec un petit répit
  if (boss){ boss.warnings = []; boss.attackT = 1.6; boss.spoolT = 1.2; }
  spawnTimer = 0.4;
  bear.x = W/2; bear.targetX = W/2;
  setPill(null);
  renderHUD();
  state = "playing";
  syncHud();
  overlayOver.hidden = true;
  btnPause.disabled = false;
  btnRestart.disabled = false;
  btnPause.textContent = t("pause");
  centerGameFrame();
  sndMagic();
  saveProgress();
}

// ---------- Menu de pause : Reprendre, Règles, Menu principal + résumé de la partie ----------
var overlayPause = document.getElementById("overlayPause");
var rulesFromPause = false; // les règles ont été ouvertes depuis la pause : « Retour » revient au jeu

function showPauseMenu(){
  document.getElementById("pauseScore").textContent = playMode === "story"
    ? fmt(t("pauseScoreStory"), { ch: storyChapterNow, score: score, level: level })
    : fmt(t("pauseScore"), { score: score, level: level });
  document.getElementById("pauseTotals").innerHTML = totalsHtml();
  var warn = document.getElementById("pauseWarn");
  warn.textContent = fmt(t("pauseWarn"), { g: runGold, d: runDia });
  warn.hidden = !(runGold || runDia);
  overlayPause.hidden = false;
}

function togglePause(){
  if (state === "playing"){
    state = "paused";
    btnPause.textContent = t("resume");
    showPauseMenu();
  } else if (state === "paused"){
    if (rulesFromPause) closeRulesFromPause();
    state = "playing";
    btnPause.textContent = t("pause");
    overlayPause.hidden = true;
  }
  syncHud();
}

function openRulesFromPause(){
  rulesFromPause = true;
  stageWrap.hidden = true;
  gameControls.hidden = true;
  gameHud.hidden = true;
  overlayRules.hidden = false;
  overlayRules.scrollTop = 0;
  window.scrollTo(0, 0);
}

function closeRulesFromPause(){
  rulesFromPause = false;
  overlayRules.hidden = true;
  stageWrap.hidden = false;
  gameControls.hidden = false;
  syncHud();
  centerGameFrame();
}

function rulesBack(){
  if (rulesFromPause) closeRulesFromPause();
  else showIntro();
}

document.getElementById("btnPauseResume").addEventListener("click", function(){ if (state === "paused") togglePause(); });
document.getElementById("btnPauseRules").addEventListener("click", openRulesFromPause);
document.getElementById("btnPauseMenu").addEventListener("click", function(){
  rulesFromPause = false;
  overlayPause.hidden = true;
  goToMenu();
});

btnBoard.addEventListener("click", function(){ renderBoard(); overlayStart.hidden = true; overlayBoard.hidden = false; });
btnRules.addEventListener("click", function(){ overlayStart.hidden = true; overlayRules.hidden = false; overlayRules.scrollTop = 0; scrollCenterOn(overlayRules, false); });
btnBoardBack.addEventListener("click", showIntro);
btnMissions.addEventListener("click", function(){ renderMissions(); overlayStart.hidden = true; overlayMissions.hidden = false; overlayMissions.scrollTop = 0; scrollCenterOn(overlayMissions, false); });
btnMissionsBack.addEventListener("click", showIntro);
btnRulesBack.addEventListener("click", rulesBack);
btnRulesBackTop.addEventListener("click", rulesBack);
btnStart.addEventListener("click", openStory);
btnReborn.addEventListener("click", doReborn);
btnAgain.addEventListener("click", replayGame);
btnMenu.addEventListener("click", goToMenu);
btnRestart.addEventListener("click", replayGame);
btnPause.addEventListener("click", togglePause);

btnSound.addEventListener("click", function(){
  soundOn = !soundOn;
  btnSound.textContent = soundOn ? t("soundOn") : t("soundOff");
  btnSound.setAttribute("aria-pressed", soundOn ? "true" : "false");
  if (soundOn) beep(660, .1, "sine", .1);
  saveProgress();
});

// ---------- Entrée du pointeur : on ENREGISTRE, on ne déplace rien ici ----------
var inputX = null;        // dernier clientX reçu
var inputKind = null;     // "mouse" | "touch" | "pen"
var inputDown = false;    // doigt / stylet posé, ou bouton de souris enfoncé
var inputT = 0;           // horodatage du dernier événement reçu
var inputVel = 0;
var inputSettleUntil = 0; // après le lever du doigt, le suivi se termine en douceur jusqu'à cet instant
var lastSampleX = null, lastSampleT = 0;
var followWas = false;

// Après un toucher, certains navigateurs envoient un faux mouvement de
// souris au même endroit : on l'ignore un court instant.
var ignoreMouseUntil = 0;

function recordInput(clientX, kind, ts){
  if (kind === "mouse" && ts < ignoreMouseUntil) return;
  // Doigt glissé très vite : dash dans cette direction
  if (kind !== "mouse" && inputDown && lastSampleX !== null){
    var dtS = ts - lastSampleT;
    if (dtS > 2 && dtS < 90){
      var vS = (clientX - lastSampleX) / dtS;
      if (Math.abs(vS) >= DASH.swipeSpeed) tryDash(vS > 0 ? 1 : -1, performance.now());
    }
  }
  inputX = clientX;
  inputKind = kind;
  inputT = ts;
  lastSampleX = clientX;
  lastSampleT = ts;
}

function releaseInput(kind, ts){
  inputDown = false;
  activePointerId = null;
  inputSettleUntil = ts + 170;
  inputVel = 0;
  lastSampleX = null;
  if (kind && kind !== "mouse") ignoreMouseUntil = ts + 600;
}

function followActive(ts){
  if (inputX === null) return false;
  if (inputDown) return true;
  if (inputKind === "mouse") return true;
  return ts < inputSettleUntil;
}

canvas.addEventListener("pointerdown", function(e){
  pointerActive = true;
  activePointerId = e.pointerId;
  inputDown = true;
  inputVel = 0; lastSampleX = null;
  recordInput(e.clientX, e.pointerType || "touch", e.timeStamp || performance.now());
  if (e.preventDefault) e.preventDefault();
  if (canvas.setPointerCapture) { try{ canvas.setPointerCapture(e.pointerId); }catch(err){} }
});

canvas.addEventListener("pointermove", function(e){
  if (state !== "playing") return;
  if (activePointerId !== null && e.pointerId !== activePointerId) return;
  var kind = e.pointerType || "touch";
  if (kind !== "mouse" && !pointerActive) return;
  recordInput(e.clientX, kind, e.timeStamp || performance.now());
});

function endPointer(e){
  if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) return;
  pointerActive = false;
  releaseInput(e.pointerType || null, e.timeStamp || performance.now());
}
canvas.addEventListener("pointerup", endPointer);
canvas.addEventListener("pointercancel", endPointer);
window.addEventListener("pointerup", endPointer);
window.addEventListener("pointercancel", endPointer);

// Repli tactile pour les webviews qui n'émettent pas bien les pointer events.
canvas.addEventListener("touchstart", function(e){
  if (state !== "playing" || !e.touches || !e.touches.length) return;
  pointerActive = true;
  inputDown = true;
  inputVel = 0; lastSampleX = null;
  recordInput(e.touches[0].clientX, "touch", e.timeStamp || performance.now());
}, { passive: true });
canvas.addEventListener("touchmove", function(e){
  if (state !== "playing") return;
  if (e.cancelable) e.preventDefault();
  if (!pointerActive || !e.touches || !e.touches.length) return;
  recordInput(e.touches[0].clientX, "touch", e.timeStamp || performance.now());
}, { passive: false });
function endTouch(e){
  pointerActive = false;
  releaseInput("touch", (e && e.timeStamp) || performance.now());
}
canvas.addEventListener("touchend", endTouch);
canvas.addEventListener("touchcancel", endTouch);

// Clavier. Avant : dès que la souris avait survolé le jeu, les flèches ne
// marchaient plus (la souris reprenait la main à chaque image). Maintenant
// une flèche reprend le contrôle jusqu'au prochain mouvement de souris.
// Espace / P / Échap mettent en pause ; Espace ne fait plus défiler la page.
window.addEventListener("keydown", function(e){
  var onBtn = e.target && e.target.tagName === "BUTTON";
  var inGame = (state === "playing" || state === "paused");
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !e.repeat){
    // deux appuis rapides sur la même flèche = dash
    var nowK = performance.now();
    if (state === "playing" && lastArrowKey === e.key && nowK - lastArrowT < 260) tryDash(e.key === "ArrowLeft" ? -1 : 1, nowK);
    lastArrowKey = e.key; lastArrowT = nowK;
  }
  if (e.key === "ArrowLeft"){ keys.left = true; inputX = null; dashLastDir = -1; if (inGame) e.preventDefault(); }
  if (e.key === "ArrowRight"){ keys.right = true; inputX = null; dashLastDir = 1; if (inGame) e.preventDefault(); }
  if (e.key === "Shift" && state === "playing"){
    tryDash(keys.left && !keys.right ? -1 : (keys.right && !keys.left ? 1 : dashLastDir), performance.now());
  }
  if ((e.key === " " || e.key === "Enter") && state === "idle" && !overlayStart.hidden && !onBtn){
    e.preventDefault(); openStory(); return;
  }
  if (inGame && (e.key === "p" || e.key === "P" || e.key === "Escape" || (e.key === " " && !onBtn))){
    e.preventDefault(); togglePause();
  }
});

window.addEventListener("keyup", function(e){
  if (e.key === "ArrowLeft") keys.left = false;
  if (e.key === "ArrowRight") keys.right = false;
});

document.addEventListener("visibilitychange", function(){
  if (document.hidden){
    if (state === "playing") togglePause();
    saveProgress(); // l'or ramassé en cours de partie n'est pas perdu si on ferme l'onglet
  }
});
window.addEventListener("pagehide", saveProgress);

var langBtns = document.querySelectorAll(".lang-btn");
for (var lb = 0; lb < langBtns.length; lb++){
  langBtns[lb].addEventListener("click", function(){
    lang = this.getAttribute("data-lang");
    applyLanguage();
    saveProgress();
  });
}

// Icônes des bonus et des skills dans le panneau des règles
var iconSpans = document.querySelectorAll("[data-icon]");
for (var ic = 0; ic < iconSpans.length; ic++) iconSpans[ic].innerHTML = bonusIcon(iconSpans[ic].getAttribute("data-icon"), 34);
var skillIconSpans = document.querySelectorAll("[data-skill-icon]");
for (var sic = 0; sic < skillIconSpans.length; sic++) skillIconSpans[sic].innerHTML = skillIcon(skillIconSpans[sic].getAttribute("data-skill-icon"), 34);

// Dessins des boss : chargés une fois, puis affichés dans le jeu et les règles
loadBossArt();
loadItemArt();

// =====================================================================
//  ACCUEIL : TOUS LES CŒURS TOMBENT EN ARRIÈRE-PLAN
//  Cœur rouge, doré, brisé, magique et en diamant (images de ITEM_IMAGES).
//  Ils tombent seulement quand l'accueil est affiché.
// =====================================================================
var HOME_HEARTS = {
  count: 18,          // nombre de cœurs à l'écran
  opacity: 0.55,      // transparence (1 = pas transparent)
  types: ["heart", "heart", "heart", "heart", "gold", "gold", "broken", "magic", "diamond"] // les plus fréquents en premier
};
(function homeHeartsLoop(){
  var cv = document.getElementById("homeHearts");
  if (!cv || !cv.getContext) return;
  var hc = cv.getContext("2d"), list = [], last = 0, cw = 0, ch = 0, dpr = 1;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function newHeart(top){
    return {
      type: HOME_HEARTS.types[Math.floor(Math.random() * HOME_HEARTS.types.length)],
      x: Math.random() * cw,
      y: top ? -40 - Math.random() * 80 : Math.random() * ch,
      size: 22 + Math.random() * 22,
      v: 28 + Math.random() * 40,            // pixels par seconde
      rot: (Math.random() - .5) * .8, vr: (Math.random() - .5) * .9,
      sway: Math.random() * Math.PI * 2
    };
  }
  function resize(){
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = window.innerWidth; ch = window.innerHeight;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  }
  function frame(now){
    requestAnimationFrame(frame);
    var on = !overlayStart.hidden && document.body.classList.contains("home-on");
    if (!on || document.hidden){ last = 0; return; }
    if (cw !== window.innerWidth || ch !== window.innerHeight) resize();
    var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
    while (list.length < HOME_HEARTS.count) list.push(newHeart(list.length > 0 && dt > 0));
    hc.setTransform(dpr, 0, 0, dpr, 0, 0);
    hc.clearRect(0, 0, cw, ch);
    hc.globalAlpha = HOME_HEARTS.opacity;
    for (var i = 0; i < list.length; i++){
      var h = list[i];
      if (!reduce){ h.y += h.v * dt; h.rot += h.vr * dt; }
      if (h.y > ch + 50){ list[i] = h = newHeart(true); }
      var im = itemArt[h.type];
      if (!im || !im.complete || !im.naturalWidth) continue;
      var x = h.x + Math.sin(now / 900 + h.sway) * 10;
      hc.save(); hc.translate(x, h.y); hc.rotate(h.rot);
      hc.drawImage(im, -h.size / 2, -h.size / 2, h.size, h.size);
      hc.restore();
    }
    hc.globalAlpha = 1;
  }
  // L'accueil est-il affiché ? (on suit l'attribut hidden de l'écran d'accueil)
  function sync(){ document.body.classList.toggle("home-on", !overlayStart.hidden); }
  sync();
  if (window.MutationObserver) new MutationObserver(sync).observe(overlayStart, { attributes: true, attributeFilter: ["hidden"] });
  resize();
  requestAnimationFrame(frame);
})();
fillBossArtSpans();

loadSave();
updateMissionBadge();
updateProgressBadge();
initBg();
buildItemSprites();
renderHUD();
renderSkillGrids();
applyLanguage();
syncHud();

// Ouverture du jeu : on arrive sur l'écran d'accueil. La scène de jeu reste
// cachée et la partie ne commence qu'au toucher du bouton Commencer.
overlayStart.hidden = false;
overlayBoard.hidden = true;
overlayRules.hidden = true;
overlaySkills.hidden = true;
overlayOver.hidden = true;
overlayBonus.hidden = true;
overlaySkill.hidden = true;
stageWrap.hidden = true;
gameControls.hidden = true;
howtoLine.hidden = true;

requestAnimationFrame(function(ts){ lastTime = ts; requestAnimationFrame(loop); });

centerOnOpen();
window.addEventListener("load", centerOnOpen);

// Les polices et la mise en page peuvent changer la taille du canvas après coup
setTimeout(resize, 300);
setTimeout(resize, 1200);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);

// Petit accès de test (console du navigateur) : sauter directement à un boss.
// Bouton de test : +5 niveaux d'un coup. Les cartes bonus et les boss arrivent comme d'habitude.
(function(){
  var row = document.getElementById("testRow");
  var btn = document.getElementById("btnTestLevels");
  if (!row || !btn) return;
  if (!TEST_LEVEL_BUTTON){ row.remove(); return; }
  btn.addEventListener("click", function(){
    if (state !== "playing") return; // pas pendant la pause, une carte bonus ou l'arbre de talents
    level += 5;
    runTested = true; // les missions ne comptent plus pour cette partie
    if (playMode === "story") level = Math.min(level, storyChapterNow * BOSS_EVERY); // jamais plus loin que le boss du chapitre
    addPopup(W/2, H*0.3, fmt(t("popLevel"), { n: level }), "#d7f651");
    sndLevel();
    renderHUD();
    maybeOpenReward();
  });
})();

window.__trappeTest = {
  boss: function(){ if (state === "playing" && !boss){ level = Math.max(level, nextBossLevel); nextBonusLevel = level + 5; renderHUD(); maybeOpenReward(); } },
  // Pour les tests : battre le boss tout de suite, avoir beaucoup de vies, lire l'état
  winBoss: function(){ if (boss && boss.phase === "fight"){ while (boss && boss.hp > 0) hitBoss(boss.x, bossCenterY()); } },
  lives: function(n){ lives = n; maxLives = Math.max(maxLives, n); renderHUD(); },
  info: function(){ return { hard: hardNow, bossHp: boss ? boss.maxHp : null, state: state, level: level, score: score, mode: playMode, chapter: storyChapterNow, story: story, boss: boss ? boss.kind : null, bossPhase: boss ? boss.phase : null, skillPoints: skillPoints, heros: shopOwns("heros"), diamonds: diamonds }; }
};

    })();
    
