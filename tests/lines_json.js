// SPDX-License-Identifier: AGPL-3.0-or-later
// Single Parenting: prints every spoken line as [file name, speaker, words], for art/build_voices.py.
//   node tests/lines_json.js > lines.json
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
const fs = require("fs"), path = require("path"), www = path.join(__dirname, "..", "www");
const LINES = (0, eval)(["world.js", "gamedata.js", "lines.js"].map(f => fs.readFileSync(path.join(www, f), "utf8")).join("\n;\n") + "\n;LINES");
const out = [];
for (const id of Object.keys(LINES)) LINES[id][1].forEach((words, i) => out.push([id + "_" + (i + 1), LINES[id][0], words]));
console.log(JSON.stringify(out));
