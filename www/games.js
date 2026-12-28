// SPDX-License-Identifier: AGPL-3.0-or-later
// Single Parenting: the Game Room. Nine games that never hurry. Questions and cards are in gamedata.js.
// Everything can be heard, and everything can be seen. It loads after family.js and adds pages to PAGES.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
function roomGame(id) { return ROOMGAMES.find(function (g) { return g[0] === id; }); }
function toRoom(st, m) { snd(m, "toybox"); if (!st.gr.been) { st.gr.been = 1; vo(st, m, "gopen", 0); } to(st, "gameroom"); }
function heard(m, start) { return !!m && m.k.some(function (x) { return x.v && x.v.indexOf(start) === 0; }); }
function numbered(list) { return list.map(function (x, i) { return (i + 1) + ": " + x + "."; }).join(" "); }

PAGES.gameroom = function (st) {
  return { title: "The Game Room", text: "Which game shall we play? Every game gives coins, and time together with NAME.".replace("NAME", cur(st).name), prompt: "Which game shall we play?", focus: st.arg.f, choices: ROOMGAMES.map(function (g) { return [g[1], function (m) { startRoomGame(st, m, g[0]); }]; }).concat([["My best scores", function () { to(st, "gscores"); }]]), back: function () { to(st, "play"); } };
};
PAGES.gscores = function (st) {
  var B = st.gr.best, a = [];
  ROOMGAMES.forEach(function (g) { Object.keys(B).filter(function (k) { return k.split(":")[0] === g[0]; }).sort().forEach(function (k) { a.push(g[1] + (B[k][1] ? ", " + B[k][1] : "") + ": " + B[k][0] + "."); }); });
  return { title: "My best scores", text: a.length ? a.join("\n") + "\nGames played here: " + (st.stats.room || 0) + "." : "There are no scores yet. Play a game first!", choices: [["Back to the Game Room", function () { to(st, "gameroom"); }]], back: function () { to(st, "gameroom"); } };
};
function startRoomGame(st, m, id) {
  if (/^(trivia|match|bag|band)$/.test(id)) { vo(st, m, "gi_" + id, 0); to(st, "glevel", { g: id }); return; }
  vo(st, m, "gi_" + id, 0); startQuiz(st, m, id, 0);
}
var MATCH_LEVELS = [["same", 3, "Sounds, small table, 6 cards"], ["same", 4, "Sounds, medium table, 8 cards"], ["same", 5, "Sounds, large table, 10 cards"], ["go", 3, "What goes together, 6 cards"], ["go", 4, "What goes together, 8 cards"], ["go", 5, "What goes together, 10 cards"]];
PAGES.glevel = function (st, a) {
  var g = roomGame(a.g), c;
  if (a.g === "trivia") c = TRIVIA.map(function (t, i) { return [t[1], function (m) { startQuiz(st, m, "trivia", i); }]; }).concat([["A mix of everything", function (m) { startQuiz(st, m, "trivia", -1); }]]);
  else if (a.g === "match") c = MATCH_LEVELS.map(function (l, i) { return [l[2], function (m) { startMatch(st, m, i); }]; });
  else c = [["Easy, start with 2", 2], ["Medium, start with 3", 3], ["Hard, start with 4", 4]].map(function (l) { return [l[0], function (m) { startEcho(st, m, a.g, l[1]); }]; });
  return { title: g[1], text: g[3], choices: c, back: function () { to(st, "gameroom"); } };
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

// ---- The end of every game: stars, coins, the best score, and a happy child.
function roomOver(st, m, key, part, score, max, words, less, number) {
  var a = st.arg, g = roomGame(a.g), k = cur(st), r = score / max, stars = r >= 0.9 ? 3 : r >= 0.6 ? 2 : 1, B = st.gr.best, n = number !== undefined ? number : score, coins = 20 + stars * 20, was = B[key], record = !was || (less ? n < was[2] : n > was[2]);
  if (record) B[key] = [words, part, n];
  st.coins += coins; if (stars === 3) snd(m, "applause"); vo(st, m, stars === 3 ? "gwin" : "gend");
  w(m, upper(words) + ", " + plural(stars, "star") + ". You get " + coins + " coins." + (record && was ? " That is a new record!" : ""));
  up(k, { fun: 18 + stars * 5, love: 6, rest: -3 }); pass(st, 15); if (k.log.acts.indexOf(g[4]) < 0) k.log.acts.push(g[4]);
  if (a.g === "trivia" && score === max) badge(st, m, "trivia");
  if (stars === 3) { st.gr.won = st.gr.won || []; if (st.gr.won.indexOf(a.g) < 0) st.gr.won.push(a.g); if (st.gr.won.length === ROOMGAMES.length) badge(st, m, "allgames"); }
  did(st, m, "room", k); if (st.stats.room >= 10) badge(st, m, "room10");
  to(st, "gover", { g: a.g, stars: stars, words: words, again: a.g === "match" ? a.lv : a.g === "trivia" ? a.sub : a.start || 0 });
}
PAGES.gover = function (st, a) {
  var g = roomGame(a.g), kid = cur(st);
  return { title: g[1] + ": the end", text: kid.name + (stageNo(kid) >= 5 ? " wants to play again." : " watched the whole game from your lap."), choices: [["Play again", function (m) { if (a.g === "match") startMatch(st, m, a.again); else if (a.g === "bag" || a.g === "band") startEcho(st, m, a.g, a.again); else startQuiz(st, m, a.g, a.again); }], ["Another game", function () { to(st, "gameroom"); }], ["Back home", function (m) { home(st, m); }]], back: function () { to(st, "gameroom"); } };
};
// For the tests: which choice is the right one now? -1 when it does not matter.
function robotChoice(st) {
  var a = st.arg, i, j;
  if (st.page === "gquiz") return question(a).right;
  if (st.page === "gback") return a.opts.indexOf(a.list[a.i]);
  if (st.page === "gmatch") { if (a.open < 0) { for (i = 0; a.done.indexOf(i) >= 0; i++); return i; } for (j = 0; j === a.open || a.cards[j] >> 1 !== a.cards[a.open] >> 1; j++); return j; }
  return st.page === "gecho" || st.page === "ganswer" ? 0 : -1;
}

// A tap or a click on the picture, x and y from 0 to 1: which choice is it? -1 for none.
function sceneTap(st, x, y) {
  var cols, row;
  if (st.page === "gmatch") { cols = st.arg.cards.length / 2; row = Math.floor((y - 0.19) / 0.4); return y < 0.19 || row > 1 || x < 0 || x >= 1 ? -1 : row * cols + Math.floor(x * cols); }
  if (st.page === "gback" && st.arg.g === "band") return y < 0.2 || y > 0.88 || x < 0 || x >= 1 ? -1 : Math.floor(x * 4);
  return -1;
}
// ---- The picture of a game. Returns false when this page has no picture of its own.
function gameScene(st, W, H, d) {
  var p = st.page, a = st.arg, u = H / 100, i, n, cols, cw, ch, x, y, text, size, fit = function (t, wide, big) { return Math.min(big, wide * 1.35 / Math.max(3, t.length)); };
  if (!/^g(ameroom|scores|level|quiz|answer|match|echo|back|over)$/.test(p)) return false;
  d.r("#fdf1d8", 0, 0, W, H); d.r("#7b3f63", 0, 0, W, u * 17); text = a.g ? roomGame(a.g)[1] : "The Game Room"; d.tx("#ffffff", W / 2, u * 12.5, u * 10, text);
  if (p === "gquiz" || p === "ganswer") {
    n = a.ask.length; for (i = 0; i < n; i++) { x = W * (i + 0.5) / n; d.e(i < a.res.length ? (a.res[i] ? "#2f8f4e" : "#c9414f") : i === a.i ? "#f4c430" : "#d9c9a6", x, u * 30, u * 6, u * 6); d.tx(i === a.i && i >= a.res.length ? "#2b1a14" : i < a.res.length ? "#ffffff" : "#5b4a2a", x, u * 33, u * 8, i < a.res.length ? (a.res[i] ? "+" : "x") : String(i + 1)); }
    if (p === "ganswer") { d.tx(a.res[a.i] ? "#1f6f39" : "#a32734", W / 2, u * 72, u * 22, a.res[a.i] ? "Right!" : "Not this time"); } else { d.child(cur(st), W * 0.3, u * 55, u * 11, false); d.tx("#7b3f63", W * 0.62, u * 82, u * 44, a.g === "sound" ? "..." : "?"); }
    return true;
  }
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
