import { MESURES, STATUTS } from "./schema";

// Les 3 niveaux d'état de la machine (classes Tailwind écrites en entier)
export const NIVEAUX = [
  { niveau: 0, nom: "Normal", titre: "Fonctionnement normal", texte: "text-ok", zone: "bg-ok-zone" },
  { niveau: 1, nom: "Attention", titre: "À surveiller", texte: "text-att", zone: "bg-att-zone" },
  { niveau: 2, nom: "Alerte", titre: "Défaut probable", texte: "text-alerte", zone: "bg-alerte-zone" },
];

export function niveauMesure(valeur, seuil, absolu = false) {
  if (typeof valeur !== "number" || !seuil) return 0;
  if (absolu) valeur = Math.abs(valeur);
  if (valeur >= seuil.alerte) return 2;
  if (valeur >= seuil.attention) return 1;
  return 0;
}

// Niveau donné par le "statut" de l'ESP32 (null si absent ou inconnu)
export function niveauStatut(statut) {
  return statut && statut in STATUTS ? STATUTS[statut] : null;
}

// Évalue une mesure complète : seuils du site + statut envoyé par l'ESP32 (on garde le plus grave)
export function evaluer(mesure, seuils) {
  const details = MESURES.map((m) => ({
    ...m,
    valeur: mesure?.[m.cle] ?? null,
    niveau: niveauMesure(mesure?.[m.cle], seuils?.[m.cle], m.absolu),
  }));
  const causes = details.filter((d) => d.niveau > 0);
  const nEsp = niveauStatut(mesure?.statut);
  if (nEsp > 0) causes.push({ cle: "statut", label: `statut ESP32 « ${mesure.statut} »`, niveau: nEsp, valeur: null });
  const niveau = Math.max(0, nEsp ?? 0, ...details.map((d) => d.niveau));
  return { niveau, details, causes, statut: mesure?.statut ?? null };
}
