# SPDX-License-Identifier: AGPL-3.0-or-later
# Single Parenting: makes www/sfx from recordings, as 24-bit, 48,000 Hz, stereo FLAC files, and www/sfx/SOURCES.md.
#   python3 art/build_sounds.py <Open World sounds> <Wikimedia recordings as WAV> <harp notes> <Animal Showz sounds> <output folder>
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
import sys, os, re, glob
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt
from fractions import Fraction
OW, WM, HARP, AS, OUT = sys.argv[1:6]; R = 48000; os.makedirs(OUT, exist_ok=True); used = {}; now = [None]
def load(p):
    x, r = sf.read(p, always_2d=True); x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
    if r != R: f = Fraction(R, r); x = resample_poly(x, f.numerator, f.denominator, axis=0)
    return x
cache = {}
def get(folder, n):
    p = os.path.join(folder, n + ".wav"); used.setdefault(now[0], set()).add(({OW: "ow", WM: "wm", AS: "as"}[folder], n))
    if p not in cache: cache[p] = load(p)
    return cache[p]
def fade(x, a=.004, b=.08):
    x = x.copy(); i, o = max(1, int(a * R)), min(int(b * R), len(x)); x[:i] *= np.linspace(0, 1, i)[:len(x), None]; x[len(x) - o:] *= np.linspace(1, 0, o)[:, None] ** 1.5; return x
def rms(x, w=480): m = x.mean(1); n = max(1, len(m) // w); return np.sqrt((m[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12)
def start(x): e = rms(x); return max(0, int(np.argmax(e > e.max() * .12)) * 480 - 480)
def shift(x, ratio): f = Fraction(1 / ratio).limit_denominator(200); return resample_poly(x, f.numerator, f.denominator, axis=0)
def cut(x, sec, at=None, a=.004, b=.12):
    s = start(x) if at is None else int(at * R); y = x[s:s + int(sec * R)]; return fade(y / (np.abs(y).max() + 1e-9), a, b)
def loud(x, sec, a=.02, b=.25): e = rms(x); c = np.convolve(e, np.ones(max(1, int(sec * 100))), "valid"); return cut(x, sec, int(np.argmax(c)) * .01 if len(c) else 0, a, b)
def o(n, sec, at=None, pitch=1, b=.12): x = get(OW, n); return cut(shift(x, pitch) if pitch != 1 else x, sec, at, b=b)
def wm(n, at, sec, b=.2): return cut(get(WM, n), sec, at, .03, b)
def mix(sec, *parts):
    y = np.zeros((int(sec * R), 2))
    for t, x, *g in parts: s = int(t * R); x = x[:max(0, len(y) - s)]; y[s:s + len(x)] += x * (g[0] if g else 1)
    return y
def side(x, p): m = x.mean(1); return np.stack([m * (1 if p <= 0 else .12), m * (1 if p >= 0 else .12)], 1)
NAMES = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}; bank = []
for p in glob.glob(os.path.join(HARP, "*.wav")):
    m = re.search(r"_([A-G])(\d)_", p); x = load(p); x = x[start(x):]; bank.append((12 * (int(m[2]) + 1) + NAMES[m[1]], x / np.abs(x).max()))
def harp(midi, sec, vol=1.0):
    used.setdefault(now[0], set()).add(("harp", "")); base, x = min(bank, key=lambda q: abs(q[0] - midi)); r = 2 ** ((midi - base) / 12); y = shift(x[:int((sec + .1) * R * r) + 2000], r); return fade(y[:int(sec * R)], .002, min(.4, sec * .5)) * vol
def run(notes, step, sec, vol=.6, t0=0): return [(t0 + i * step, harp(n, sec, vol)) for i, n in enumerate(notes)]
S = {}
def add(name, fn, peak=.7, b=.06):
    now[0] = name; x = fn(); x = sosfilt(butter(2, 35, "high", fs=R, output="sos"), x, axis=0)
    # Even out the loudness, so a click is not as loud as a cry, and nothing is ever clipped.
    e = rms(x); lv = np.sqrt((e[e > e.max() * .15] ** 2).mean()); x = x / lv * .115 * peak / .7; top = np.abs(x).max(); x = np.tanh(x / .92) * .92 if top > .8 else x; S[name] = fade(x, .002, b)
def sides(name, fn, middle=True, peak=.7):
    now[0] = name + "_l"; x = fn()
    for k, p in (("l", -1), ("m", 0), ("r", 1)):
        if k == "m" and not middle: continue
        used[name + "_" + k] = used[name + "_l"]; add(name + "_" + k, lambda: side(x, p), peak)
# ---- The baby and the child: real recordings.
add("coo", lambda: wm("gabble2", 8.0, 2.1)); add("gasp", lambda: wm("gabble2", 17.1, 1.0)); add("gabble", lambda: wm("gabble5", 169.0, 2.5)); add("babytalk", lambda: wm("talk14", 18.0, 2.2))
add("newborn", lambda: wm("newborn", 13.0, 3.2), .8); add("cry", lambda: wm("sadcry", 7.0, 3.0), .8); add("fuss", lambda: wm("wantcry", 8.8, 1.9), .6)
add("laugh", lambda: loud(get(OW, "child_laugh"), 2.6)); add("giggle", lambda: o("child_giggle", 1.6)); sides("giggle", lambda: o("child_giggle", .9)); add("boo", lambda: loud(get(OW, "child_laugh"), .9))
add("yawn", lambda: wm("yawn", .9, 2.8), .55); add("sneeze", lambda: wm("sneeze", .2, 2.6)); add("burp", lambda: cut(get(WM, "burp"), 1.2)); add("hiccup", lambda: shift(cut(get(WM, "hiccup"), .8), 1.5)); add("swallow", lambda: wm("swallow", 0, 3.0), .5); add("sleep", lambda: wm("breast", 9.0, 3.5, .8), .3); add("diaper", lambda: loud(get(WM, "diaper"), 1.8), .55); add("rattle", lambda: cut(get(WM, "rattle"), 2.2), .6)
# ---- Care and home
add("cloth", lambda: o("get_dressed", 1.0, 1.9), .45); add("strap", lambda: o("get_dressed", .6, 2.2, .8), .5); add("zip", lambda: o("backpack_zip", 1.0), .5); add("velcro", lambda: loud(get(OW, "popcorn"), .7), .5); add("wipe", lambda: o("mail_open", .7), .4); add("cream", lambda: o("glug", .7, None, 1.3), .45)
add("water", lambda: o("sink_faucet", 1.9, 1.0), .5); add("splash", lambda: loud(get(OW, "child_bath"), 2.0), .6); add("bubbles", lambda: o("groom_bath", 1.6, .3, 1.3), .5); add("flush", lambda: o("toilet_flush", 2.6), .5); add("brush", lambda: o("paint_brush", 1.6), .5); add("curtain", lambda: o("hangers", .9, None, .8), .45); add("kettle", lambda: o("cook_kettle", 2.2, 1.0), .45); add("pour", lambda: loud(get(OW, "coffee_pour"), 1.6), .5); add("drink", lambda: o("drink", 1.8), .5); add("yum", lambda: o("child_feed", 1.8), .5); add("dishes", lambda: o("dishes", 1.2), .5)
add("closet", lambda: o("cupboard", 1.2), .5); add("drawer", lambda: o("drawer_open", 1.0), .55); add("toybox", lambda: o("drawer_open", 1.2, None, .75), .55); add("hangers", lambda: o("hangers", 1.4), .5); add("door", lambda: mix(1.7, (0, o("door_open", .9)), (.95, o("door_close", .7))), .6); add("lamp", lambda: o("light_switch", .4), .45); add("radio", lambda: o("tv_on", 1.0), .4); add("bin", lambda: o("trash_bin", .9), .5); add("carpet", lambda: mix(.8, (0, o("carpet_step", .15)), (.35, o("carpet_step_2", .15))), .4); add("couch", lambda: o("couch_sit", .9), .5); add("typing", lambda: o("typing_fast", 2.0, .5), .45)
add("phone", lambda: o("phone_ring", 1.9), .5); add("doorbell", lambda: o("shop_chime", 1.8), .5); add("write", lambda: o("class_writing", 1.0), .45); add("stamp", lambda: o("gavel", .5, None, .8), .6); add("page", lambda: loud(get(OW, "page_turn"), 1.0), .5); add("paper", lambda: o("mail_open", .9, None, .9), .45); add("camera", lambda: o("flash", .9), .55); add("cash", lambda: o("cash", 1.5), .5); add("scale", lambda: o("register_beep", .6), .4); add("drop", lambda: o("vitamins", 1.1), .5); add("heartbeat", lambda: o("baby_heartbeat", 2.4, 1.0), .7); add("gift", lambda: o("xmas_gift_open", 2.0), .5)
# ---- Outside
add("drive", lambda: mix(3.4, (0, o("car_door_in", 1.2)), (1.1, o("engine_sedan", 2.3, 1.0, b=.8), .8)), .55); add("buckle", lambda: o("seat_belt", .7), .6); add("shopdoor", lambda: o("shop_door", 1.8), .55); add("elevator", lambda: o("mall_escalator", 1.8, 2.0), .45); add("fountain", lambda: o("mall_fountain", 2.4, 1.0), .45); add("stroller", lambda: o("bike_gravel", 2.0, .5), .45); add("wagon", lambda: o("trash_bin", 1.7, None, .85), .5); add("birds", lambda: o("hol_birds", 2.6, 1.0), .5); add("dig", lambda: mix(1.4, *[(i * .42, o("grass_step_%d" % (i + 2), .2, None, .8)) for i in range(3)]), .5); add("seesaw", lambda: loud(get(OW, "pg_seesaw"), 2.0), .5); add("swing", lambda: loud(get(OW, "playground_swing"), .9), .55); add("waves", lambda: o("waves", 3.0, .5, b=.6), .5); add("wind", lambda: o("place_mountain", 2.6, 1.0, b=.6), .45); add("crickets", lambda: o("place_forest", 2.8, 1.0, b=.6), .45); add("morning", lambda: mix(3.6, (0, o("farm_chicken_3", 1.9), .6), (1.3, o("hol_birds", 2.2, 3.0, b=.6), .7)), .5); add("kids", lambda: o("pg_kids", 2.6), .5); add("applause", lambda: o("applause", 2.6, .5, b=.9), .5); add("train", lambda: loud(get(OW, "train"), 2.6), .5); add("siren", lambda: o("siren", 1.8), .4); add("car", lambda: o("veh_scooter", 2.0, 1.0), .4); add("bikebell", lambda: o("bike_bell", 1.0), .5); add("hop", lambda: loud(get(OW, "pg_trampoline"), 1.8), .5); add("gull", lambda: loud(get(OW, "place_beach"), 2.2), .5)
for n, f in (("cow", "farm_cow"), ("goat", "farm_goat"), ("sheep", "farm_sheep"), ("horse", "farm_horse"), ("pig", "farm_pig")): add(n, lambda: o(f, 1.8, b=.3), .6)
sides("duck", lambda: o("farm_duck", .8)); add("plop", lambda: o("drink_open", .3), .5)
for n, f in (("roar", "pet_lion"), ("elephant", "pet_elephant"), ("monkey", "pet_monkey"), ("bird", "pet_parrot"), ("chick", "pet_chick")): add(n, lambda: cut(get(AS, f), 2.0, b=.3), .55)
# ---- Pets
add("puppy", lambda: cut(get(AS, "pet_puppy"), 1.8, b=.3), .6); add("kitten", lambda: cut(get(AS, "pet_kitten"), 1.8, b=.3), .55); add("dog", lambda: o("dog_bark_3", 1.4), .65); add("cat", lambda: o("cat_meow", 1.5), .55); add("purr", lambda: loud(get(WM, "purr"), 2.8, .1, .5), .6); add("pant", lambda: mix(1.5, *[(i * .3, fade(shift(get(OW, "gym_breath")[int(.5 * R):], 1.6)[:int(.26 * R)] / .5, .04, .1)) for i in range(5)]), .35)
sides("puppy", lambda: cut(get(AS, "pet_puppy"), .8)); sides("kitten", lambda: cut(get(AS, "pet_kitten"), .8)); sides("dog", lambda: o("dog_bark_3", .7)); sides("cat", lambda: o("cat_meow", .9))
add("petbowl", lambda: o("pet_bowl", 1.0), .55); add("peteat", lambda: mix(1.7, *[(i * .5, o("pet_eat", .45)) for i in range(3)]), .5); add("lap", lambda: mix(1.4, *[(i * .27, o("drink_open", .2, None, 1.3)) for i in range(5)]), .4); add("crunch", lambda: o("gas_crunch", .9), .55); add("leash", lambda: o("keys_jingle", .9), .5); add("steps", lambda: mix(1.8, *[(i * .42, o("grass_step_%d" % (i + 2), .2)) for i in range(4)]), .45); add("paws", lambda: mix(1.0, *[(i * .2, o("carpet_step_2", .1, None, 1.4)) for i in range(4)]), .45); add("shake", lambda: mix(1.2, *[(i * .16, o("get_dressed", .2, 2.0, 1.2)) for i in range(7)]), .5); add("kiss", lambda: mix(.8, (0, o("hol_kisses", .3)), (.42, o("hol_kisses", .3))), .5)
# ---- Toys and little games
add("squeak", lambda: o("toy_squeak", 1.3), .5); add("musicbox", lambda: o("music_box", 4.0, 1.0, b=1.0), .5); add("wood", lambda: mix(1.1, (0, o("gavel_2", .3, None, 1.5)), (.35, o("gavel_3", .3, None, 1.6)), (.7, o("gavel_2", .3, None, 1.35))), .45); add("bell", lambda: o("shop_bell", .9), .5); add("crayon", lambda: o("class_writing", 1.4, None, .85), .45); add("tambourine", lambda: o("xmas_sleigh_bells", 1.6), .5); add("ball", lambda: o("pg_bounce", 1.8), .5); sides("ball", lambda: o("pg_bounce", .8)); add("catch", lambda: o("pg_kick", .3), .5); add("whoosh", lambda: o("whoosh", .6), .5); add("blow", lambda: o("whoosh_2", .8, None, .8), .45); add("thud", lambda: o("couch_sit", .5, None, .7), .7); add("clap", lambda: o("applause", .3, 1.0), .6); add("pat", lambda: o("carpet_step", .16, None, .7), .7); add("plane", lambda: loud(get(OW, "plane_cruise"), 1.0), .5)
sides("creak", lambda: loud(get(OW, "pg_seesaw"), .8), False); sides("foot", lambda: o("indoor_step", .25), False); sides("drum", lambda: o("pg_kick", .35, None, .6), False, .8)
add("drum", lambda: mix(1.6, *[(t, o("pg_kick", .35, None, .6)) for t in (0, .3, .6, .75, .9)]), .6)
add("piano", lambda: mix(1.9, *run([60, 64, 67, 64, 72], .28, .7))); add("xylo", lambda: mix(1.7, *run([84, 88, 91, 96, 91, 88], .18, .5)))
add("click", lambda: o("menu_click", .1), .3, .02); add("hello", lambda: mix(2.2, *run([60, 64, 67, 72, 76, 79, 84], .1, 1.4))); add("right", lambda: mix(1.0, *run([72, 76, 79, 84], .08, .8)), .55); add("wrong", lambda: mix(1.0, (0, harp(51, .7, .8)), (.2, harp(48, .8, .8))), .5); add("miss", lambda: harp(48, .5), .4); add("badge", lambda: mix(2.6, *run([67, 72, 76, 79, 84, 88], .1, 1.4, .8), (.7, o("applause", 1.8, 1.0, b=.8), .3)), .6); add("sparkle", lambda: mix(1.5, *run([76, 79, 81, 84, 86, 88, 91, 93, 96], .07, .8)), .5)
# ---- Songs, all in the public domain, played on a harp. "note:beats"
N = {n + str(oc): 12 * (oc + 1) + v for n, v in {**NAMES, "Bb": 10, "F#": 6, "C#": 1, "G#": 8}.items() for oc in range(2, 8)}
def tune(beat, text):
    t, parts = 0, []
    for q in text.split():
        n, b = q.split(":"); b = float(b)
        if n != "-": m = N[n]; parts.append((t * beat, harp(m, min(2.6, b * beat + .9), .75))); parts += [(t * beat, harp(m - 12, min(2.6, b * beat + 1), .3))] if b >= 1 else []
        t += b
    return mix(t * beat + 1.0, *parts)
T = {"twinkle": (.42, "C5:1 C5:1 G5:1 G5:1 A5:1 A5:1 G5:2 F5:1 F5:1 E5:1 E5:1 D5:1 D5:1 C5:2"), "brahms": (.42, "E5:.5 E5:.5 G5:2 E5:.5 E5:.5 G5:2 E5:.5 G5:.5 C6:1 B5:1.5 A5:.5 A5:1 G5:2"), "rockabye": (.32, "E5:2 G5:1 F5:2 E5:1 E5:3 C6:3 B5:2 A5:1 A5:2 G5:1 G5:5"), "hush": (.36, "G4:1 E5:1 E5:.5 E5:.5 F5:1 E5:1 D5:1 D5:2 G4:1 D5:1 D5:.5 D5:.5 E5:1 D5:1 C5:1 C5:2"), "boat": (.3, "C5:3 C5:3 C5:2 D5:1 E5:3 E5:2 D5:1 E5:2 F5:1 G5:6"), "lamb": (.36, "E5:1 D5:1 C5:1 D5:1 E5:1 E5:1 E5:2 D5:1 D5:1 D5:2 E5:1 G5:1 G5:2"), "mac": (.34, "G5:1 G5:1 G5:1 D5:1 E5:1 E5:1 D5:2 B5:1 B5:1 A5:1 A5:1 G5:3"), "ode": (.38, "E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 E5:1.5 D5:.5 D5:2")}
for n in T: add("tune_" + n, lambda: tune(*T[n]), .6, .5)
add("birthday", lambda: tune(.36, "C5:.75 C5:.25 D5:1 C5:1 F5:1 E5:2 C5:.75 C5:.25 D5:1 C5:1 G5:1 F5:2"), .6, .5)
# ---- The sound of a place goes around and around: the end melts into the beginning.
def loop(name, src, sec, vol, folder=OW):
    now[0] = name; x = get(folder, src); f = int(1.5 * R); n = min(int(sec * R), len(x) - f); y = x[:n + f].copy(); r = np.sin(np.linspace(0, np.pi / 2, f))[:, None]; y[:f] = y[:f] * r + y[n:n + f] * r[::-1]; y = y[:n]; y = y / np.sqrt((y ** 2).mean()) * vol; S[name] = np.tanh(y / .9) * .9
for n, s, sec, v in (("home", "room_living_2", 10, .02), ("clinic", "page_pregnancy", 18, .045), ("mall", "page_mall", 22, .05), ("play", "daycare_room", 22, .05), ("park", "pg_park", 22, .05), ("zoo", "place_forest_2", 12, .05), ("beach", "place_beach", 11, .05), ("farm", "place_farm", 13, .05), ("library", "page_library", 17, .035), ("pets", "page_pets", 9, .045)): loop("amb_" + n, s, sec, v)
loop("amb_pool", "pool", 22, .05, WM)
for n, x in S.items(): sf.write(os.path.join(OUT, n + ".flac"), x, R, subtype="PCM_24", format="FLAC")
# ---- Who made them
P = "https://commons.wikimedia.org/wiki/File:"
WMS = {"gabble2": ("Gabbling baby 2 months old.ogg", "stephan", "public domain"), "gabble5": ("Baby 5 months old gabbling laughing practising voice.ogg", "stephan", "public domain"), "talk14": ("Even tempered baby 14 months communicative.ogg", "stephan", "public domain"), "newborn": ("Crying newborn baby.ogg", "the_yura", "CC0"), "sadcry": ("Babys disappointed crying.oga", "natalie", "public domain"), "wantcry": ("Baby long wanting cry.ogg", "natalie", "public domain"), "yawn": ("Baby yawning cute.ogg", "natalie", "public domain"), "sneeze": ("Baby sneeze.ogg", "stephan", "public domain"), "swallow": ("Baby swallow up.ogg", "natalie", "public domain"), "breast": ("Baby pause while breastfeeding.ogg", "natalie", "public domain"), "diaper": ("Babys wet poop into diaper.ogg", "natalie", "public domain"), "rattle": ("Babys rattle.ogg", "ezwa", "public domain"), "burp": ("Burp.ogg", "ezwa", "public domain"), "hiccup": ("Hiccupsound.ogg", "SergeantBolt at English Wikipedia", "CC BY-SA 3.0"), "pool": ("Indoor swimming pool children.ogg", "stephan", "public domain"), "purr": ("Whiskers' purr.ogg", "Adam Cuerden", "public domain")}
ASS = {"pet_puppy": ("A dog making noises and barking.flac", "Amada44", "CC BY-SA 3.0"), "pet_kitten": ("Felis silvestris catus meows.ogg", "Tobias Puderer", "CC BY-SA 3.0"), "pet_parrot": ("Ara militaris - Military Macaw XC250486.mp3", "Niels Krabbe", "CC BY-SA 4.0"), "pet_monkey": ("Brown woolly monkey alarm call.wav", "Kai Medina (Mk170101)", "CC BY-SA 4.0"), "pet_elephant": ("Elephant voice - trumpeting.ogg", "தகவலுழவன்", "CC0"), "pet_chick": ("Chicks very young.wav", "AGFX, on freesound.org", "CC0"), "pet_lion": ("Lion roaring.mp3", "Bidone, on freesound.org", "CC0")}
L = ["# Where the sounds come from", "", "Nearly every sound is a real recording that is free to share, cut, mixed and saved as a 24-bit, 48,000 Hz, stereo FLAC file by `art/build_sounds.py`. Some of the originals had less detail; saving them in the new format does not add any. The changed sounds are shared under the same licenses as the originals. Licenses: https://creativecommons.org/licenses/", "", "## The babies, the cat and the pool, from Wikimedia Commons", ""]
who = lambda kind, n: ", ".join("`%s`" % k for k in sorted(used) if (kind, n) in used[k])
for n, (t, a, l) in WMS.items(): L.append("- %s: \"%s\" by %s, %s. %s" % (who("wm", n), t, a, l, P + t.replace(" ", "_")))
L += ["", "## Animals, through our game Animal Showz", ""] + ["- %s: \"%s\" by %s, %s.%s" % (who("as", n), t, a, l, " " + P + t.replace(" ", "_") if "freesound" not in a else "") for n, (t, a, l) in ASS.items()]
L += ["", "## The harp", "", "- %s: notes from the Versilian Studios Chamber Orchestra 2, Community Edition (github.com/sgossner/VSCO-2-CE, CC0). The songs are all in the public domain." % who("harp", ""), "", "## Everything else, through our game Open World", "", "The recordings are CC0 or public domain. Numbers with # are recordings by Joseph Sardin on BigSoundBank.com (CC0). The Open World lists them like this:", ""]
src = open(os.path.join(OW, "SOURCES.md"), encoding="utf-8").read(); ows = sorted({n for k in used for (f, n) in used[k] if f == "ow"})
for n in ows:
    pat = re.compile(r"`" + re.escape(n) + r"(?:\.wav)?`"); star = re.compile(r"`" + re.escape(re.sub(r"_\d+$", "", n)) + r"\*\.wav`"); hit = [s.strip("- ").strip() for s in src.split("\n") if pat.search(s) or star.search(s)]
    short = []
    for h in hit[-2:]:
        i = [m.start() for m in pat.finditer(h)] or [m.start() for m in star.finditer(h)]; q = re.search(r"\. (?=`)", h[i[0]:]); short.append(h[i[0]:i[0] + (q.start() + 1 if q else 400)])
    L.append("- %s, from the Open World sound %s: %s" % (who("ow", n), n, " / ".join(short) or "see SOURCES.md of Open World"))
open(os.path.join(OUT, "SOURCES.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")
print(len(S), "sounds;", "no source text:", [l for l in L if "see SOURCES.md of" in l])
