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

console.log("Veilleur lancé : j'écoute machine1/live (Ctrl + C pour arrêter)");

// onValue : Firebase appelle cette fonction à CHAQUE nouvelle mesure écrite par l'ESP32
onValue(ref(db, "machine1/live"), (snap) => {
  const mesure = snap.val();
  if (!mesure) return;

  const heure = new Date().toLocaleTimeString("fr-FR");
  console.log(`${heure}  statut=${mesure.statut}  z=${mesure.score_z}  vibration=${mesure.vibration_rms}`);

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
      envoyerTelegram(`${MESSAGES[mesure.statut]}\nScore z = ${mesure.score_z}, vibration ${mesure.vibration_rms} m/s²\n${heure}`);
    }
    dernierStatut = mesure.statut;
  }
});