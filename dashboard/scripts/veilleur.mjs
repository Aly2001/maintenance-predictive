// Veilleur : écoute les mesures envoyées par l'ESP32 dans Firebase
// et repère chaque changement de statut.
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, push } from "firebase/database";
import { getAuth, signInAnonymously } from "firebase/auth";

const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
});
const db = getDatabase(app);
try { await signInAnonymously(getAuth(app)); } catch { /* pas grave en mode test */ }

let dernierStatut = null; // statut de la mesure précédente
// ---------- Telegram ----------
const TOKEN = process.env.TELEGRAM_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

async function envoyerTelegram(texte) {
  if (!TOKEN || !CHAT_ID) {
    console.warn("TELEGRAM_TOKEN ou TELEGRAM_CHAT_ID absent de .env.local : message non envoyé.");
    return;
  }
  for (let essai = 1; essai <= 3; essai++) {
    try {
      const reponse = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT_ID, text: texte }),
      });
      const resultat = await reponse.json();
      if (resultat.ok) {
        console.log(`   📨 Message Telegram envoyé${essai > 1 ? ` (essai ${essai})` : ""}`);
        return;
      }
      console.log(`   ⚠ Telegram a refusé : ${resultat.description}`);
      return; // refus de Telegram (token faux…) : inutile de réessayer
    } catch (e) {
      console.log(`   ⚠ Essai ${essai}/3 échoué : ${e.message}`);
      await new Promise((attendre) => setTimeout(attendre, 2000)); // pause de 2 s
    }
  }
  console.log("   ❌ Message non envoyé après 3 essais");
}

const MESSAGES = {
  normal: "🟢 Machine 1 : retour à la normale",
  avertissement: "🟠 Machine 1 : vibration à surveiller",
  alerte: "🔴 Machine 1 : ALERTE vibration",
  mpu_absent: "🟠 Machine 1 : capteur de vibration non détecté",
};
// ---------- Message détaillé (version B) ----------
const SITE_URL = process.env.SITE_URL;
const normales = [];     // dernières vibrations mesurées en fonctionnement normal
let debutAlerte = null;  // heure de début de l'alerte en cours

const virgule = (v, d) => (typeof v === "number" ? v.toFixed(d).replace(".", ",") : "—");
const hm = (ts) => new Date(ts * 1000).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
const dateHeure = (ts) => {
  const d = ts ? new Date(ts * 1000) : new Date();
  return `Le ${d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" })} à ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
};

function construireMessage(mesure, precedent) {
  const moyenne = normales.length ? normales.reduce((a, b) => a + b, 0) / normales.length : null;
  const habituelle = moyenne !== null ? ` (normale ≈ ${virgule(moyenne, 2)})` : "";
  const lien = SITE_URL ? `\nSuivi en direct : ${SITE_URL}` : "";
  const quand = dateHeure(mesure.ts);

  if (mesure.statut === "alerte") {
    debutAlerte = mesure.ts ?? Math.floor(Date.now() / 1000);
    return `🔴 ALERTE – Machine 1 (banc d'essai EILCO)\nVibration anormale : ${virgule(mesure.vibration_rms, 3)} m/s²${habituelle}\nDéfaut probable : balourd ou desserrage\n👉 Arrêter la machine et vérifier les pales et les fixations.${lien}\n${quand}`;
  }
  if (mesure.statut === "avertissement") {
    return `🟠 À SURVEILLER – Machine 1 (banc d'essai EILCO)\nVibration en hausse : ${virgule(mesure.vibration_rms, 3)} m/s²${habituelle}\n👉 Surveiller la machine et prévoir une vérification.${lien}\n${quand}`;
  }
  if (mesure.statut === "mpu_absent") {
    return `🟠 CAPTEUR ABSENT – Machine 1 (banc d'essai EILCO)\nLe capteur de vibration ne répond plus.\n👉 Vérifier le branchement du MPU-6050.${lien}\n${quand}`;
  }

  // Retour à la normale
  let resume = "Les vibrations sont revenues à leur niveau habituel.";
  if (debutAlerte && mesure.ts) {
    const s = mesure.ts - debutAlerte;
    const duree = s < 60 ? `${s} s` : `${Math.round(s / 60)} min`;
    resume = `Alerte de ${hm(debutAlerte)} terminée, durée ${duree}.`;
  }
  debutAlerte = null;
  return `🟢 RETOUR À LA NORMALE – Machine 1\n${resume}${lien}\n${quand}`;
}

console.log("Veilleur lancé : j'écoute machine1/live (Ctrl + C pour arrêter)");

// onValue : Firebase appelle cette fonction à CHAQUE nouvelle mesure écrite par l'ESP32
onValue(ref(db, "machine1/live"), (snap) => {
  const mesure = snap.val();
  if (!mesure) return;

  const heure = new Date().toLocaleTimeString("fr-FR");
  console.log(`${heure}  statut=${mesure.statut}  z=${mesure.score_z}  vibration=${mesure.vibration_rms}`);
    if (mesure.statut === "normal" && typeof mesure.vibration_rms === "number") {
    normales.push(mesure.vibration_rms);
    if (normales.length > 20) normales.shift(); // on garde seulement les 20 dernières
  }

    if (mesure.statut !== dernierStatut) {
    console.log(`   >>> changement de statut : ${dernierStatut} → ${mesure.statut}`);

    const lancement = dernierStatut === null; // le veilleur vient de démarrer
    const finApprentissage = mesure.statut === "normal" && dernierStatut === "apprentissage";

    if (!lancement && !finApprentissage && MESSAGES[mesure.statut]) {
              push(ref(db, "machine1/alertes"), {
        ts: mesure.ts ?? Math.floor(Date.now() / 1000),
        niveau: mesure.statut,
        precedent: dernierStatut,
        score_z: mesure.score_z,
        vibration_rms: mesure.vibration_rms,
        temperature: mesure.temperature,
        acquittee: false,
        source: "veilleur",
      }).catch((e) => console.log(`   ⚠ Alerte non enregistrée : ${e.message}`));
      envoyerTelegram(construireMessage(mesure, dernierStatut));}
    dernierStatut = mesure.statut;
  }
});