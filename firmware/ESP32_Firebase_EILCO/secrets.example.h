// Modèle des identifiants de l'ESP32.
// 1. Copier ce fichier sous le nom secrets.h (dans le même dossier que le .ino)
// 2. Remplacer les valeurs ci-dessous par les vraies
// secrets.h est ignoré par Git : les vrais identifiants ne partent jamais sur GitHub.

#pragma once

// Réseau Wi-Fi (2,4 GHz uniquement)
#define WIFI_SSID     "VOTRE_WIFI"
#define WIFI_PASSWORD "VOTRE_MOT_DE_PASSE"

// Projet Firebase (Paramètres du projet > Général)
#define API_KEY       "VOTRE_CLE_API_FIREBASE"
#define DATABASE_URL  "https://VOTRE-PROJET-default-rtdb.europe-west1.firebasedatabase.app"
