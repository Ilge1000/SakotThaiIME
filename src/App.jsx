import React, { useState, useMemo, useRef, useCallback } from "react";
import { VOLUBILIS_ENTRIES } from "./volubilis_dict_out.js";

// ── Классы согласных ────────────────────────────────────────────────────────
const CLASS = {
  high: "ขฃฉฐถผฝศษสห",
  mid:  "กจฎฏดตบปอ",
  low:  "คฅฆงชซฌญฑฒณทธนพฟภมยรลวฬฮ",
};
const classOf = (g) => CLASS.high.includes(g) ? "high" : CLASS.mid.includes(g) ? "mid" : "low";

// ── Согласные ───────────────────────────────────────────────────────────────
const CONS = {
  kh: ["ค","ข","ฆ"],  k:  ["ก"],      ng: ["ง"],
  j:  ["จ"],           ch: ["ช","ฉ","ฌ"], d: ["ด","ฎ"],
  t:  ["ต","ฏ"],       th: ["ท","ถ","ธ","ฐ","ฑ","ฒ"], n: ["น","ณ"],
  b:  ["บ"],           p:  ["ป"],      ph: ["พ","ผ","ภ"],
  f:  ["ฟ","ฝ"],       m:  ["ม"],     r:  ["ร"],
  l:  ["ล","ฬ"],       w:  ["ว"],     s:  ["ส","ซ","ศ","ษ"],
  h:  ["ห","ฮ"],       y:  ["ย","ญ"], 0:  ["อ"],
};
const CONS_TOKENS = Object.keys(CONS).sort((a, b) => b.length - a.length);

// ── Гласные ─────────────────────────────────────────────────────────────────
const VOWELS = {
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
const VOWEL_TOKENS = Object.keys(VOWELS).sort((a, b) => b.length - a.length);

const TONE_MARKS = { 1: "่", 2: "้", 3: "๊", 4: "๋" };

const FINAL_TYPE = {
  k: "dead", kh: "dead", t: "dead", th: "dead", d: "dead",
  s: "dead", j: "dead",  ch: "dead", p: "dead", ph: "dead",
  b: "dead", f:  "dead",
  ng: "live", n: "live", m: "live", y: "live", w: "live", r: "live", l: "live",
};

const TONE_INFO = {
  mid:     { th: "สามัญ", color: "#7C8194", arrow: "→",  en: "mid"     },
  low:     { th: "เอก",   color: "#3B82F6", arrow: "↘",  en: "low"     },
  falling: { th: "โท",    color: "#8B5CF6", arrow: "↘↘", en: "falling" },
  high:    { th: "ตรี",   color: "#F43F5E", arrow: "↑",  en: "high"    },
  rising:  { th: "จัตวา", color: "#10B981", arrow: "↗",  en: "rising"  },
};

// ── Словарь ─────────────────────────────────────────────────────────────────
const SUPPLEMENT = [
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

const DICT = new Map([
  ...VOLUBILIS_ENTRIES.map((e) => [e.th, e]),
  ...SUPPLEMENT.map((e) => [e.th, e]),
]);

const simplifyRom = (s) =>
  s.toLowerCase()
   .replace(/ø/g, "o")
   .normalize("NFD").replace(/[̀-ͯ]/g, "")
   .replace(/([aeiou])\1+/g, "$1")
   .replace(/[^a-z]/g, "");

const ROM_SIMPLE_INDEX = new Map();
for (const e of [...SUPPLEMENT, ...VOLUBILIS_ENTRIES]) {
  const key = simplifyRom(e.rom);
  if (key && !ROM_SIMPLE_INDEX.has(key)) ROM_SIMPLE_INDEX.set(key, e);
}

// Частота каждого тайского символа по всему словарю
const CHAR_FREQ = new Map();
for (const e of VOLUBILIS_ENTRIES) {
  for (const ch of e.th) CHAR_FREQ.set(ch, (CHAR_FREQ.get(ch) || 0) + 1);
}
// Оценка кандидата = частота его начального согласного
function candScore(thai) {
  for (const ch of thai) if (CHAR_FREQ.has(ch)) return CHAR_FREQ.get(ch);
  return 0;
}

const dictLookup = (thai, romFull) =>
  DICT.get(thai) || (romFull ? ROM_SIMPLE_INDEX.get(simplifyRom(romFull)) : null) || null;

// ── Парсер: один слог ────────────────────────────────────────────────────────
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
  if (!vowel) return null; // неполный слог

  let final = null;
  if (rest.length) {
    for (const tk of CONS_TOKENS) {
      if (rest === tk) { final = tk; rest = ""; break; }
    }
    if (rest.length) return null;
  }
  return { initial, vowel, final, tone };
}

// ── Разбор всего ввода на слоги с откатом ─────────────────────────────────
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

// ── Сборка Thai ──────────────────────────────────────────────────────────────
function assemble(parsed, pickInit = 0, pickFinal = 0) {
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

// short vowel → also try long counterpart (di = dii)
const SHORT_TO_LONG = { i:"ii", a:"aa", u:"uu", ue:"uue", e:"ee", ae:"aae", o:"oo" };

// ── Кандидаты для одного слога ────────────────────────────────────────────
function makeCandidates(parsed) {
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

// ── Разобрать весь romInput на слоги + кандидаты ───────────────────────────
function parseInput(romInput) {
  if (!romInput.trim()) return { sylls: [], partial: "" };

  // Сначала пробуем полный разбор
  const full = parseRest(romInput.toLowerCase(), 0, true);
  if (full) {
    return {
      sylls: full.map(s => ({ parsed: s, cands: makeCandidates(s) })),
      partial: "",
    };
  }

  // Иначе: жадно откусываем целые слоги, остаток — partial
  const s = romInput.toLowerCase();
  const sylls = [];
  let pos = 0;
  while (pos < s.length) {
    // пробуем съесть максимально длинный слог начиная с pos
    let found = null;
    for (let len = Math.min(s.length - pos, 12); len >= 2; len--) {
      const chunk = s.slice(pos, pos + len);
      const p = parseSyl(chunk);
      if (p) {
        // убедимся, что дальше нет "продолжения" гласной
        const next = s[pos + len] || "";
        const nextIsVowel = VOWEL_TOKENS.some(vt => s.slice(pos + len).startsWith(vt));
        if (!nextIsVowel || len === s.length - pos) {
          found = { parsed: p, cands: makeCandidates(p), raw: chunk };
          pos += len;
          break;
        }
      }
    }
    if (found) { sylls.push(found); }
    else { break; }
  }
  const partial = s.slice(pos);
  return { sylls, partial };
}

// ── Шпаргалка согласных ───────────────────────────────────────────────────────
const CONS_MAP_ROWS = [
  { rom: "k",   glyphs: ["ก"] },
  { rom: "kh",  glyphs: ["ค","ข","ฆ"] },
  { rom: "ng",  glyphs: ["ง"] },
  { rom: "j",   glyphs: ["จ"] },
  { rom: "ch",  glyphs: ["ช","ฉ","ฌ"] },
  { rom: "d",   glyphs: ["ด","ฎ"] },
  { rom: "t",   glyphs: ["ต","ฏ"] },
  { rom: "th",  glyphs: ["ท","ถ","ธ","ฐ","ฑ","ฒ"] },
  { rom: "n",   glyphs: ["น","ณ"] },
  { rom: "b",   glyphs: ["บ"] },
  { rom: "p",   glyphs: ["ป"] },
  { rom: "ph",  glyphs: ["พ","ผ","ภ"] },
  { rom: "f",   glyphs: ["ฟ","ฝ"] },
  { rom: "m",   glyphs: ["ม"] },
  { rom: "r",   glyphs: ["ร"] },
  { rom: "l",   glyphs: ["ล","ฬ"] },
  { rom: "w",   glyphs: ["ว"] },
  { rom: "s",   glyphs: ["ส","ซ","ศ","ษ"] },
  { rom: "h",   glyphs: ["ห","ฮ"] },
  { rom: "y",   glyphs: ["ย","ญ"] },
  { rom: "0",   glyphs: ["อ"], note: "начало на гласную" },
];

// ── Шпаргалка гласных ────────────────────────────────────────────────────────
// Показываем слог к+гласная для наглядности, к = ก
const VOW_MAP_ROWS = [
  { rom: "a",   ex: "กะ",  note: "кратк." },
  { rom: "aa",  ex: "กา",  note: "долг." },
  { rom: "i",   ex: "กิ",  note: "кратк." },
  { rom: "ii",  ex: "กี",  note: "долг." },
  { rom: "u",   ex: "กุ",  note: "кратк." },
  { rom: "uu",  ex: "กู",  note: "долг." },
  { rom: "ue",  ex: "กึ",  note: "кратк." },
  { rom: "uue", ex: "กื",  note: "долг." },
  { rom: "e",   ex: "เกะ", note: "кратк." },
  { rom: "ee",  ex: "เก",  note: "долг." },
  { rom: "ae",  ex: "แกะ", note: "кратк." },
  { rom: "aae", ex: "แก",  note: "долг." },
  { rom: "o",   ex: "โกะ", note: "кратк." },
  { rom: "oo",  ex: "โก",  note: "долг." },
  { rom: "aaw", ex: "กอ",  note: "долг." },
  { rom: "aw",  ex: "เกาะ",note: "кратк." },
  { rom: "oe",  ex: "เกอ", note: "долг." },
  { rom: "ia",  ex: "เกีย",note: "долг." },
  { rom: "uea", ex: "เกือ",note: "долг." },
  { rom: "ua",  ex: "กัว", note: "долг." },
  { rom: "am",  ex: "กำ",  note: "" },
  { rom: "ai",  ex: "ไก",  note: "" },
  { rom: "ao",  ex: "เกา", note: "" },
];

let _audio = null;
function speakThai(text) {
  if (_audio) { _audio.pause(); _audio = null; }
  _audio = new Audio(`http://localhost:5300/tts?q=${encodeURIComponent(text)}`);
  _audio.play().catch(() => {});
}

function RefTable({ label, rows, colMin = 120, defaultOpen = false }) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div style={{ marginBottom: 8 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          background: "none", border: "1.5px solid #2A2D38", borderRadius: 8,
          color: "#6F6E69", fontSize: 12, padding: "5px 12px", cursor: "pointer",
          display: "flex", alignItems: "center", gap: 6,
        }}
      >
        <span style={{ fontSize: 14 }}>{open ? "▾" : "▸"}</span>
        {label}
      </button>
      {open && (
        <div style={{
          marginTop: 8, background: "#15171F", border: "1.5px solid #2A2D38",
          borderRadius: 12, padding: "12px 14px",
          display: "grid", gridTemplateColumns: `repeat(auto-fill, minmax(${colMin}px, 1fr))`, gap: "6px 10px",
        }}>
          {rows.map(({ rom, glyphs, ex, note }) => {
            const thai = ex || glyphs?.[0] || "";
            return (
              <div key={rom} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ fontFamily: "monospace", fontSize: 14, fontWeight: 700, color: saffron, minWidth: 34 }}>{rom}</span>
                <span style={{ fontSize: 20, color: "#E8E6E0", letterSpacing: 1 }}>{ex || glyphs?.join(" ")}</span>
                {note && <span style={{ fontSize: 9, color: "#5A5D68" }}>{note}</span>}
                <button
                  onClick={() => speakThai(thai)}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, opacity: 0.45, padding: "0 2px", marginLeft: "auto" }}
                >🔊</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ConsMap() {
  const [open, setOpen] = React.useState(false);
  return (
    <div style={{ position: "relative", marginBottom: 12 }}>
      <button
        onClick={() => setOpen(o => !o)}
        title="Таблица согласных и гласных"
        style={{
          background: open ? "#2A2D38" : "none",
          border: "1.5px solid #2A2D38", borderRadius: 8,
          color: "#6F6E69", fontSize: 13, padding: "3px 10px",
          cursor: "pointer", fontWeight: 600,
        }}
      >
        {open ? "✕ закрыть" : "? справка"}
      </button>
      {open && (
        <div style={{
          position: "absolute", top: 34, left: 0, zIndex: 100,
          background: "#15171F", border: "1.5px solid #2A2D38",
          borderRadius: 12, padding: "10px 12px", width: 460,
          maxHeight: 400, overflowY: "auto",
          boxShadow: "0 8px 32px #00000088",
        }}>
          <RefTable label="согласные · что набирать" rows={CONS_MAP_ROWS} colMin={120} defaultOpen />
          <RefTable label="гласные · слоги" rows={VOW_MAP_ROWS} colMin={100} defaultOpen />
        </div>
      )}
    </div>
  );
}

// ── Компонент ─────────────────────────────────────────────────────────────────
const ink     = "#0E1016";
const paper   = "#F5F1E8";
const saffron = "#E8A33D";

export default function App() {
  const [romInput,  setRomInput]  = useState("");
  const [overrides, setOverrides] = useState({}); // idx → candidateIndex
  const [doc,       setDoc]       = useState([]);  // [{thai,en,ru}]
  const inputRef = useRef(null);

  // Разбор всего ввода
  const { sylls, partial } = useMemo(() => parseInput(romInput), [romInput]);

  // Активный слог = последний полный (для выбора цифрами)
  const activeIdx = sylls.length - 1;

  // Собрать текущее слово из выбранных кандидатов
  const wordThai = useMemo(() =>
    sylls.map((s, i) => {
      const ci = overrides[i] ?? 0;
      return s.cands[ci]?.thai ?? s.cands[0]?.thai ?? "";
    }).join(""),
  [sylls, overrides]);

  const focus = () => setTimeout(() => inputRef.current?.focus(), 0);

  const handleChange = (e) => {
    setRomInput(e.target.value);
    setOverrides({});
  };

  const commitWord = useCallback(() => {
    if (!wordThai) return;
    const romFull = romInput;
    const hit = dictLookup(wordThai, romFull);
    setDoc(d => [...d, { thai: wordThai, en: hit?.en || [], ru: hit?.ru || [] }]);
    setRomInput("");
    setOverrides({});
    focus();
  }, [wordThai, romInput]);

  const handleKeyDown = useCallback((e) => {
    // Цифры 1-9 → выбрать кандидата для последнего слога
    const n = parseInt(e.key);
    if (n >= 1 && n <= 9 && activeIdx >= 0) {
      const cands = sylls[activeIdx]?.cands || [];
      if (cands[n - 1]) {
        e.preventDefault();
        setOverrides(ov => ({ ...ov, [activeIdx]: n - 1 }));
        return;
      }
    }
    if (e.key === " " && wordThai) {
      e.preventDefault();
      commitWord();
    }
  }, [activeIdx, sylls, wordThai, commitWord]);

  const clearDoc = () => { setDoc([]); setRomInput(""); setOverrides({}); focus(); };

  const [copied, setCopied] = useState(false);
  const copyAll = async () => {
    const text = doc.map(w => w.thai).join(" ");
    if (!text) return;
    if (window.electronAPI) {
      await window.electronAPI.copyAndPaste(text);
    } else {
      await navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const speak = speakThai;
  const debugVoices = () => {
    const all = speechSynthesis.getVoices();
    alert(`Всего голосов: ${all.length}\n\n` + (all.length ? all.map(v => v.lang + " — " + v.name).join("\n") : "Голоса не загружены. Нажми ещё раз через 2 секунды."));
  };

  const activeCands = activeIdx >= 0 ? (sylls[activeIdx]?.cands || []) : [];
  const activeChosen = overrides[activeIdx] ?? 0;

  const dictSuggestion = useMemo(() => {
    if (!romInput || romInput.length < 2) return null;
    return ROM_SIMPLE_INDEX.get(simplifyRom(romInput)) || null;
  }, [romInput]);

  return (
    <div style={{ minHeight: "100svh", background: ink, color: "#E8E6E0" }}>
      <div style={{ maxWidth: 580, margin: "0 auto", padding: "28px 20px" }}>

        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>
            สะกด <span style={{ color: saffron }}>·</span>{" "}
            <span style={{ fontSize: 17, color: "#B9B5AC", fontWeight: 500 }}>Thai IME</span>
          </h1>
          <p style={{ fontSize: 13, color: "#6F6E69", margin: "4px 0 0" }}>
            пиши всё слово сразу · цифра = поменять слог · пробел = новое слово
          </p>
        </div>

        <ConsMap />

        {/* IME Panel */}
        <div style={{ background: paper, borderRadius: 18, padding: "16px 16px 14px", color: ink }}>

          {/* Собранное слово — по слогам */}
          <div style={{ minHeight: 68, marginBottom: 12, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
            {sylls.length === 0 && !partial && (
              <span style={{ fontSize: 15, color: "#B8B0A0" }}>начни набирать…</span>
            )}
            {sylls.map((s, i) => {
              const ci = overrides[i] ?? 0;
              const cand = s.cands[ci] || s.cands[0];
              const isActive = i === activeIdx;
              return (
                <span key={i} style={{
                  fontSize: 46, lineHeight: 1.2, cursor: "default",
                  borderBottom: isActive ? `3px solid ${saffron}` : "3px solid transparent",
                  color: isActive ? "#1A1A1A" : "#3A3730",
                  paddingBottom: 1,
                }}>
                  {cand?.thai}
                </span>
              );
            })}
            {partial && (
              <span style={{ fontSize: 22, color: "#A0998A", fontFamily: "monospace", alignSelf: "flex-end", marginBottom: 8 }}>
                {partial}…
              </span>
            )}
          </div>

          {/* Словарная подсказка */}
          {dictSuggestion && (
            <div style={{ marginBottom: 10 }}>
              <button
                onClick={() => {
                  const hit = dictSuggestion;
                  const trans = [...(hit.en||[]), ...(hit.ru||[])].slice(0,3).join(" · ");
                  setDoc(d => [...d, { thai: hit.th, en: hit.en||[], ru: hit.ru||[] }]);
                  setRomInput(""); setOverrides({}); focus();
                }}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  width: "100%", padding: "7px 12px", borderRadius: 10,
                  background: "#FFF8EC", border: `2px solid ${saffron}`,
                  cursor: "pointer", textAlign: "left",
                }}
              >
                <span style={{ fontSize: 11, color: saffron, fontWeight: 700, flexShrink: 0 }}>📖</span>
                <span style={{ fontSize: 24, color: ink, letterSpacing: 1 }}>{dictSuggestion.th}</span>
                <span style={{ fontSize: 11, color: "#8A7A60", flex: 1, textAlign: "right" }}>
                  {[...(dictSuggestion.en||[]), ...(dictSuggestion.ru||[])].slice(0,3).join(" · ")}
                </span>
              </button>
            </div>
          )}

          {/* Кандидаты последнего слога */}
          <div style={{ marginBottom: 12 }}>
            {/* Строка с кандидатами */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, minHeight: 56 }}>
              {activeCands.length > 0 ? activeCands.map((c, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <button
                    onClick={() => { setOverrides(ov => ({ ...ov, [activeIdx]: i })); focus(); }}
                    style={{
                      display: "flex", flexDirection: "column", alignItems: "center",
                      padding: "4px 10px 3px", borderRadius: 10, cursor: "pointer", minWidth: 50,
                      background: i === activeChosen ? "#FFF" : "#EDE8DD",
                      border: i === activeChosen ? `2px solid ${saffron}` : "2px solid transparent",
                      boxShadow: i === activeChosen ? `0 0 0 3px ${saffron}22` : "none",
                    }}
                  >
                    <span style={{ fontSize: 10, color: "#A09890", fontFamily: "monospace", lineHeight: 1.2 }}>{i + 1}</span>
                    <span style={{ fontSize: 28, lineHeight: 1.2 }}>{c.thai}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, lineHeight: 1, color: TONE_INFO[c.tone]?.color }}>
                      {TONE_INFO[c.tone]?.arrow}
                    </span>
                    <span style={{ fontSize: 9, color: TONE_INFO[c.tone]?.color, opacity: 0.8, lineHeight: 1.3 }}>
                      {TONE_INFO[c.tone]?.en}
                    </span>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); speak(c.thai); }}
                    title="послушать"
                    style={{
                      background: "none", border: "none", cursor: "pointer",
                      fontSize: 13, opacity: 0.5, padding: "0 2px", lineHeight: 1,
                    }}
                  >🔊</button>
                </div>
              )) : (
                <span style={{ fontSize: 13, color: "#B0A898", alignSelf: "center" }}>
                  {romInput ? "продолжай…" : "введи романизацию"}
                </span>
              )}
            </div>

            {/* Разбивка по слогам (мелко, для контроля) */}
            {sylls.length > 0 && (
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                {sylls.map((s, i) => {
                  const ci = overrides[i] ?? 0;
                  const tone = s.cands[ci]?.tone;
                  return (
                    <span key={i} style={{
                      fontSize: 11, padding: "2px 8px", borderRadius: 6,
                      background: i === activeIdx ? "#F0E8D8" : "#E8E2D6",
                      color: TONE_INFO[tone]?.color || "#666",
                      fontWeight: i === activeIdx ? 700 : 400,
                    }}>
                      {(s.parsed.implied ? "" : s.parsed.initial) + s.parsed.vowel + (s.parsed.final || "")}
                      {" "}
                      <span style={{ opacity: .8 }}>{TONE_INFO[tone]?.arrow} {TONE_INFO[tone]?.en}</span>
                    </span>
                  );
                })}
                {partial && (
                  <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 6, background: "#E0D8CC", color: "#999" }}>
                    {partial}…
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Ввод */}
          <div style={{ display: "flex", gap: 8 }}>
            <input
              ref={inputRef}
              value={romInput}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              autoFocus
              spellCheck={false}
              placeholder="sawatdi · khopkhun · rak…"
              style={{
                flex: 1, borderRadius: 10, padding: "10px 14px",
                background: "#1A1C26", border: "1.5px solid #2A2D38",
                color: "#F5F1E8", fontSize: 18, fontFamily: "monospace", outline: "none",
              }}
            />
            <button
              onClick={commitWord}
              disabled={!wordThai}
              style={{
                borderRadius: 10, padding: "10px 18px",
                background: wordThai ? saffron : "#2A2D38",
                color: wordThai ? ink : "#555",
                fontSize: 15, fontWeight: 700, cursor: wordThai ? "pointer" : "default",
              }}
            >слово ↵</button>
          </div>
          <p style={{ fontSize: 11, color: "#A09890", marginTop: 8 }}>
            1–9 выбрать вариант последнего слога · пробел или кнопка = слово готово
          </p>
        </div>

        {/* Doc */}
        <div style={{ marginTop: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 2, color: "#6F6E69" }}>текст</span>
            {doc.length > 0 && (
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <button
                  onClick={copyAll}
                  style={{
                    fontSize: 12, cursor: "pointer", padding: "4px 12px", borderRadius: 6,
                    background: copied ? "#10B981" : saffron,
                    color: ink, border: "none", fontWeight: 600, transition: "background 0.2s",
                  }}
                >
                  {copied ? "✓ скопировано" : "⎘ скопировать"}
                </button>
                <button onClick={clearDoc} style={{ fontSize: 11, color: "#6F6E69", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                  очистить
                </button>
              </div>
            )}
          </div>
          <div style={{
            background: "#15171F", border: "1.5px solid #2A2D38",
            borderRadius: 12, padding: "12px 16px", minHeight: 56,
            fontSize: 30, lineHeight: 1.6, letterSpacing: 2,
          }}>
            {doc.length === 0
              ? <span style={{ color: "#4A4D58", fontSize: 14, letterSpacing: 0 }}>здесь появятся слова…</span>
              : doc.map(w => w.thai).join(" ")}
          </div>
          {doc.length > 0 && (
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 5 }}>
              {doc.map((w, i) => {
                const trans = [w.en.slice(0,3).join(", "), w.ru.slice(0,2).join(", ")].filter(Boolean).join(" · ");
                return (
                  <div key={i} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    background: "#15171F", border: "1.5px solid #2A2D38",
                    borderRadius: 8, padding: "6px 14px",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 22, color: "#F5F1E8", letterSpacing: 1 }}>{w.thai}</span>
                      <button onClick={() => speak(w.thai)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, opacity: 0.5, padding: 0 }}>🔊</button>
                    </div>
                    <span style={{ fontSize: 12, color: trans ? "#8B8A85" : "#3A3D48", textAlign: "right", maxWidth: "55%" }}>
                      {trans || "—"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <p style={{ fontSize: 11, marginTop: 20, color: "#4A4D58" }}>
          Volubilis ~95 000 слов · CC BY-SA 4.0
          {" · "}
          <button onClick={debugVoices} style={{ background:"none", border:"none", color:"#4A4D58", cursor:"pointer", fontSize:11, textDecoration:"underline", padding:0 }}>
            🔊 диагностика голосов
          </button>
        </p>
      </div>
    </div>
  );
}
