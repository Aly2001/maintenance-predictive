"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icone from "./Icone";
import { useMachine } from "./MachineProvider";
import { evaluer } from "@/lib/etat";

const LIENS = [
  { href: "/", label: "Accueil", icone: "accueil" },
  { href: "/historique", label: "Historique", icone: "courbe" },
  { href: "/alertes", label: "Alertes", icone: "cloche" },
  { href: "/parametres", label: "Réglages", icone: "reglages" },
  { href: "/projet", label: "Projet", icone: "info" },
];

export default function Nav() {
  const chemin = usePathname();
  const { actuel, seuils } = useMachine();
  const enAlerte = evaluer(actuel, seuils).niveau > 0;
  const estActif = (href) => (href === "/" ? chemin === "/" : chemin.startsWith(href));

  return (
    <>
      {/* Barre du haut (ordinateur) */}
      <header className="sticky top-0 z-20 hidden border-b border-slate-200 bg-white/90 backdrop-blur md:block">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="font-bold text-slate-900">Maintenance prédictive</Link>
          <nav className="flex gap-1">
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href}
                className={`relative rounded-lg px-3 py-2 text-sm font-medium ${estActif(l.href) ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                {l.label}
                {l.href === "/alertes" && enAlerte && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Barre d'onglets du bas (téléphone) */}
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="grid grid-cols-5">
          {LIENS.map((l) => (
            <Link key={l.href} href={l.href}
              className={`relative flex flex-col items-center gap-1 py-2 text-[11px] font-medium ${estActif(l.href) ? "text-slate-900" : "text-slate-400"}`}>
              <Icone nom={l.icone} className="h-6 w-6" />
              {l.label}
              {l.href === "/alertes" && enAlerte && <span className="absolute right-[30%] top-1.5 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
