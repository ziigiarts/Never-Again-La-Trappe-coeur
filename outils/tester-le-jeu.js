#!/usr/bin/env node
/*
 * Test automatique du jeu : ouvre index.html et La-Trappe-coeur-tout-en-un.html
 * dans un navigateur sans fenêtre (taille téléphone), visite chaque écran,
 * lance une partie, et signale toute erreur ou image cassée.
 *
 * Usage :   node outils/tester-le-jeu.js
 * Il faut Node.js et Playwright :  npm install playwright && npx playwright install chromium
 *
 * Code de sortie 0 = tout va bien, 1 = au moins un problème (listé à la fin).
 */
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");
const os = require("os");
const { chromium } = require("playwright");

const RACINE = path.resolve(__dirname, "..");
const PAGES = ["index.html", "La-Trappe-coeur-tout-en-un.html"];
const SAVE_KEY = "neverAgain.trappeCoeur.v1";
const ECRANS = [ // bouton du menu, écran, bouton retour
  ["btnBoard", "overlayBoard", "btnBoardBack"],
  ["btnMissions", "overlayMissions", "btnMissionsBack"],
  ["btnShop", "overlayShop", "btnShopBack"],
  ["btnProgress", "overlayProgress", "btnProgressBack"],
  ["btnRules", "overlayRules", "btnRulesBack"],
  ["btnStart", "overlayStory", "btnStoryBack"],
];

const problemes = [];
let verifs = 0;
function verifie(ok, message) {
  verifs++;
  if (!ok) problemes.push(message);
  console.log((ok ? "  ✓ " : "  ✗ ") + message);
}

async function ouvrir(browser, page, sauvegarde) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  if (sauvegarde) {
    await ctx.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} },
      [SAVE_KEY, JSON.stringify(sauvegarde)]);
  }
  const p = await ctx.newPage();
  const erreurs = [];
  p.on("pageerror", (e) => erreurs.push("erreur JavaScript : " + e.message));
  p.on("console", (m) => {
    // les fichiers introuvables sont signalés plus bas, avec leur nom (requestfailed)
    if (m.type() === "error" && !m.text().startsWith("Failed to load resource")) erreurs.push("console : " + m.text());
  });
  p.on("requestfailed", (r) => {
    const url = decodeURI(r.url());
    // Égoportrait pas encore dessiné : prévu, le jeu affiche le dessin complet du boss à la place.
    if (url.includes("/images/apercus/")) return;
    erreurs.push("fichier introuvable : " + url.replace("file://" + RACINE + "/", ""));
  });
  await p.goto("file://" + path.join(RACINE, page));
  await p.waitForTimeout(700);
  return { ctx, p, erreurs };
}

const visible = (p, id) => p.evaluate((id) => {
  const el = document.getElementById(id);
  if (!el || el.hidden) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== "none";
}, id);

const imagesCassees = (p) => p.evaluate(() => Array.from(document.images)
  .filter((i) => i.offsetParent !== null && i.complete && i.naturalWidth === 0)
  .map((i) => (i.getAttribute("src") || "").slice(0, 60)));

async function testerPage(browser, page) {
  console.log("\n" + page);

  // 1. Accueil et chaque écran du menu
  let { ctx, p, erreurs } = await ouvrir(browser, page);
  verifie(await visible(p, "overlayStart"), page + " : l'accueil s'affiche");
  verifie((await p.locator("#btnTestLevels").count()) === 0 || !(await visible(p, "btnTestLevels")),
    page + " : le bouton de test « +5 niveaux » est caché");
  for (const [bouton, ecran, retour] of ECRANS) {
    await p.click("#" + bouton);
    await p.waitForTimeout(350);
    verifie(await visible(p, ecran), page + " : l'écran " + ecran + " s'ouvre");
    const cassees = await imagesCassees(p);
    verifie(cassees.length === 0, page + " : " + ecran + " sans image cassée" + (cassees.length ? " (" + cassees.join(", ") + ")" : ""));
    if (ecran === "overlayStory") {
      verifie((await p.locator("#overlayStory img.boss-mystery").count()) === 3,
        page + " : partie neuve, les 3 boss sont en silhouette mystère");
    }
    await p.click("#" + retour);
    await p.waitForTimeout(250);
  }

  // 2. Une vraie partie : chapitre 1, pause, retour au menu
  await p.click("#btnStart");
  await p.waitForTimeout(300);
  await p.click('#overlayStory [data-story="1"]');
  await p.waitForTimeout(3000);
  verifie(await p.locator("#btnPause").isEnabled(), page + " : la partie du chapitre 1 démarre");
  await p.click("#btnPause");
  await p.waitForTimeout(300);
  verifie(await visible(p, "overlayPause"), page + " : le menu de pause s'ouvre");
  await p.click("#btnPauseResume");
  await p.waitForTimeout(1500);
  verifie(!(await visible(p, "overlayPause")), page + " : la partie reprend");
  verifie(erreurs.length === 0, page + " : aucune erreur" + (erreurs.length ? " → " + erreurs.join(" | ") : ""));
  await ctx.close();

  // 3. Boss du chapitre 1 battu : il se dévoile, les autres restent cachés
  ({ ctx, p, erreurs } = await ouvrir(browser, page, { story: { unlocked: 2, done: false } }));
  await p.click("#btnStart");
  await p.waitForTimeout(500);
  verifie((await p.locator("#overlayStory img.boss-mystery").count()) === 2,
    page + " : boss 1 battu, il se dévoile (2 silhouettes restantes)");
  verifie((await imagesCassees(p)).length === 0, page + " : l'image du boss dévoilé s'affiche");
  verifie(erreurs.length === 0, page + " : aucune erreur" + (erreurs.length ? " → " + erreurs.join(" | ") : ""));
  await ctx.close();

  // 4. Anglais et espagnol
  for (const [langue, commencer] of [["en", "Commencer"], ["es", "Commencer"]]) {
    ({ ctx, p, erreurs } = await ouvrir(browser, page, { lang: langue }));
    const texte = (await p.textContent("#btnStart")).trim();
    verifie(texte && texte !== commencer, page + " : accueil en " + langue + " (« " + texte + " »)");
    verifie(erreurs.length === 0, page + " : aucune erreur en " + langue + (erreurs.length ? " → " + erreurs.join(" | ") : ""));
    await ctx.close();
  }
}

function versionTelephoneAJour() {
  console.log("\nVersion téléphone");
  const tmp = path.join(os.tmpdir(), "trappe-coeur-verif.html");
  execFileSync("python3", [path.join(RACINE, "outils", "fabriquer-tout-en-un.py"), tmp], { stdio: "ignore" });
  const ok = fs.readFileSync(tmp, "utf8") === fs.readFileSync(path.join(RACINE, "La-Trappe-coeur-tout-en-un.html"), "utf8");
  fs.unlinkSync(tmp);
  verifie(ok, "La-Trappe-coeur-tout-en-un.html est à jour" +
    (ok ? "" : " → lance : python3 outils/fabriquer-tout-en-un.py"));
}

(async () => {
  versionTelephoneAJour();
  const browser = await chromium.launch();
  try {
    for (const page of PAGES) await testerPage(browser, page);
  } finally {
    await browser.close();
  }
  console.log("\n" + (problemes.length
    ? "✗ " + problemes.length + " problème(s) sur " + verifs + " vérifications :\n  - " + problemes.join("\n  - ")
    : "✓ Tout va bien : " + verifs + " vérifications réussies."));
  process.exit(problemes.length ? 1 : 0);
})().catch((e) => { console.error("Le test a planté : " + e.message); process.exit(1); });
