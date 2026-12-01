# Paavakoothu 🎭

*Paavakoothu* is Kerala's glove-puppet theatre. This is its digital cousin: a skill for AI coding agents that makes short vertical animated reels in Malayalam with free tools:
clay, paper or cartoon puppets in a 3D set, a free Malayalam voice and word-by-word Manglish subtitles.

Made by [@ijjathi.world](https://www.instagram.com/ijjathi.world/) after a follower asked *"Bro, how to create videos like this?"*.
This is the free version of the method: the channel's own reels use some paid tools for the voice and the backgrounds.

## What you get
- `skills/malayalam-reels/SKILL.md`: the step-by-step method your AI agent follows (story → voice → puppets → background → video).
- `template/`: a ready Remotion + three.js project with a puppet in three looks (`clay`, `paper`, `cartoon`),
  a free Malayalam voice script (Edge TTS, with word timings) and subtitles.

## The free tools
| Step | Tool | Free limit (checked December 2026, they change) |
|---|---|---|
| Story and code | [OpenCode](https://opencode.ai) with its free models | no card needed in recent reports; the free model list changes often |
| Malayalam voice | [edge-tts](https://github.com/rany2/edge-tts) (voices Midhun and Sobhana) | free, no account; sounds a bit robotic |
| Puppets | [three.js](https://threejs.org) | open source |
| Backgrounds | [Gemini](https://gemini.google.com) | about 20 images a day on the free plan |
| Video | [Remotion](https://www.remotion.dev/docs/license/faq) | free for individuals and teams of up to 3 people |

## Install
0. Download this repository: green **Code** button → **Download ZIP** (or `git clone https://github.com/ijjathi-world/paavakoothu`).
1. Install [Node.js](https://nodejs.org) 18+, Python 3 and [ffmpeg](https://ffmpeg.org).
2. `pip install edge-tts`
3. Copy `template/` to a new folder, open a terminal there and run `npm install`.
4. Give the skill to your agent:
   - **OpenCode:** copy `skills/malayalam-reels/` into `.opencode/skills/` in your project (or `~/.config/opencode/skills/`).
   - **Claude Code:** copy it into `.claude/skills/` (or `~/.claude/skills/`).
   - Other agents that read Agent Skills: put the folder where they look for skills, or paste `SKILL.md` into the chat.
5. Ask the agent: *"Make a Malayalam reel about Amma calling us for dinner three times"*.

## Try the template right away
```
cd template
npm install
python3 scripts/voice.py script.txt   # free Malayalam voice + word timings
npm run studio                        # preview
npm run render                        # out/reel.mp4
```

## License
MIT. Use it, change it, make your own channel. A mention of @ijjathi.world is appreciated, not required.
