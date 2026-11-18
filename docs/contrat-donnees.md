# Contrat de données Firebase

Structure de la Realtime Database partagée entre le code ESP32 (Abdoul) et le site web (Aly).
**Règle : personne ne change un nom sans prévenir l'autre et mettre ce fichier à jour.**
Côté site, tous ces noms sont centralisés dans `dashboard/lib/schema.js`.

```
machine1/
├── live/                 ← dernière mesure (remplacée à chaque envoi)
│   ├── temperature       nombre, °C
│   ├── humidite          nombre, %
│   ├── vibration_rms     nombre, valeur efficace des vibrations (unité à confirmer : m/s² ou g)
│   ├── score_z           nombre, écart à l'état normal (|z| ≥ 3 = anomalie)
│   ├── statut            texte : "normal", "attention" ou "anomalie" (valeurs à confirmer)
│   └── ts                nombre, secondes depuis 1970
├── history/              ← historique (une entrée ajoutée avec push à chaque envoi)
│   └── <id automatique>/ mêmes champs que live
└── config/
    └── seuils/           ← écrit par le site (page Réglages), lisible par l'ESP32
        ├── temperature/  { attention, alerte }
        ├── humidite/     { attention, alerte }
        ├── vibration/    { attention, alerte }
        └── scoreZ/       { attention, alerte }
```

Remarques :
- Les valeurs numériques doivent être des **nombres** (pas de texte entre guillemets).
- Le site affiche l'état le plus grave entre le `statut` de l'ESP32 et ses propres seuils.
