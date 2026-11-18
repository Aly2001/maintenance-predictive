"use client";

import { useState } from "react";
import { useMachine } from "@/components/MachineProvider";
import { EnTete, Carte, Vide } from "@/components/ui";
import Courbe from "@/components/Courbe";
import { MESURES } from "@/lib/schema";
import { NIVEAUX, niveauMesure } from "@/lib/etat";
import { formatValeur, formatDateHeure } from "@/lib/donnees";

export default function Historique() {
  const { historique, seuils } = useMachine();
  const [cle, setCle] = useState("vibration");
  const mesure = MESURES.find((m) => m.cle === cle);

  const valeurs = historique.map((m) => m[cle]).filter((v) => typeof v === "number");
  const stats = valeurs.length
    ? { min: Math.min(...valeurs), max: Math.max(...valeurs), moy: valeurs.reduce((a, b) => a + b, 0) / valeurs.length }
    : null;
  const dernieres = [...historique].reverse().slice(0, 20);

  return (
    <>
      <EnTete titre="Historique" sousTitre={`${historique.length} mesures chargées`} />

      <div className="space-y-4">
        <div className="flex gap-2 overflow-x-auto">
          {MESURES.map((m) => (
            <button key={m.cle} onClick={() => setCle(m.cle)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${cle === m.cle ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
              {m.label}
            </button>
          ))}
        </div>

        <Carte titre={`${mesure.label} (${mesure.unite})`}>
          <Courbe historique={historique} mesure={mesure} seuil={seuils[cle]} hauteur="h-64 md:h-80" />
          <p className="mt-2 text-xs text-slate-500">Lignes pointillées : seuil d&apos;attention (orange) et d&apos;alerte (rouge).</p>
        </Carte>

        {stats && (
          <div className="grid grid-cols-3 gap-3">
            {[["Minimum", stats.min], ["Moyenne", stats.moy], ["Maximum", stats.max]].map(([nom, v]) => (
              <div key={nom} className="rounded-2xl bg-white p-3 text-center shadow-sm ring-1 ring-slate-200/60">
                <p className="text-xs text-slate-500">{nom}</p>
                <p className="mt-1 text-lg font-bold">{formatValeur(v, mesure.decimales)}<span className="ml-1 text-xs font-normal text-slate-500">{mesure.unite}</span></p>
              </div>
            ))}
          </div>
        )}

        <Carte titre="20 dernières mesures">
          {dernieres.length === 0 ? (
            <Vide>Aucune mesure dans l&apos;historique pour l&apos;instant.</Vide>
          ) : (
            <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                    <th className="py-2 pr-3 font-medium">Date</th>
                    {MESURES.map((m) => <th key={m.cle} className="py-2 pr-3 text-right font-medium">{m.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {dernieres.map((ligne, i) => (
                    <tr key={ligne.id ?? i} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 pr-3 text-slate-500">{ligne.date ? formatDateHeure(ligne.date) : `#${historique.length - i}`}</td>
                      {MESURES.map((m) => {
                        const n = niveauMesure(ligne[m.cle], seuils[m.cle], m.absolu);
                        return (
                          <td key={m.cle} className={`py-2 pr-3 text-right font-medium ${n > 0 ? NIVEAUX[n].texte : "text-slate-800"}`}>
                            {formatValeur(ligne[m.cle], m.decimales)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Carte>
      </div>
    </>
  );
}
