// NET WORTH: a dot-matrix iPhone widget for Monarch Money (Scriptable)
// https://github.com/alessyleblanc/monarch-networth-widget
//
// Shows your net worth, the change since the 1st of the month and a dotted
// 12-month line, in amber LED-style dots drawn by this script (no font needed).
//
// Where the numbers come from: a private Notion page that a Claude scheduled
// task rewrites from Monarch Money every hour. The page holds lines like:
//   VALUE 128450
//   CHANGE 2.4
//   SERIES 101200 104900 ... 128450   (1st of each month, today last)
//   FROM 2025-12-01
//   UPDATED 2026-12-12 15:56 ET
//
// First run (inside the Scriptable app): it asks for your Notion integration
// token and the link to your Notion feed page, and saves both in the iPhone
// Keychain. Nothing private is ever written into this file.
//
// To start over (new token or new page): set RESET_SETUP to true, run the
// script once in the app, then set it back to false.

const RESET_SETUP = false;

const NOTION_KEY = "networth_widget_notion_token";
const PAGE_KEY = "networth_widget_notion_page";

const AMBER = new Color("#FFB020");
const DIM = new Color("#B5852A");
const WHITE = new Color("#FFFFFF");
const BG = new Color("#050505");
const GRID = new Color("#1C1C1C");

// ---------- 5x7 dot font (one hex number per row, 5 bits wide) ----------
const GLYPHS = {
  "0":[0x0E,0x11,0x11,0x11,0x11,0x11,0x0E], "1":[0x04,0x0C,0x04,0x04,0x04,0x04,0x0E],
  "2":[0x0E,0x11,0x01,0x02,0x04,0x08,0x1F], "3":[0x1F,0x02,0x04,0x02,0x01,0x11,0x0E],
  "4":[0x02,0x06,0x0A,0x12,0x1F,0x02,0x02], "5":[0x1F,0x10,0x1E,0x01,0x01,0x11,0x0E],
  "6":[0x06,0x08,0x10,0x1E,0x11,0x11,0x0E], "7":[0x1F,0x01,0x02,0x04,0x08,0x08,0x08],
  "8":[0x0E,0x11,0x11,0x0E,0x11,0x11,0x0E], "9":[0x0E,0x11,0x11,0x0F,0x01,0x02,0x0C],
  "$":[0x04,0x0F,0x14,0x0E,0x05,0x1E,0x04], ",":[0x00,0x00,0x00,0x00,0x0C,0x04,0x08],
  ".":[0x00,0x00,0x00,0x00,0x00,0x0C,0x0C], "-":[0x00,0x00,0x00,0x0E,0x00,0x00,0x00],
  "%":[0x18,0x19,0x02,0x04,0x08,0x13,0x03], ":":[0x00,0x0C,0x0C,0x00,0x0C,0x0C,0x00],
  "▼":[0x00,0x00,0x1F,0x0E,0x04,0x00,0x00], "▲":[0x00,0x00,0x04,0x0E,0x1F,0x00,0x00],
  "A":[0x0E,0x11,0x11,0x11,0x1F,0x11,0x11], "B":[0x1E,0x11,0x11,0x1E,0x11,0x11,0x1E],
  "C":[0x0E,0x11,0x10,0x10,0x10,0x11,0x0E], "D":[0x1C,0x12,0x11,0x11,0x11,0x12,0x1C],
  "E":[0x1F,0x10,0x10,0x1E,0x10,0x10,0x1F], "F":[0x1F,0x10,0x10,0x1E,0x10,0x10,0x10],
  "G":[0x0E,0x11,0x10,0x17,0x11,0x11,0x0F], "H":[0x11,0x11,0x11,0x1F,0x11,0x11,0x11],
  "I":[0x0E,0x04,0x04,0x04,0x04,0x04,0x0E], "J":[0x07,0x02,0x02,0x02,0x02,0x12,0x0C],
  "K":[0x11,0x12,0x14,0x18,0x14,0x12,0x11], "L":[0x10,0x10,0x10,0x10,0x10,0x10,0x1F],
  "M":[0x11,0x1B,0x15,0x15,0x11,0x11,0x11], "N":[0x11,0x11,0x19,0x15,0x13,0x11,0x11],
  "O":[0x0E,0x11,0x11,0x11,0x11,0x11,0x0E], "P":[0x1E,0x11,0x11,0x1E,0x10,0x10,0x10],
  "Q":[0x0E,0x11,0x11,0x11,0x15,0x12,0x0D], "R":[0x1E,0x11,0x11,0x1E,0x14,0x12,0x11],
  "S":[0x0F,0x10,0x10,0x0E,0x01,0x01,0x1E], "T":[0x1F,0x04,0x04,0x04,0x04,0x04,0x04],
  "U":[0x11,0x11,0x11,0x11,0x11,0x11,0x0E], "V":[0x11,0x11,0x11,0x11,0x11,0x0A,0x04],
  "W":[0x11,0x11,0x11,0x15,0x15,0x15,0x0A], "X":[0x11,0x11,0x0A,0x04,0x0A,0x11,0x11],
  "Y":[0x11,0x11,0x11,0x0A,0x04,0x04,0x04], "Z":[0x1F,0x01,0x02,0x04,0x08,0x10,0x1F],
};
const NARROW = new Set([",", ".", ":"]); // trimmed to the columns they use

// Columns each glyph occupies: [firstCol, lastCol]
function glyphCols(ch) {
  if (ch === " ") return null;
  const g = GLYPHS[ch];
  if (!NARROW.has(ch)) return [0, 4];
  let lo = 4, hi = 0;
  g.forEach((row) => { for (let c = 0; c < 5; c++) if ((row >> (4 - c)) & 1) { lo = Math.min(lo, c); hi = Math.max(hi, c); } });
  return [lo, hi];
}

function cleanText(s) {
  return String(s).toUpperCase().split("").map((ch) => (GLYPHS[ch] || ch === " " ? ch : " ")).join("");
}

// Width of a string in dot columns (1 empty column between glyphs, 3 for a space)
function textCols(s) {
  let cols = 0;
  for (const ch of s) {
    const gc = glyphCols(ch);
    cols += gc ? gc[1] - gc[0] + 2 : 3;
  }
  return Math.max(1, cols - 1);
}

// Draw a string as an image of dots. pitch = distance between dot centers (points).
function dotText(str, pitch, color) {
  const s = cleanText(str);
  const d = new DrawContext();
  d.size = new Size(textCols(s) * pitch, 7 * pitch);
  d.opaque = false;
  d.respectScreenScale = true;
  d.setFillColor(color);
  const r = pitch * 0.42;
  let x = 0;
  for (const ch of s) {
    const gc = glyphCols(ch);
    if (!gc) { x += 3; continue; }
    const g = GLYPHS[ch];
    for (let row = 0; row < 7; row++) {
      for (let c = gc[0]; c <= gc[1]; c++) {
        if ((g[row] >> (4 - c)) & 1) {
          const cx = (x + c - gc[0] + 0.5) * pitch;
          const cy = (row + 0.5) * pitch;
          d.fillEllipse(new Rect(cx - r, cy - r, 2 * r, 2 * r));
        }
      }
    }
    x += gc[1] - gc[0] + 2;
  }
  return d.getImage();
}

function addDots(stack, str, pitch, color) {
  const img = stack.addImage(dotText(str, pitch, color));
  img.resizable = false;
  return img;
}

// ---------- background and sparkline ----------
function gridBackground() {
  const d = new DrawContext();
  d.size = new Size(364, 170);
  d.opaque = true;
  d.respectScreenScale = true;
  d.setFillColor(BG);
  d.fillRect(new Rect(0, 0, 364, 170));
  d.setFillColor(GRID);
  for (let y = 3; y < 170; y += 6) for (let x = 3; x < 364; x += 6) d.fillEllipse(new Rect(x - 0.7, y - 0.7, 1.4, 1.4));
  return d.getImage();
}

function dottedSparkline(series, w, h) {
  const d = new DrawContext();
  d.size = new Size(w, h);
  d.opaque = false;
  d.respectScreenScale = true;
  if (series.length < 2) return d.getImage();
  const pad = 5;
  const max = Math.max(...series), min = Math.min(...series), span = max - min || 1;
  const pts = series.map((v, i) => ({
    x: pad + (i * (w - 2 * pad)) / (series.length - 1),
    y: max === min ? h / 2 : pad + ((max - v) / span) * (h - 2 * pad),
  }));
  // Walk the line and drop a dot every `step` points.
  const step = 5.5, r = 1.5;
  d.setFillColor(AMBER);
  let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    let t = carry;
    while (t <= len) {
      const x = a.x + ((b.x - a.x) * t) / len, y = a.y + ((b.y - a.y) * t) / len;
      d.fillEllipse(new Rect(x - r, y - r, 2 * r, 2 * r));
      t += step;
    }
    carry = t - len;
  }
  const last = pts[pts.length - 1];
  d.setFillColor(WHITE);
  d.fillEllipse(new Rect(last.x - 3.5, last.y - 3.5, 7, 7));
  return d.getImage();
}

// ---------- setup: token and page, stored in the iPhone Keychain ----------
async function askSecret(title, message, secure) {
  if (config.runsInWidget) throw new Error("Open Scriptable to set up");
  const a = new Alert();
  a.title = title;
  a.message = message;
  if (secure) a.addSecureTextField("paste here");
  else a.addTextField("paste here");
  a.addAction("Save");
  a.addCancelAction("Cancel");
  if ((await a.present()) === -1) throw new Error("Setup cancelled");
  return a.textFieldValue(0).trim();
}

async function notionToken() {
  if (Keychain.contains(NOTION_KEY)) return Keychain.get(NOTION_KEY);
  const v = await askSecret("Notion token", "Paste the API token from your Notion integration (notion.so/my-integrations).", true);
  if (!v) throw new Error("No token");
  Keychain.set(NOTION_KEY, v);
  return v;
}

// Accepts a full Notion link or a bare page ID; keeps the 32-character ID.
function pageIdFrom(text) {
  const clean = String(text).trim().split(/[?#]/)[0].replace(/\/+$/, "").replace(/-/g, "");
  const m = clean.match(/[0-9a-f]{32}$/i) || clean.match(/[0-9a-f]{32}/i);
  return m ? m[0].toLowerCase() : null;
}

async function notionPage() {
  if (Keychain.contains(PAGE_KEY)) return Keychain.get(PAGE_KEY);
  const v = pageIdFrom(await askSecret("Notion page", "Paste the link to your NET WORTH widget feed page in Notion.", false));
  if (!v) throw new Error("No page ID in that link");
  Keychain.set(PAGE_KEY, v);
  return v;
}

// ---------- data ----------
async function readFeed(key, pageId) {
  const req = new Request(`https://api.notion.com/v1/blocks/${pageId}/children?page_size=30`);
  req.headers = { "Authorization": `Bearer ${key}`, "Notion-Version": "2022-06-28" };
  const res = await req.loadJSON();
  if (res.object === "error") {
    if (res.status === 401) Keychain.remove(NOTION_KEY);
    if (res.status === 404) Keychain.remove(PAGE_KEY);
    throw new Error(String(res.code || "Notion error"));
  }
  const lines = (res.results || [])
    .filter((b) => b.type === "paragraph")
    .map((b) => b.paragraph.rich_text.map((t) => t.plain_text).join("").trim());
  const get = (k) => {
    const l = lines.find((x) => x.startsWith(k + " "));
    return l ? l.slice(k.length + 1).trim() : null;
  };
  if (get("VALUE") === null) throw new Error("No value on page");
  const value = Number(get("VALUE").replace(/[^0-9.-]/g, ""));
  if (!isFinite(value)) throw new Error("Bad value on page");
  const change = get("CHANGE") === null ? null : Number(get("CHANGE"));
  const series = (get("SERIES") || "").split(/\s+/).map(Number).filter((n) => isFinite(n) && n !== 0);
  return { value, change, series, from: get("FROM"), updated: get("UPDATED") };
}

// ---------- formatting ----------
function money(v) {
  return (v < 0 ? "-$" : "$") + Math.round(Math.abs(v)).toLocaleString("en-US");
}
function monthLabel(iso) { // "2025-12-01" -> "DEC 25"
  const m = /^(\d{4})-(\d{2})/.exec(iso || "");
  if (!m) return "";
  return ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"][Number(m[2]) - 1] + " " + m[1].slice(2);
}
function time12(updated) { // "2026-12-12 15:56 ET" -> "3:56 PM"
  const m = /(\d{1,2}):(\d{2})/.exec(updated || "");
  if (!m) return "--";
  const h = Number(m[1]);
  return `${h % 12 || 12}:${m[2]} ${h >= 12 ? "PM" : "AM"}`;
}
function changeLabel(c) {
  if (c === null || !isFinite(c)) return null;
  if (c < 0) return `▼ ${Math.abs(c).toFixed(1)}% MTD`;
  if (c > 0) return `▲ ${c.toFixed(1)}% MTD`;
  return "0.0% MTD";
}

// ---------- widget ----------
function build(feed, err) {
  const w = new ListWidget();
  w.backgroundImage = gridBackground();
  w.setPadding(15, 18, 13, 18);
  w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000); // ask iOS every ~15 min

  // Header: NET WORTH + outlined pill
  const top = w.addStack();
  top.centerAlignContent();
  addDots(top, "NET WORTH", 1.6, AMBER);
  top.addSpacer();
  const pillText = err ? "ERR " + err.slice(0, 16) : feed ? changeLabel(feed.change) : null;
  if (pillText) {
    const pill = top.addStack();
    pill.borderColor = AMBER;
    pill.borderWidth = 1;
    pill.cornerRadius = 9;
    pill.setPadding(3, 7, 3, 7);
    addDots(pill, pillText, 1.4, AMBER);
  }

  // Big number, sized to fit the widget width
  w.addSpacer();
  const num = feed ? money(feed.value) : "-";
  const pitch = Math.min(5.8, 290 / textCols(cleanText(num)));
  addDots(w, num, pitch, AMBER);
  w.addSpacer();

  // Dotted 12-month line
  if (feed && feed.series.length >= 2) {
    const img = w.addImage(dottedSparkline(feed.series, 300, 34));
    img.resizable = true;
    w.addSpacer(6);
  }

  // Footer
  const foot = w.addStack();
  foot.centerAlignContent();
  addDots(foot, feed ? monthLabel(feed.from) : "", 1.3, DIM);
  foot.addSpacer();
  addDots(foot, feed && feed.series.length >= 2 ? "12M" : "", 1.3, DIM);
  foot.addSpacer();
  addDots(foot, `LAST UPDATED ${feed ? time12(feed.updated) : "--"}`, 1.3, DIM);
  return w;
}

// ---------- run ----------
if (RESET_SETUP) {
  [NOTION_KEY, PAGE_KEY].forEach((k) => { if (Keychain.contains(k)) Keychain.remove(k); });
}

let feed = null;
let err = null;
try {
  feed = await readFeed(await notionToken(), await notionPage());
} catch (e) {
  err = String(e.message || e);
}

// Refresh log: one line each time iOS redraws the home screen widget.
// File: Files app > iCloud Drive > Scriptable > networth-widget-log.txt
async function logRun() {
  try {
    const fm = FileManager.iCloud();
    const path = fm.joinPath(fm.documentsDirectory(), "networth-widget-log.txt");
    let old = "";
    if (fm.fileExists(path)) {
      await fm.downloadFileFromiCloud(path);
      old = fm.readString(path) || "";
    }
    const df = new DateFormatter();
    df.dateFormat = "yyyy-MM-dd h:mm a";
    const line = `${df.string(new Date())}  widget redrew  (data: ${feed ? feed.updated : "error " + err})`;
    const lines = (old ? old.split("\n") : []).concat(line).slice(-500);
    fm.writeString(path, lines.join("\n"));
  } catch (e) {
    // logging must never break the widget
  }
}

const widget = build(feed, err);
if (config.runsInWidget) await logRun();
if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentMedium();
Script.complete();
