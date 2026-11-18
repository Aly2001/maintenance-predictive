"use client";

import { useMachine } from "./MachineProvider";
import { NIVEAUX } from "@/lib/etat";
import { formatValeur } from "@/lib/donnees";

export function EnTete({ titre, sousTitre }) {
  const { connecte } = useMachine();
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">{titre}</h1>
        {sousTitre && <p className="mt-1 text-sm text-slate-500">{sousTitre}</p>}
      </div>
      <span className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${connecte ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
        <span className={`h-2 w-2 rounded-full ${connecte ? "bg-emerald-500" : "bg-slate-400"}`} />
        {connecte ? "En ligne" : "Hors ligne"}
      </span>
    </div>
  );
}

export function Carte({ titre, children, className = "" }) {
  return (
    <section className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/60 md:p-5 ${className}`}>
      {titre && <h2 className="mb-3 font-semibold text-slate-900">{titre}</h2>}
      {children}
    </section>
  );
}

export function BandeauEtat({ niveau, causes, enAttente }) {
  if (enAttente) {
    return (
      <div className="rounded-2xl bg-slate-500 p-5 text-white">
        <p className="text-lg font-bold md:text-xl">En attente de données</p>
        <p className="text-sm opacity-90">Aucune mesure reçue pour l&apos;instant</p>
      </div>
    );
  }
  const n = NIVEAUX[niveau];
  return (
    <div className={`rounded-2xl p-5 text-white ${n.fond}`}>
      <p className="text-lg font-bold md:text-xl">{n.titre}</p>
      <p className="text-sm opacity-90">
        {causes?.length ? `${n.detail} – ${causes.map((c) => c.label).join(", ")}` : n.detail}
      </p>
    </div>
  );
}

export function CarteMesure({ mesure }) {
  const n = NIVEAUX[mesure.niveau];
  return (
    <div className={`rounded-2xl border bg-white p-3 shadow-sm sm:p-4 ${mesure.valeur === null ? "border-slate-200" : n.bord}`}>
      <div className="flex items-center justify-between gap-1">
        <p className="truncate text-xs text-slate-500 sm:text-sm">{mesure.label}</p>
        {mesure.valeur !== null && <span className={`h-2.5 w-2.5 rounded-full ${n.pastille}`} title={n.nom} />}
      </div>
      <p className="mt-2 text-xl font-bold text-slate-900 sm:text-3xl">
        {formatValeur(mesure.valeur, mesure.decimales)}
        <span className="ml-1 text-xs font-normal text-slate-500 sm:text-base">{mesure.unite}</span>
      </p>
    </div>
  );
}

export function Vide({ children }) {
  return <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">{children}</p>;
}
