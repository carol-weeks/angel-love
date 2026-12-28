// SPDX-License-Identifier: AGPL-3.0-or-later
// Plays Angel Love with a robot that makes choices, and checks every screen: node tests/test_family.js [games] [first seed]
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
const fs = require("fs"), path = require("path"), www = path.join(__dirname, "..", "www");
const G = (0, eval)(["world.js", "gamedata.js", "lines.js", "family.js", "games.js", "cards.js", "saves.js"].map(f => fs.readFileSync(path.join(www, f), "utf8")).join("\n;\n") + `\n;({ CLOTHES, KINDS, TOYS, FOODS, STEPS, LIVES, PLACES, ROOM, QUESTS, GOALS, BADGES, QUESTIONS, LINES, CAST, PAGES, SONGS, BOOKS, PETS, MILESTONES, CHECK, makeRng, newState, fixState, view, enterGame, journal, liveTick, liveKey, robotKey, robotChoice, sceneTap, question, TRIVIA, SITUATIONS, HOUSE, RHYMES, HEAR, PAIRS, BAND, ROOMGAMES, HIDDEN, HIDEOUTS, startRoomGame, tableText, BOTGAMES, CARDGAMES, sceneOps, gameKey, makeBackup, readBackup, stageNo, dayKey, clock: f => { clockNow = f; } })`);
const ok = (c, m) => { if (!c) throw new Error(m); };
const has = (folder, id) => fs.existsSync(path.join(www, folder, id + ".flac")), missing = new Set(), pages = new Set(), said = new Set();
const sound = s => { if (s && !has("sfx", s)) missing.add(s); };
function screenOk(st, s) {
  pages.add(st.page);
  ok(s && s.title && s.text, "no text on " + st.page); ok(!/undefined|NaN|null|NAME|PET\b|\[object|ANSWER/.test(s.title + s.text + s.prompt + s.choices.map(c => c.label).join()), "bad words on " + st.page + ": " + s.title + " / " + s.text + " / " + s.choices.map(c => c.label).join(" | "));
  ok(s.choices.filter(c => !c.key).length <= 10, "too many choices on " + st.page); ok(s.live || s.input || s.choices.length, "a dead end on " + st.page);
  ok(!/  |\.\.|\. \.| ,|,\./.test(s.text), "spaces or dots on " + st.page + ": " + s.text);
  for (const t of s.talk) { if (t.v) { said.add(t.v); if (!has("voices", t.v)) missing.add("voices/" + t.v); ok(s.text.includes(G.LINES[t.v.replace(/_\d+$/, "")][1][t.v.match(/\d+$/)[0] - 1]), "spoken but not shown: " + t.v); } else sound(t.s); }
  for (const op of G.sceneOps(st, 960, 380)) ok(op[2].every(Number.isFinite) && /^#[0-9a-f]{6}$/i.test(op[1]), "a bad shape on " + st.page + " " + JSON.stringify(op).slice(0, 120));
  st.kids.forEach(k => Object.values(k.needs).forEach(n => ok(n >= 0 && n <= 100, "a need out of range"))); ok(st.coins >= 0, "debt"); ok(Number.isInteger(st.min) && st.min <= 1410, "the clock " + st.min);
  Object.entries(st.stock).forEach(([n, x]) => ok(x >= 0, "less than no " + n));
}
function live(st, r, skill) { let n = 0; while (st.live && n++ < 2000) { const k = G.robotKey(st), out = k && r() < skill ? G.liveKey(st, k) : r() < 0.05 ? G.liveKey(st, "left") : G.liveTick(st, 0.2); out.msgs.forEach(m => sound(m.sound)); if (out.finished) return out.screen; } throw new Error("a little game that never ends: " + JSON.stringify(st.live)); }

// The lists fit together.
for (const c of G.CLOTHES) ok(G.KINDS[c.kind], c.name);
for (const p in G.PLACES) { sound("amb_" + G.PLACES[p].amb); for (const a of G.PLACES[p].acts) { a[5].forEach(sound); ok(a[7] ? G.LIVES[a[7]] : a[4], p + a[0]); } ok(G.PLACES[p].acts.some(a => a[2] === 0), "nothing for a newborn in " + p); }
["", "home", "clinic", "mall", "pets", "play"].forEach(a => a && sound("amb_" + a));
G.TOYS.forEach(t => sound(t.sound)); G.ROOM.forEach(r => sound(r.sound)); G.SONGS.forEach(s => sound(s[0])); G.CHECK.forEach(c => c && sound(c[1])); ["click", "badge", "wrong", "hello", "miss", "right"].forEach(sound);
for (const s in G.STEPS) G.STEPS[s].list.forEach(x => sound(x[1]));
for (const l in G.LIVES) { const L = G.LIVES[l]; sound(L.good); L.cues.forEach(c => { if (c[1].startsWith("PET")) Object.values(G.PETS).forEach(p => sound(c[1].replace("PET", p.sound))); else sound(c[1]); ok(!c[0] || L.keys.some(k => k[0] === c[0]), l + " has no key for " + c[0]); }); }
for (const g in G.LINES) G.LINES[g][1].forEach((t, i) => { if (!has("voices", g + "_" + (i + 1))) missing.add("voices/" + g + "_" + (i + 1)); });
const evs = new Set(["feed", "change", "bath", "nap", "dress", "cuddle", "song", "book", "toy", "out", "buy", "soothe", "report", "photo", "game", "pet", "trick", "room"]); Object.keys(G.PLACES).forEach(p => { evs.add("place:" + p); G.PLACES[p].acts.forEach(a => evs.add("act:" + a[0])); });
G.QUESTS.forEach(q => q[3].forEach(s => ok(evs.has(s[0]), "a quest step nobody can do: " + s[0]))); G.GOALS.forEach(g => ok(evs.has(g[0]), g[0]));

G.HIDDEN.forEach(h => sound(h[3])); G.HIDEOUTS.forEach(s => { ok(s[3].length === 9, s[0]); s[3].forEach(p => sound(p[3])); }); G.HEAR.forEach(h => sound(h[0])); G.PAIRS.forEach(p => sound(p[2])); G.BAND.forEach(b => sound(b[0]));
G.TRIVIA.forEach(c => c[2].forEach(q => ok(q.length === 6 && new Set(q.slice(1, 5)).size === 4 && q.every(Boolean), "trivia: " + q[0]))); G.QUESTIONS.concat(G.SITUATIONS).forEach(q => ok(q.length === 5 && q.every(Boolean), q[0])); G.RHYMES.forEach(q => ok(q.length === 6 && new Set(q.slice(1, 5)).size === 4, q[0])); G.HOUSE.forEach(q => ok(q.length === 3 && q[2], q[0]));

// Helpers that press buttons by their words.
const find = (s, t) => { const c = s.choices.find(c => c.label.startsWith(t)); ok(c, "no choice " + t + " on " + s.title + ": " + s.choices.map(c => c.label).join(" | ")); return c.go(); };
function steps(st, s, r) { let n = 0; while (st.page === "steps" && n++ < 60) { const set = G.STEPS[st.arg.set], i = st.arg.ord.findIndex(o => o[0] === "r"); s = s.choices[i].go(); screenOk(st, s); } return s; }
function begin(st, r, way) {
  let s = G.view(st); screenOk(st, s); s = s.input.go("Carol"); screenOk(st, s); s = find(s, way.mom ? "A single mom" : "A single dad"); screenOk(st, s);
  if (way.orphan) {
    s = find(s, "A child from the orphanage"); while (st.page === "form") { screenOk(st, s); s = s.input ? s.input.go("I will love you.") : s.choices[0].go(); }
    if (way.fail) { while (st.page === "ask") { const i = st.arg.ord.findIndex(n => n !== 1); s = s.choices[i].go(); screenOk(st, s); } ok(st.page === "notyet" && !st.approved, "wrong answers do not pass"); s = s.choices[0].go(); }
    while (st.page === "ask") { s = s.choices[st.arg.ord.indexOf(1)].go(); screenOk(st, s); }
    ok(st.approved && st.page === "orphans", "approved"); const i = way.orphan - 1, kids = st.orph.list[i].kids.length; s = s.choices[i].go(); screenOk(st, s); ok(!s.choices.some(c => c.label.startsWith("Adopt")), "meet first"); s = s.choices[0].go(); s = s.choices.find(c => c.label.startsWith("Adopt")).go(); while (st.page === "papers") { screenOk(st, s); s = s.choices[0].go(); } s = steps(st, s, r); ok(st.kids.length === kids, "the orphans came home");
  } else {
    s = find(s, "A newborn"); s = s.choices[way.n - 1].go(); while (st.page === "sex" || st.page === "look") { screenOk(st, s); s = s.choices[Math.floor(r() * s.choices.length)].go(); } screenOk(st, s); s = s.choices[0].go();
    while (st.page === "meet") { screenOk(st, s); s = r() < 0.5 ? s.input.go("Baby " + "ABC"[st.arg.i]) : s.choices[0].go(); } s = steps(st, s, r); ok(st.kids.length === way.n, "babies home: " + st.kids.length);
  }
  screenOk(st, s); ok(st.page === "petask" && st.badges.includes("home") && st.today, "home"); return s;
}
const games = parseInt(process.argv[2] || "12", 10), first = parseInt(process.argv[3] || "1", 10); let moves = 0, days = 0;
for (let g = first; g < first + games; g++) {
  const r = G.makeRng(g * 7919), st = G.newState(g * 104729); let now = new Date(2026, 11, 28, 10); G.clock(() => new Date(now));
  try {
    let s = begin(st, r, { mom: g % 2, orphan: g % 3 === 0 ? 1 + g % 6 : 0, n: 1 + g % 3, fail: g % 2 }); s = s.choices[g % 5].go();
    st.opts.pace = ["relaxed", "normal", "fast", "off"][g % 4]; if (g % 5 === 0) st.opts.steps = false; if (g % 4 === 1) st.opts.grow = 4;
    for (let i = 0; i < 1500; i++, moves++) {
      if (st.live) { screenOk(st, s); s = live(st, r, st.opts.pace === "off" ? 1 : 0.5 + 0.5 * r()); }
      screenOk(st, s); if (st.live) continue;
      if (i % 40 === 0) { "bgmt".split("").forEach(k => { const a = G.gameKey(st, k); ok(a && a.text && !/undefined|NaN/.test(a.text), "key " + k); }); ok(!/undefined|NaN/.test(G.journal(st)), "the book"); const c = JSON.parse(JSON.stringify(st)), v = G.view(c); screenOk(c, v); }
      if (i % 200 === 199) { now = new Date(now.getTime() + 86400000); }
      if (i % 300 === 299) { const b = G.readBackup("Here: " + G.makeBackup("Carol", st) + "\n"); ok(!b.error && b.game.kids.length === st.kids.length && b.name === "Carol", "backup " + b.error); }
      // Now and then the robot is taken somewhere, so that every page, age, sickness, quest and birthday is played.
      if (i % 25 === 24 && !st.live && st.kids.length && !/^(sex|look|call|meet|count|papers|form|ask|steps)$/.test(st.page)) {
        const go = ["home", "out", "doctor", "vet", "shop", "sclothes", "stoys", "sstock", "sroom", "stheme", "sgear", "spet", "play", "pets", "reports", "bedtime", "cuddle", "feed", "more", "how", "gameroom", "gameroom", "gscores"][(i / 25 | 0) % 23], k = st.kids[Math.floor(r() * st.kids.length)];
        if (r() < 0.25) k.weeks = Math.floor(r() * 500); if (r() < 0.12) k.weeks = [50, 102, 154, 310][Math.floor(r() * 4)]; if (r() < 0.15) k.sick = { i: Math.floor(r() * 5), doses: 0, seen: false }; if (r() < 0.1) st.coins = 5; if (r() < 0.2) st.coins += 3000; if (r() < 0.1) st.stock[Object.keys(st.stock)[Math.floor(r() * 7)]] = 0;
        if (r() < 0.3 && st.today) { st.today.quest = Math.floor(r() * 12); st.today.step = G.QUESTS[st.today.quest][3].length - 1; } if (r() < 0.2) k.prac = { cuddle: 9, tummy: 9, peek: 9, book: 9, walkprac: 9, feed: 20, change: 20, dress: 9, out: 9 }; if (r() < 0.2) st.weather = Math.floor(r() * 6); if (st.min > 1200 && r() < 0.5) st.min = 500;
        st.page = go; st.arg = {}; s = G.view(st); screenOk(st, s); ok(s.choices.length, "nothing on " + go);
      }
      const x = r(); if (s.input && x < 0.5) s = s.input.go("Zed" + i); else if (s.back && x < 0.08) s = s.back(); else if (s.choices.length) s = s.choices[Math.floor(r() * s.choices.length)].go(); else s = s.input.go("Zed" + i);
    }
    days += st.day;
  } catch (e) { console.log("game " + g + ", page " + st.page + " " + JSON.stringify(st.arg)); throw e; }
}
// Cards never get lost and are never doubled; B tells the table; leaving and going on keeps the game.
const wins = {};
function cardsOk(st, q, s) {
  const a = st.arg; if (!a.hands) return; const all = [].concat(...a.hands, a.deck);
  if (a.g === "fish") ok(new Set(all).size === all.length && all.length + 4 * a.books.reduce((x, y) => x + y, 0) === 52, "fish cards");
  if (a.g === "rainbow") ok(all.length + a.pile.length + 1 === 108, "rainbow cards " + all.length);
  if (a.g === "stack") ok(all.length + [].concat(...a.goal, ...a.piles, a.out, ...a.sides.map(x => [].concat(...x))).length === 162, "stack cards");
  const t = G.gameKey(st, "b").text; ok(/Grandma Rose has/.test(t) && !/undefined|NaN/.test(t), "the table: " + t);
  if (q === 3 && s.back) { const was = JSON.stringify(a), pg = st.page; s = s.back(); if (st.page === "gcards") { screenOk(st, s); s = find(s, "Go on with"); ok(st.page === pg && JSON.stringify(st.arg) === was, "the game goes on"); } else { st.page = pg; } }
}
// The Game Room: every game and every level is played to the end, once all right and once all wrong.
{
  const st = G.newState(3), r = G.makeRng(9); let s = begin(st, r, { mom: 1, n: 1 }); s = s.choices[4].go(); let ends = 0;
  G.ROOMGAMES.forEach((g, n) => { for (let lv = 0; lv < 7; lv++) for (const good of [true, false]) {
    st.page = "gameroom"; st.arg = {}; st.min = 500; s = G.view(st); screenOk(st, s); if (G.CARDGAMES.includes(g[0])) { s = s.choices[1].go(); screenOk(st, s); } s = find(s, g[1]); screenOk(st, s); const bots = G.BOTGAMES.includes(g[0]);
    if (st.page === "glevel") { if (lv >= s.choices.length) continue; s = s.choices[lv].go(); while (/^g(level|free|hlevels)$/.test(st.page)) { screenOk(st, s); s = s.choices[lv % Math.min(6, s.choices.length)].go(); } } else if (lv) continue;
    const games = st.stats.room || 0, first = {}; let q = 0;
    while (st.page !== "gover" && q++ < 5000) { if (bots) cardsOk(st, q, s); screenOk(st, s); ok(s.focus < s.choices.length, "the focus"); const c = JSON.parse(JSON.stringify(st)); screenOk(c, G.view(c)); let k = G.robotChoice(st); ok(k >= 0 && k < s.choices.length, "the robot is lost on " + st.page); if (!good && st.page === "gquiz") k = (k + 1) % G.question(st.arg).opts.length; if (!good && st.page === "gback") k = (k + 1) % st.arg.opts.length; if (!good && st.page === "ghide" && q < 25) k = q % 10; if (!good && st.page === "glook" && q < 25) k = (k + 1) % (s.choices.length - 1); if (!good && st.page === "gmatch" && q < 9) k = q % s.choices.length; if (bots) { const pl = s.choices.filter(c => !/^(Keep|Something else|Another card|Ask for something|The page before)/.test(c.label)); s = pl[good ? 0 : Math.floor(r() * pl.length)].go(); if (st.page === "gover") wins[g[0]] = (wins[g[0]] || 0) + (st.arg.stars === 3); continue; } s = s.choices[k].go(); }
    screenOk(st, s); ok(st.page === "gover" && st.stats.room === games + 1, "the end of " + g[1]); ok(bots ? st.arg.stars > 0 : good ? st.arg.stars === 3 : /match|hide/.test(g[0]) || st.arg.stars === 1, g[1] + " stars " + st.arg.stars); ends++; s = s.choices[0].go(); screenOk(st, s); ok(st.page !== "gover", "again");
  } });
  ["trivia", "room10", "allgames"].forEach(b => ok(st.badges.includes(b), "badge " + b)); st.page = "gscores"; s = G.view(st); screenOk(st, s); ok(s.text.split("\n").length > 18, "scores: " + s.text);
  st.page = "glevel"; st.arg = { g: "match" }; G.view(st).choices[2].go(); ok(G.sceneTap(st, 0.7, 0.3) === 3 && G.sceneTap(st, 0.99, 0.95) === 9 && G.sceneTap(st, 0.5, 0.1) === -1, "tapping a card");
  st.page = "glevel"; st.arg = { g: "hide" }; G.view(st).choices[2].go().choices[0].go(); ok(G.sceneTap(st, 0.1, 0.2) === 0 && G.sceneTap(st, 0.5, 0.55) === 4 && G.sceneTap(st, 0.9, 0.95) === 8, "tapping a place");
  const seen = new Set(); for (let i = 0; i < 2; i++) { st.page = "glevel"; st.arg = { g: "trivia" }; G.view(st).choices[6].go(); st.arg.ask.forEach(a => seen.add(a[0])); } ok(seen.size === 20, "no question comes back at once");
  // The 30 levels of the hidden picture: they open one by one, and after three tries a hard one opens anyway.
  st.gr.lev = null; st.page = "glevel"; st.arg = { g: "hide" }; s = G.view(st); ok(s.choices[0].label === "Play level 1: the nursery", s.choices[0].label);
  for (let n = 0; n < 30; n++) {
    st.min = 500; ok(st.gr.lev.open === n + 1, "level " + (n + 1) + " is open"); const tries = n === 7 ? 3 : 1;
    for (let t = 0; t < tries; t++) {
      if (n === 7) { st.page = "ghlevels"; st.arg = {}; s = G.view(st); screenOk(st, s); s = s.choices[7].go(); } else s = s.choices[0].go(); ok(st.page === "ghide" && st.arg.lvl === n, "level " + n + " starts"); let miss = n === 7 ? 5 : 0, q = 0;
      while (st.page !== "gover" && q++ < 100) { screenOk(st, s); let k = G.robotChoice(st); if (st.page === "glook" && miss) { miss--; k = (k + 1) % (s.choices.length - 1); } s = s.choices[k].go(); }
      screenOk(st, s); ok(st.arg.ok === (n === 7 ? 0 : 1), "passed " + n); if (n === 7) ok(st.gr.lev.open === (t < 2 ? 8 : 9), "three tries"); }
    if (n === 7) { ok(s.choices[0].label === "Play this level again", s.choices[0].label); s = { choices: [s.choices[1]] }; ok(s.choices[0].label.startsWith("Next: level 9"), "next"); }
  }
  ok(st.gr.lev.stars.filter(Boolean).length === 29 && st.badges.includes("hide10") && !st.badges.includes("hide30"), "29 passed"); st.page = "glevel"; st.arg = { g: "hide" }; s = G.view(st); ok(s.choices[0].label.startsWith("Play level 8"), "the open one comes back"); s = s.choices[0].go(); for (let q = 0; st.page !== "gover" && q < 100; q++) s = s.choices[G.robotChoice(st)].go(); screenOk(st, s); ok(st.badges.includes("hide30"), "all 30"); st.page = "gscores"; screenOk(st, G.view(st));
  console.log("won against the bots: " + JSON.stringify(wins)); console.log("the Game Room: " + ends + " games to the end");
}
// A careful parent has a happy child, enough money, and sees the milestones.
{
  const r = G.makeRng(5), st = G.newState(77); let now = new Date(2026, 11, 28, 10); G.clock(() => new Date(now)); let s = find(begin(st, r, { mom: 1, n: 1 }), "Yes, a puppy"); s = s.choices[0].go(); s = s.choices[0].go(); let sum = 0, n = 0, least = 100, reports = 0;
  const settle = () => { let q = 0; while (st.page !== "home" && q++ < 80) { if (st.live) s = live(st, r, 1); else if (st.page === "steps") s = steps(st, s, r); else if (st.page === "cry") s = s.choices[st.arg.ord.indexOf(st.arg.n)].go(); else if (st.page === "bottle" || st.page === "feed") { if (st.kids[0].weeks < 8 || st.page === "bottle" || G.stageNo(st.kids[0]) < 2) s = st.arg.t === undefined ? s.choices[[0, 1, 2, 2, 2][G.stageNo(st.kids[0])]].go() : s.choices[st.arg.t === 1 ? 0 : st.arg.t === 0 ? 1 : 2].go(); else s = s.choices[1].go(); } else if (st.page === "cuddle" && r() < 0.7 || st.page === "lullaby" || st.page === "party" || st.page === "empty") s = s.choices[0].go(); else if (s.back) s = s.back(); else s = s.choices[0].go(); screenOk(st, s); } ok(st.page === "home", "back home from " + st.page); };
  settle();
  for (let day = 0; day < 40; day++) {
    now = new Date(now.getTime() + 86400000);
    for (let t = 0; t < 40 && st.min < 1200; t++) { const k = st.kids[0], low = Object.keys(k.needs).sort((a, b) => k.needs[a] - k.needs[b])[0]; if (k.sick) { k.sick = null; s = G.view(st); } sum += k.needs[low]; n++; least = Math.min(least, k.needs[low]);
      if (low === "fun") { s = find(s, "Play"); s = find(s, "Tummy").text ? G.view(st) : s; for (const t2 of ["Read a book"]) { s = find(s, t2); s = s.choices[0].go(); while (st.page === "book") s = s.choices[0].go(); } settle(); }
      else if (low === "love") { s = find(s, "Cuddle"); s = s.choices[0].go(); settle(); } else { s = find(s, { food: "Feed", dry: "Change", rest: "Take a nap", clean: "Bath" }[low]) ; settle(); } if (!s.choices.some(c => c.label.startsWith("Take a nap"))) break; }
    st.page = "reports"; s = G.view(st); s = s.choices[0].go(); while (st.page === "report") { const q = st.arg.qs[st.arg.i]; s = q ? s.choices[Math.max(0, q[2])].go() : s.input.go("A good day."); screenOk(st, s); } reports++; st.page = "bedtime"; s = G.view(st).choices[0].go(); if (st.page === "wake") s = s.choices[st.arg.ord.indexOf(st.arg.n)].go(); settle();
    if (st.kids[0].weeks > 48) break;
  }
  ok(st.kids[0].reports.length === reports && st.kids[0].reports[0].lines.some(l => /Note: A good day/.test(l)), "reports are kept"); ok(sum / n > 25, "the lowest need is too low on most days: " + sum / n); ok(st.kids[0].miles.length >= 4, "milestones " + st.kids[0].miles);
  console.log("a careful parent, day " + st.day + ": " + st.coins + " coins, lowest need on average " + Math.round(sum / n) + ", " + st.kids[0].miles.length + " milestones, " + st.badges.length + " badges");
}
for (const bad of ["", "x", "ALB1.00000000.abc", G.makeBackup("a", { v: 1, name: "Q", kids: "no", seed: -4 })]) ok(G.readBackup(bad).error, "a bad backup must not open");
const never = Object.keys(G.PAGES).filter(p => !pages.has(p) && p !== "hello2"), quiet = Object.keys(G.LINES).filter(g => ![...said].some(v => v.startsWith(g + "_")));
if (missing.size) { console.log("MISSING FILES: " + [...missing].sort().join(" ")); if (!process.env.NO_FILES) process.exit(1); }
console.log("OK " + games + " games, " + moves + " choices, " + days + " days, " + pages.size + " kinds of pages" + (never.length ? "; not seen: " + never.join(" ") : "") + (quiet.length ? "; not heard: " + quiet.join(" ") : ""));
