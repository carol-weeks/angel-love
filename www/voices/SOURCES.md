# The voices

All the people in the game speak with Piper (github.com/OHF-Voice/piper1-gpl), a free computer voice, and its voice model `en_US-libritts_r-medium`.
The model was made from LibriTTS-R (Koizumi and others, 2023), recordings of volunteer readers, licensed CC BY 4.0: https://www.openslr.org/141/ and https://creativecommons.org/licenses/by/4.0/
`art/build_voices.py` recorded the lines in `www/lines.js`, made some voices higher or deeper, and saved them as 24-bit, 48,000 Hz, stereo FLAC files.
