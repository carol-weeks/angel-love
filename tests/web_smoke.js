// SPDX-License-Identifier: AGPL-3.0-or-later
// Tests the phone, Windows and web app on a hidden display: electron tests/web_smoke.js (SP_URL tests a web address, SP_SHOTS saves pictures).
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
const { app, BrowserWindow } = require("electron");
const fs = require("fs"), os = require("os"), path = require("path");
app.commandLine.appendSwitch("mute-audio"); app.setPath("userData", fs.mkdtempSync(path.join(os.tmpdir(), "sp-")));
const HELPERS = `
  const tick = ms => new Promise(r => setTimeout(r, ms)), btns = () => [...document.querySelectorAll("#main button")];
  const key = k => document.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true })), ok = (c, m) => { if (!c) throw new Error(m + " (page " + (st && st.page) + ")"); };
  const go = t => { const b = btns().find(b => b.textContent.replace(/^\\d\\. /, "").startsWith(t)); if (!b) throw new Error("no button " + t + ": " + btns().map(b => b.textContent).join(" | ")); b.click(); };
  const said = []; window.speechSynthesis.speak = u => said.push(u.text); window.speechSynthesis.cancel = () => {};
  const until = async (f, m, ms) => { const t = Date.now(); while (!f()) { if (Date.now() - t > (ms || 20000)) throw new Error("waited too long: " + m); await tick(50); } };
  const type = v => { const e = document.getElementById("answer"); ok(e, "the box"); e.value = v; e.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); };
  const wide = () => ok(document.documentElement.scrollWidth <= innerWidth + 1, "wider than the phone: " + document.title);
  const live = () => { let q = 0; ok(document.querySelector("canvas") && padBox, "picture and pad"); wide(); while (st.live && q++ < 3000) { const k = robotKey(st); if (!k) liveOut(liveTick(st, 0.1)); else if (q % 2) key({ left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown", kick: " " }[k]); else document.querySelector(".pad." + (shown.pad.length === 1 ? "whole" : k)).click(); if (talk && resting) skipTalk(); } ok(!st.live, "the little game ended"); };
  const steps = () => { let q = 0; while (st.page === "steps" && q++ < 40) { wide(); key(String(st.arg.ord.findIndex(o => o[0] === "r") + 1)); } };
  const home = () => { let q = 0; while (st.page !== "home" && q++ < 40) { wide(); if (st.live) live(); else if (st.page === "cry") key(String(st.arg.ord.indexOf(st.arg.n) + 1)); else key("Escape"); } ok(st.page === "home", "home again"); wide(); };
`;
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 420, height: 900, show: false, webPreferences: { autoplayPolicy: "no-user-gesture-required", backgroundThrottling: false } }), errors = [];
  win.webContents.on("console-message", (e, level, message) => { const m = e.message || message, l = e.level !== undefined ? e.level : level; if (l === "error" || l === 3 || l === "warning" || l === 2) errors.push(m); });
  const shot = async n => { if (process.env.SP_SHOTS) { await new Promise(r => setTimeout(r, 300)); fs.writeFileSync(path.join(process.env.SP_SHOTS, n + ".png"), (await win.webContents.capturePage()).toPNG()); } }, run = code => win.webContents.executeJavaScript("(async () => { " + HELPERS + code + " })()"), again = () => new Promise(r => { win.webContents.once("did-finish-load", r); win.webContents.reload(); });
  let out;
  try {
    if (process.env.SP_URL) await win.loadURL(process.env.SP_URL); else await win.loadFile(path.join(__dirname, "..", "www", "index.html"));
    await run(`go("New profile"); const ins = document.querySelectorAll("#main input"); ins[0].value = "Sam"; ins[1].value = ins[2].value = "pw1"; go("Make my profile"); await until(() => document.activeElement.id === "answer", "the name box"); type("Casey"); ok(st.page === "parent" && talk, "Miss Joy speaks"); ok((await loadSound("voices/welcome_1")).numberOfChannels === 2 && (await loadSound("sfx/newborn")).duration > 2, "voices and sounds load");
      await until(() => !talk, "the talk ends"); ok(document.activeElement.textContent.startsWith("1. A single mom"), "then a button has the focus"); key("2"); key("Enter"); ok(!talk, "Enter skips the voices"); key("1"); key("3"); let q = 0; while (/^(sex|look)$/.test(st.page) && q++ < 9) key("1"); go("Drive"); ok(st.page === "meet" && st.birth.kids.length === 3, "triplets"); type("Ann"); return 1;`);
    await shot("hospital");
    await run(`key("1"); key("2"); ok(st.kids.length === 3 && st.kids[0].name === "Ann", "three names"); steps(); go("Yes, a puppy"); key("1"); type("Rex"); ok(st.pets[0].name === "Rex" && st.page === "home", "home with a puppy"); wide(); await until(() => !talk, "home, sweet home", 60000); ok(crowd && crowd.name === "home", "the sound of home"); key("n"); return 1;`);
    await shot("home");
    await run(`for (const k of ["b", "g", "m", "t"]) { const n = said.length; key(k); ok(said.length > n && said[said.length - 1].length > 15, "key " + k); } go("Pets"); key("1"); go("Play fetch"); if (talk) skipTalk(); await until(() => st.live && st.live.phase === "cue", "the puppy barks, with the real clock"); drawField(); return 1;`);
    await shot("fetch");
    out = await run(`window.noLiveTimer = true; stopLive(); S.voices = false; live(); home();
      go("Feed"); go("2 or 3"); let q = 0; while (st.page === "feed" && q++ < 6) key(st.arg.t === 1 ? "1" : st.arg.t === 0 ? "2" : "3"); live(); home(); go("Change"); steps(); home(); go("Get dressed"); go("Open the dresser"); wide(); key("1"); key("1"); home(); go("Play: toy"); go("Play peekaboo"); live(); home(); go("Go out"); go("The library"); if (st.page === "warm") key("1"); key("1"); home(); go("Go out"); go("The shopping"); go("Clothes"); wide(); key("1"); const c = st.coins; key("1"); ok(st.coins < c, "bought a dress"); home();
      go("More: daily"); go("Do the daily report"); key("1"); q = 0; while (st.page === "report" && !shown.input && q++ < 12) { wide(); key("1"); } type("We laughed."); ok(st.kids[0].reports.length === 1, "the report"); home(); st.page = "bedtime"; showScreen(view(st)); key("1"); if (st.page === "wake") key(String(st.arg.ord.indexOf(st.arg.n) + 1)); ok(st.day === 2, "a new day"); home();
      ok(JSON.parse(localStorage.getItem("singleparenting")).users.Sam.game.kids.length === 3, "saved");
      const sleep = () => tick(60); accountPage(); wide(); ok(/Last saved: today at/.test(document.getElementById("main").textContent), "last saved"); go("Make a backup"); wide(); const code = document.getElementById("code").value; ok(code.startsWith("SPB1."), "a code"); storyOf().coins = 7; accountPage(); go("Bring back a saved game"); document.getElementById("code").value = "nonsense"; go("Bring back this game"); ok(pageId === "bringback", "nonsense does not open"); document.getElementById("code").value = code; go("Bring back this game"); ok(pageId === "replace", "it asks first"); go("Yes, use"); ok(storyOf().coins > 7, "the backup is back");
      signInPage(); go("Bring back a saved game"); document.getElementById("code").value = code; go("Bring back this game"); ok(user === "Sam 2" && storyOf().kids.length === 3, "a profile from a backup"); for (const t of ["journal", "settings", "about", "account"]) { openTab(t); wide(); } go("Stay signed in: No");
      signInPage(); useProfile("Sam 2"); st = storyOf(); st.approved = false; st.page = "how"; play(st); go("A child from the orphanage"); q = 0; while (st.page === "form" && !shown.input && q++ < 9) { wide(); key("1"); } type("Welcome home."); q = 0; while (st.page === "ask" && q++ < 9) { wide(); key(String(st.arg.ord.indexOf(1) + 1)); } ok(st.page === "orphans", "approved"); return "OK web: triplets, a puppy, care, games by keys and big buttons, library, shop, report, a night, saving, backups, the orphanage; " + said.length + " things read aloud";`);
    await shot("orphanage"); await run(`key("5"); key("1"); go("Adopt"); let q = 0; while (st.page === "papers" && q++ < 4) key("1"); accountPage(); go("Stay signed in: No"); return 1;`); await again();
    await run(`await tick(300); ok(signedIn && user === "Sam 2" && storyOf().kids.length > 3, "still signed in, with the adopted child"); signInPage(); return 1;`); await again(); await run(`await tick(300); ok(!signedIn && pageId === "signin", "it asks who is playing"); return 1;`);
  } catch (e) { out = "FAILED " + e.message; }
  await shot("end"); console.log(out); if (errors.length) console.log("CONSOLE: " + errors.slice(0, 5).join(" | "));
  app.exit(/^OK/.test(out) && !errors.length ? 0 : 1);
});
