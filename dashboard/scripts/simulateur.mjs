// Simulateur d'ESP32 : envoie de fausses mesures dans Firebase pour tester le site sans matériel.
// Lancement :  npm run simulate            (mesures normales, avec un défaut de temps en temps)
//              npm run simulate -- --defaut (défaut permanent, pour tester les alertes)
// Arrêt : Ctrl + C
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, push } from "firebase/database";
import { getAuth, signInAnonymously } from "firebase/auth";

// Mêmes chemins que lib/schema.js
const LIVE = "machine1/live";
const HISTORIQUE = "machine1/history";
const INTERVALLE_MS = 3000;

const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
});
const db = getDatabase(app);

if (!process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL) {
  console.error("Configuration introuvable : lancez la commande depuis le dossier dashboard (fichier .env.local).");
  process.exit(1);
}

try { await signInAnonymously(getAuth(app)); } catch { /* connexion anonyme non activée : pas grave en mode test */ }
// ---------- Telegram ----------
const TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

async function envoyerTelegram(texte) {
  if (!TOKEN || !CHAT_ID) {
    console.warn("TELEGRAM_TOKEN ou TELEGRAM_CHAT_ID absent de .env.local : message non envoyé.");
    return;
  }
  const reponse = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: CHAT_ID, text: texte }),
  });
  const resultat = await reponse.json();
  console.log(resultat.ok ? "📨 Message Telegram envoyé" : `⚠ Telegram a refusé : ${resultat.description}`);
}



const defautForce = process.argv.includes("--defaut");
const bruit = (amplitude) => (Math.random() - 0.5) * 2 * amplitude;
const arrondi = (v, d) => Number(v.toFixed(d));
let compteur = 0;
let dernierStatut = null; // statut de la mesure précédente

const MESSAGES = {
  normal: "🟢 Machine 1 : retour à la normale",
  avertissement: "🟠 Machine 1 : vibration à surveiller",
  alerte: "🔴 Machine 1 : ALERTE vibration",
};

async function envoyer() {
  compteur++;
  // Un défaut apparaît pendant 5 mesures toutes les 20 mesures (ou en permanence avec --defaut)
  const defaut = defautForce || compteur % 20 >= 15;
  const vibration = arrondi((defaut ? 0.45 : 0.09) + bruit(defaut ? 0.08 : 0.02), 3);
  const scoreZ = arrondi((vibration - 0.09) / 0.02, 2);
  // Mêmes noms de champs que le code ESP32 (voir docs/contrat-donnees.md)
  const mesure = {
    temperature: arrondi((defaut ? 48 : 25) + bruit(1.5), 1),
    humidite: arrondi(47 + bruit(3), 1),
    vibration_rms: vibration,
    score_z: scoreZ,
    statut: compteur <= 5 ? "apprentissage" : scoreZ >= 3 ? "alerte" : scoreZ >= 2 ? "avertissement" : "normal",
    ts: Math.floor(Date.now() / 1000),
  };
  await set(ref(db, LIVE), mesure);
  await push(ref(db, HISTORIQUE), mesure);
    // Message Telegram seulement quand le statut change
  const changement = mesure.statut !== dernierStatut;
  const debutNormal = mesure.statut === "normal" && (dernierStatut === null || dernierStatut === "apprentissage");
  if (changement && mesure.statut !== "apprentissage" && !debutNormal) {
    const heure = new Date().toLocaleTimeString("fr-FR");
        await push(ref(db, "machine1/alertes"), {
      ts: mesure.ts,
      niveau: mesure.statut,
      precedent: dernierStatut,
      score_z: mesure.score_z,
      vibration_rms: mesure.vibration_rms,
      temperature: mesure.temperature,
      acquittee: false,
    });
    await envoyerTelegram(`${MESSAGES[mesure.statut]}\nScore z = ${mesure.score_z}, vibration ${mesure.vibration_rms} m/s²\n${heure}`);
  }
  dernierStatut = mesure.statut;
  console.log(`${mesure.statut.padEnd(8)} T=${mesure.temperature}°C  H=${mesure.humidite}%  Vrms=${mesure.vibration_rms}  z=${mesure.score_z}`);
}

console.log(`Simulateur lancé : une mesure toutes les ${INTERVALLE_MS / 1000} s (Ctrl + C pour arrêter)`);
await envoyer();
setInterval(() => envoyer().catch((e) => console.error("Erreur :", e.message)), INTERVALLE_MS);
