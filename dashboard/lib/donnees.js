import { CHAMPS, SEUILS_DEFAUT } from "./schema";

// Convertit une valeur Firebase en nombre (ou null si absente / invalide)
export function versNombre(v) {
  const n = typeof v === "string" ? parseFloat(v) : v;
  return Number.isFinite(n) ? n : null;
}

// Horodatage : millisecondes ou secondes depuis 1970. Sinon (ex. millis() de l'ESP32) → null
export function versDate(ts) {
  const n = versNombre(ts);
  if (n === null) return null;
  if (n > 1e12) return new Date(n);
  if (n > 1e9) return new Date(n * 1000);
  return null;
}

// Transforme une mesure brute de Firebase en objet propre pour le site
export function normaliser(brut, id = null) {
  if (!brut || typeof brut !== "object") return null;
  return {
    id,
    date: versDate(brut[CHAMPS.horodatage]),
    temperature: versNombre(brut[CHAMPS.temperature]),
    humidite: versNombre(brut[CHAMPS.humidite]),
    vibration: versNombre(brut[CHAMPS.vibration]),
    scoreZ: versNombre(brut[CHAMPS.scoreZ]),
    statut: typeof brut[CHAMPS.statut] === "string" ? brut[CHAMPS.statut].trim().toLowerCase() : null,
  };
}

// Complète les seuils lus dans Firebase avec les valeurs par défaut
export function fusionnerSeuils(lus) {
  const resultat = {};
  for (const [cle, defaut] of Object.entries(SEUILS_DEFAUT)) {
    resultat[cle] = {
      attention: versNombre(lus?.[cle]?.attention) ?? defaut.attention,
      alerte: versNombre(lus?.[cle]?.alerte) ?? defaut.alerte,
    };
  }
  return resultat;
}

export function formatValeur(valeur, decimales) {
  return typeof valeur === "number" ? valeur.toFixed(decimales).replace(".", ",") : "—";
}

export function formatHeure(date) {
  return date ? date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—";
}

export function formatDateHeure(date) {
  return date
    ? date.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "—";
}

// Étiquette d'un point de l'historique : heure si connue, sinon numéro de mesure
export function etiquette(mesure, index) {
  return mesure?.date ? formatHeure(mesure.date) : `#${index + 1}`;
}

// "il y a 12 s", "il y a 3 min"… (vide tant que l'horloge n'a pas démarré)
export function depuis(date, maintenant) {
  if (!date || !maintenant) return "";
  const s = Math.max(0, Math.round((maintenant - date) / 1000));
  if (s < 60) return `il y a ${s} s`;
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  return `à ${formatHeure(date)}`;
}

// Seuil sans zéros inutiles : 2,8 · 0,07 · 3
export function formatSeuil(x) {
  return typeof x === "number" ? String(Number(x.toFixed(3))).replace(".", ",") : "—";
}
