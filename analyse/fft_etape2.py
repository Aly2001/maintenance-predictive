import numpy as np
import matplotlib.pyplot as plt

# Même vibration simulée qu'à l'étape 1
fe = 1000
duree = 1.0
t = np.arange(0, duree, 1 / fe)
f_rotation = 30
vibration = 0.05 * np.sin(2 * np.pi * f_rotation * t) + 0.02 * np.random.randn(len(t))

# ---------- La FFT ----------
N = len(vibration)                         # nombre de mesures (1000)
spectre = np.fft.rfft(vibration)           # calcul de la FFT
frequences = np.fft.rfftfreq(N, 1 / fe)    # la fréquence correspondant à chaque point
amplitudes = 2 / N * np.abs(spectre)       # amplitude de chaque fréquence, en m/s²

# Fréquence du plus grand pic
i_pic = np.argmax(amplitudes)
print(f"Pic principal : {frequences[i_pic]:.1f} Hz, amplitude {amplitudes[i_pic]:.3f} m/s²")

# ---------- Les deux graphiques ----------
fig, (haut, bas) = plt.subplots(2, 1, figsize=(10, 7))

haut.plot(t[:200], vibration[:200])
haut.set_title("Dans le temps : ce que mesure le capteur")
haut.set_xlabel("Temps (s)")
haut.set_ylabel("Accélération (m/s²)")
haut.grid(True)

bas.plot(frequences, amplitudes)
bas.set_title("Dans les fréquences : le spectre (FFT)")
bas.set_xlabel("Fréquence (Hz)")
bas.set_ylabel("Amplitude (m/s²)")
bas.set_xlim(0, 200)
bas.grid(True)

plt.tight_layout()
plt.show()