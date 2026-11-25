"use client";

import { useEffect, useState } from "react";

// Heure actuelle, mise à jour chaque seconde (null au premier rendu pour éviter les écarts serveur/navigateur)
export function useHorloge() {
  const [maintenant, setMaintenant] = useState(null);
  useEffect(() => {
    setMaintenant(new Date());
    const id = setInterval(() => setMaintenant(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return maintenant;
}
