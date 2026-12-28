# SPDX-License-Identifier: AGPL-3.0-or-later
# Single Parenting: records www/voices with Piper, as 24-bit, 48,000 Hz, stereo FLAC files.
#   python3 art/build_voices.py <en_US-libritts_r-medium.onnx> <lines.json> <output folder> [part parts]
# lines.json is a list of [file name, speaker, words] made from LINES in www/lines.js (see tests/lines_json.js).
# Files that exist already are kept. It needs piper-tts, numpy, scipy and soundfile.
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
import sys, os, json
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from fractions import Fraction
from piper import PiperVoice, SynthesisConfig
model, lines, out = sys.argv[1:4]; part, parts = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (0, 1)
# Speaker number, how much higher (over 1) or deeper than the speaker, and speed.
CAST = {"joy": (510, 1.04, 1.0), "nurse": (675, 1.05, 1.0), "doc": (330, .98, .98), "gran": (345, .96, .92), "button": (285, 1.12, 1.03), "ollie": (870, .92, .97), "clara": (225, 1.0, .93), "hart": (840, .95, .94), "vet": (720, .98, 1.0),
        "mom": (165, 1.05, .93), "dad": (750, .95, .93), "kid": (60, 1.5, .85), "big": (450, 1.3, .95)}
# Words the voice says badly, and an easier spelling for its ears only.
SAY = {"Hickory, dickory, dock.": "Hickory dickory dock.", "Baa, baa, black sheep": "Baah! Baah! Black sheep", "Old MacDonald": "Old Mac Donald", "Rock-a-bye baby, on": "Rock a bye baby, on", "London Bridge is falling what": "London Bridge, is falling, what"}
v = PiperVoice.load(model); os.makedirs(out, exist_ok=True)
for name, who, text in json.load(open(lines))[part::parts]:
    path = os.path.join(out, name + ".flac")
    if os.path.exists(path): continue
    for x in SAY: text = text.replace(x, SAY[x])
    spk, pitch, speed = CAST[who]
    x = np.concatenate([a.audio_float_array for a in v.synthesize(text, SynthesisConfig(speaker_id=spk, length_scale=pitch / speed * 1.1, noise_scale=.6, noise_w_scale=.7))])
    f = Fraction(48000 / 22050 / pitch).limit_denominator(400); x = resample_poly(x, f.numerator, f.denominator)
    k = np.flatnonzero(np.abs(x) > .012 * np.abs(x).max() + .004); x = x[max(0, k[0] - 1500):k[-1] + 6000]; x = sosfilt(butter(2, 70, "high", fs=48000, output="sos"), x)
    loud = np.sqrt((x[np.abs(x) > .02 * np.abs(x).max()] ** 2).mean()); x = np.tanh(x / loud * .16) * .9; x[:240] *= np.linspace(0, 1, 240); x[-1200:] *= np.linspace(1, 0, 1200)
    x = np.round(x * 32767) / 32768   # the voice has no more detail than this; the file is still 24-bit
    sf.write(path + ".part", np.stack([x, x], 1), 48000, subtype="PCM_24", format="FLAC"); os.replace(path + ".part", path)
