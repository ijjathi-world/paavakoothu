#!/usr/bin/env python3
"""Free Malayalam voice with Edge TTS (Microsoft's online voices, no account, no key).

Reads script.txt (see the format at the top of that file), speaks each line, joins them with a short pause and writes:
  public/voice.mp3   the whole voice track
  src/words.json     every word with its start and end time (for word-by-word subtitles) and the total length

Needs: pip install edge-tts   (or: uv tool install edge-tts)   and ffmpeg on the PATH.
Voices: midhun (male, default) and sobhana (female). They sound a bit robotic: it is the free option.
"""
import asyncio, json, os, re, subprocess, sys, tempfile

import edge_tts

VOICES = {"midhun": "ml-IN-MidhunNeural", "sobhana": "ml-IN-SobhanaNeural"}
PAUSE = 0.25  # seconds of silence between lines
FPS = 30


def parse(path):
    """Lines like  S01 | sobhana | <malayalam>  followed by  > <manglish>  (same number of words in both)."""
    lines, cur = [], None
    for n, raw in enumerate(open(path, encoding="utf-8").read().splitlines(), 1):
        l = raw.strip()
        if not l or l.startswith("#"):
            continue
        if l.startswith(">"):
            cur["mg"] = l[1:].strip()
            continue
        parts = [p.strip() for p in l.split("|")]
        voice = VOICES.get(parts[1].lower(), VOICES["midhun"]) if len(parts) == 3 else VOICES["midhun"]
        cur = {"id": parts[0], "who": parts[1].lower() if len(parts) == 3 else "midhun", "voice": voice, "ml": parts[-1], "mg": None, "line": n}
        lines.append(cur)
    for c in lines:
        if not c["mg"]:
            sys.exit(f"Line {c['line']}: missing the '> Manglish' line under {c['id']}")
        if len(c["ml"].split()) != len(c["mg"].split()):
            sys.exit(f"{c['id']}: Malayalam has {len(c['ml'].split())} words and Manglish {len(c['mg'].split())}; they must match")
    return lines


async def speak(text, voice, mp3):
    words = []
    with open(mp3, "wb") as f:
        async for ch in edge_tts.Communicate(text, voice, boundary="WordBoundary").stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7
                words.append((s, s + ch["duration"] / 1e7))
    return words


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    return float(out.stdout.strip())


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else "script.txt"
    lines = parse(src)
    tmp = tempfile.mkdtemp()
    silence = os.path.join(tmp, "pause.mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", str(PAUSE), "-q:a", "4", silence], check=True)
    parts, words, t = [], [], 0.0
    for i, c in enumerate(lines):
        mp3 = os.path.join(tmp, f"{i:03d}.mp3")
        ws = asyncio.run(speak(c["ml"], c["voice"], mp3))
        mg = c["mg"].split()
        if len(ws) != len(mg):
            print(f"warning {c['id']}: the voice returned {len(ws)} word times for {len(mg)} words; spreading them evenly")
            d = duration(mp3); ws = [(d * k / len(mg), d * (k + 1) / len(mg)) for k in range(len(mg))]
        for (s, e), w in zip(ws, mg):
            words.append({"word": w, "who": c["who"], "s": round(t + s, 3), "e": round(t + e, 3)})
        t += duration(mp3)
        parts.append(mp3)
        if i + 1 < len(lines):
            parts.append(silence); t += PAUSE
        print(f"✓ {c['id']}  {c['mg']}")
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    os.makedirs("public", exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "libmp3lame", "-q:a", "3", "public/voice.mp3"], check=True)
    total = int((t + 0.5) * FPS)
    json.dump({"fps": FPS, "frames": total, "words": words}, open("src/words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"Voice: {t:.1f} s, {len(words)} words, {total} frames → public/voice.mp3 and src/words.json")


if __name__ == "__main__":
    main()
