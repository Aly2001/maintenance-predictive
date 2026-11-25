/*
  Maintenance prédictive - ESP32 + MPU-6050 + DHT11 + buzzer + 3 LED + Firebase
  La partie connexion Wi-Fi / Firebase est celle de l'exemple Random Nerd Tutorials
  (connexion anonyme), inchangée. Seules les lectures capteurs, les LED/buzzer
  et le contenu envoyé à la base ont été ajoutés.

  Bibliothèque à installer en plus : "DHT sensor library" (Adafruit)
  (le MPU-6050 est lu directement en I2C, pas de bibliothèque supplémentaire)
*/

// Insert your network credentials
#include "secrets.h"


#include <Arduino.h>
#if defined(ESP32)
  #include <WiFi.h>
#elif defined(ESP8266)
  #include <ESP8266WiFi.h>
#endif
#include <Firebase_ESP_Client.h>
#include <Wire.h>
#include <time.h>
#include <DHT.h>

//Provide the token generation process info.
#include "addons/TokenHelper.h"
//Provide the RTDB payload printing info and other helper functions.
#include "addons/RTDBHelper.h"
//connexion authentifiée à completer

// Insert your network credentials
// Insert Firebase project API Key


// Insert RTDB URLefine the RTDB URL */


//Define Firebase Data object
FirebaseData fbdo;

FirebaseAuth auth;
FirebaseConfig config;

unsigned long sendDataPrevMillis = 0;
unsigned long histoPrevMillis = 0;
bool signupOK = false;

// ---------- Broches du montage ----------
#define SDA_PIN     21
#define SCL_PIN     22
#define DHT_PIN     4
#define BUZZER_PIN  25
#define LED_VERTE   26    // verte = normal (c'est la broche de l'ancienne LED bleue)
#define LED_JAUNE   27    // jaune = avertissement
#define LED_ROUGE   14    // rouge = alerte (+ buzzer)

// ---------- Paramètres de détection ----------
#define N_BASELINE      30      // mesures pour apprendre l'état sain (~1 min)
// Seuils : valeurs par défaut = celles du dashboard, remplacées par celles de Firebase
float tempAttention = 40, tempAlerte = 60;
float vibAttention = 2.8, vibAlerte = 7.1;   // RMS en m/s²
float zAttention = 2, zAlerte = 3;           // score z
unsigned long configPrevMillis = 0;
#define PERIODE_MS      2000    // une mesure + un envoi "live" toutes les 2 s
#define HISTO_MS        10000   // un point d'historique toutes les 10 s

#define MPU_ADDR 0x68

DHT dht(DHT_PIN, DHT11);

bool mpuOk = false;

// Statistiques de la baseline (algorithme de Welford)
int nBase = 0;
double moyenne = 0, m2 = 0;
bool baselineOk = false;

// ---------- MPU-6050 (lecture I2C directe) ----------
bool initMPU() {
  for (int essai = 1; essai <= 5; essai++) {
    Wire.beginTransmission(MPU_ADDR);
    Wire.write(0x6B);            // registre PWR_MGMT_1
    Wire.write(0x00);            // sortie du mode veille
    byte err = Wire.endTransmission(true);
    if (err == 0) {
      delay(100);
      Wire.beginTransmission(MPU_ADDR);
      Wire.write(0x1C);          // registre ACCEL_CONFIG
      Wire.write(0x08);          // plage +-4 g
      Wire.endTransmission(true);
      return true;
    }
    Serial.printf("MPU init essai %d : erreur I2C %d\n", essai, err);
    delay(200);
  }
  return false;
}

bool lireAccel(float &ax, float &ay, float &az) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x3B);            // premier registre d'accélération
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom((uint16_t)MPU_ADDR, (size_t)6, true) != 6) return false;
  int16_t x = (Wire.read() << 8) | Wire.read();
  int16_t y = (Wire.read() << 8) | Wire.read();
  int16_t z = (Wire.read() << 8) | Wire.read();
  ax = x / 8192.0 * 9.81;      // 8192 LSB/g pour +-4 g
  ay = y / 8192.0 * 9.81;
  az = z / 8192.0 * 9.81;
  return true;
}

// RMS de la partie dynamique de l'accélération (= niveau de vibration)
float mesurerVibration() {
  const int N = 100;
  float mag[N];
  float somme = 0;
  int n = 0;
  for (int i = 0; i < N; i++) {
    float ax, ay, az;
    if (lireAccel(ax, ay, az)) {
      mag[n] = sqrt(ax * ax + ay * ay + az * az);
      somme += mag[n];
      n++;
    }
    delay(5);
  }
  if (n < 10) return 0;
  float moy = somme / n;
  float s = 0;
  for (int i = 0; i < n; i++) s += (mag[i] - moy) * (mag[i] - moy);
  return sqrt(s / n);
}

void majBaseline(float x) {
  nBase++;
  double delta = x - moyenne;
  moyenne += delta / nBase;
  m2 += delta * (x - moyenne);
}

// 0 = normal (verte), 1 = avertissement (jaune), 2 = alerte (rouge + buzzer)
void afficherEtat(int etat) {
  digitalWrite(LED_VERTE, etat == 0);
  digitalWrite(LED_JAUNE, etat == 1);
  digitalWrite(LED_ROUGE, etat == 2);
  digitalWrite(BUZZER_PIN, etat == 2);
}


void lireSeuils() {
  if (!Firebase.RTDB.getJSON(&fbdo, "machine1/config/seuils")) {
    Serial.println("Seuils non lus : " + fbdo.errorReason());
    return;
  }
  FirebaseJson &json = fbdo.jsonObject();
  FirebaseJsonData d;
  if (json.get(d, "temperature/attention") && d.success) tempAttention = d.to<float>();
  if (json.get(d, "temperature/alerte")    && d.success) tempAlerte    = d.to<float>();
  if (json.get(d, "vibration/attention")   && d.success) vibAttention  = d.to<float>();
  if (json.get(d, "vibration/alerte")      && d.success) vibAlerte     = d.to<float>();
  if (json.get(d, "scoreZ/attention")      && d.success) zAttention    = d.to<float>();
  if (json.get(d, "scoreZ/alerte")         && d.success) zAlerte       = d.to<float>();
  Serial.printf("Seuils : T=%.1f/%.1f  RMS=%.2f/%.2f  z=%.1f/%.1f\n",
                tempAttention, tempAlerte, vibAttention, vibAlerte, zAttention, zAlerte);
}

void setup() {
  Serial.begin(115200);

  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_VERTE, OUTPUT);
  pinMode(LED_JAUNE, OUTPUT);
  pinMode(LED_ROUGE, OUTPUT);

  Wire.begin(SDA_PIN, SCL_PIN);
  dht.begin();
  mpuOk = initMPU();
  Serial.println(mpuOk ? "MPU-6050 OK" : "MPU-6050 introuvable (verifie SDA/SCL/VCC/GND)");

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    digitalWrite(LED_VERTE, !digitalRead(LED_VERTE));
    delay(300);
  }
  Serial.println();
  Serial.print("Connected with IP: ");
  Serial.println(WiFi.localIP());
  Serial.println();

  configTime(3600, 3600, "pool.ntp.org");  // horodatage (heure de Paris)

  /* Assign the api key (required) */
  config.api_key = API_KEY;

  /* Assign the RTDB URL (required) */
  config.database_url = DATABASE_URL;

  /* Sign up */
  if (Firebase.signUp(&config, &auth, "", "")) {
    Serial.println("ok");
    signupOK = true;
  } else {
    Serial.printf("%s\n", config.signer.signupError.message.c_str());
  }

  /* Assign the callback function for the long running token generation task */
  config.token_status_callback = tokenStatusCallback;  //see addons/TokenHelper.h

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  Serial.println("Apprentissage de la baseline : garde la machine en etat sain...");
}

void loop() {
  if (Firebase.ready() && signupOK && (millis() - sendDataPrevMillis > PERIODE_MS || sendDataPrevMillis == 0)) {
    sendDataPrevMillis = millis();
    if (millis() - configPrevMillis > 10000 || configPrevMillis == 0) {
      configPrevMillis = millis();
      lireSeuils();   // relit les seuils du dashboard toutes les 10 s
    }

    // ----- Lecture des capteurs -----
    if (!mpuOk) {
      mpuOk = initMPU();
      if (mpuOk) Serial.println("MPU-6050 OK");
    }
    float rms = mpuOk ? mesurerVibration() : 0;
    if (mpuOk && rms < 0.002) {   // lecture en échec ou valeurs figées
      Serial.println("MPU-6050 fige ou deconnecte : reinitialisation...");
      mpuOk = false;
      rms = 0;
      Wire.end();
      delay(50);
      Wire.begin(SDA_PIN, SCL_PIN);
    }
    float temp = dht.readTemperature();
    float hum = dht.readHumidity();
    if (isnan(temp)) temp = -999;
    if (isnan(hum)) hum = -999;

    // ----- Détection d'anomalie -----
    int etat = 0;   // 0 normal, 1 avertissement, 2 alerte
    float z = 0;
    const char* libelle;

    if (!mpuOk) {
      libelle = "mpu_absent";
      etat = 1;     // jaune : capteur indisponible, on ne peut pas dire "normal"
      if (temp >= tempAlerte) { etat = 2; libelle = "alerte"; }
      afficherEtat(etat);
    } else if (!baselineOk) {
      libelle = "apprentissage";
      majBaseline(rms);
      // pendant l'apprentissage : seule la LED verte clignote
      digitalWrite(LED_JAUNE, LOW);
      digitalWrite(LED_ROUGE, LOW);
      digitalWrite(BUZZER_PIN, LOW);
      digitalWrite(LED_VERTE, !digitalRead(LED_VERTE));
      if (nBase >= N_BASELINE) {
        baselineOk = true;
        digitalWrite(LED_VERTE, HIGH);
        Serial.printf("Baseline OK : moyenne=%.4f ecart-type=%.4f\n", moyenne, sqrt(m2 / (nBase - 1)));
      }
    } else {

      double ecart = max(sqrt(m2 / (nBase - 1)), 0.01);
      z = (rms - moyenne) / ecart;
      if (z >= zAlerte || rms >= vibAlerte || temp >= tempAlerte) etat = 2;
      else if (z >= zAttention || rms >= vibAttention || temp >= tempAttention) etat = 1;
      libelle = (etat == 0) ? "normal" : (etat == 1 ? "avertissement" : "alerte");
      afficherEtat(etat);   // verte = normal, jaune = avertissement, rouge + buzzer = alerte
    }

    Serial.printf("RMS=%.4f z=%.2f T=%.1fC H=%.0f%% -> %s\n", rms, z, temp, hum, libelle);

    // ----- Envoi vers Firebase -----
    FirebaseJson json;
    json.set("ts", (int)time(nullptr));
    json.set("vibration_rms", rms);
    json.set("score_z", z);
    json.set("temperature", temp);
    json.set("humidite", hum);
    json.set("statut", libelle);

    // Dernière mesure (remplace la précédente) : sert au dashboard temps réel
    if (Firebase.RTDB.setJSON(&fbdo, "machine1/live", &json)) {
      Serial.println("PASSED live");
    } else {
      Serial.println("FAILED live");
      Serial.println("REASON: " + fbdo.errorReason());
    }

    // Historique (nouvelle entrée) toutes les 10 s
    if (millis() - histoPrevMillis > HISTO_MS || histoPrevMillis == 0) {
      histoPrevMillis = millis();
      if (Firebase.RTDB.pushJSON(&fbdo, "machine1/history", &json)) {
        Serial.println("PASSED historique");
      } else {
        Serial.println("FAILED historique");
        Serial.println("REASON: " + fbdo.errorReason());
      }
    }
  }
}