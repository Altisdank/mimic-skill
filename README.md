# mimic

A skill for Claude. Point at something you like and say "learn this": a website, a browser game, a video clip, a transition, a font, one function. Claude films it, measures it, rebuilds it in its own code, compares the two side by side, and saves what it learned as a new, very specific skill.

## Install

**Claude Code**

```
git clone https://github.com/Altisdank/mimic-skill.git
mkdir -p ~/.claude/skills
cp -r mimic-skill/mimic ~/.claude/skills/
```

**Claude app:** zip the `mimic` folder and upload it as a skill in the settings.

The scripts need Node 22 or later, Chrome or Chromium, ffmpeg, and Python with Pillow.

## Use

Write what you like and where it is:

- "mimic: the way the menu opens on example.com"
- "Learn how the jump feels in this game" and a link
- "Learn the transition at 0:12" and the video file

You get a new skill folder with the measured numbers, a working rebuild, what ruins the effect and how to check it, plus a picture with the original and the rebuild side by side.

## Good to know

- A YouTube, TikTok or Instagram link is not enough. Send the file, or a screen recording of the part you mean.
- It learns how a thing works. It does not copy code, text, logos, pictures, music or font files.
- It does not go around logins, paywalls, blocks or anti-cheat.
- Mouse look and gamepads cannot be played by the film script. Send a recording of such a game.
- Tested on Linux with websites, browser games and video clips. The commands for Godot, Unity and Unreal projects have not been tried, nor have Windows and macOS.

## In this repository

- `mimic/` is the skill.
- `PROMPT.md` is the brief it was built from.
