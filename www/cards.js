// SPDX-License-Identifier: AGPL-3.0-or-later
// Angel Love: card games with bots, in the Game Room. Go Fish, Rainbow Cards (match a color or a number, like the old
// game Crazy Eights) and Stack Race (count from 1 to 12, like the old game Spite and Malice).
// It loads after games.js. Player 0 is you; the bots are Grandma Rose, Mr. Ollie and Aunt Clara.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var CARDGAMES = ["match", "fish", "rainbow", "stack"], BOTGAMES = ["fish", "rainbow", "stack"];
var BOTS = ["", "gran", "ollie", "clara"], BOTNAMES = ["you", "Grandma Rose", "Mr. Ollie", "Aunt Clara"];
var RANKS = ["ace", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "jack", "queen", "king"];
function ranks(r) { return RANKS[r] + (r === 5 ? "es" : "s"); }
var COLORS = [["red", "#c9252f"], ["yellow", "#f4c430"], ["green", "#2f8f4e"], ["blue", "#2f5fc0"]];
var STACK_LEVELS = [[2, 5], [2, 10], [3, 5], [3, 10], [4, 5], [4, 10]];
function cardLevels(g) {
  var who = ["Grandma Rose", "Grandma Rose and Mr. Ollie", "Grandma Rose, Mr. Ollie and Aunt Clara"];
  return g === "stack" ? STACK_LEVELS.map(function (l) { return "With " + who[l[0] - 2] + (l[1] === 5 ? ", short game" : ", long game"); }) : who.map(function (x) { return "With " + x; });
}
function yours(p, you, bot) { return p ? BOTNAMES[p] + " " + bot : "You " + you; }
function options(a, list) { var pg = a.pg || 0; return numbered(list.length > 10 ? list.slice(pg * 8, pg * 8 + 8) : list); }
function leaveCards(st) { st.gr.kept = { page: st.page, arg: st.arg }; to(st, "gcards"); }

PAGES.gcards = function (st) {
  var k = st.gr.kept, c = CARDGAMES.map(function (id) { return [roomGame(id)[1], function (m) { startRoomGame(st, m, id); }]; });
  if (k && k.arg && PAGES[k.page] && roomGame(k.arg.g)) c.unshift(["Go on with " + roomGame(k.arg.g)[1] + ", where you stopped", function () { st.gr.kept = null; to(st, k.page, k.arg); }]);
  return { title: "Card games", text: "Play cards with the bots: Grandma Rose, Mr. Ollie and Aunt Clara. Or find the pairs by yourself.", choices: c, back: function () { to(st, "gameroom"); } };
};
function startCards(st, m, g, lv) {
  var a = { g: g, lv: lv, n: g === "stack" ? STACK_LEVELS[lv][0] : lv + 2 }, i;
  st.gr.kept = null; snd(m, "paper"); vo(st, m, "gb_hi_" + BOTS[a.n - 1], 0); a.hands = []; for (i = 0; i < a.n; i++) a.hands.push([]);
  ({ fish: startFish, rainbow: startRainbow, stack: startStack })[g](st, a);
}
function cardsOver(st, m, winner, tie) {
  var a = st.arg, key = a.g, W = st.gr.wins || (st.gr.wins = {}), close;
  if (winner === 0) { W[key] = (W[key] || 0) + 1; vo(st, m, "gb_lose_" + BOTS[1 + Math.floor(rnd(st) * (a.n - 1))], 0); } else if (!tie) vo(st, m, "gb_win_" + BOTS[winner], 0);
  close = a.g === "rainbow" ? a.hands[0].length <= 3 : a.g === "stack" ? a.goal[0].length <= 2 : a.books[0] >= 3;
  delete st.gr.best[key];
  roomOver(st, m, key, "", winner === 0 ? 9 : close || tie ? 6 : 3, 9, tie ? "a tie" : winner === 0 ? "you win" : BOTNAMES[winner] + " wins", false, W[key] || 0);
  st.gr.best[key] = [plural(W[key] || 0, "win"), "", W[key] || 0];
  if (BOTGAMES.every(function (g) { return W[g]; })) badge(st, m, "cards");
}
// Key B in a card game: how is the table?
function tableText(st) {
  var a = st.arg, p, t = [];
  if (!a || BOTGAMES.indexOf(a.g) < 0 || !a.hands || !/^gc/.test(st.page)) return null;
  for (p = 1; p < a.n; p++) t.push(BOTNAMES[p] + " has " + (a.g === "fish" ? plural(a.hands[p].length, "card") + " and " + plural(a.books[p], "set") : a.g === "rainbow" ? plural(a.hands[p].length, "card") : plural(a.goal[p].length, "goal card") + " left, and the top one is " + num(a.goal[p][a.goal[p].length - 1])) + ".");
  return (a.g === "fish" ? fishText(a) : a.g === "rainbow" ? rainbowText(a) : stackText(a)) + "\n" + t.join("\n");
}

// ---- Go Fish. A card is 0 to 51; its rank is the rest after dividing by 13.
function startFish(st, a) {
  var i, p; a.deck = []; for (i = 0; i < 52; i++) a.deck.push(i); a.deck = shuffle(st, a.deck); a.books = a.hands.map(function () { return 0; }); a.mem = [];
  for (p = 0; p < a.n; p++) a.hands[p] = a.deck.splice(0, a.n === 2 ? 7 : 5);
  to(st, "gcfish", a); fishSets(st, msg());
}
function count(a, p, r) { return a.hands[p].filter(function (c) { return c % 13 === r; }).length; }
function fishRanks(a, p) { return RANKS.map(function (x, r) { return r; }).filter(function (r) { return count(a, p, r); }); }
function fishText(a) { return "Your cards: " + (fishRanks(a, 0).map(function (r) { var n = count(a, 0, r); return n + " " + (n > 1 ? ranks(r) : RANKS[r]); }).join(", ") || "none") + ". Your sets: " + a.books[0] + ". Cards in the pond: " + a.deck.length + "."; }
function fishSets(st, m) {   // four of a kind are a set; an empty hand takes three new cards
  var a = st.arg, p, r;
  for (p = 0; p < a.n; p++) {
    for (r = 0; r < 13; r++) if (count(a, p, r) === 4) { a.hands[p] = a.hands[p].filter(function (c) { return c % 13 !== r; }); a.books[p]++; if (!p) snd(m, "right"); w(m, yours(p, "have", "has") + " all four " + ranks(r) + ". That is a set!"); }
    if (!a.hands[p].length && a.deck.length) { a.hands[p] = a.deck.splice(0, 3); p--; }
  }
}
function fishDone(a) { return a.books.reduce(function (x, y) { return x + y; }, 0) === 13; }
function fishTake(a, p, q, r) { var got = a.hands[q].filter(function (c) { return c % 13 === r; }); a.hands[q] = a.hands[q].filter(function (c) { return c % 13 !== r; }); a.hands[p] = a.hands[p].concat(got); a.mem = a.mem.filter(function (x) { return x[1] !== r; }).concat([[p, r]]).slice(-6); return got.length; }
function fishEnd(st, m) { var a = st.arg, best = Math.max.apply(null, a.books), who = a.books.indexOf(best), tie = a.books.filter(function (b) { return b === best; }).length > 1; w(m, "All the sets are made. " + a.books.map(function (b, p) { return upper(BOTNAMES[p]) + ": " + b; }).join(", ") + "."); cardsOver(st, m, tie ? -1 : who, tie); }
PAGES.gcfish = function (st, a) {
  var R = fishRanks(a, 0);
  return { title: "Go Fish", text: fishText(a) + " What do you ask for?", prompt: "What do you ask for?", tail: options(a, R.map(function (r) { return ranks(r) + ", you have " + count(a, 0, r); })), choices: R.map(function (r) { return [upper(ranks(r)) + ", you have " + count(a, 0, r), function (m) { a.pg = 0; var with2 = fishOthers(a); if (with2.length === 1) fishAsk(st, m, with2[0], r); else { a.r = r; st.page = "gcwho"; } }]; }), back: function () { leaveCards(st); } };
};
function fishOthers(a) { return a.hands.map(function (h, p) { return p; }).filter(function (p) { return p && a.hands[p].length; }); }
PAGES.gcwho = function (st, a) {
  var W = fishOthers(a), L = W.map(function (p) { return BOTNAMES[p] + ", " + plural(a.hands[p].length, "card"); });
  return { title: "Who do you ask for " + ranks(a.r) + "?", text: "Who do you ask for " + ranks(a.r) + "?", tail: numbered(L), choices: W.map(function (p, i) { return [L[i], function (m) { fishAsk(st, m, p, a.r); }]; }).concat([["Ask for something else", function () { st.page = "gcfish"; }]]), back: function () { st.page = "gcfish"; } };
};
function fishAsk(st, m, q, r) {
  var a = st.arg, got = fishTake(a, 0, q, r), c; st.page = "gcfish";
  if (got) { snd(m, "page"); vo(st, m, "gb_give_" + BOTS[q], 0); w(m, BOTNAMES[q] + " gives you " + got + " " + (got > 1 ? ranks(r) : RANKS[r]) + ". Go again!"); fishSets(st, m); if (fishDone(a)) fishEnd(st, m); return; }
  vo(st, m, "gb_fish_" + BOTS[q]);
  if (a.deck.length) { c = a.deck.pop(); a.hands[0].push(c); snd(m, "splash"); w(m, "You draw " + (c % 13 === 0 || c % 13 === 7 ? "an " : "a ") + RANKS[c % 13] + "."); fishSets(st, m); if (fishDone(a)) { fishEnd(st, m); return; } if (c % 13 === r) { w(m, "Just what you asked for! Go again."); return; } }
  else w(m, "The pond is empty.");
  fishBots(st, m);
}
function fishBots(st, m) {
  var a = st.arg, p, q, r, got, c, others, mine, tip, turns = 0;
  do {
    for (p = 1; p < a.n; p++) while (a.hands[p].length && turns++ < 400) {
      others = a.hands.map(function (h, i) { return i; }).filter(function (i) { return i !== p && a.hands[i].length; }); if (!others.length) break;
      mine = fishRanks(a, p); tip = a.mem.filter(function (x) { return x[0] !== p && mine.indexOf(x[1]) >= 0 && others.indexOf(x[0]) >= 0; });
      if (tip.length && rnd(st) < 0.6) { q = tip[tip.length - 1][0]; r = tip[tip.length - 1][1]; } else { q = pick(st, others); r = pick(st, mine); }
      if (!q) vo(st, m, "gf_" + BOTS[p], r);
      got = fishTake(a, p, q, r); w(m, BOTNAMES[p] + " asks " + BOTNAMES[q] + " for " + ranks(r) + (got ? ", and gets " + got + "." : ". Go fish!"));
      if (got) { fishSets(st, m); if (fishDone(a)) { fishEnd(st, m); return; } continue; }
      if (!q) pv(st, m, "fish");
      if (!a.deck.length) break;
      c = a.deck.pop(); a.hands[p].push(c); fishSets(st, m); if (fishDone(a)) { fishEnd(st, m); return; }
      if (c % 13 !== r) break; w(m, BOTNAMES[p] + " fishes the right card, and goes again.");
    }
  } while (!a.hands[0].length && turns < 400);
  if (!a.hands[0].length) fishEnd(st, m);
}

// ---- Rainbow Cards. color * 20 + number; 10 skip, 11 turn around, 12 take two; 100 rainbow, 101 rainbow take four.
function cardName(c) { return c === 100 ? "rainbow card" : c === 101 ? "rainbow take four" : COLORS[Math.floor(c / 20)][0] + " " + (c % 20 < 10 ? c % 20 : ["skip", "turn around", "take two"][c % 20 - 10]); }
function startRainbow(st, a) {
  var c, v, d = [], p, i; for (c = 0; c < 4; c++) { d.push(c * 20); for (v = 1; v < 13; v++) d.push(c * 20 + v, c * 20 + v); d.push(100, 101); }
  a.deck = shuffle(st, d); a.pile = []; for (p = 0; p < a.n; p++) a.hands[p] = a.deck.splice(0, 7);
  i = a.deck.findIndex(function (x) { return x < 100 && x % 20 < 10; }); a.top = a.deck.splice(i, 1)[0]; a.col = Math.floor(a.top / 20); a.dir = 1; a.turn = 0; a.drew = -1; to(st, "gcrainbow", a);
}
function fits(a, c) { return c >= 100 || Math.floor(c / 20) === a.col || (a.top < 100 && c % 20 === a.top % 20); }
function sorted(h) { return h.slice().sort(function (x, y) { return x - y; }).filter(function (x, i, l) { return i === 0 || l[i - 1] !== x; }); }
function many(h, c) { var n = h.filter(function (x) { return x === c; }).length; return cardName(c) + (n > 1 ? ", " + n + " times" : ""); }
function onTable(a) { return cardName(a.top) + (a.top >= 100 ? ", and the color is " + COLORS[a.col][0] : ""); }
function rainbowText(a) { return "On the table: " + onTable(a) + ". Your " + plural(a.hands[0].length, "card") + ": " + sorted(a.hands[0]).map(function (c) { return many(a.hands[0], c); }).join("; ") + "."; }
function drawCards(st, a, p, n) { var got = []; while (n-- > 0) { if (!a.deck.length) { a.deck = shuffle(st, a.pile); a.pile = []; } if (!a.deck.length) break; got.push(a.deck.pop()); } a.hands[p] = a.hands[p].concat(got); return got; }
PAGES.gcrainbow = function (st, a) {
  var play = a.drew >= 0 ? [a.drew] : sorted(a.hands[0]).filter(function (c) { return fits(a, c); }), L = play.map(function (c) { return (a.drew >= 0 ? "Play the " + cardName(c) : upper(many(a.hands[0], c))); }).concat([a.drew >= 0 ? "Keep it" : "Draw a card"]);
  return { title: "Rainbow Cards", text: rainbowText(a) + (play.length ? " What do you play?" : " Nothing fits. Draw a card."), prompt: "On the table: " + onTable(a) + ". You have " + plural(a.hands[0].length, "card") + (play.length ? "." : ". Nothing fits."), tail: options(a, L), choices: L.map(function (x, i) { return [x, function (m) {
    a.pg = 0;
    if (i < play.length) { a.drew = -1; if (play[i] >= 100) { a.wild = play[i]; st.page = "gccolor"; return; } putCard(st, m, 0, play[i], -1); rainbowBots(st, m); return; }
    if (a.drew >= 0) { a.drew = -1; w(m, "You keep it."); nextTurn(a, 1); rainbowBots(st, m); return; }
    var c = drawCards(st, a, 0, 1)[0]; snd(m, "page"); if (c === undefined) w(m, "There are no cards left to draw."); else w(m, "You draw: " + cardName(c) + ".");
    if (c !== undefined && fits(a, c)) { a.drew = c; return; } nextTurn(a, 1); rainbowBots(st, m); }]; }), back: function () { leaveCards(st); } };
};
PAGES.gccolor = function (st, a) {
  return { title: "Which color?", text: "Which color should it be now? " + rainbowText(a), prompt: "Which color should it be now?", tail: numbered(COLORS.map(function (c) { return c[0]; })), choices: COLORS.map(function (c, i) { return [upper(c[0]) + ", you have " + a.hands[0].filter(function (x) { return x < 100 && Math.floor(x / 20) === i; }).length, function (m) { st.page = "gcrainbow"; putCard(st, m, 0, a.wild, i); rainbowBots(st, m); }]; }), back: function () { st.page = "gcrainbow"; } };
};
function nextTurn(a, steps) { a.turn = (a.turn + a.dir * steps + a.n * 4) % a.n; }
function putCard(st, m, p, c, col) {
  var a = st.arg, h = a.hands[p], v = c < 100 ? c % 20 : -1, next, take, got;
  h.splice(h.indexOf(c), 1); a.pile.push(a.top); a.top = c; a.col = c >= 100 ? col : Math.floor(c / 20); snd(m, "page"); w(m, yours(p, "play", "plays") + ": " + cardName(c) + (c >= 100 ? ", and the color is " + COLORS[col][0] : "") + ".");
  if (!h.length) return;
  if (h.length === 1) { if (p) vo(st, m, "gb_last_" + BOTS[p], 0); else pv(st, m, "last"); }
  if (v === 11) { a.dir = -a.dir; if (a.n > 2) w(m, "Now it goes the other way around."); }
  next = (p + a.dir + a.n) % a.n; take = v === 12 ? 2 : c === 101 ? 4 : 0;
  if (take) { got = drawCards(st, a, next, take); if (next) { if (!p) vo(st, m, "gb_take_" + BOTS[next]); w(m, BOTNAMES[next] + " takes " + take + " cards and misses a turn."); } else w(m, "You take " + take + " cards and miss a turn: " + got.map(cardName).join(", ") + "."); }
  else if (v === 10 || (v === 11 && a.n === 2)) w(m, yours(next, "miss", "misses") + " a turn.");
  nextTurn(a, take || v === 10 || (v === 11 && a.n === 2) ? 2 : 1);
}
function rainbowBots(st, m) {
  var a = st.arg, guard = 0, p, h, can, plain, c, i, best, col, got;
  while (guard++ < 300) {
    for (i = 0; i < a.n; i++) if (!a.hands[i].length) { cardsOver(st, m, i, false); return; }
    p = a.turn; if (!p) return;
    h = a.hands[p]; can = h.filter(function (x) { return fits(a, x); });
    if (!can.length) { got = drawCards(st, a, p, 1)[0]; w(m, BOTNAMES[p] + " draws a card."); if (got !== undefined && fits(a, got)) can = [got]; else { nextTurn(a, 1); continue; } }
    plain = can.filter(function (x) { return x < 100; }); best = plain.filter(function (x) { return x % 20 > 9; });
    c = best.length && a.hands[(p + a.dir + a.n) % a.n].length < 4 ? pick(st, best) : plain.length ? pick(st, plain) : pick(st, can);
    col = [0, 1, 2, 3].sort(function (x, y) { var f = function (k) { return h.filter(function (z) { return z < 100 && Math.floor(z / 20) === k; }).length; }; return f(y) - f(x); })[0];
    putCard(st, m, p, c, c >= 100 ? col : -1);
  }
}

// ---- Stack Race. Cards 1 to 12, and 0 is a star, which can be any number. Four piles in the middle count from 1 to 12.
function num(c) { return c ? String(c) : "a star"; }
function startStack(st, a) {
  var i, j, p, d = []; for (i = 1; i < 13; i++) for (j = 0; j < 12; j++) d.push(i); for (i = 0; i < 18; i++) d.push(0);
  a.deck = shuffle(st, d); a.out = []; a.piles = [[], [], [], []]; a.goal = []; a.sides = [];
  for (p = 0; p < a.n; p++) { a.goal.push(a.deck.splice(0, STACK_LEVELS[a.lv][1])); a.sides.push([[], [], [], []]); a.hands[p] = a.deck.splice(0, 5); }
  to(st, "gcstack", a);
}
function topOf(l) { return l[l.length - 1]; }
function needs(a) { return a.piles.map(function (l) { return l.length + 1; }); }
function fillHand(st, a, p) {
  while (a.hands[p].length < 5) {
    if (!a.deck.length) { a.deck = shuffle(st, a.out); a.out = []; }
    if (!a.deck.length) a.sides.forEach(function (S) { S.forEach(function (l, i) { if (l.length > 1) { a.deck = a.deck.concat(l.slice(0, -1)); S[i] = [topOf(l)]; } }); a.deck = shuffle(st, a.deck); });
    if (!a.deck.length) return; a.hands[p].push(a.deck.pop());
  }
}
// Everything a player can lay on the middle: [where from, which one, the card]
function stackFrom(a, p) {
  var N = needs(a), ok = function (c) { return c === 0 || N.indexOf(c) >= 0; }, L = [], seen = [];
  if (a.goal[p].length && ok(topOf(a.goal[p]))) L.push(["goal", 0, topOf(a.goal[p])]);
  a.hands[p].forEach(function (c, i) { if (ok(c) && seen.indexOf(c) < 0) { seen.push(c); L.push(["hand", i, c]); } });
  a.sides[p].forEach(function (l, i) { if (l.length && ok(topOf(l))) L.push(["side", i, topOf(l)]); });
  return L;
}
function layCard(a, p, s, pile) { var c = s[0] === "goal" ? a.goal[p].pop() : s[0] === "hand" ? a.hands[p].splice(s[1], 1)[0] : a.sides[p][s[1]].pop(), at = pile + 1; a.piles[pile].push(c); if (a.piles[pile].length === 12) { a.out = a.out.concat(a.piles[pile]); a.piles[pile] = []; return at; } return 0; }
function sideText(a, p) { return a.sides[p].every(function (l) { return !l.length; }) ? "side piles are all empty" : "side piles: " + a.sides[p].map(function (l) { return l.length ? num(topOf(l)) : "empty"; }).join(", "); }
function stackText(a) { return "Your goal card is " + num(topOf(a.goal[0])) + ", with " + a.goal[0].length + " left. The middle needs " + listing(needs(a).map(String)) + ". Your hand: " + (a.hands[0].map(num).join(", ") || "empty") + ". Your " + sideText(a, 0) + "."; }
PAGES.gcstack = function (st, a) {
  var F = stackFrom(a, 0), L = F.map(function (s) { return s[0] === "goal" ? "Goal card: " + num(s[2]) : s[0] === "hand" ? upper(num(s[2])) + " from your hand" : upper(num(s[2])) + " from side pile " + (s[1] + 1); }).concat(["End your turn"]);
  return { title: "Stack Race", text: stackText(a), prompt: "Goal card " + num(topOf(a.goal[0])) + ". The middle needs " + listing(needs(a).map(String)) + ". Your hand: " + (a.hands[0].map(num).join(", ") || "empty") + ".", tail: options(a, L), choices: L.map(function (x, i) { return [x, function (m) {
    var s = F[i]; a.pg = 0; if (!s) { if (a.hands[0].length) st.page = "gcput"; else stackBots(st, m); return; }
    if (s[2] === 0 && sorted(needs(a)).length > 1) { a.from = s; st.page = "gcstar"; return; }
    stackLay(st, m, s, s[2] === 0 ? 0 : needs(a).indexOf(s[2])); }]; }), back: function () { leaveCards(st); } };
};
PAGES.gcstar = function (st, a) {
  var N = sorted(needs(a)); return { title: "What is the star?", text: "A star can be any number the middle needs. Your goal card is " + num(topOf(a.goal[0])) + ". What is the star?", tail: numbered(N.map(String)), choices: N.map(function (n) { return ["A " + n, function (m) { st.page = "gcstack"; stackLay(st, m, a.from, needs(a).indexOf(n)); }]; }).concat([["Something else first", function () { st.page = "gcstack"; }]]), back: function () { st.page = "gcstack"; } };
};
function stackLay(st, m, s, pile) {
  var a = st.arg, n = needs(a)[pile], full = layCard(a, 0, s, pile); snd(m, s[0] === "goal" ? "right" : "page"); w(m, "You lay " + (s[2] ? "the " + n : "a star as " + n) + (s[0] === "goal" ? ", your goal card" : "") + "." + (full ? " That pile is full, and starts again at 1." : ""));
  if (!a.goal[0].length) { cardsOver(st, m, 0, false); return; }
  if (s[0] === "goal") w(m, plural(a.goal[0].length, "goal card") + " left.");
  if (!a.hands[0].length) { fillHand(st, a, 0); if (a.hands[0].length) w(m, "Your hand was empty, so you take " + a.hands[0].length + " new cards."); }
}
PAGES.gcput = function (st, a) {
  var H = sorted(a.hands[0]); return { title: "End your turn", text: "Which card do you put on a side pile? Your " + sideText(a, 0) + ".", prompt: "Which card do you put on a side pile?", tail: numbered(H.map(num)), choices: H.map(function (c) { return [upper(num(c)), function () { a.put = c; st.page = "gcside"; }]; }).concat([["Keep playing", function () { st.page = "gcstack"; }]]), back: function () { st.page = "gcstack"; } };
};
PAGES.gcside = function (st, a) {
  var L = a.sides[0].map(function (l, i) { return "Side pile " + (i + 1) + (l.length ? ", on " + num(topOf(l)) : ", empty"); });
  return { title: "Where do you put " + (a.put ? "the " : "") + num(a.put) + "?", text: "You can use the top card of a side pile again later.", tail: numbered(L), choices: L.map(function (x, i) { return [x, function (m) { a.hands[0].splice(a.hands[0].indexOf(a.put), 1); a.sides[0][i].push(a.put); snd(m, "page"); st.page = "gcstack"; stackBots(st, m); }]; }).concat([["Another card", function () { st.page = "gcput"; }]]), back: function () { st.page = "gcput"; } };
};
function stackBots(st, m) {
  var a = st.arg, p, F, s, N, goal, laid, guard, h, i, side, c;
  for (p = 1; p < a.n; p++) {
    fillHand(st, a, p); laid = []; guard = 0;
    while (guard++ < 60) {
      F = stackFrom(a, p); N = needs(a); goal = topOf(a.goal[p]);
      s = F.find(function (x) { return x[0] === "goal"; }) || F.find(function (x) { return x[2] && !(x[2] + 1 === topOf(a.goal[0]) && rnd(st) < 0.6); });
      if (!s) { s = F.find(function (x) { return x[2] === 0 && (N.indexOf(goal - 1) >= 0 || rnd(st) < 0.2); }); }
      if (!s) break;
      i = s[2] ? N.indexOf(s[2]) : Math.max(0, N.indexOf(goal - 1)); laid.push((s[0] === "goal" ? "goal card " : "") + N[i]); layCard(a, p, s, i);
      if (!a.goal[p].length) break; if (!a.hands[p].length) fillHand(st, a, p);
    }
    if (laid.length) snd(m, "page");
    if (!a.goal[p].length) { w(m, BOTNAMES[p] + " lays " + listing(laid) + "."); cardsOver(st, m, p, false); return; }
    h = a.hands[p]; c = Math.max.apply(null, h.concat([-1]));
    if (c >= 0) { h.splice(h.indexOf(c), 1); side = a.sides[p].findIndex(function (l) { return topOf(l) === c || topOf(l) === c + 1; }); if (side < 0) side = a.sides[p].findIndex(function (l) { return !l.length; }); if (side < 0) side = Math.floor(rnd(st) * 4); a.sides[p][side].push(c); }
    w(m, BOTNAMES[p] + (laid.length ? " lays " + listing(laid) : " lays nothing") + ", and has " + plural(a.goal[p].length, "goal card") + " left.");
  }
  fillHand(st, a, 0); w(m, "Your turn.");
}

// ---- The pictures. Your cards stand in a row at the bottom, and can be tapped when they fit.
function rowOf(st) {   // [color, words, which choice it is or -1]
  var a = st.arg, F;
  if (st.page === "gcfish") return fishRanks(a, 0).map(function (r, i, l) { return ["#ffffff", (r > 0 && r < 10 ? String(r + 1) : RANKS[r].charAt(0).toUpperCase()) + (count(a, 0, r) > 1 ? " x" + count(a, 0, r) : ""), l.length > 10 ? -1 : i]; });
  if (st.page === "gcrainbow") { F = a.drew >= 0 ? [a.drew] : sorted(a.hands[0]).filter(function (c) { return fits(a, c); }); return sorted(a.hands[0]).map(function (c) { return [c >= 100 ? "#3a3340" : COLORS[Math.floor(c / 20)][1], cardShort(c), F.length > 9 ? -1 : F.indexOf(c), c >= 100 ? "rainbow" : COLORS[Math.floor(c / 20)][0]]; }); }
  F = stackFrom(a, 0); return [["#f0ab00", num2(topOf(a.goal[0])), F.findIndex(function (s) { return s[0] === "goal"; })]].concat(a.hands[0].map(function (c) { return ["#ffffff", num2(c), F.findIndex(function (s) { return s[0] === "hand" && s[2] === c; })]; }), a.sides[0].map(function (l, i) { return ["#cfe0f5", l.length ? num2(topOf(l)) : "-", F.findIndex(function (s) { return s[0] === "side" && s[1] === i; })]; }));
}
function num2(c) { return c === undefined ? "-" : c ? String(c) : "*"; }
function cardShort(c) { return c === 100 ? "ANY" : c === 101 ? "+4" : c % 20 < 10 ? String(c % 20) : ["SKIP", "TURN", "+2"][c % 20 - 10]; }
function cardTap(st, x, y) { var R; if (!/^gc(fish|rainbow|stack)$/.test(st.page) || y < 0.68 || x < 0 || x >= 1) return -1; R = rowOf(st); return R.length ? R[Math.floor(x * R.length)][2] : -1; }
function cardScene(st, W, H, d) {
  var a = st.arg, u = H / 100, p, R, cw, x, dark, one = function (col, text, cx, cy, w2, h2, line, sub) { dark = /^#(f4c430|ffffff|cfe0f5|f0ab00)$/.test(col); d.r(line || "#2b1a14", cx - w2 / 2, cy - h2 / 2, w2, h2); d.r(col, cx - w2 / 2 + u, cy - h2 / 2 + u, w2 - 2 * u, h2 - 2 * u); d.tx(dark ? "#1d1714" : "#ffffff", cx, cy + u * 4, Math.min(u * 14, w2 * 1.3 / Math.max(2, text.length)), text); if (sub) d.tx(dark ? "#1d1714" : "#ffffff", cx, cy + h2 / 2 - u * 2.5, Math.min(u * 5, w2 * 1.35 / sub.length), sub); };
  if (st.page === "gcards" || !a.hands) return false;
  for (p = 1; p < a.n; p++) { x = W * (p - 0.5) / (a.n - 1); d.tx("#7b3f63", x, u * 25, u * 6.5, BOTNAMES[p]); d.tx("#2b1a14", x, u * 32, u * 6, a.g === "stack" ? "goal " + num2(topOf(a.goal[p])) + ", " + a.goal[p].length + " left" : plural(a.hands[p].length, "card") + (a.g === "fish" ? ", " + plural(a.books[p], "set") : "")); }
  if (a.g === "rainbow") { one(COLORS[a.col][1], cardShort(a.top), W / 2, u * 50, u * 26, u * 30); d.tx("#2b1a14", W / 2 + u * 34, u * 52, u * 7, COLORS[a.col][0]); }
  else if (a.g === "fish") { d.e("#3d8fc4", W / 2, u * 50, u * 34, u * 14); d.tx("#ffffff", W / 2, u * 53, u * 6.5, a.deck.length + " in the pond"); }
  else needs(a).forEach(function (n, i) { one("#5aa469", String(n), W * (i + 1) / 5, u * 51, u * 20, u * 26); });
  if (!/^gc(fish|rainbow|stack)$/.test(st.page)) R = rowOf({ arg: a, page: "gc" + a.g }); else R = rowOf(st);
  cw = W / Math.max(1, R.length); R.forEach(function (c, i) { one(c[0], c[1], cw * (i + 0.5), u * 83, Math.min(cw * 0.92, u * 30), u * 28, c[2] >= 0 ? "#e2475f" : "#8a8a8a", c[3]); });
  if (a.g === "stack") { d.tx("#2b1a14", cw * 0.5, u * 68, u * 4.5, "GOAL"); d.tx("#2b1a14", cw * (1 + a.hands[0].length / 2), u * 68, u * 4.5, "HAND"); d.tx("#2b1a14", cw * (3 + a.hands[0].length), u * 68, u * 4.5, "SIDE PILES"); }
  return true;
}
