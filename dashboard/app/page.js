"use client";

import Link from "next/link";
import { useMachine } from "@/components/MachineProvider";
import { Plaque, Echelle, LigneMesure } from "@/components/ui";
import Oscilloscope from "@/components/Oscilloscope";
import { evaluer, NIVEAUX } from "@/lib/etat";
import { MACHINE } from "@/lib/schema";
import { formatValeur, depuis } from "@/lib/donnees";
import { useHorloge } from "@/lib/horloge";

export default function Machine() {
  const { actuel, historique, seuils, recu } = useMachine();
  const maintenant = useHorloge();
  const etat = evaluer(actuel, seuils);
  const niveau = NIVEAUX[etat.niveau];
  const vibration = etat.details.find((d) => d.cle === "vibration");
  const autres = etat.details.filter((d) => d.cle !== "vibration");
  const recents = historique.slice(-60);

  return (
    <>
      <Plaque titre={MACHINE.titre} description={MACHINE.description} />

      <div className="mx-auto grid max-w-6xl md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-10 md:px-8 md:py-8">
        <div>
          <section className="border-b border-trait bg-panneau px-5 pb-6 pt-5 md:border" aria-live="polite">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className={`font-display text-[22px] font-semibold ${actuel ? niveau.texte : "text-gris"}`}>
                {actuel ? niveau.titre : "En attente de relevés"}
              </h2>
              <span className="shrink-0 text-sm text-gris">{depuis(actuel?.date ?? recu, maintenant)}</span>
            </div>
            {etat.causes.length > 0 && (
              <p className="mt-1 text-[15px]">Cause : {etat.causes.map((c) => c.label.charAt(0).toLowerCase() + c.label.slice(1)).join(", ")}</p>
            )}

            <p className="mt-3 font-display text-[76px] font-medium leading-[0.95] tracking-tight tabular-nums md:text-[88px]">
              {formatValeur(vibration.valeur, vibration.decimales)}
              <span className="ml-1.5 font-sans text-lg font-medium tracking-normal text-gris">{vibration.unite}</span>
            </p>
            <p className="mt-1 text-[15px] text-gris">{vibration.label}</p>
            <Echelle valeur={vibration.valeur} seuil={seuils.vibration} />
          </section>

          <dl className="px-5 pt-1 md:px-0">
            {autres.map((m) => <LigneMesure key={m.cle} mesure={m} seuil={seuils[m.cle]} />)}
          </dl>
        </div>

        <section className="px-5 pb-6 pt-6 md:px-0 md:pt-0">
          <div className="mb-2 flex items-baseline justify-between gap-3 text-[15px] text-[#3c4855]">
            <span>Vibration, {recents.length} derniers relevés</span>
            <Link href="/historique" className="font-medium text-encre underline underline-offset-4">Historique</Link>
          </div>
          <Oscilloscope historique={recents} mesure={vibration} seuil={seuils.vibration} className="h-44 md:h-80" />
          {etat.statut && (
            <p className="mt-4 text-[15px] text-gris">
              Statut calculé par l&apos;ESP32 : <span className="font-medium text-encre">{etat.statut}</span>
            </p>
          )}
        </section>
      </div>
    </>
  );
}
