// =====================================================================
// CONTRAT DE DONNÉES – structure de Firebase partagée avec le code ESP32
// Si l'ESP32 utilise d'autres noms, on ne modifie QUE ce fichier.
// =====================================================================

export const MACHINE_ID = "machine1";

// Textes affichés dans le bandeau de chaque page
export const MACHINE = {
  site: "Banc d'essai EILCO",
  titre: "Machine 1",
  description: "Maquette ESP32 : vibrations, température et humidité",
};

// Chemins dans la Realtime Database
export const CHEMINS = {
  live: `${MACHINE_ID}/live`, // dernière mesure (remplacée à chaque envoi)
  historique: `${MACHINE_ID}/history`, // toutes les mesures (ajoutées avec push)
  seuils: `${MACHINE_ID}/config/seuils`, // seuils d'alerte réglés depuis le site
};

// Noms des champs écrits par l'ESP32 dans live et dans chaque entrée de history
export const CHAMPS = {
  temperature: "temperature",
  humidite: "humidite",
  vibration: "vibration_rms", // valeur efficace (RMS) des vibrations
  scoreZ: "score_z", // score d'anomalie calculé par l'ESP32
  statut: "statut", // état décidé par l'ESP32 ("normal", ...)
  horodatage: "ts", // secondes depuis 1970
};

// Valeurs possibles de "statut" envoyé par l'ESP32 → niveau (0 normal, 1 attention, 2 alerte)
export const STATUTS = {
  normal: 0,
  apprentissage: 0, // l'ESP32 apprend l'état normal (1re minute après le démarrage)
  attention: 1,
  mpu_absent: 1, // capteur de vibration non détecté
  avertissement: 1,
  alerte: 2,
  anomalie: 2,
  defaut: 2,
  "défaut": 2,
};

// Mesures affichées sur le site
export const MESURES = [
  { cle: "vibration", label: "Vibration efficace (RMS)", court: "Vibration", unite: "m/s²", decimales: 3 },
  { cle: "scoreZ", label: "Score d'anomalie", court: "Anomalie", unite: "", decimales: 2, absolu: true },
  { cle: "temperature", label: "Température", court: "Température", unite: "°C", decimales: 1 },
  { cle: "humidite", label: "Humidité", court: "Humidité", unite: "%", decimales: 0 },
];

// Seuils par défaut (modifiables depuis la page Réglages)
export const SEUILS_DEFAUT = {
  temperature: { attention: 40, alerte: 60 },
  humidite: { attention: 70, alerte: 85 },
  vibration: { attention: 2.8, alerte: 7.1 },
  scoreZ: { attention: 2, alerte: 3 }, // comparé en valeur absolue : |z| ≥ 3 = anomalie
};

// Nombre de mesures de l'historique chargées par le site
export const NOMBRE_POINTS_HISTORIQUE = 300;
