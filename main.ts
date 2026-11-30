// news-image-20261129 — "29 November 2026: The World in One Image"
// Node 22+ stdlib only. Deterministic: no time, no randomness, no network.
// Draws a 1024x1024 newspaper front page with an embedded 5x7 bitmap font
// and writes a PNG (zlib deflate, filter 0) to $MAKEFUN_OUTPUT_DIR/entry.png
// (default /output). All stories were researched from real reporting of
// Sunday 29 November 2026 (Guardian/BBC/Al Jazeera/AP/CBS/One Turn day page).
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;

// ---- palette ----
const PAPER = [247, 243, 234, 255];
const INK = [20, 33, 61, 255]; // deep navy
const NAVY = [20, 33, 61, 255];
const RED = [178, 34, 34, 255];
const GOLD = [201, 162, 39, 255];
const WHITE = [255, 255, 255, 255];
const GREY = [90, 90, 88, 255];
const LIGHT = [232, 226, 210, 255];
const CARD = [255, 255, 255, 255];

// ---- pixel buffer ----
const px = new Uint8Array(W * H * 4);
function fillRect(x: number, y: number, w: number, h: number, c: number[]) {
  const x0 = Math.max(0, x), y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w), y1 = Math.min(H, y + h);
  for (let yy = y0; yy < y1; yy++) {
    for (let xx = x0; xx < x1; xx++) {
      const i = (yy * W + xx) * 4;
      px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = c[3];
    }
  }
}
function fillAll(c: number[]) { fillRect(0, 0, W, H, c); }
function hline(x: number, y: number, w: number, h: number, c: number[]) { fillRect(x, y, w, h, c); }

// ---- 5x7 bitmap font (uppercase, digits, punctuation) ----
// Each glyph: 7 strings of 5 chars, '#' = on.
const FONT: Record<string, string[]> = {
  A: ["01110","10001","10001","11111","10001","10001","10001"],
  B: ["11110","10001","10001","11110","10001","10001","11110"],
  C: ["01110","10001","10000","10000","10000","10001","01110"],
  D: ["11110","10001","10001","10001","10001","10001","11110"],
  E: ["11111","10000","10000","11110","10000","10000","11111"],
  F: ["11111","10000","10000","11110","10000","10000","10000"],
  G: ["01110","10001","10000","10111","10001","10001","01111"],
  H: ["10001","10001","10001","11111","10001","10001","10001"],
  I: ["01110","00100","00100","00100","00100","00100","01110"],
  J: ["00111","00010","00010","00010","00010","10010","01100"],
  K: ["10001","10010","10100","11000","10100","10010","10001"],
  L: ["10000","10000","10000","10000","10000","10000","11111"],
  M: ["10001","11011","10101","10101","10001","10001","10001"],
  N: ["10001","11001","10101","10011","10001","10001","10001"],
  O: ["01110","10001","10001","10001","10001","10001","01110"],
  P: ["11110","10001","10001","11110","10000","10000","10000"],
  Q: ["01110","10001","10001","10001","10101","10010","01101"],
  R: ["11110","10001","10001","11110","10100","10010","10001"],
  S: ["01111","10000","10000","01110","00001","00001","11110"],
  T: ["11111","00100","00100","00100","00100","00100","00100"],
  U: ["10001","10001","10001","10001","10001","10001","01110"],
  V: ["10001","10001","10001","10001","10001","01010","00100"],
  W: ["10001","10001","10001","10101","10101","11011","10001"],
  X: ["10001","10001","01010","00100","01010","10001","10001"],
  Y: ["10001","10001","01010","00100","00100","00100","00100"],
  Z: ["11111","00001","00010","00100","01000","10000","11111"],
  "0": ["01110","10001","10011","10101","11001","10001","01110"],
  "1": ["00100","01100","00100","00100","00100","00100","01110"],
  "2": ["01110","10001","00001","00110","01000","10000","11111"],
  "3": ["11111","00010","00100","00010","00001","10001","01110"],
  "4": ["00010","00110","01010","10010","11111","00010","00010"],
  "5": ["11111","10000","11110","00001","00001","10001","01110"],
  "6": ["00110","01000","10000","11110","10001","10001","01110"],
  "7": ["11111","00001","00010","00100","01000","01000","01000"],
  "8": ["01110","10001","10001","01110","10001","10001","01110"],
  "9": ["01110","10001","10001","01111","00001","00010","01100"],
  " ": ["00000","00000","00000","00000","00000","00000","00000"],
  ".": ["00000","00000","00000","00000","00000","01100","01100"],
  ",": ["00000","00000","00000","00000","01100","00100","01000"],
  ":": ["00000","01100","01100","00000","01100","01100","00000"],
  ";": ["00000","01100","01100","00000","01100","00100","01000"],
  "-": ["00000","00000","00000","01110","00000","00000","00000"],
  "/": ["00001","00010","00010","00100","01000","01000","10000"],
  "(": ["00010","00100","01000","01000","01000","00100","00010"],
  ")": ["01000","00100","00010","00010","00010","00100","01000"],
  "'": ["00100","00100","01000","00000","00000","00000","00000"],
  "&": ["01100","10010","10100","01000","10101","10010","01101"],
  "!": ["00100","00100","00100","00100","00100","00000","00100"],
  "?": ["01110","10001","00001","00110","00100","00000","00100"],
  "%": ["11001","11010","00010","00100","01000","01011","10011"],
  "+": ["00000","00100","00100","11111","00100","00100","00000"],
  "=": ["00000","00000","11111","00000","11111","00000","00000"],
  "\u2022": ["00000","00000","01100","01100","01100","00000","00000"],
  "\u2014": ["00000","00000","00000","11111","00000","00000","00000"],
  "\u2019": ["00100","00100","01000","00000","00000","00000","00000"],
};

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale; // 5px glyph + 1px gap, no trailing gap
}
function drawText(s: string, x: number, y: number, scale: number, c: number[]) {
  const up = s.toUpperCase();
  let cx = x;
  for (const ch of up) {
    const g = FONT[ch] ?? FONT["?"];
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r][col] === "1") fillRect(cx + col * scale, y + r * scale, scale, scale, c);
      }
    }
    cx += 6 * scale;
  }
}
function drawCentered(s: string, cx: number, y: number, scale: number, c: number[]) {
  drawText(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
}
// Word-wrap into lines no wider than maxW px at the given scale.
function wrap(s: string, maxW: number, scale: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? cur + " " + w : w;
    if (textWidth(trial, scale) <= maxW) { cur = trial; continue; }
    if (cur) lines.push(cur);
    cur = w;
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---- CRC32 + PNG encode (deterministic) ----
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 4));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 4)] = 0; // filter none
    Buffer.from(px.buffer, y * W * 4, W * 4).copy(raw, y * (1 + W * 4) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---- layout ----
fillAll(PAPER);

// Masthead
fillRect(0, 0, W, 148, NAVY);
fillRect(0, 148, W, 6, GOLD);
drawCentered("SUNDAY  •  ONE DAY  •  ONE IMAGE", 512, 22, 2, GOLD);
drawCentered("29 NOVEMBER 2026", 512, 52, 6, WHITE);
drawCentered("THE WORLD IN ONE IMAGE", 512, 112, 2, WHITE);

// Hero: Spain election
const HX = 28, HY = 172, HW = 968, HH = 218;
fillRect(HX, HY, HW, HH, CARD);
fillRect(HX, HY, HW, 8, RED);
fillRect(HX, HY + 8, 10, HH - 8, RED);
drawText("SPAIN  •  SNAP ELECTION", HX + 28, HY + 26, 2, RED);
drawText("SPAIN VOTES", HX + 28, HY + 56, 5, INK);
drawText("FAR RIGHT IN REACH OF POWER", HX + 28, HY + 104, 3, INK);
const heroBody = wrap(
  "Spaniards voted for 350 deputies and 209 senators. Polls put the conservative People's Party first — its leader may need far-right Vox to govern, after eight years of Socialist rule. Housing and immigration dominated the campaign.",
  HW - 56, 2, INK);
let hy = HY + 146;
for (const ln of heroBody) { drawText(ln, HX + 28, hy, 2, INK); hy += 20; }

// 2x2 grid of mid stories
const GX = 28, GY = 410, GW = 476, GH = 168, GAP = 16;
interface Panel { kicker: string; accent: number[]; head: string[]; body: string; }
const panels: Panel[] = [
  { kicker: "ISRAEL  •  UNITY TALKS", accent: [20, 33, 61, 255],
    head: ["NETANYAHU OFFERS", "RIVAL FIRST TURN"],
    body: "Netanyahu met rival Gadi Eisenkot on Sunday, offering him the first turn as PM in a rotating unity deal." },
  { kicker: "SAUDI ARABIA  •  GULF", accent: [0, 102, 68, 255],
    head: ["PAKISTAN SENDS", "TROOPS TO RIYADH"],
    body: "Pakistan deployed troops to Saudi Arabia as Houthi missiles kept coming at Riyadh." },
  { kicker: "STRAIT OF HORMUZ  •  OIL", accent: [178, 34, 34, 255],
    head: ["TWO TANKERS HIT", "MINES IN HORMUZ"],
    body: "Iran said two oil tankers struck naval mines in the strait as the US blockade of Iranian ports continued. One tanker caught fire." },
  { kicker: "UKRAINE  •  DRONE WAR", accent: [201, 162, 39, 255],
    head: ["1,246 DRONES DOWNED", "IN ONE NIGHT"],
    body: "Russia said it shot down 1,246 Ukrainian drones overnight, among the highest counts of the war. Russian strikes killed at least 10 people." },
];
panels.forEach((p, i) => {
  const x = GX + (i % 2) * (GW + GAP);
  const y = GY + Math.floor(i / 2) * (GH + GAP);
  fillRect(x, y, GW, GH, CARD);
  fillRect(x, y, GW, 6, p.accent);
  drawText(p.kicker, x + 18, y + 16, 2, p.accent);
  let yy = y + 40;
  for (const h of p.head) { drawText(h, x + 18, yy, 3, INK); yy += 30; }
  const bl = wrap(p.body, GW - 36, 2);
  yy += 2;
  for (const ln of bl.slice(0, 3)) { drawText(ln, x + 18, yy, 2, [60, 60, 58, 255]); yy += 19; }
});

// Full-width: Myanmar
const MX = 28, MY = 762, MW = 968, MH = 96;
fillRect(MX, MY, MW, MH, INK);
drawText("MYANMAR  •  CIVIL WAR", MX + 24, MY + 16, 2, GOLD);
drawText("MYANMAR AIRSTRIKES KILL 60+ AT A WEDDING", MX + 24, MY + 42, 3, WHITE);
drawText("Four strikes in three days hit a wedding venue and a market.", MX + 24, MY + 74, 2, [210, 210, 205, 255]);

// Ticker: also today
const TX = 28, TY = 874, TW = 968, TH = 92;
fillRect(TX, TY, TW, TH, CARD);
fillRect(TX, TY, TW, 6, GOLD);
drawText("ALSO TODAY", TX + 24, TY + 18, 2, RED);
const ticker = wrap(
  "AFGHANISTAN: SCHOOL BLAST KILLS 10, WOUNDS 110  •  DUTERTE ICC TRIAL OPENS IN THE HAGUE  •  KAMCHATKA QUAKE 6.7  •  UGANDA BEGINS AFRICA'S FIRST MRNA EBOLA VACCINE TRIAL  •  TAIWAN: KMT HOLDS TAIPEI",
  TW - 48, 2);
let ty = TY + 44;
for (const ln of ticker) { drawText(ln, TX + 24, ty, 2, INK); ty += 19; }

// Footer
drawCentered("SOURCES: GUARDIAN  •  BBC  •  AL JAZEERA  •  AP  •  CBS  •  ONE TURN  —  29 NOVEMBER 2026", 512, 984, 1, GREY);

// ---- write ----
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), encodePNG());
console.log("wrote", join(outDir, "entry.png"));
