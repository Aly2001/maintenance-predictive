"use client";

import { useMachine } from "@/components/MachineProvider";
import { EnTete, Carte, Vide } from "@/components/ui";
import { NIVEAUX, evaluer } from "@/lib/etat";
import { formatValeur, formatDateHeure } from "@/lib/donnees";

export default function Alertes() {
  const { historique, seuils } = useMachine();

  // Chaque mesure de l'historique qui dépasse un seuil devient un événement
  const evenements = historique
    .map((mesure, i) => ({ mesure, index: i, ...evaluer(mesure, seuils) }))
    .filter((e) => e.niveau > 0)
    .reverse();
  const nbAlertes = evenements.filter((e) => e.niveau === 2).length;
  const nbAttention = evenements.filter((e) => e.niveau === 1).length;

  return (
    <>
      <EnTete titre="Alertes" sousTitre={`Analyse des ${historique.length} dernières mesures`} />

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-red-50 p-4 ring-1 ring-red-200">
            <p className="text-sm text-red-700">Alertes</p>
            <p className="mt-1 text-3xl font-bold text-red-700">{nbAlertes}</p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
            <p className="text-sm text-amber-700">Attention</p>
            <p className="mt-1 text-3xl font-bold text-amber-700">{nbAttention}</p>
          </div>
        </div>

        <Carte titre="Événements">
          {evenements.length === 0 ? (
            <Vide>Aucun dépassement de seuil sur les dernières mesures. 👍</Vide>
          ) : (
            <ul className="space-y-2">
              {evenements.map((e) => {
                const n = NIVEAUX[e.niveau];
                return (
                  <li key={e.mesure.id ?? e.index} className={`rounded-xl border p-3 ${n.doux} ${n.bord}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm font-semibold ${n.texte}`}>{n.nom}</span>
                      <span className="text-xs text-slate-500">{e.mesure.date ? formatDateHeure(e.mesure.date) : `Mesure #${e.index + 1}`}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700">
                      {e.causes.map((c) => (c.valeur === null ? c.label : `${c.label} : ${formatValeur(c.valeur, c.decimales)} ${c.unite}`)).join(" · ")}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Carte>

        <p className="text-xs text-slate-500">
          Pour l&apos;instant, les alertes sont déclenchées par des seuils (page Réglages). Elles seront ensuite complétées par la détection de défauts par analyse vibratoire.
        </p>
      </div>
    </>
  );
}
