---
name: malayalam-reels
description: Make short vertical animated reels (Instagram, YouTube Shorts) in Malayalam for free - clay, paper cut-out or cartoon puppets in a 3D set, a free Malayalam voice, word-by-word Manglish subtitles and a moving camera, built with three.js and Remotion. Use when the user wants a Malayalam reel, a short animated video, "a video like Ijjathi's", or to turn an idea or a family situation into an animated short.
---

# Malayalam animated reels, the free way

Turn one idea into a finished 1080×1920 reel with free tools only. Work inside the `template/` project that comes with
this skill (copy it to a new folder for each reel). Everything here is free; the only thing it costs is time.

| Step | Tool (free) | Limit to know |
|---|---|---|
| 1 Story | you, the AI agent (OpenCode with a free model, or any agent the user has) | free models change often |
| 2 Voice | Edge TTS: `ml-IN-MidhunNeural` (male), `ml-IN-SobhanaNeural` (female) | sounds a bit robotic |
| 3 Puppets | three.js (`template/src/Puppet.tsx`): looks `clay`, `paper`, `cartoon` | none |
| 4 Background | Gemini app, about 20 images a day on the free plan | limits change |
| 5 Video | Remotion (free for individuals and teams of up to 3) + ffmpeg | none |

## Before you start (once)
Check and, if something is missing, tell the user the exact command and wait for them to run it:
- Node.js 18 or newer, then `npm install` inside the project.
- Python 3 and `pip install edge-tts` (or `uv tool install edge-tts`).
- ffmpeg on the PATH.

## 1. Story (script.txt)
Ask the user for the idea, who is in it (Amma, Achan, a friend…) and the feeling (funny, emotional).
Write `script.txt`: one sentence per line, 3 to 10 words, in Malayalam script, and under it the same words in Manglish:
```
S01 | sobhana | കഞ്ഞി ആയി! വേഗം വാ.
   > Kanji aayi! Vegam vaa.
```
Rules that make reels work:
- **Hook in the first second:** the first line is the most recognisable moment, not an introduction.
- **One idea per reel**, a new detail or joke every 3 to 5 seconds, 20 to 60 seconds in total.
- **Same number of words** in the Malayalam line and the Manglish line (they become the subtitles).
- **The ending loops** into the beginning, or asks one thing (send it to someone, comment a word). Not both.
- Show the script to the user and change it until they approve it. Their Malayalam beats yours.

## 2. Voice
`python3 scripts/voice.py script.txt` writes `public/voice.mp3` and `src/words.json` (each word with its time and who says it).
Voices: write `midhun` or `sobhana` in the middle column. Read the printed lines; if a word sounds wrong, change the spelling
in Malayalam (a long vowel, a different letter) and run it again. Never speed the voice up: cut words instead.

## 3. Puppets and set
`src/Reel.tsx` has the set (floor, wall or background image), two puppets and the camera; `src/Puppet.tsx` has the puppet.
- Choose the look with `LOOK` ("clay", "paper" or "cartoon"). Clay moves at 12 poses a second, like real stop-motion.
- Each person is a `<Puppet>` with colours (`shirt`, `skin`, `hair`, `bun`) and a position; `talking(frame, words, "sobhana")`
  opens the mouth of whoever is speaking. Add arms, props (a plate, a phone) and more people with small three.js shapes.
- **One new camera framing every 2 to 3 seconds**, and the camera always moving a little. Faces in the middle of the screen,
  nothing important in the bottom 20 % (Instagram's buttons) or under the subtitles.

## 4. Background
Ask the user to make the background in the Gemini app (free) with a prompt like:
> "Claymation stop-motion set, handmade plasticine miniature of the back wall of a Kerala kitchen at night: green lower wall, steel tumblers on a wooden shelf, a calendar, a small window. Straight-on frontal view, no people, no text. PNG, full bleed, no border."

Save it as `public/bg.png` (the set uses it automatically). Change "claymation" for "paper cut-out" or "flat cartoon" to match the look.

## 5. Video
- Preview: `npm run studio`. One picture to check: `npm run still` (writes `out/still.png`).
- Look at stills from several moments before the full render: faces visible, nothing cut at the edges, subtitles readable.
- Render: `npm run render` → `out/reel.mp4` (1080×1920, 30 fps, with the voice).
Music: upload without music and add a song from Instagram's own library when posting (no copyright problems).

## Be honest
Say "made with free tools" only if every step was free. Free limits change: check them before promising numbers.
