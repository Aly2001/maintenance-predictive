"use client";

import Link from "next/link";
import { useMachine } from "@/components/MachineProvider";
import { EnTete, BandeauEtat, CarteMesure, Carte } from "@/components/ui";
import Courbe from "@/components/Courbe";
import { evaluer } from "@/lib/etat";
import { MACHINE_NOM, MESURES } from "@/lib/schema";
import { formatHeure } from "@/lib/donnees";

export default function Accueil() {
  const { actuel, historique, seuils, recu } = useMachine();
  const etat = evaluer(actuel, seuils);
  const recents = historique.slice(-40);
  const mesure = (cle) => MESURES.find((m) => m.cle === cle);

  return (
    <>
      <EnTete titre="Tableau de bord" sousTitre={MACHINE_NOM} />

      <div className="space-y-4">
        <BandeauEtat niveau={etat.niveau} causes={etat.causes} enAttente={!actuel} />

        <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
          {etat.details.map((d) => <CarteMesure key={d.cle} mesure={d} />)}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Carte titre="Vibration (dernières mesures)">
            <Courbe historique={recents} mesure={mesure("vibration")} seuil={seuils.vibration} />
          </Carte>
          <Carte titre="Température (dernières mesures)">
            <Courbe historique={recents} mesure={mesure("temperature")} seuil={seuils.temperature} />
          </Carte>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Dernière mesure : {formatHeure(actuel?.date ?? recu)}
            {etat.statut && <> · Statut ESP32 : <strong className="text-slate-700">{etat.statut}</strong></>}
          </span>
          <Link href="/historique" className="font-medium text-slate-700 underline">Voir tout l&apos;historique</Link>
        </div>
      </div>
    </>
  );
}
