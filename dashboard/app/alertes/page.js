"use client";

import { useMachine } from "@/components/MachineProvider";
import { Plaque, Contenu, Titre, Vide } from "@/components/ui";
import { NIVEAUX, evaluer } from "@/lib/etat";
import { formatValeur, formatDateHeure } from "@/lib/donnees";

export default function Alertes() {
  const { historique, seuils } = useMachine();

  // Chaque relevé qui dépasse un seuil (ou que l'ESP32 signale) devient une ligne du journal
  const evenements = historique
    .map((mesure, i) => ({ mesure, index: i, ...evaluer(mesure, seuils) }))
    .filter((e) => e.niveau > 0)
    .reverse();
  const comptes = [
    { niveau: NIVEAUX[2], nombre: evenements.filter((e) => e.niveau === 2).length, libelle: "relevés en alerte" },
    { niveau: NIVEAUX[1], nombre: evenements.filter((e) => e.niveau === 1).length, libelle: "relevés à surveiller" },
  ];

  return (
    <>
      <Plaque titre="Alertes" description={`Analyse des ${historique.length} derniers relevés`} />

      <Contenu className="space-y-7">
        <dl className="grid grid-cols-2 divide-x divide-trait border-y border-trait">
          {comptes.map((c) => (
            <div key={c.libelle} className="px-4 py-4 first:pl-0">
              <dd className={`font-display text-[46px] font-medium leading-none tabular-nums ${c.nombre > 0 ? c.niveau.texte : "text-gris"}`}>{c.nombre}</dd>
              <dt className="mt-1 text-sm text-gris">{c.libelle}</dt>
            </div>
          ))}
        </dl>

        <section>
          <Titre>Journal des dépassements</Titre>
          {evenements.length === 0 ? (
            <Vide>Aucun dépassement sur les {historique.length} derniers relevés.</Vide>
          ) : (
            <ol className="border-t border-encre bg-panneau">
              {evenements.map((e) => {
                const n = NIVEAUX[e.niveau];
                return (
                  <li key={e.mesure.id ?? e.index} className="grid grid-cols-[auto_1fr] gap-x-4 border-b border-trait px-3 py-3">
                    <time className="pt-0.5 text-sm tabular-nums text-gris">
                      {e.mesure.date ? formatDateHeure(e.mesure.date) : `n° ${e.index + 1}`}
                    </time>
                    <div>
                      <p className={`flex items-center gap-2 font-display text-lg font-semibold leading-tight ${n.texte}`}>
                        <span className={`h-2.5 w-2.5 ${n.zone}`} />{n.titre}
                      </p>
                      <p className="mt-0.5 text-[15px] text-[#3c4855]">
                        {e.causes.map((c) => (c.valeur === null ? c.label : `${c.label} ${formatValeur(c.valeur, c.decimales)}${c.unite ? ` ${c.unite}` : ""}`)).join(", ")}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
          <p className="mt-3 max-w-[65ch] text-sm text-gris">
            Un relevé entre dans le journal quand il dépasse un seuil de la page Réglages, ou quand l&apos;ESP32 lui donne un statut autre que « normal ».
          </p>
        </section>
      </Contenu>
    </>
  );
}
