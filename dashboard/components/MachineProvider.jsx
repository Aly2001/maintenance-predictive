"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { ref, onValue, query, limitToLast } from "firebase/database";
import { signInAnonymously } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { CHEMINS, SEUILS_DEFAUT, NOMBRE_POINTS_HISTORIQUE } from "@/lib/schema";
import { normaliser, fusionnerSeuils } from "@/lib/donnees";

const MachineContext = createContext(null);

// Écoute Firebase une seule fois pour tout le site : les pages partagent les mêmes données
export function MachineProvider({ children }) {
  const [connecte, setConnecte] = useState(false);
  const [live, setLive] = useState(null);
  const [historique, setHistorique] = useState([]);
  const [seuils, setSeuils] = useState(SEUILS_DEFAUT);
  const [recu, setRecu] = useState(null);
  const [charge, setCharge] = useState(false);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    // Connexion anonyme (utile si les règles Firebase exigent "auth != null")
    signInAnonymously(auth).catch(() => {});

    const surErreur = (e) => setErreur(e.message);
    const arrets = [
      onValue(ref(db, ".info/connected"), (s) => setConnecte(s.val() === true)),

      onValue(ref(db, CHEMINS.live), (s) => {
        const mesure = normaliser(s.val());
        setLive(mesure);
        if (mesure) setRecu(new Date());
        setCharge(true);
      }, surErreur),

      onValue(query(ref(db, CHEMINS.historique), limitToLast(NOMBRE_POINTS_HISTORIQUE)), (s) => {
        const liste = [];
        s.forEach((enfant) => {
          const mesure = normaliser(enfant.val(), enfant.key);
          if (mesure) liste.push(mesure);
        });
        setHistorique(liste);
        setCharge(true);
      }, surErreur),

      onValue(ref(db, CHEMINS.seuils), (s) => setSeuils(fusionnerSeuils(s.val())), surErreur),
    ];
    return () => arrets.forEach((arret) => arret());
  }, []);

  // Si "live" est vide, on prend la dernière mesure de l'historique
  const actuel = live ?? historique.at(-1) ?? null;

  return (
    <MachineContext.Provider value={{ connecte, actuel, historique, seuils, recu, charge, erreur }}>
      {children}
    </MachineContext.Provider>
  );
}

export function useMachine() {
  return useContext(MachineContext);
}
