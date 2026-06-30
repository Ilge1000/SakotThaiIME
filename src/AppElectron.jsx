// Compact Electron IME — only input + candidates + insert
import React, { useState, useMemo, useRef, useCallback, useEffect } from "react";
// Re-use all the core logic from App.jsx via a shared module
import { parseInput, TONE_INFO, speakThai, ROM_SIMPLE_INDEX } from "./imeCore.js";

const simplifyRom = (s) =>
  s.toLowerCase().replace(/ø/g,"o").normalize("NFD").replace(/[̀-ͯ]/g,"")
   .replace(/([aeiou])\1+/g,"$1").replace(/[^a-z]/g,"");

const ink     = "#0E1016";
const paper   = "#F5F1E8";
const saffron = "#E8A33D";

export default function AppElectron() {
  const [romInput,   setRomInput]   = useState("");
  const [overrides,  setOverrides]  = useState({});
  const [committed,  setCommitted]  = useState(""); // committed buffer
  const [inserted,   setInserted]   = useState(false);
  const [copied,     setCopied]     = useState(false);
  const inputRef = useRef(null);

  const { sylls, partial } = useMemo(() => parseInput(romInput), [romInput]);
  const activeIdx    = sylls.length - 1;
  const activeCands  = activeIdx >= 0 ? (sylls[activeIdx]?.cands || []) : [];
  const activeChosen = overrides[activeIdx] ?? 0;

  const wordThai = sylls.map((s, i) => {
    const chosen = overrides[i] ?? 0;
    return s.cands[chosen]?.thai || "";
  }).join("") + (partial || "");

  const dictSuggestion = useMemo(() => {
    if (!romInput || romInput.length < 2) return null;
    return ROM_SIMPLE_INDEX.get(simplifyRom(romInput)) || null;
  }, [romInput]);

  // dict card number = next after syllable candidates
  const dictNum = activeCands.length + 1;

  const previewText = committed + wordThai;

  const focus = useCallback(() => inputRef.current?.focus(), []);
  useEffect(() => { focus(); }, []);

  // commit dictionary word to buffer and clear input
  const commitDict = useCallback(() => {
    if (!dictSuggestion) return;
    setCommitted(c => c + dictSuggestion.th);
    setRomInput(""); setOverrides({});
    focus();
  }, [dictSuggestion, focus]);

  const handleKeyDown = useCallback((e) => {
    const n = parseInt(e.key);
    if (n >= 1 && n <= 9 && activeCands[n - 1]) {
      e.preventDefault();
      setOverrides(ov => ({ ...ov, [activeIdx]: n - 1 }));
      return;
    }
    if (n === dictNum && dictNum <= 9 && dictSuggestion) {
      e.preventDefault();
      commitDict();
      return;
    }
    if (e.key === "Escape") {
      setCommitted(""); setRomInput(""); setOverrides({});
    }
    // Backspace in empty field → delete last char from buffer
    if (e.key === "Backspace" && romInput === "" && committed) {
      e.preventDefault();
      setCommitted(c => c.slice(0, -1));
    }
  }, [activeCands, activeIdx, dictNum, dictSuggestion, commitDict, romInput, committed]);

  const doSend = async (text) => {
    if (!text) return;
    if (window.electronAPI) {
      await window.electronAPI.copyAndPaste(text);
    } else {
      await navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  const handleInsert = async () => {
    const text = previewText;
    if (!text) return;
    await doSend(text);
    setInserted(true);
    setTimeout(() => { setInserted(false); setCommitted(""); setRomInput(""); setOverrides({}); focus(); }, 800);
  };

  const handleCopy = async () => {
    const text = previewText;
    if (!text) return;
    await navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => { setCopied(false); focus(); }, 1500);
  };

  return (
    <div style={{
      height: "100vh", background: ink, color: "#E8E6E0",
      display: "flex", flexDirection: "column", userSelect: "none",
      WebkitAppRegion: "no-drag",
    }}>
      {/* Drag bar */}
      <div style={{
        height: 28, background: "#0A0C12", display: "flex", alignItems: "center",
        justifyContent: "space-between", padding: "0 12px",
        WebkitAppRegion: "drag", flexShrink: 0, borderBottom: "1px solid #1A1D26",
      }}>
        <span style={{ fontSize: 13, color: "#4A4D58", fontWeight: 600 }}>สะกด · Thai IME</span>
        <span style={{ fontSize: 10, color: "#2A2D38" }}>Ctrl+Alt+T</span>
      </div>

      {/* Thai preview */}
      <div style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 46, letterSpacing: 2, padding: "0 16px", minHeight: 70,
        color: previewText ? "#F5F1E8" : "#2A2D38",
      }}>
        {committed && <span style={{ opacity: 0.5, marginRight: 2 }}>{committed}</span>}
        {wordThai || (previewText ? "" : "—")}
      </div>

      {/* Candidates + dict suggestion as last card */}
      <div style={{
        display: "flex", gap: 6, padding: "0 12px 10px", overflowX: "auto",
        flexShrink: 0,
      }}>
        {activeCands.length > 0 ? activeCands.map((c, i) => (
          <button
            key={i}
            onClick={() => { setOverrides(ov => ({ ...ov, [activeIdx]: i })); focus(); }}
            style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              padding: "4px 8px", borderRadius: 8, cursor: "pointer", minWidth: 44,
              background: i === activeChosen ? paper : "#1A1D26",
              border: i === activeChosen ? `2px solid ${saffron}` : "2px solid transparent",
              color: i === activeChosen ? ink : "#E8E6E0",
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 9, opacity: 0.5, fontFamily: "monospace" }}>{i + 1}</span>
            <span style={{ fontSize: 22, lineHeight: 1.2 }}>{c.thai}</span>
            <span style={{ fontSize: 10, fontWeight: 700, color: TONE_INFO[c.tone]?.color }}>
              {TONE_INFO[c.tone]?.arrow}
            </span>
          </button>
        )) : (
          <span style={{ fontSize: 12, color: "#3A3D48", alignSelf: "center", padding: "8px 4px" }}>
            {romInput ? "…" : "start typing"}
          </span>
        )}
        {dictSuggestion && dictNum <= 9 && (
          <button
            onClick={commitDict}
            style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              padding: "4px 8px", borderRadius: 8, cursor: "pointer", minWidth: 44,
              background: "#1A1600", border: `2px solid ${saffron}`,
              color: "#E8E6E0", flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 9, color: saffron, fontFamily: "monospace" }}>{dictNum}</span>
            <span style={{ fontSize: 22, lineHeight: 1.2 }}>{dictSuggestion.th}</span>
            <span style={{ fontSize: 9, color: "#8A7A60", maxWidth: 60, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {(dictSuggestion.en||[])[0] || ""}
            </span>
          </button>
        )}
      </div>

      {/* Input + Insert */}
      <div style={{
        display: "flex", gap: 8, padding: "0 12px 12px", flexShrink: 0,
      }}>
        <div style={{ flex: 1, position: "relative", display: "flex" }}>
          <input
            ref={inputRef}
            value={romInput}
            onChange={e => { setRomInput(e.target.value); setOverrides({}); }}
            onKeyDown={handleKeyDown}
            placeholder="romanization…"
            style={{
              flex: 1, background: "#15171F", border: "1.5px solid #2A2D38",
              borderRadius: 8, color: "#E8E6E0", fontSize: 15, padding: "8px 36px 8px 12px",
              outline: "none", fontFamily: "monospace", width: "100%",
            }}
          />
          {(committed || romInput) && (
            <button
              onClick={() => { setCommitted(""); setRomInput(""); setOverrides({}); focus(); }}
              style={{
                position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)",
                background: "none", border: "none", color: "#4A4D58", cursor: "pointer",
                fontSize: 16, lineHeight: 1, padding: 2,
              }}
            >✕</button>
          )}
        </div>
        <button
          onClick={handleInsert}
          disabled={!previewText}
          style={{
            padding: "8px 16px", borderRadius: 8, border: "none", cursor: previewText ? "pointer" : "default",
            background: inserted ? "#10B981" : previewText ? saffron : "#1A1D26",
            color: previewText ? ink : "#3A3D48", fontWeight: 700, fontSize: 14,
            transition: "background 0.2s", whiteSpace: "nowrap",
          }}
        >
          {inserted ? "✓" : "⎘ insert"}
        </button>
        <button
          onClick={handleCopy}
          disabled={!previewText}
          title="Copy only (paste manually with Ctrl+V)"
          style={{
            padding: "8px 12px", borderRadius: 8, border: "none", cursor: previewText ? "pointer" : "default",
            background: copied ? "#10B981" : "#1A1D26",
            color: copied ? "#fff" : previewText ? "#E8E6E0" : "#3A3D48",
            fontSize: 16, transition: "background 0.2s",
          }}
        >
          {copied ? "✓" : "⎘"}
        </button>
      </div>
    </div>
  );
}
