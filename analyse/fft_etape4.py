import os
import numpy as np
import matplotlib.pyplot as plt

fe = 1000
t = np.arange(0, 1.0, 1 / fe)
f = 30  # vitesse de rotation (1×)

def onde(amplitude, frequence):
    return amplitude * np.sin(2 * np.pi * frequence * t)

def bruit():
    return 0.02 * np.random.randn(len(t))

def calculer_fft(signal):
    N = len(signal)
    frequences = np.fft.rfftfreq(N, 1 / fe)
    amplitudes = 2 / N * np.abs(np.fft.rfft(signal))
    return frequences, amplitudes

def pics(signal):
    """Amplitudes du spectre à 1× et à 2× la vitesse de rotation."""
    frequences, amplitudes = calculer_fft(signal)
    a1 = amplitudes[np.argmin(abs(frequences - f))]
    a2 = amplitudes[np.argmin(abs(frequences - 2 * f))]
    return a1, a2

def diagnostiquer(signal, reference):
    a1, a2 = pics(signal)
    r1, r2 = pics(reference)
    hausse_1x = a1 / r1
    hausse_2x = a2 / r2
    if hausse_2x > 3 and a2 > a1:
        return "Désalignement probable", hausse_1x, hausse_2x
    if hausse_1x > 2:
        return "Balourd probable", hausse_1x, hausse_2x
    return "Fonctionnement normal", hausse_1x, hausse_2x

# 1) Référence : la machine saine, enregistrée une fois
reference = onde(0.05, f) + onde(0.01, 2 * f) + bruit()

# 2) Nouvelles mesures à diagnostiquer
mesures = {
    "Mesure A": onde(0.05, f) + onde(0.01, 2 * f) + bruit(),
    "Mesure B": onde(0.25, f) + onde(0.01, 2 * f) + bruit(),
    "Mesure C": onde(0.06, f) + onde(0.18, 2 * f) + bruit(),
}

fig, axes = plt.subplots(len(mesures), 1, figsize=(10, 9), sharex=True, sharey=True)

for ax, (nom, signal) in zip(axes, mesures.items()):
    diagnostic, h1, h2 = diagnostiquer(signal, reference)
    print(f"{nom} : {diagnostic}   (1× : x{h1:.1f}, 2× : x{h2:.1f} par rapport à la référence)")

    frequences, amplitudes = calculer_fft(signal)
    ax.plot(frequences, amplitudes)
    ax.axvline(f, color="green", linestyle="--", alpha=0.5)
    ax.axvline(2 * f, color="red", linestyle="--", alpha=0.5)
    ax.set_title(f"{nom} : {diagnostic}")
    ax.set_ylabel("Amplitude (m/s²)")
    ax.grid(True)

axes[-1].set_xlabel("Fréquence (Hz)   —   vert : 1× (30 Hz)   rouge : 2× (60 Hz)")
axes[-1].set_xlim(0, 200)
plt.tight_layout()

# Enregistre l'image pour la présentation
os.makedirs("analyse/figures", exist_ok=True)
plt.savefig("analyse/figures/diagnostic_fft.png", dpi=150)
print("Image enregistrée : analyse/figures/diagnostic_fft.png")
plt.show()