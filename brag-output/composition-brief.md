# Hyperframes Composition Brief: INTERVIEW LARP

## Objective
Create a 20 second launch-style brag video for INTERVIEW LARP, a browser interview game where LARP is a resource.

## Output
- Composition directory: `brag-output/composition/`
- Rendered video: `brag-output/brag.mp4`
- Format: landscape — 1920x1080
- Duration: 20 seconds

## Source Material
- Project root: C:\Users\DELL\larpathon\larp-powers
- Primary files read: index.html, style.css, app.js, README.md, SUBMISSION.md
- Product name: INTERVIEW LARP
- Tagline / strongest claim: "Land the job. You don't have the skills." / "the more you larp, the less you larp"
- Key UI or visual moment to recreate: the pixel office with the horned interviewer, the gold RPG dialogue frame, and the TRUST / LARP / HEAT meters
- Copy that must appear verbatim:
  - "Land the job."
  - "You don't have the skills."
  - "Incorrect information loses points."
  - "We'll Keep Your Resume"
  - "the more you larp, the less you larp"

## Creative Direction
- Tone preset: yc-parody
- Creative direction: deadpan pixel-office comedy, fake serious recruiting film
- Interpretation: confident pacing, dry copy, no winking. Motion crisp and restrained. Humor comes from the numbers and the UI.
- Angle: a fake recruiting ad for a job you cannot do, where the product UI is the punchline.
- Hook: gold dialogue box snaps in, "Land the job." types, then "You don't have the skills." slams.
- Outro / punchline: "We'll Keep Your Resume" then logo + tagline.
- Avoid:
  - Generic SaaS language
  - Abstract filler visuals
  - Unrelated visual redesign

## Visual Identity
- Background: #0b0b0c
- Text: #ecece7
- Accent: #ffb020
- Secondary: #7aa2ff (player), #7ee787 (good), #ff6b5e (bad)
- Display font: Press Start 2P
- Body font: Space Grotesk
- Dialogue font: VT323
- Mono: IBM Plex Mono
- Visual references from the project: dark grid background, gold double-border dialogue frame, pixel office window/skyline, stat chips T/L/C/H, cream resume sheet.

## Storyboard
Use the storyboard in `brag-output/brag-plan.md` as the creative contract.

Scene summary:
1. Hook — 3.5s — gold dialogue frame, typed "Land the job.", slam "You don't have the skills."
2. Builder — 3.5s — title, 3 resume item cards arrive with stat chips, budget 50 → 14.
3. Resume page — 3.5s — cream sheet, identity rows, red stamp "Incorrect information loses points."
4. The room — 5.5s — office scene, question, typed answer, meters animate, verdict.
5. Punchline + logo — 4s — "We'll Keep Your Resume", then logo + tagline + URL.

## Audio
- Audio role: warm corporate bed with dry comedic accents
- Audio arc: cheerful business music that never notices the interview going badly; UI ticks build, one stamp thud, one error buzz, final bell.
- Music: happy-beats-business-moves-vol-10-by-ende-dot-app.mp3
- Music treatment: bed at 0.32, duck under hook text, fade under final logo.
- Music cue guidance: detect at composition time via `npx hyperframes beats`; 1-3 strong locks max.
- Audio-reactive treatment: subtle; meter glow and dialogue frame brightness breathe with RMS.
- Audio-coupled moments:
  - hook typing — keypress ticks
  - resume cards — card-place sounds
  - trust counter — chip ticks
  - rejection card — error buzz
  - logo — impact bell
- SFX selection guidance: match motion; keyboard/keypress for typing, casino/card-place for cards, interface/drop for dialogue, impactWood for stamp, interface/error for rejection, impactBell for logo.
- SFX analysis guidance: C:\Users\DELL\.agents\skills\brag\assets\sfx\sfx-analysis.md
- Exact SFX choice: Hyperframes chooses filenames, timestamps, density and volume based on the implemented animation.
- Audio files: copy chosen music and SFX into `brag-output/composition/assets/`.

## Hyperframes Instructions
Build the composition in `brag-output/composition/` using Hyperframes conventions. Run `npx hyperframes check` before render; it is the single gate. Render to `brag-output/brag.mp4`. Keep creation and rendering local.
