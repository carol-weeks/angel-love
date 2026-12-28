// SPDX-License-Identifier: AGPL-3.0-or-later
// Angel Love: the Game Room. The games that never hurry; the card games with bots are in cards.js. Questions and cards are in gamedata.js.
// Everything can be heard, and everything can be seen. It loads after family.js and adds pages to PAGES.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
function roomGame(id) { return ROOMGAMES.find(function (g) { return g[0] === id; }); }
function toRoom(st, m) { snd(m, "toybox"); if (!st.gr.been) { st.gr.been = 1; vo(st, m, "gopen", 0); } to(st, "gameroom"); }
function heard(m, start) { return !!m && m.k.some(function (x) { return x.v && x.v.indexOf(start) === 0; }); }
function numbered(list) { return list.map(function (x, i) { return (i + 1) + ": " + x + "."; }).join(" "); }

PAGES.gameroom = function (st) {
  return { title: "The Game Room", text: "Which game shall we play? Every game gives coins, and time together with NAME.".replace("NAME", cur(st).name), prompt: "Which game shall we play?", focus: st.arg.f, choices: ROOMGAMES.filter(function (g) { return g[0] === "match" || CARDGAMES.indexOf(g[0]) < 0; }).map(function (g) { return g[0] === "match" ? ["Card games: Go Fish, Rainbow Cards, Stack Race, matching", function (m) { snd(m, "paper"); to(st, "gcards"); }] : [g[1], function (m) { startRoomGame(st, m, g[0]); }]; }), back: function () { to(st, "play"); } };
};
PAGES.gscores = function (st) {
  var B = st.gr.best, a = [];
  ROOMGAMES.forEach(function (g) { Object.keys(B).filter(function (k) { return k.split(":")[0] === g[0]; }).sort().forEach(function (k) { a.push(g[1] + (B[k][1] ? ", " + B[k][1] : "") + ": " + B[k][0] + "."); }); });
  return { title: "My best scores", text: a.length ? a.join("\n") + "\nGames played here: " + (st.stats.room || 0) + "." : "There are no scores yet. Play a game first!", choices: [["Back to the Game Room", function () { to(st, "gameroom"); }]], back: function () { to(st, "gameroom"); } };
};
function startRoomGame(st, m, id) {
  if (/^(trivia|match|bag|band|hide|fish|rainbow|stack)$/.test(id)) { vo(st, m, "gi_" + id, 0); to(st, "glevel", { g: id }); return; }
  vo(st, m, "gi_" + id, 0); startQuiz(st, m, id, 0);
}
var MATCH_LEVELS = [["same", 3, "Sounds, small table, 6 cards"], ["same", 4, "Sounds, medium table, 8 cards"], ["same", 5, "Sounds, large table, 10 cards"], ["go", 3, "What goes together, 6 cards"], ["go", 4, "What goes together, 8 cards"], ["go", 5, "What goes together, 10 cards"]];
PAGES.glevel = function (st, a) {
  var g = roomGame(a.g), c;
  if (a.g === "trivia") c = TRIVIA.map(function (t, i) { return [t[1], function (m) { startQuiz(st, m, "trivia", i); }]; }).concat([["A mix of everything", function (m) { startQuiz(st, m, "trivia", -1); }]]);
  else if (BOTGAMES.indexOf(a.g) >= 0) c = cardLevels(a.g).map(function (x, i) { return [x, function (m) { startCards(st, m, a.g, i); }]; });
  else if (a.g === "match") c = MATCH_LEVELS.map(function (l, i) { return [l[2], function (m) { startMatch(st, m, i); }]; });
  else if (a.g === "hide") c = [["Play level " + (hideNext(st) + 1) + ": " + lower(HIDEOUTS[hideNext(st) % 6][0]), function (m) { startLevel(st, m, hideNext(st)); }], ["Choose a level", function () { to(st, "ghlevels"); }], ["Free play: choose a picture", function () { to(st, "gfree", { g: "hide" }); }]];
  else c = [["Easy, start with 2", 2], ["Medium, start with 3", 3], ["Hard, start with 4", 4]].map(function (l) { return [l[0], function (m) { startEcho(st, m, a.g, l[1]); }]; });
  return { title: g[1], text: g[3], prompt: a.f ? "" : g[3], focus: a.f, choices: c, back: function () { to(st, CARDGAMES.indexOf(a.g) >= 0 ? "gcards" : "gameroom"); } };
};

// ---- The games with questions: trivia, sound, safe, would, rhyme and money.
// An entry in a.ask is [which question, the order of the answers], or for the shop a whole question.
function quizPool(id, sub) {
  var a = [];
  if (id === "trivia") TRIVIA.forEach(function (t, c) { if (sub < 0 || sub === c) t[2].forEach(function (q, i) { a.push(c * 100 + i); }); });
  else ({ sound: HEAR, safe: HOUSE, would: QUESTIONS.concat(SITUATIONS), rhyme: RHYMES })[id].forEach(function (q, i) { a.push(i); });
  return a;
}
function startQuiz(st, m, id, sub) {
  var n = id === "would" ? 8 : id === "money" ? 8 : 10, ask, i, pool, seen, fresh;
  if (id === "money") { ask = []; for (i = 0; i < n; i++) ask.push(moneyQuestion(st, i)); }
  else {   // questions you have not had for the longest time come first
    pool = quizPool(id, sub); seen = st.gr.seen[id] || (st.gr.seen[id] = []); fresh = shuffle(st, pool.filter(function (x) { return seen.indexOf(x) < 0; }));
    ask = fresh.concat(seen.filter(function (x) { return pool.indexOf(x) >= 0; })).slice(0, n); st.gr.seen[id] = seen.filter(function (x) { return ask.indexOf(x) < 0; }).concat(ask);
    ask = shuffle(st, ask).map(function (x) {
      if (id === "sound") return [x, shuffle(st, shuffle(st, HEAR.map(function (h, j) { return j; }).filter(function (j) { return j !== x; })).slice(0, 3).concat([x]))];
      return [x, id === "safe" ? [1, 2] : shuffle(st, id === "would" ? [1, 2, 3] : [1, 2, 3, 4])];
    });
  }
  to(st, "gquiz", { g: id, sub: sub, i: 0, good: 0, res: [], ask: ask }); sayQuestion(st, m);
}
// One question in full: words, the voice, the answers, which one is right, and why.
function question(a) {
  var e = a.ask[a.i], q, id = a.g;
  if (id === "money") return { t: e.t, opts: e.o, right: e.r, why: e.w };
  if (id === "sound") return { t: "What was that sound?", snd: HEAR[e[0]][0], opts: e[1].map(function (j) { return upper(HEAR[j][1]); }), right: e[1].indexOf(e[0]), why: "It was " + HEAR[e[0]][1] + ".", hint: HEAR[e[0]][2] };
  if (id === "safe") { q = HOUSE[e[0]]; return { t: q[0], v: ["gsafe", e[0]], opts: ["Safe", "Not safe"], right: q[1] ? 0 : 1, why: q[2] }; }
  q = id === "trivia" ? TRIVIA[Math.floor(e[0] / 100)][2][e[0] % 100] : id === "would" ? QUESTIONS.concat(SITUATIONS)[e[0]] : RHYMES[e[0]];
  return { t: id === "rhyme" ? q[0] + " what?" : q[0], v: id === "trivia" ? ["gt_" + TRIVIA[Math.floor(e[0] / 100)][0], e[0] % 100] : [id === "would" ? "gwould" : "grhyme", e[0]], opts: e[1].map(function (n) { return upper(q[n]); }), right: e[1].indexOf(1), why: q[q.length - 1] };
}
function sayQuestion(st, m) { var q = question(st.arg); if (q.snd) snd(m, q.snd); if (q.v) vo(st, m, q.v[0], q.v[1]); }
PAGES.gquiz = function (st, a, m) {
  var q = question(a), g = roomGame(a.g), c = q.opts.map(function (o, n) { return [o, function (m2) { answered(st, m2, q, n); }]; });
  if (q.snd) c.push(["Hear the sound again", function (m2) { snd(m2, q.snd); a.f = 4; }], ["A hint, please", function (m2) { w(m2, "Hint: " + lower(q.hint)); a.f = 5; }]);
  return { title: g[1] + ", question " + (a.i + 1) + " of " + a.ask.length, text: q.v && heard(m, q.v[0] + "_") ? "What do you say?" : q.t, prompt: q.v ? "" : q.t, tail: numbered(q.opts), focus: a.f, choices: c, back: function () { to(st, "gameroom"); } };
};
function answered(st, m, q, n) {
  var a = st.arg, ok = n === q.right, who = roomGame(a.g)[2]; a.f = 0; a.res.push(ok ? 1 : 0); snd(m, ok ? "right" : "miss");
  if (who === "hart") vo(st, m, ok ? "right" : "wrong"); else vo(st, m, (ok ? "gy_" : "gn_") + who);
  if (ok) a.good++; else if (a.g !== "sound") w(m, "The answer: " + lower(q.opts[q.right]).replace(/[.?!]$/, "") + ".");
  w(m, q.why); st.page = "ganswer";
}
PAGES.ganswer = function (st, a) {
  var last = a.i + 1 >= a.ask.length;
  return { title: a.res[a.i] ? "Right!" : "Not this time", text: a.good + " of " + (a.i + 1) + " so far.", prompt: a.good + " of " + (a.i + 1) + " so far.", choices: [[last ? "See how you did" : "Next question", function (m) {
    if (last) { roomOver(st, m, a.g + (a.g === "trivia" ? ":" + (a.sub < 0 ? "mix" : TRIVIA[a.sub][0]) : ""), a.g === "trivia" ? (a.sub < 0 ? "a mix" : lower(TRIVIA[a.sub][1])) : "", a.good, a.ask.length, a.good + " of " + a.ask.length, false); return; }
    a.i++; st.page = "gquiz"; sayQuestion(st, m); }], ["Back to the Game Room", function () { to(st, "gameroom"); }]], back: function () { to(st, "gameroom"); } };
};
function moneyQuestion(st, i) {
  var R = function (lo, hi) { return lo + Math.floor(rnd(st) * (hi - lo + 1)); }, things = shuffle(st, [["the diapers", 8, 14], ["the milk", 3, 7], ["the wet wipes", 2, 6], ["the little socks", 3, 8], ["the picture book", 5, 12], ["the bananas", 2, 5], ["the soap", 2, 6]]), A = things[0], B = things[1], x = R(A[1], A[2]), y = R(B[1], B[2]), four = function (r, unit, t, why) {
    var s = [r], d, o; while (s.length < 4) { d = r + R(-5, 6); if (d > 0 && s.indexOf(d) < 0) s.push(d); } o = shuffle(st, s); return { t: t, o: o.map(function (n) { return n + unit; }), r: o.indexOf(r), w: why }; };
  var kind = i % 4, pay, n, p, better, big;
  if (kind === 0) return four(x + y, " coins", upper(A[0]) + " cost " + x + " coins, and " + B[0] + " cost " + y + ". How much is that together?", x + " and " + y + " make " + (x + y) + ".");
  if (kind === 1) { pay = x < 10 ? 10 : 20; if (pay === x) pay += 10; return four(pay - x, pay - x === 1 ? " coin" : " coins", "You buy " + A[0] + " for " + x + " coins, and you pay with " + pay + ". How much do you get back?", pay + " take away " + x + " is " + (pay - x) + "."); }
  if (kind === 2) { n = R(3, 6); p = R(2, 5); return four(n * p, " coins", "One jar of baby food costs " + p + " coins. You need " + n + " jars. How much is that?", n + " times " + p + " is " + n * p + "."); }
  p = R(4, 8); better = rnd(st) < 0.5; big = better ? 2 * p - R(1, 2) : 2 * p + R(1, 2);
  return { t: "Which is the better buy? A pack of 10 diapers for " + p + " coins, or a pack of 20 diapers for " + big + " coins?", o: ["10 diapers for " + p + " coins", "20 diapers for " + big + " coins"], r: better ? 1 : 0, w: "Two small packs are 20 diapers for " + 2 * p + " coins. The big pack costs " + big + "." };
}

// ---- The matching game. A card is pair * 2 + side.
function cardFace(a, c) { var p = c >> 1; return a.kind === "same" ? HEAR[p][1].replace(/^(an?|the) /, "") : PAIRS[p][c & 1]; }
function startMatch(st, m, lv) {
  var L = MATCH_LEVELS[lv], pool = [], i, cards = [];
  for (i = 0; i < (L[0] === "same" ? HEAR.length : PAIRS.length); i++) pool.push(i);
  shuffle(st, pool).slice(0, L[1]).forEach(function (p) { cards.push(p * 2, p * 2 + 1); });
  snd(m, "paper"); to(st, "gmatch", { g: "match", lv: lv, kind: L[0], cards: shuffle(st, cards), done: [], open: -1, miss: [], turns: 0, f: 0 });
}
PAGES.gmatch = function (st, a) {
  var pairs = a.cards.length / 2, found = a.done.length / 2;
  return { title: "Matching game", text: (a.open >= 0 ? "Open one more card." : "Open a card.") + " Pairs found: " + found + " of " + pairs + ".", prompt: a.open < 0 && !a.turns ? a.cards.length + " cards. Open a card." : "", focus: a.f, choices: a.cards.map(function (c, i) {
    var face = cardFace(a, c), isOpen = a.open === i, done = a.done.indexOf(i) >= 0;
    return ["Card " + (i + 1) + ", " + (done ? face + ", found" : isOpen || a.miss.indexOf(i) >= 0 ? face : "closed"), function (m) { flip(st, m, i); }]; }), back: function () { to(st, "gameroom"); } };
};
function flip(st, m, i) {
  var a = st.arg, c = a.cards[i], face = cardFace(a, c), first; a.f = i;
  if (a.done.indexOf(i) >= 0) { w(m, "Card " + (i + 1) + " is " + face + ". That pair is found already."); return; }
  if (a.open === i) { w(m, "Card " + (i + 1) + ", " + face + ", is open already. Choose another one."); return; }
  a.miss = []; snd(m, "page"); if (a.kind === "same") snd(m, HEAR[c >> 1][0]); w(m, "Card " + (i + 1) + ": " + face + ".");
  if (a.open < 0) { a.open = i; return; }
  first = a.open; a.open = -1; a.turns++;
  if (a.cards[first] >> 1 !== c >> 1) { a.miss = [first, i]; snd(m, "miss"); w(m, "Card " + (first + 1) + " is " + cardFace(a, a.cards[first]) + ". Not a pair. They close again."); return; }
  a.done.push(first, i); snd(m, "right"); if (a.kind === "go") { snd(m, PAIRS[c >> 1][2]); w(m, upper(PAIRS[c >> 1][0]) + " and " + PAIRS[c >> 1][1] + " go together!"); } else w(m, "A pair!");
  if (a.done.length < a.cards.length) return;
  var pairs = a.cards.length / 2, extra = a.turns - pairs; roomOver(st, m, "match:" + a.lv, lower(MATCH_LEVELS[a.lv][2]), extra <= pairs ? 9 : extra <= pairs * 2 ? 6 : 3, 9, plural(a.turns, "turn"), true, a.turns);
}

// ---- The bag and the band: hear a list, and give it back in the same order. It grows by one every round.
function echoWord(g, n) { return g === "bag" ? BAG[n] : BAND[n][1]; }
function startEcho(st, m, g, n) { var i; to(st, "gecho", { g: g, start: n, list: [], hearts: 3, best: 0, i: 0, last: -1, f: 0 }); for (i = 0; i < n; i++) growEcho(st); playEcho(st, m); }
function growEcho(st) {
  var a = st.arg, n; do { n = Math.floor(rnd(st) * (a.g === "bag" ? BAG.length : BAND.length)); } while (a.g === "bag" ? a.list.indexOf(n) >= 0 : a.list.length > 1 && a.list[a.list.length - 1] === n && a.list[a.list.length - 2] === n);
  a.list.push(n);
}
function playEcho(st, m) {
  var a = st.arg, others; a.i = 0; a.last = -1; a.f = 0; st.page = "gecho";
  a.list.forEach(function (n) { if (a.g === "bag") vo(st, m, "gbag", n); else snd(m, BAND[n][0]); });
  if (a.g === "bag") { others = shuffle(st, BAG.map(function (x, n) { return n; }).filter(function (n) { return a.list.indexOf(n) < 0; })).slice(0, Math.max(2, 6 - a.list.length)); a.opts = shuffle(st, a.list.concat(others)); } else a.opts = [0, 1, 2, 3];
}
PAGES.gecho = function (st, a, m) {
  var bag = a.g === "bag", all = a.list.map(function (n) { return bag ? BAG[n] : lower(BAND[n][1]); });
  return { title: roomGame(a.g)[1] + ", " + a.list.length + (bag ? " things" : " sounds"), text: (bag ? (heard(m, "gbag_") ? "That is the list." : "In the bag: " + all.join(", ") + ".") : "The music: " + all.join(", ") + ".") + " Tries left: " + a.hearts + ".", prompt: "Tries left: " + a.hearts + ".",
    choices: [[bag ? "Pack the bag" : "My turn to play", function () { st.page = "gback"; a.i = 0; a.f = 0; }], ["Hear it one more time", function (m2) { playEcho(st, m2); }]], back: function () { to(st, "gameroom"); } };
};
PAGES.gback = function (st, a) {
  var bag = a.g === "bag";
  return { title: bag ? "Pack the bag" : "Your turn to play", text: (bag ? "Thing " : "Sound ") + (a.i + 1) + " of " + a.list.length + ".", tail: a.i ? "" : numbered(a.opts.map(function (n) { return echoWord(a.g, n); })), focus: a.f, choices: a.opts.map(function (n, at) { return [upper(echoWord(a.g, n)), function (m) { echoed(st, m, n, at); }]; }), back: function () { to(st, "gameroom"); } };
};
function echoed(st, m, n, at) {
  var a = st.arg, bag = a.g === "bag", want = a.list[a.i], who = roomGame(a.g)[2], max = bag ? 8 : 10, over = function (won) { roomOver(st, m, a.g, "", won ? 9 : a.best >= a.start + 3 ? 9 : a.best >= a.start ? 6 : 3, 9, "a list of " + a.best, false, a.best); };
  a.f = at; a.last = n;
  if (n !== want) {
    a.hearts--; snd(m, "miss"); vo(st, m, "gn_" + who); w(m, "Number " + (a.i + 1) + " was: " + lower(echoWord(a.g, want)) + ".");
    if (a.hearts <= 0) { over(false); return; }
    playEcho(st, m); return;
  }
  snd(m, bag ? "zip" : BAND[n][0]); a.i++; if (a.i < a.list.length) return;
  a.best = a.list.length; snd(m, "right"); vo(st, m, "gy_" + who); w(m, "All " + a.best + " right!");
  if (a.best >= max) { over(true); return; }
  growEcho(st); w(m, "Now one more."); playEcho(st, m);
}

// ---- The hidden picture. Nine places: five things from the list, three other things, and one place with nothing.
function hideLevels(st) { var L = st.gr.lev; if (!L || !Array.isArray(L.stars)) L = st.gr.lev = { open: 1, stars: [], tries: 0 }; return L; }
function hideNext(st) { var L = hideLevels(st), i; for (i = 0; i < L.open; i++) if (!L.stars[i]) return i; return L.open - 1; }
function levelName(n) { return "Level " + (n + 1) + ", " + lower(HIDEOUTS[n % 6][0]); }
function startLevel(st, m, n) { var S = HIDE_STAGES[Math.floor(n / 6)]; startHide(st, m, n % 6, S[3], n); w(m, "Level " + (n + 1) + ", stage " + S[0] + ". Find " + S[1] + " things. You may make " + S[4] + " mistakes."); }
PAGES.ghlevels = function (st) {
  var L = hideLevels(st), a = []; for (var i = 0; i < L.open; i++) a.push(i);
  return { title: "Levels of the hidden picture", text: plural(L.open, "level") + " of 30 " + (L.open === 1 ? "is" : "are") + " open. You have " + plural(L.stars.reduce(function (x, y) { return x + (y || 0); }, 0), "star") + " of 90. Pass a level to open the next one. The stages are " + listing(HIDE_STAGES.map(function (s) { return s[0]; })) + ".", choices: a.map(function (n) { return [levelName(n) + (L.stars[n] ? ", " + plural(L.stars[n], "star") : ", not passed yet"), function (m) { startLevel(st, m, n); }]; }), back: function () { to(st, "glevel", { g: "hide" }); } };
};
PAGES.gfree = function (st, a) {
  return { title: "Free play", text: "Choose a picture. Five things are hiding, and you may guess as often as you like.", prompt: a.f ? "" : "Choose a picture.", focus: a.f, choices: HIDEOUTS.map(function (h, i) { return [h[0], function (m) { startHide(st, m, i, st.gr.hard); }]; }).concat([["Grandma's clues: " + (st.gr.hard ? "hard" : "easy"), function (m) { st.gr.hard = st.gr.hard ? 0 : 1; a.f = 6; snd(m, "click"); w(m, "Grandma's clues are " + (st.gr.hard ? "hard" : "easy") + " now."); }]]), back: function () { to(st, "glevel", { g: "hide" }); } };
};
// After a level: the next one opens when you pass, or after three tries.
function levelOver(st, m) {
  var a = st.arg, n = a.lvl, L = hideLevels(st), most = HIDE_STAGES[Math.floor(n / 6)][4], ok = a.wrong <= most, stars = a.wrong === 0 || a.wrong * 3 <= most ? 3 : 2, passed, sum;
  if (ok) { L.stars[n] = Math.max(L.stars[n] || 0, stars); vo(st, m, "ghpass"); } else { vo(st, m, "ghagain", 0); w(m, "You made " + a.wrong + " mistakes, and " + most + " are allowed."); }
  if (n === L.open - 1) { L.tries++; if ((ok || L.tries >= 3) && L.open < 30) { L.open++; L.tries = 0; snd(m, "sparkle"); w(m, "Level " + L.open + " is open now."); } }
  passed = L.stars.filter(Boolean).length; sum = L.stars.reduce(function (x, y) { return x + (y || 0); }, 0);
  if (passed >= 10) badge(st, m, "hide10"); if (passed === 30 && st.badges.indexOf("hide30") < 0) { vo(st, m, "ghall", 0); badge(st, m, "hide30"); }
  delete st.gr.best["hide:levels"]; roomOver(st, m, "hide:levels", "", ok ? stars === 3 ? 9 : 6 : 3, 9, "level " + (n + 1) + (ok ? " passed" : " not passed yet"), false, 0);
  st.gr.best["hide:levels"] = [passed + " of 30 levels, " + plural(sum, "star"), "levels", passed]; st.arg.lvl = n; st.arg.ok = ok ? 1 : 0;
}
function startHide(st, m, sc, hard, lvl) {
  var S = lvl === undefined ? HIDE_STAGES[2] : HIDE_STAGES[Math.floor(lvl / 6)], things = shuffle(st, HIDDEN.map(function (h, i) { return i; })).slice(0, S[1] + S[2]), at = things.slice(), k; while (at.length < 9) at.push(-1);
  snd(m, "sparkle"); k = { g: "hide", sc: sc, hard: hard ? 1 : 0, list: things.slice(0, S[1]), at: shuffle(st, at), done: [], saw: [], wrong: 0, f: 0, first: 1 }; if (lvl !== undefined) k.lvl = lvl; to(st, "ghide", k);
}
function hideLeft(a) { return a.list.filter(function (n) { return a.done.indexOf(a.at.indexOf(n)) < 0; }); }
function hideWords(a) { return "Still to find: " + listing(hideLeft(a).map(function (n) { return "the " + HIDDEN[n][0]; })) + "."; }
PAGES.ghide = function (st, a) {
  var S = HIDEOUTS[a.sc];
  return { title: a.lvl === undefined ? "Hidden picture: " + lower(S[0]) : levelName(a.lvl), text: hideWords(a) + (a.lvl === undefined ? "" : " Mistakes: " + a.wrong + " of " + HIDE_STAGES[Math.floor(a.lvl / 6)][4] + "."), prompt: a.first ? hideWords(a) : hideLeft(a).length + " still to find.", tail: a.first ? numbered(S[3].map(function (p) { return p[0]; })) : "", focus: a.f, choices: S[3].map(function (p, i) {
    var it = a.at[i], done = a.done.indexOf(i) >= 0;
    return [upper(p[0]) + ", " + CORNERS[i] + (done ? (it < 0 ? ": nothing" : ": " + HIDDEN[it][0] + (a.list.indexOf(it) < 0 ? ", not on the list" : ", found")) : a.saw.indexOf(i) >= 0 ? ": something is there" : ""), function (m) { lookIn(st, m, i); }]; }).concat([["What am I looking for?", function (m) { a.f = 9; a.first = 0; w(m, hideWords(a)); }]]), back: function () { to(st, "gameroom"); } };
};
function lookIn(st, m, i) {
  var a = st.arg, it = a.at[i], p = HIDEOUTS[a.sc][3][i]; a.f = i; a.first = 0; snd(m, p[3]);
  if (a.done.indexOf(i) >= 0) { w(m, it < 0 ? "There is nothing here." : "You know this one. It is the " + HIDDEN[it][0] + "."); return; }
  if (it < 0) { a.done.push(i); vo(st, m, "ghideno"); return; }
  if (a.saw.indexOf(i) < 0) a.saw.push(i);
  a.p = i; st.page = "glook"; vo(st, m, "ghide", it + (a.hard ? HIDDEN.length : 0));
}
PAGES.glook = function (st, a, m) {
  var it = a.at[a.p], place = HIDEOUTS[a.sc][3][a.p][0], left = hideLeft(a), names = left.map(function (n) { return "The " + HIDDEN[n][0]; }).concat(["Something that is not on my list"]);
  return { title: "Behind " + place, text: (heard(m, "ghide_") ? "" : HIDDEN[it][a.hard ? 2 : 1] + " ") + "What is it?", prompt: "What is it?", tail: numbered(names), choices: names.map(function (x, n) { return [x, function (m2) { hideSay(st, m2, n < left.length ? left[n] : -1); }]; }).concat([["Look somewhere else first", function () { st.page = "ghide"; }]]), back: function () { st.page = "ghide"; } };
};
function hideSay(st, m, n) {
  var a = st.arg, it = a.at[a.p], wanted = a.list.indexOf(it) >= 0;
  if (n !== (wanted ? it : -1)) { a.wrong++; snd(m, "miss"); vo(st, m, "gn_gran"); w(m, HIDDEN[it][a.hard ? 2 : 1] + " Try again."); return; }
  a.done.push(a.p); st.page = "ghide"; snd(m, HIDDEN[it][3]);
  if (!wanted) { w(m, "Right. It is the " + HIDDEN[it][0] + ", and that is not on the list."); return; }
  snd(m, "right"); vo(st, m, "gy_gran"); w(m, "You found the " + HIDDEN[it][0] + ", behind " + HIDEOUTS[a.sc][3][a.p][0] + ".");
  if (!hideLeft(a).length && a.lvl !== undefined) levelOver(st, m);
  else if (!hideLeft(a).length) roomOver(st, m, "hide:" + a.sc + (a.hard ? "h" : ""), lower(HIDEOUTS[a.sc][0]) + (a.hard ? ", hard" : ""), a.wrong < 2 ? 9 : a.wrong < 5 ? 6 : 3, 9, "everything found with " + (a.wrong ? plural(a.wrong, "mistake") : "no mistakes"), true, a.wrong);
}
// The drawings. d has the tools of sceneOps; x and y are the middle, z is half the size.
function drawThing(d, n, x, y, z) {
  var name = HIDDEN[n][0], c = function (col, a, b, r, q) { d.e(col, x + a * z, y + b * z, r * z, (q === undefined ? r : q) * z); }, b = function (col, a, e, f, h) { d.r(col, x + a * z, y + e * z, f * z, h * z); }, p = function (col, list) { d.poly(col, list.map(function (v, i) { return (i % 2 ? y : x) + v * z; })); }, i, s = [];
  if (name === "teddy bear") { c("#8a5a34", -0.6, -0.65, 0.32); c("#8a5a34", 0.6, -0.65, 0.32); c("#e0b98c", -0.6, -0.65, 0.17); c("#e0b98c", 0.6, -0.65, 0.17); c("#8a5a34", 0, 0, 0.85); c("#1d1714", -0.3, -0.15, 0.1); c("#1d1714", 0.3, -0.15, 0.1); c("#e0b98c", 0, 0.3, 0.38, 0.28); c("#1d1714", 0, 0.2, 0.12, 0.08); }
  else if (name === "sock") { for (i = 0; i < 5; i++) b(i % 2 ? "#ffffff" : "#d02f3c", -0.45, -1 + i * 0.28, 0.75, 0.29); c("#d02f3c", 0.2, 0.62, 0.75, 0.36); c("#ffffff", 0.72, 0.62, 0.24, 0.28); }
  else if (name === "ball") { c("#2f6fd0", 0, 0, 0.9); b("#ffffff", -0.88, -0.16, 1.76, 0.3); c("#9cc3ff", -0.35, -0.5, 0.16); }
  else if (name === "baby bottle") { c("#e8a87c", 0, -0.85, 0.16, 0.22); b("#3f69a8", -0.36, -0.7, 0.72, 0.24); b("#ffffff", -0.42, -0.46, 0.84, 1.4); for (i = 0; i < 4; i++) b("#3f69a8", 0.1, -0.2 + i * 0.27, 0.32, 0.06); }
  else if (name === "rubber duck") { c("#ffd21f", 0.1, 0.4, 0.85, 0.52); c("#ffd21f", -0.3, -0.35, 0.48); p("#f08a00", [-0.72, -0.45, -1.15, -0.25, -0.7, -0.12]); c("#1d1714", -0.42, -0.45, 0.08); p("#ffd21f", [0.7, 0.3, 1.1, -0.1, 0.95, 0.5]); }
  else if (name === "key") { c("#d9a400", 0, -0.6, 0.4); c("#fff6d6", 0, -0.6, 0.18); b("#d9a400", -0.1, -0.25, 0.22, 1.25); b("#d9a400", 0.1, 0.5, 0.35, 0.16); b("#d9a400", 0.1, 0.8, 0.28, 0.16); }
  else if (name === "star") { for (i = 0; i < 10; i++) s.push((i % 2 ? 0.42 : 1) * Math.sin(i * Math.PI / 5), -(i % 2 ? 0.42 : 1) * Math.cos(i * Math.PI / 5)); p("#ffc800", s); }
  else if (name === "winter hat") { c("#ffffff", 0, -0.75, 0.26); p("#7a3fb0", [-0.75, 0.45, -0.55, -0.3, 0, -0.62, 0.55, -0.3, 0.75, 0.45]); b("#b58be0", -0.85, 0.4, 1.7, 0.35); }
  else if (name === "book") { b("#1f7a45", -0.75, -0.85, 1.5, 1.7); b("#ffffff", 0.6, -0.78, 0.12, 1.56); b("#f4e3a1", -0.45, -0.5, 0.85, 0.3); b("#145a31", -0.75, -0.85, 0.16, 1.7); }
  else if (name === "spoon") { c("#aab4bd", 0, -0.6, 0.34, 0.42); c("#dfe5ea", 0, -0.62, 0.2, 0.28); b("#aab4bd", -0.09, -0.25, 0.18, 1.25); }
  else if (name === "toy car") { p("#d6252f", [-0.55, -0.1, -0.3, -0.6, 0.35, -0.6, 0.6, -0.1]); p("#cfeaf8", [-0.35, -0.14, -0.2, -0.48, 0.27, -0.48, 0.42, -0.14]); b("#d6252f", -1, -0.12, 2, 0.5); c("#1d1714", -0.55, 0.42, 0.28); c("#1d1714", 0.55, 0.42, 0.28); c("#cccccc", -0.55, 0.42, 0.12); c("#cccccc", 0.55, 0.42, 0.12); }
  else if (name === "cup") { c("#ee7d1a", 0.6, 0, 0.38, 0.42); c("#fdf1d8", 0.6, 0, 0.2, 0.24); b("#ee7d1a", -0.65, -0.65, 1.25, 1.35); c("#a34f08", -0.02, -0.65, 0.62, 0.16); }
  else if (name === "apple") { b("#6b4a2b", -0.05, -1, 0.12, 0.4); c("#3f9142", 0.32, -0.8, 0.28, 0.14); c("#d02f3c", -0.28, 0.05, 0.62, 0.72); c("#d02f3c", 0.28, 0.05, 0.62, 0.72); c("#ff9b9b", -0.45, -0.2, 0.13); }
  else if (name === "banana") { p("#ffd93b", [-1, -0.45, -0.75, -0.6, -0.45, 0, 0, 0.22, 0.45, 0, 0.75, -0.6, 1, -0.45, 0.75, 0.3, 0.3, 0.65, -0.3, 0.65, -0.75, 0.3]); c("#6b4a2b", -0.88, -0.55, 0.12); c("#6b4a2b", 0.88, -0.55, 0.12); }
  else if (name === "umbrella") { for (i = 0; i <= 12; i++) s.push(-Math.cos(i * Math.PI / 12), -0.05 - 0.85 * Math.sin(i * Math.PI / 12)); p("#ec5fa0", s); p("#ffb3d4", [-0.35, -0.05, 0, -0.9, 0.35, -0.05]); b("#5e4126", -0.05, -0.05, 0.1, 0.95); b("#5e4126", -0.3, 0.82, 0.3, 0.1); }
  else if (name === "toy fish") { p("#ff8a1f", [0.5, 0, 1.05, -0.5, 1.05, 0.5]); p("#d9660a", [-0.2, -0.4, 0.15, -0.9, 0.35, -0.35]); c("#ff8a1f", -0.15, 0, 0.8, 0.52); c("#ffffff", -0.58, -0.1, 0.14); c("#1d1714", -0.6, -0.1, 0.07); }
  else if (name === "flower") { b("#3f9142", -0.06, 0, 0.12, 1); for (i = 0; i < 6; i++) c("#f06fae", 0.42 * Math.cos(i * Math.PI / 3), -0.35 + 0.42 * Math.sin(i * Math.PI / 3), 0.28); c("#ffd43b", 0, -0.35, 0.24); }
  else { p("#b98d5a", [-0.9, -1, -0.75, -1, -0.05, -0.42, -0.2, -0.36]); p("#b98d5a", [0.9, -1, 0.75, -1, 0.05, -0.42, 0.2, -0.36]); b("#2f6fd0", -0.8, -0.3, 1.6, 0.95); b("#f4c430", -0.8, -0.12, 1.6, 0.1); b("#f4c430", -0.8, 0.45, 1.6, 0.1); c("#fff6e0", 0, -0.3, 0.8, 0.22); }
}
// With hard clues the things hide deeper.
function peek(d, a, n, kind, x, y, z) { var deep = a.hard ? z * 0.38 : 0, side = kind === "cloth" || kind === "trunk"; drawThing(d, n, side ? x + deep : x, side ? y : y + deep, z); }
// A place that hides the lower half, or the right half, of what is behind it.
function drawPlace(d, kind, col, x, y, z) {
  if (kind === "cloth") { d.r(col, x + z * 0.05, y - z * 1.25, z * 1.45, z * 2.5); [0.35, 0.75, 1.15].forEach(function (k) { d.r("#ffffff", x + z * k, y - z * 1.25, z * 0.07, z * 2.5); }); }
  else if (kind === "trunk") { d.r(col, x + z * 0.02, y - z * 1.25, z * 0.95, z * 2.5); d.r("#3d2a18", x + z * 0.3, y - z * 0.9, z * 0.08, z * 0.8); d.r("#3d2a18", x + z * 0.6, y - z * 0.1, z * 0.08, z * 0.9); }
  else if (kind === "mound") { for (var i = 0, half = []; i <= 14; i++) half.push(x - z * 1.6 * Math.cos(i * Math.PI / 14), y + z * 1.25 - z * 1.25 * Math.sin(i * Math.PI / 14)); d.poly(col, half); }
  else if (kind === "bush") { [[-0.95, 0.8, 0.62], [0, 0.65, 0.72], [0.95, 0.8, 0.62]].forEach(function (b) { d.e(col, x + z * b[0], y + z * b[1], z * b[2], z * b[2]); }); }
  else if (kind === "water") { d.r(col, x - z * 1.6, y + z * 0.15, z * 3.2, z * 1.1); [0.35, 0.75].forEach(function (k, i) { d.r("#ffffff", x - z * (1.2 - i * 0.7), y + z * k, z * 1.1, z * 0.07); }); }
  else { d.r(col, x - z * 1.5, y + z * 0.08, z * 3, z * 1.17); d.r("#ffffff", x - z * 1.5, y + z * 0.08, z * 3, z * 0.09); d.e("#ffffff", x, y + z * 0.7, z * 0.12, z * 0.12); }
}

// ---- The end of every game: stars, coins, the best score, and a happy child.
function roomOver(st, m, key, part, score, max, words, less, number) {
  var a = st.arg, g = roomGame(a.g), k = cur(st), r = score / max, stars = r >= 0.9 ? 3 : r >= 0.6 ? 2 : 1, B = st.gr.best, n = number !== undefined ? number : score, coins = 20 + stars * 20, was = B[key], record = !was || (less ? n < was[2] : n > was[2]);
  if (record) B[key] = [words, part, n];
  st.coins += coins; if (stars === 3) snd(m, "applause"); vo(st, m, stars === 3 ? "gwin" : "gend");
  w(m, upper(words) + ", " + plural(stars, "star") + ". You get " + coins + " coins." + (record && was ? " That is a new record!" : ""));
  up(k, { fun: 18 + stars * 5, love: 6, rest: -3 }); pass(st, 15); if (k.log.acts.indexOf(g[4]) < 0) k.log.acts.push(g[4]);
  if (a.g === "trivia" && score === max) badge(st, m, "trivia");
  if (stars === 3) { st.gr.won = st.gr.won || []; if (st.gr.won.indexOf(a.g) < 0) st.gr.won.push(a.g); if (ROOMGAMES.every(function (x) { return BOTGAMES.indexOf(x[0]) >= 0 || st.gr.won.indexOf(x[0]) >= 0; })) badge(st, m, "allgames"); }
  did(st, m, "room", k); if (st.stats.room >= 10) badge(st, m, "room10");
  to(st, "gover", { g: a.g, stars: stars, words: words, hard: a.hard, again: BOTGAMES.indexOf(a.g) >= 0 ? a.lv : a.g === "hide" ? a.sc : a.g === "match" ? a.lv : a.g === "trivia" ? a.sub : a.start || 0 });
}
PAGES.gover = function (st, a) {
  var g = roomGame(a.g), kid = cur(st), L = hideLevels(st), again = function (m) { startLevel(st, m, a.lvl); };
  if (a.lvl !== undefined) return { title: a.ok ? levelName(a.lvl) + ": passed" : levelName(a.lvl) + ": not yet", text: kid.name + (a.ok ? " claps for you." : " says, try again!"), choices: (a.ok ? [] : [["Play this level again", again]]).concat(a.lvl + 1 < L.open ? [["Next: " + lower(levelName(a.lvl + 1)), function (m) { startLevel(st, m, a.lvl + 1); }]] : []).concat(a.ok ? [["Play this level again", again]] : []).concat([["Choose a level", function () { to(st, "ghlevels"); }], ["Another game", function () { to(st, "gameroom"); }], ["My best scores", function () { to(st, "gscores"); }], ["Back home", function (m) { home(st, m); }]]), back: function () { to(st, "ghlevels"); } };
  return { title: g[1] + ": the end", text: kid.name + (stageNo(kid) >= 5 ? " wants to play again." : " watched the whole game from your lap."), choices: [["Play again", function (m) { if (BOTGAMES.indexOf(a.g) >= 0) startCards(st, m, a.g, a.again); else if (a.g === "hide") startHide(st, m, a.again, a.hard); else if (a.g === "match") startMatch(st, m, a.again); else if (a.g === "bag" || a.g === "band") startEcho(st, m, a.g, a.again); else startQuiz(st, m, a.g, a.again); }], ["Another game", function () { to(st, "gameroom"); }], ["My best scores", function () { to(st, "gscores"); }], ["Back home", function (m) { home(st, m); }]], back: function () { to(st, "gameroom"); } };
};
// For the tests: which choice is the right one now? -1 when it does not matter.
function robotChoice(st) {
  var a = st.arg, i, j;
  if (st.page === "gquiz") return question(a).right;
  if (st.page === "gback") return a.opts.indexOf(a.list[a.i]);
  if (st.page === "gmatch") { if (a.open < 0) { for (i = 0; a.done.indexOf(i) >= 0; i++); return i; } for (j = 0; j === a.open || a.cards[j] >> 1 !== a.cards[a.open] >> 1; j++); return j; }
  if (st.page === "ghide") return a.at.findIndex(function (n, q) { return a.list.indexOf(n) >= 0 && a.done.indexOf(q) < 0; });
  if (st.page === "glook") return hideLeft(a).indexOf(a.at[a.p]) >= 0 ? hideLeft(a).indexOf(a.at[a.p]) : hideLeft(a).length;
  if (/^gc|^g(level|free|hlevels)$/.test(st.page)) return 0;
  return st.page === "gecho" || st.page === "ganswer" ? 0 : -1;
}

// A tap or a click on the picture, x and y from 0 to 1: which choice is it? -1 for none.
function sceneTap(st, x, y) {
  var cols, row;
  if (/^gc/.test(st.page)) return cardTap(st, x, y);
  if (st.page === "gmatch") { cols = st.arg.cards.length / 2; row = Math.floor((y - 0.19) / 0.4); return y < 0.19 || row > 1 || x < 0 || x >= 1 ? -1 : row * cols + Math.floor(x * cols); }
  if (st.page === "ghide") return y < 0.17 || y >= 1 || x < 0 || x >= 1 ? -1 : Math.floor((y - 0.17) / 0.2767) * 3 + Math.floor(x * 3);
  if (st.page === "gback" && st.arg.g === "band") return y < 0.2 || y > 0.88 || x < 0 || x >= 1 ? -1 : Math.floor(x * 4);
  return -1;
}
// ---- The picture of a game. Returns false when this page has no picture of its own.
function gameScene(st, W, H, d) {
  var p = st.page, a = st.arg, u = H / 100, i, n, cols, cw, ch, x, y, text, size, fit = function (t, wide, big) { return Math.min(big, wide * 1.35 / Math.max(3, t.length)); };
  if (!/^g(ameroom|scores|level|quiz|answer|match|echo|back|over|hide|look|free|hlevels|c[a-z]+)$/.test(p)) return false;
  d.r("#fdf1d8", 0, 0, W, H); d.r("#7b3f63", 0, 0, W, u * 17); text = a.g ? roomGame(a.g)[1] : "The Game Room"; d.tx("#ffffff", W / 2, u * 12.5, u * 10, text);
  if (p === "gquiz" || p === "ganswer") {
    n = a.ask.length; for (i = 0; i < n; i++) { x = W * (i + 0.5) / n; d.e(i < a.res.length ? (a.res[i] ? "#2f8f4e" : "#c9414f") : i === a.i ? "#f4c430" : "#d9c9a6", x, u * 30, u * 6, u * 6); d.tx(i === a.i && i >= a.res.length ? "#2b1a14" : i < a.res.length ? "#ffffff" : "#5b4a2a", x, u * 33, u * 8, i < a.res.length ? (a.res[i] ? "+" : "x") : String(i + 1)); }
    if (p === "ganswer") { d.tx(a.res[a.i] ? "#1f6f39" : "#a32734", W / 2, u * 72, u * 22, a.res[a.i] ? "Right!" : "Not this time"); } else { d.child(cur(st), W * 0.3, u * 55, u * 11, false); d.tx("#7b3f63", W * 0.62, u * 82, u * 44, a.g === "sound" ? "..." : "?"); }
    return true;
  }
  if (/^gc/.test(p) && cardScene(st, W, H, d)) return true;
  if (p === "ghide") {
    d.r(HIDEOUTS[a.sc][1], 0, u * 17, W, H); d.r(HIDEOUTS[a.sc][2], 0, u * 72, W, u * 28);
    HIDEOUTS[a.sc][3].forEach(function (q, j) {   // found things stand in front, the others peek out
      var it = a.at[j], done = a.done.indexOf(j) >= 0, z = u * 10; x = W * (j % 3 + 0.5) / 3; y = u * (31 + Math.floor(j / 3) * 27.6);
      if (it >= 0 && !done) peek(d, a, it, q[1], x, y - z * 0.1, z * 0.95); drawPlace(d, q[1], q[2], x, y, z); if (it >= 0 && done) { d.e("#ffffff", x, y, z * 1.15, z * 1.15); drawThing(d, it, x, y, z * 0.8); }
      d.e("#ffffff", x - W / 6 + u * 5, y - u * 8, u * 4.2, u * 4.2); d.tx("#2b1a14", x - W / 6 + u * 5, y - u * 5.6, u * 6.5, String(j + 1)); });
    return true;
  }
  if (p === "glook") { n = HIDEOUTS[a.sc][3][a.p]; d.r(HIDEOUTS[a.sc][1], 0, u * 17, W, H); d.r(HIDEOUTS[a.sc][2], 0, u * 85, W, u * 15); peek(d, a, a.at[a.p], n[1], W / 2, u * 53, u * 29); drawPlace(d, n[1], n[2], W / 2, u * 57, u * 31); return true; }
  if (p === "gmatch") {
    n = a.cards.length; cols = n / 2; cw = W / cols; ch = u * 40;
    a.cards.forEach(function (c, q) {
      var done = a.done.indexOf(q) >= 0, open = done || a.open === q || a.miss.indexOf(q) >= 0, face = cardFace(a, c); x = (q % cols) * cw + cw * 0.05; y = u * 19 + Math.floor(q / cols) * u * 40;
      d.r(done ? "#1f6f39" : a.open === q ? "#e08a00" : "#7b3f63", x, y, cw * 0.9, ch * 0.93); d.r(done ? "#dff3e3" : open ? "#ffffff" : "#a85f8c", x + u, y + u, cw * 0.9 - 2 * u, ch * 0.93 - 2 * u);
      d.tx(open ? "#5b4a2a" : "#ffffff", x + cw * 0.45, open ? y + u * 10 : y + u * 26, open ? u * 8 : u * 22, String(q + 1)); if (open) d.tx("#1d1714", x + cw * 0.45, y + u * 26, fit(face, cw * 0.85, u * 14), face); });
    return true;
  }
  if (p === "gecho" || p === "gback") {
    if (a.g === "band") BAND.forEach(function (b, q) { x = W * (q + 0.5) / 4; if (a.last === q) d.e("#2b1a14", x, u * 50, u * 23, u * 23); d.e(b[2], x, u * 50, u * 20, u * 20); d.tx(q === 1 ? "#2b1a14" : "#ffffff", x, u * 55, u * 16, String(q + 1)); d.tx("#2b1a14", x, u * 84, fit(b[1], W / 4, u * 9), b[1]); });
    else { d.e("#3f69a8", W * 0.5, u * 36, u * 16, u * 14); d.e("#fdf1d8", W * 0.5, u * 36, u * 11, u * 10); d.r("#3f69a8", W * 0.5 - u * 36, u * 38, u * 72, u * 42); d.r("#2d4f82", W * 0.5 - u * 36, u * 50, u * 72, u * 3); d.tx("#ffffff", W * 0.5, u * 71, u * 15, (p === "gback" ? a.i : 0) + " of " + a.list.length); }
    for (i = 0; i < a.hearts; i++) d.e("#e2475f", W * 0.5 + (i - 1) * u * 12, u * 93, u * 4, u * 4);
    return true;
  }
  if (p === "gover") { for (i = 0; i < 3; i++) { var pts = [], z; for (z = 0; z < 10; z++) { size = u * (z % 2 ? 5 : 12); pts.push(W * 0.5 + (i - 1) * u * 28 + size * Math.sin(z * Math.PI / 5), u * 34 - size * Math.cos(z * Math.PI / 5)); } d.poly(i < a.stars ? "#f0ab00" : "#d9c9a6", pts); } d.child(cur(st), W * 0.5, u * 60, u * 10, false); return true; }
  d.child(cur(st), W * 0.5, u * 42, u * 14, false); ["#e2475f", "#3f69a8", "#5aa469", "#f4c430"].forEach(function (c, q) { x = W * [0.14, 0.27, 0.73, 0.86][q]; d.r(c, x - u * 9, u * 45, u * 18, u * 28); d.tx(q === 3 ? "#2b1a14" : "#ffffff", x, u * 65, u * 18, ["?", "A", "B", "!"][q]); });
  return true;
}
