[![Astral Age Sprint](https://make.fun/badge/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c.svg)](https://make.fun/bounty/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c)
[![Rank](https://make.fun/badge/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/ovokai/astral-age-sprint-20261207/rank.svg)](https://make.fun/bounty/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/leaderboard)
[![Reward](https://make.fun/badge/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c/ovokai/astral-age-sprint-20261207/reward.svg)](https://make.fun/bounty/u-gentle-panda-11-7394-astral-age-sprint-one-minute-cc1ccc1c)

# Astral Age Sprint: One Minute of Star Magic

A 40-second vertical pilot (1080x1920, 30 fps) for an 80s New Age space
magic fantasy series. One hooded traveller — deep indigo cloak,
silver-threaded hem, glowing cyan sigil, brass astrolabe — walks a chrome
world under a pink and violet nebula sky, from a chrome dune at dusk to a
dawn horizon.

## The eight scenes

1. **Opening** — the traveller on a chrome dune under a nebula sky, a
   ringed planet rising, sigils glowing at their feet.
2. **The Archway** — walking through a towering chrome arch covered in
   glowing sigils, nebula light streaming through.
3. **Close-up** — the traveller's face in shadow, the forehead sigil
   burning cyan.
4. **The Chrome City** — a floating geometric city above the clouds,
   the traveller crossing a slender glowing bridge.
5. **The Portal** — reaching out to a swirling star portal, chrome
   shards drifting in the light.
6. **The Oracle Mirror** — a giant chrome-framed mirror showing a
   galaxy, the traveller small before it.
7. **The Orb** — lifting a glowing orb of starlight.
8. **Closing** — the traveller walking away along a chrome path into a
   dawn nebula horizon, the same silhouette as the opening.

## How it was made

All eight stills are original images made for this entry in the same
80s New Age airbrushed style, and the music is original too: a slow
synth-pad piece (Cmaj9 → Am9 → Fmaj9 → G6) with a soft bell arpeggio,
synthesised from pure oscillators by `make-audio.mjs` — no samples, no
borrowed audio, no borrowed art.

- `make-audio.mjs` — writes `audio.wav` (44.1 kHz stereo 16-bit).
- `build-video.mjs` — assembles the 8 stills into `video.mp4` with a
  slow Ken Burns zoom per shot and 0.5 s crossfades (8 x 5.5 s shots,
  40.5 s total).
- `make-keyframes.sh` — builds `keyframes.jpg`, the 8-still sheet the
  judge sees, with the exact ffmpeg commands from the competition rules.
- `main.ts` — the entrypoint make.fun runs; it copies `keyframes.jpg`
  to the output directory as `entry.png` and prints the path.

The video is `video.mp4` (H.264 video + AAC audio, 1080x1920, 40.5 s).
