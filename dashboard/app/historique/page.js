"use client";

import { useState } from "react";
import { useMachine } from "@/components/MachineProvider";
import { Plaque, Contenu, Titre, Vide } from "@/components/ui";
import Oscilloscope from "@/components/Oscilloscope";
import { MESURES } from "@/lib/schema";
import { NIVEAUX, niveauMesure } from "@/lib/etat";
import { formatValeur, formatDateHeure } from "@/lib/donnees";

export default function Historique() {
  const { historique, seuils } = useMachine();
  const [cle, setCle] = useState("vibration");
  const mesure = MESURES.find((m) => m.cle === cle);

  const valeurs = historique.map((m) => m[cle]).filter((v) => typeof v === "number");
  const stats = valeurs.length
    ? [["Minimum", Math.min(...valeurs)], ["Moyenne", valeurs.reduce((a, b) => a + b, 0) / valeurs.length], ["Maximum", Math.max(...valeurs)]]
    : null;
  const derniers = [...historique].reverse().slice(0, 20);
  const periode = historique[0]?.date && historique.at(-1)?.date
    ? `du ${formatDateHeure(historique[0].date)} au ${formatDateHeure(historique.at(-1).date)}`
    : "";

  return (
    <>
      <Plaque titre="Historique" description={`${historique.length} relevés chargés ${periode}`} />

      <Contenu className="space-y-7">
        <div className="grid grid-cols-4 border border-encre" role="tablist" aria-label="Grandeur affichée">
          {MESURES.map((m) => (
            <button key={m.cle} role="tab" aria-selected={cle === m.cle} onClick={() => setCle(m.cle)}
              className={`border-l border-encre px-1 py-2.5 text-[13px] font-medium first:border-l-0 md:text-[15px] ${cle === m.cle ? "bg-encre text-white" : "bg-panneau text-encre"}`}>
              {m.court}
            </button>
          ))}
        </div>

        <section>
          <Titre>{mesure.label}{mesure.unite && <span className="font-sans text-base font-normal text-gris"> en {mesure.unite}</span>}</Titre>
          <Oscilloscope historique={historique} mesure={mesure} seuil={seuils[cle]} className="h-60 md:h-96" />
        </section>

        {stats && (
          <dl className="grid grid-cols-3 divide-x divide-trait border-y border-trait">
            {stats.map(([nom, v]) => (
              <div key={nom} className="px-3 py-3 first:pl-0">
                <dt className="text-sm text-gris">{nom}</dt>
                <dd className="font-display text-[26px] font-medium tabular-nums">{formatValeur(v, mesure.decimales)}</dd>
              </div>
            ))}
          </dl>
        )}

        <section>
          <Titre>Derniers relevés</Titre>
          {derniers.length === 0 ? (
            <Vide>Aucun relevé pour l&apos;instant. Ils s&apos;afficheront dès que l&apos;ESP32 enverra des mesures.</Vide>
          ) : (
            <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
              <table className="w-full min-w-[540px] bg-panneau text-[15px] tabular-nums">
                <thead>
                  <tr className="border-b border-encre text-left text-[13px] text-gris">
                    <th className="px-3 py-2.5 font-medium">Date</th>
                    {MESURES.map((m) => <th key={m.cle} className="px-3 py-2.5 text-right font-medium">{m.court}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {derniers.map((ligne, i) => (
                    <tr key={ligne.id ?? i} className="border-b border-trait last:border-0">
                      <td className="px-3 py-2.5 text-gris">{ligne.date ? formatDateHeure(ligne.date) : `n° ${historique.length - i}`}</td>
                      {MESURES.map((m) => {
                        const n = niveauMesure(ligne[m.cle], seuils[m.cle], m.absolu);
                        return (
                          <td key={m.cle} className={`px-3 py-2.5 text-right ${n > 0 ? `font-semibold ${NIVEAUX[n].texte}` : ""}`}>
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
        </section>
      </Contenu>
    </>
  );
}
