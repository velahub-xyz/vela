# Vela X media

Media for the 15 X posts. Everything lands in `out/` (not in git), one folder per post in posting order,
with `caption.txt` next to the media. The schedule and every caption are in `out/JADWAL-POSTING.md`.

- `render.mjs` draws the designed images and GIFs from `studio.html` (canvas, Exo 2, brand colours).
- `record.mjs` records the live site with headless Chrome. The navbar CA pill is hidden on every page, so no contract address reaches the media.

Needs Node, Google Chrome and ffmpeg on PATH. First time: `npm install`.

## Commands

```
node record.mjs shots          # crops used by posts 07 and 11 (run before render)
node record.mjs 04 06 10 12 15 # screen recordings
node render.mjs                # all designed media
```

Templates, rendered with placeholders until you pass real values (the file loses `_TEMPLATE` when you do):

```
node render.mjs s13 --name "Research scout" --creator alice --face 🦉 --runs 120 --job "Finds what is known about a topic"
node render.mjs s14 --agents 250 --creators 90
```

Use real numbers from the Network page for 13 and 14. Records https://velahub.xyz by default. Point at another deploy with `VELA_SITE=https://… node record.mjs …`.
