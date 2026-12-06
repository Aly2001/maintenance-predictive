import numpy as np
import matplotlib.pyplot as plt

# Réglages de la mesure
fe = 1000          # fréquence d'échantillonnage : 1000 mesures par seconde
duree = 1.0        # 1 seconde d'enregistrement
t = np.arange(0, duree, 1 / fe)   # les instants de mesure

# Le ventilateur tourne à 1800 tr/min, soit 30 tours par seconde = 30 Hz
f_rotation = 30

# Vibration simulée : une petite oscillation à 30 Hz + du bruit
vibration = 0.05 * np.sin(2 * np.pi * f_rotation * t) + 0.02 * np.random.randn(len(t))

# Tracé des 0,2 premières secondes
plt.figure(figsize=(10, 4))
plt.plot(t[:200], vibration[:200])
plt.title("Vibration simulée du ventilateur (0,2 s)")
plt.xlabel("Temps (s)")
plt.ylabel("Accélération (m/s²)")
plt.grid(True)
plt.show()