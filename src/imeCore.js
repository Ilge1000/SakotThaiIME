// Shared IME logic — used by both App.jsx (full site) and AppElectron.jsx (compact)
import { VOLUBILIS_ENTRIES } from "./volubilis_dict_out.js";

export const CLASS = {
  high: "ขฃฉฐถผฝศษสห",
  mid:  "กจฎฏดตบปอ",
  low:  "คฅฆงชซฌญฑฒณทธนพฟภมยรลวฬฮ",
};
export const classOf = (g) => CLASS.high.includes(g) ? "high" : CLASS.mid.includes(g) ? "mid" : "low";

export const CONS = {
  kh: ["ค","ข","ฆ"],  k:  ["ก"],      ng: ["ง"],
  j:  ["จ"],           ch: ["ช","ฉ","ฌ"], d: ["ด","ฎ"],
  t:  ["ต","ฏ"],       th: ["ท","ถ","ธ","ฐ","ฑ","ฒ"], n: ["น","ณ"],
  b:  ["บ"],           p:  ["ป"],      ph: ["พ","ผ","ภ"],
  f:  ["ฟ","ฝ"],       m:  ["ม"],     r:  ["ร"],
  l:  ["ล","ฬ"],       w:  ["ว"],     s:  ["ส","ซ","ศ","ษ"],
  h:  ["ห","ฮ"],       y:  ["ย","ญ"], 0:  ["อ"],
};
export const CONS_TOKENS = Object.keys(CONS).sort((a, b) => b.length - a.length);

export const VOWELS = {
  aa:  { after: "า",  long: true },
  a:   { after: "ะ",  long: false },
  ii:  { above: "ี",  long: true },
  i:   { above: "ิ",  long: false },
  uue: { above: "ื",  long: true },
  ue:  { above: "ึ",  long: false },
  uu:  { below: "ู",  long: true },
  u:   { below: "ุ",  long: false },
  ee:  { lead: "เ",   long: true },
  e:   { lead: "เ",   after: "ะ", long: false, taikhu: true },
  aae: { lead: "แ",   long: true },
  ae:  { lead: "แ",   after: "ะ", long: false, taikhu: true },
  oo:  { lead: "โ",   long: true },
  o:   { lead: "โ",   after: "ะ", long: false, dropWithFinal: true },
  aaw: { after: "อ",  long: true },
  aw:  { lead: "เ",   after: "าะ", long: false },
  oe:  { lead: "เ",   after: "อ",  long: true },
  ia:  { lead: "เ",   above: "ี",  after: "ย", long: true },
  uea: { lead: "เ",   above: "ื",  after: "อ", long: true },
  ua:  { above: "ั",  after: "ว",  long: true, dropHanWithFinal: true },
  am:  { after: "ำ",  long: false, sonorant: true },
  ai:  { lead: "ไ",   long: false, sonorant: true },
  ao:  { lead: "เ",   after: "า",  long: false, sonorant: true },
};
export const VOWEL_TOKENS = Object.keys(VOWELS).sort((a, b) => b.length - a.length);

export const TONE_MARKS = { 1: "่", 2: "้", 3: "๊", 4: "๋" };

export const FINAL_TYPE = {
  k: "dead", kh: "dead", t: "dead", th: "dead", d: "dead",
  s: "dead", j: "dead",  ch: "dead", p: "dead", ph: "dead",
  b: "dead", f:  "dead",
  ng: "live", n: "live", m: "live", y: "live", w: "live", r: "live", l: "live",
};

export const TONE_INFO = {
  mid:     { th: "สามัญ", color: "#7C8194", arrow: "→",  en: "mid"     },
  low:     { th: "เอก",   color: "#3B82F6", arrow: "↘",  en: "low"     },
  falling: { th: "โท",    color: "#8B5CF6", arrow: "↘↘", en: "falling" },
  high:    { th: "ตรี",   color: "#F43F5E", arrow: "↑",  en: "high"    },
  rising:  { th: "จัตวา", color: "#10B981", arrow: "↗",  en: "rising"  },
};

export const SUPPLEMENT = [
  { th: "สวัสดี",    rom: "sawatdii",  en: ["hello","goodbye"],         ru: ["здравствуйте","до свидания"] },
  { th: "ขอบคุณ",    rom: "khopkhun",  en: ["thank you"],               ru: ["спасибо"] },
  { th: "ขอโทษ",    rom: "khothot",   en: ["sorry","excuse me"],       ru: ["извините","простите"] },
  { th: "ใช่",       rom: "chai",      en: ["yes"],                     ru: ["да"] },
  { th: "ไม่",       rom: "mai",       en: ["no","not"],                ru: ["нет","не"] },
  { th: "ผม",        rom: "phom",      en: ["I (male)"],                ru: ["я (муж.)"] },
  { th: "ฉัน",       rom: "chan",      en: ["I (female)"],              ru: ["я (жен.)"] },
  { th: "คุณ",       rom: "khun",      en: ["you"],                     ru: ["вы","ты"] },
  { th: "เขา",       rom: "khao",      en: ["he","she"],                ru: ["он","она"] },
  { th: "เรา",       rom: "rao",       en: ["we"],                      ru: ["мы"] },
  { th: "อร่อย",     rom: "aroi",      en: ["delicious"],               ru: ["вкусный"] },
  { th: "สวย",       rom: "suai",      en: ["beautiful"],               ru: ["красивый"] },
  { th: "ไม่เป็นไร", rom: "maipenrai", en: ["never mind","no problem"], ru: ["ничего страшного"] },
  { th: "ค่ะ",      rom: "kha",       en: ["(polite, f)"],            ru: ["(вежл., жен.)"] },
  { th: "ครับ",     rom: "khrap",     en: ["(polite, m)"],            ru: ["(вежл., муж.)"] },
  { th: "คะ",       rom: "kha2",      en: ["(question, f)"],          ru: ["(вопр., жен.)"] },
  { th: "นะ",       rom: "na",        en: ["(softening)"],            ru: ["(смягч.)"] },
  { th: "เลย",      rom: "loei",      en: ["at all","really"],        ru: ["совсем","вообще"] },
  { th: "แล้ว",     rom: "laeo",      en: ["already","then"],         ru: ["уже","тогда"] },
  { th: "ด้วย",     rom: "duai",      en: ["also","too"],             ru: ["тоже"] },
  { th: "มาก",      rom: "mak",       en: ["very","much"],            ru: ["очень","много"] },
];

export const DICT = new Map([
  ...VOLUBILIS_ENTRIES.map(e => [e.th, e]),
  ...SUPPLEMENT.map(e => [e.th, e]),
]);

const simplifyRom = (s) =>
  s.toLowerCase()
   .replace(/ø/g, "o")
   .normalize("NFD").replace(/[̀-ͯ]/g, "")
   .replace(/([aeiou])\1+/g, "$1")
   .replace(/[^a-z]/g, "");

export const ROM_SIMPLE_INDEX = new Map();
for (const e of [...SUPPLEMENT, ...VOLUBILIS_ENTRIES]) {
  const key = simplifyRom(e.rom);
  if (key && !ROM_SIMPLE_INDEX.has(key)) ROM_SIMPLE_INDEX.set(key, e);
}

const CHAR_FREQ = new Map();
for (const e of VOLUBILIS_ENTRIES) {
  for (const ch of e.th) CHAR_FREQ.set(ch, (CHAR_FREQ.get(ch) || 0) + 1);
}
function candScore(thai) {
  for (const ch of thai) if (CHAR_FREQ.has(ch)) return CHAR_FREQ.get(ch);
  return 0;
}

export const dictLookup = (thai, romFull) =>
  DICT.get(thai) || (romFull ? ROM_SIMPLE_INDEX.get(simplifyRom(romFull)) : null) || null;

function parseSyl(s) {
  if (!s) return null;
  let tone = "0";
  const m = s.match(/([1-4])$/);
  if (m) { tone = m[1]; s = s.slice(0, -1); }
  let initial = null, rest = s;
  for (const tk of CONS_TOKENS) {
    if (rest.startsWith(tk)) { initial = tk; rest = rest.slice(tk.length); break; }
  }
  if (!initial) return null;
  let vowel = null;
  for (const tk of VOWEL_TOKENS) {
    if (rest.startsWith(tk)) { vowel = tk; rest = rest.slice(tk.length); break; }
  }
  if (!vowel) return null;
  let final = null;
  if (rest.length) {
    for (const tk of CONS_TOKENS) {
      if (rest === tk) { final = tk; rest = ""; break; }
    }
    if (rest.length) return null;
  }
  return { initial, vowel, final, tone };
}

function prefixes(tokens, str) {
  return tokens.filter(t => str.startsWith(t));
}

function parseRest(rest, depth, atWordStart) {
  if (depth > 80) return null;
  if (!rest) return [];
  let initOptions = prefixes(CONS_TOKENS, rest).map(t => ({ tok: t, consume: t.length }));
  if (atWordStart && prefixes(VOWEL_TOKENS, rest).length) {
    initOptions.push({ tok: "0", consume: 0, implied: true });
  }
  for (const io of initOptions) {
    const r1 = rest.slice(io.consume);
    for (const vowel of prefixes(VOWEL_TOKENS, r1)) {
      const r2 = r1.slice(vowel.length);
      const consMatch = prefixes(CONS_TOKENS, r2)[0] || null;
      const afterCons = consMatch ? r2.slice(consMatch.length) : "";
      const looksLikeOnset = consMatch && prefixes(VOWEL_TOKENS, afterCons).length > 0;
      const finalOptions = consMatch ? (looksLikeOnset ? [null, consMatch] : [consMatch, null]) : [null];
      for (const final of finalOptions) {
        let r3 = final ? r2.slice(final.length) : r2;
        let tone = "0";
        if (/[1-4]/.test(r3[0] || "")) { tone = r3[0]; r3 = r3.slice(1); }
        const sub = parseRest(r3, depth + 1, false);
        if (sub !== null) return [{ initial: io.tok, vowel, final, tone, implied: io.implied }, ...sub];
      }
    }
  }
  return null;
}

export function assemble(parsed, pickInit = 0, pickFinal = 0) {
  const v = VOWELS[parsed.vowel];
  const initGlyph  = CONS[parsed.initial][pickInit]  ?? CONS[parsed.initial][0];
  const finalGlyph = parsed.final ? (CONS[parsed.final][pickFinal] ?? CONS[parsed.final][0]) : "";
  const toneMark   = TONE_MARKS[parsed.tone] || "";
  let dead = parsed.final ? FINAL_TYPE[parsed.final] === "dead" : (!v.long && !v.sonorant);
  const cls = classOf(initGlyph);
  let tone;
  if (toneMark) {
    if (cls === "mid")       tone = { "1":"low","2":"falling","3":"high","4":"rising" }[parsed.tone];
    else if (cls === "high") tone = { "1":"low","2":"falling" }[parsed.tone] || "—";
    else                     tone = { "1":"falling","2":"high" }[parsed.tone] || "—";
  } else {
    if (cls === "mid")       tone = dead ? "low" : "mid";
    else if (cls === "high") tone = dead ? "low" : "rising";
    else                     tone = !dead ? "mid" : (v.long ? "falling" : "high");
  }
  let lead = v.lead || "", above = v.above || "", below = v.below || "", after = v.after || "";
  if (parsed.final) {
    if (parsed.vowel === "a")    { above = "ั"; after = ""; }
    else if (v.taikhu)           { above = "็"; after = ""; }
    else if (v.dropWithFinal)    { lead = ""; after = ""; }
    else if (v.dropHanWithFinal) { above = ""; }
  }
  return { thai: lead + initGlyph + above + below + toneMark + after + finalGlyph, tone, cls };
}

const SHORT_TO_LONG = { i:"ii", a:"aa", u:"uu", ue:"uue", e:"ee", ae:"aae", o:"oo" };

export function makeCandidates(parsed) {
  if (!parsed) return [];
  const variants = [parsed];
  const longV = SHORT_TO_LONG[parsed.vowel];
  if (longV) variants.push({ ...parsed, vowel: longV });
  const seen = new Set();
  const out = [];
  for (const p of variants) {
    const initList = CONS[p.initial] || [];
    const finLen   = p.final ? (CONS[p.final] || []).length : 1;
    for (let i = 0; i < initList.length; i++) {
      for (let j = 0; j < finLen; j++) {
        const b = assemble(p, i, j);
        if (!seen.has(b.thai)) { seen.add(b.thai); out.push({ thai: b.thai, tone: b.tone, cls: classOf(initList[i]) }); }
      }
    }
  }
  out.sort((a, b) => candScore(b.thai) - candScore(a.thai));
  return out.slice(0, 9);
}

export function parseInput(romInput) {
  if (!romInput.trim()) return { sylls: [], partial: "" };
  const full = parseRest(romInput.toLowerCase(), 0, true);
  if (full) return { sylls: full.map(s => ({ parsed: s, cands: makeCandidates(s) })), partial: "" };
  const s = romInput.toLowerCase();
  const sylls = [];
  let pos = 0;
  while (pos < s.length) {
    let found = null;
    for (let len = Math.min(s.length - pos, 12); len >= 2; len--) {
      const chunk = s.slice(pos, pos + len);
      const p = parseSyl(chunk);
      if (p) {
        const nextIsVowel = VOWEL_TOKENS.some(vt => s.slice(pos + len).startsWith(vt));
        if (!nextIsVowel || len === s.length - pos) {
          found = { parsed: p, cands: makeCandidates(p), raw: chunk };
          pos += len;
          break;
        }
      }
    }
    if (found) { sylls.push(found); } else { break; }
  }
  return { sylls, partial: s.slice(pos) };
}

let _audio = null;
export function speakThai(text) {
  if (_audio) { _audio.pause(); _audio = null; }
  _audio = new Audio(`http://localhost:5300/tts?q=${encodeURIComponent(text)}`);
  _audio.play().catch(() => {});
}
