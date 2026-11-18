import { MESURES, STATUTS } from "./schema";

// Les 3 niveaux d'état de la machine (classes Tailwind écrites en entier)
export const NIVEAUX = [
  { niveau: 0, nom: "Normal", titre: "Fonctionnement normal", detail: "Aucune anomalie détectée",
    fond: "bg-emerald-600", pastille: "bg-emerald-500", texte: "text-emerald-700", doux: "bg-emerald-50", bord: "border-emerald-200" },
  { niveau: 1, nom: "Attention", titre: "Attention", detail: "Valeurs en hausse, surveiller la machine",
    fond: "bg-amber-500", pastille: "bg-amber-500", texte: "text-amber-700", doux: "bg-amber-50", bord: "border-amber-200" },
  { niveau: 2, nom: "Alerte", titre: "Alerte : défaut probable", detail: "Intervention recommandée",
    fond: "bg-red-600", pastille: "bg-red-500", texte: "text-red-700", doux: "bg-red-50", bord: "border-red-200" },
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
  if (nEsp > 0) causes.push({ cle: "statut", label: `Statut ESP32 « ${mesure.statut} »`, niveau: nEsp, valeur: null });
  const niveau = Math.max(0, nEsp ?? 0, ...details.map((d) => d.niveau));
  return { niveau, details, causes, statut: mesure?.statut ?? null };
}
