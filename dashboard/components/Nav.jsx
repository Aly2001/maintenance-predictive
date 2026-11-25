"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMachine } from "./MachineProvider";
import { evaluer } from "@/lib/etat";

const LIENS = [
  { href: "/", label: "Machine" },
  { href: "/historique", label: "Historique" },
  { href: "/alertes", label: "Alertes" },
  { href: "/parametres", label: "Réglages" },
  { href: "/projet", label: "Projet" },
];

export default function Nav() {
  const chemin = usePathname();
  const { actuel, seuils } = useMachine();
  const enAlerte = evaluer(actuel, seuils).niveau > 0;
  const estActif = (href) => (href === "/" ? chemin === "/" : chemin.startsWith(href));
  const point = <span className="ml-1 inline-block h-2 w-2 -translate-y-1.5 rounded-full bg-alerte-zone" aria-label="anomalie en cours" />;

  return (
    <>
      {/* Ordinateur : barre du haut, dans le prolongement du bandeau */}
      <header className="sticky top-0 z-20 hidden border-b border-white/10 bg-encre md:block">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-8">
          <Link href="/" className="font-display text-xl font-semibold text-white">Maintenance prédictive</Link>
          <nav className="flex h-full gap-7">
            {LIENS.map((l) => (
              <Link key={l.href} href={l.href} aria-current={estActif(l.href) ? "page" : undefined}
                className={`flex items-center border-b-[3px] pt-[3px] text-[15px] font-medium ${estActif(l.href) ? "border-securite text-white" : "border-transparent text-gris-clair hover:text-white"}`}>
                {l.label}
                {l.href === "/alertes" && enAlerte && point}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Téléphone : onglets en bas de l'écran */}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-trait bg-panneau pb-[env(safe-area-inset-bottom)] md:hidden">
        {LIENS.map((l) => (
          <Link key={l.href} href={l.href} aria-current={estActif(l.href) ? "page" : undefined}
            className={`relative py-4 text-center text-[13px] ${estActif(l.href) ? "font-semibold text-encre" : "font-medium text-[#7a8591]"}`}>
            {estActif(l.href) && <span className="absolute inset-x-[22%] top-0 h-[3px] bg-securite" />}
            {l.label}
            {l.href === "/alertes" && enAlerte && point}
          </Link>
        ))}
      </nav>
    </>
  );
}
