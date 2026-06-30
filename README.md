# สะกด · SakotThaiIME

A phonetic Thai input method for Windows. Type Thai using romanization (e.g. `sawatdii` → สวัสดี) with tone indicators, dictionary lookup, and auto-paste into any app.

![Electron](https://img.shields.io/badge/Electron-42-blue) ![React](https://img.shields.io/badge/React-19-61dafb) ![License](https://img.shields.io/badge/license-MIT-green)

## Download

➡️ **[Latest release →](https://github.com/Ilge1000/SakotThaiIME/releases/latest)**

Download `SakotThaiIME-portable.exe` — no installation needed, just run it.

> **Windows SmartScreen warning?** Click "More info" → "Run anyway". The app is unsigned (no paid certificate).

## How it works

1. Press **Ctrl+Alt+T** anywhere to open/hide the IME panel
2. Type romanization: `kha`, `sawatdii`, `khopkhun`...
3. Pick a candidate with number keys (1–9) or click
4. Press **⎘ insert** — the Thai text is pasted into the previously focused window

## Romanization reference

| Sound | Key | Example |
|-------|-----|---------|
| ก | k | ka → กะ |
| ข/ค | kh | kha → ค่ะ |
| ง | ng | nga → งา |
| จ | j | ji → จิ |
| ช | ch | chai → ใช่ |
| ด | d | di → ดี |
| ต | t | ta → ตะ |
| ถ/ท | th | thai → ไทย |
| น | n | na → นะ |
| บ | b | ba → บะ |
| ป | p | pa → ปะ |
| ผ/พ | ph | phu → ภู |
| ม | m | ma → มา |
| ร | r | ra → รา |
| ล | l | la → ลา |
| ว | w | wa → วา |
| ห | h | ha → หา |
| อ | 0 | 0i → อิ |

Short vowels auto-expand: `di` → candidates for both ดิ and ดี.

## TTS (optional)

For audio pronunciation, run the local TTS server (requires Python + gTTS):

```bash
pip install gtts
py -3 tts_server.py
```

The server runs on `localhost:5300`. Without it, the app works fine — just no audio.

## Tech stack

- [Electron](https://www.electronjs.org/) — desktop shell
- [React](https://react.dev/) + [Vite](https://vitejs.dev/) — UI
- [Tailwind CSS v4](https://tailwindcss.com/) — styling
- [gTTS](https://gtts.readthedocs.io/) — Thai TTS via Google
- Windows API (P/Invoke via PowerShell) — global shortcut & auto-paste

## Development

```bash
npm install
npm run dev        # web version at localhost:5299
npm run electron   # Electron dev mode (needs dev server running)
npm run electron:build  # build portable .exe
```

## Dictionary

Thai dictionary data from **[Volubilis Mundo](http://www.sealang.net/thai/)** (95,343 entries).  
Licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).  
© SEAlang Project / Volubilis contributors.

## License

MIT © [Ilge1000](https://github.com/Ilge1000)

See [LICENSE](LICENSE) for details. Dictionary data is CC BY-SA 4.0 (see above).
