# Brag Plan: INTERVIEW LARP

## What is this app?
A browser interview sim where you build a resume on a point budget, then bluff your way through an AI interviewer. LARP is composure: your attack stat and your remaining delusion at the same time.

## The angle
The joke is the theme, played straight: "the more you LARP, the less you LARP". The video is a fake recruiting ad for a job you cannot do, cut like a startup launch, where the product UI is the punchline. Not a feature tour. A 20-second indictment.

## Hook (first 2-3 seconds)
Black screen. A gold RPG dialogue box snaps in: **"Land the job."** Beat. Second line slams in: **"You don't have the skills."** The horned interviewer portrait blinks.

## Key moments (the middle)
- Resume builder: item cards arrive one by one, each with `T / L / C / H` stat chips; the budget counter drops 50 → 32.
- The cream resume sheet unfolds with a fake identity (RIYA SHARMA, Pune) and a stamp: **"Incorrect information loses points."**
- The interview: question in the gold box, answer typed into the blue player box, trust bar jumps `+18`, composure drops `−4`, a heat pip lights.
- Verdict line: `Solid · +18 trust · −3 LARP`.

## Outro / punchline
Ending card: **"We'll Keep Your Resume"** with the subline "Five questions, trust below the bar. The classic polite no." Then logo lockup: INTERVIEW/LARP + "the more you larp, the less you larp".

## User flow worth showing
Entry: pick role + resume items → key action: read the resume, enter the room → result: answer, meters move, verdict.

## Tone
- Preset: yc-parody
- Creative direction: deadpan pixel-office comedy, fake serious recruiting film
- Interpretation: confident pacing, dry copy, no winking. Motion is crisp and restrained; humor comes from the numbers and the UI, not from jokes on screen.

## Format: landscape — 1920x1080
## Duration: 20 seconds

## Visual identity (from the project)
- Background: #0b0b0c
- Accent: #ffb020
- Text: #ecece7
- Secondary: #7aa2ff (player), #7ee787 (good), #ff6b5e (bad)
- Display font: Press Start 2P
- Body font: Space Grotesk
- Dialogue font: VT323
- Mono: IBM Plex Mono
- Strongest visual element: the pixel office with the horned interviewer, the gold dialogue frame, and the LARP/HEAT meters.

## Share copy (draft)
We turned LARPing into a resource. The more you LARP, the less you LARP. Built at LARPATHON 2026.

## Audio direction
- Role: warm corporate bed with dry comedic accents
- Music: happy-beats-business-moves-vol-10-by-ende-dot-app.mp3 (1:00, punchy)
- Music treatment: start at 0, low bed (0.32), duck slightly under the hook text, fade under the final logo
- Music cue guidance: detect beats at composition time with `npx hyperframes beats`; aim for 1-3 strong locks (title reveal, interview verdict, logo)
- Audio-reactive treatment: subtle; meter glow and dialogue frame brightness breathe with RMS
- SFX posture: moderate, motion-matched; keypress ticks for typed lines, card-place for resume items, soft impact for title, error buzz for the rejection card, bell for logo
- Audio-coupled moments: typed hook line; resume cards arriving; trust counter ticking up; final logo hit
- Restraint rule: no cartoon boings, no music stings stacked on every scene

## Storyboard

### Scene 1 — Hook — 3.5s
Black. Gold dialogue frame with portrait. "Land the job." types out. Beat. "You don't have the skills." slams in, frame shakes once.
Sequential/interaction: typed first line, then hard second line
Audio intent: expectant, then a dry hit
Audio-coupled idea: keypress ticks for typing, impactSoft on the second line
Music: bed in low
Transition mood: hard → Scene 2

### Scene 2 — Builder — 3.5s
Title INTERVIEW/LARP top. Three item cards stack in: CS degree 18, Kaggle medal 10, "Expert in 7 languages" 8. Budget counter 50 → 14. Stat chips pop per card.
Sequential/interaction: yes, cards one by one
Audio intent: rhythmic, stacking
Audio-coupled idea: card-place per item, chip ticks
Transition mood: clean wipe → Scene 3

### Scene 3 — Resume page — 3.5s
Cream paper sheet slides up, filled with RIYA SHARMA / Pune / PayPal / B.Tech CS / skills. Red stamp lands: "Incorrect information loses points."
Sequential/interaction: detail rows fade in, stamp last
Audio intent: paper, then a stamp thud
Audio-coupled idea: soft paper slide, impactWood on stamp
Transition mood: hard cut → Scene 4

### Scene 4 — The room — 5.5s
Office scene. Question in gold box: "How do you know your model is actually better?" Blue player box types: "I built an eval set from 400 logs…" Meters animate: trust 20 → 38, LARP 38 → 34, heat pip lights. Verdict: "Solid · +18 trust · −3 LARP".
Sequential/interaction: yes, typed answer + meters
Audio intent: building, then a satisfying tick
Audio-coupled idea: keypresses, counter ticks, soft bell on verdict
Transition mood: dramatic cut → Scene 5

### Scene 5 — Punchline + logo — 4s
"We'll Keep Your Resume" big, subline "Five questions, trust below the bar. The classic polite no." Then logo INTERVIEW/LARP + tagline + URL.
Audio intent: deadpan landing, then a clean logo hit
Audio-coupled idea: error buzz on the rejection, bell on logo
Transition mood: fade out

**Music mood for this video:** dry corporate optimism
**Audio summary:** a cheerful business bed that never notices the interview going badly, punctuated by interface ticks, one stamp, one error buzz, and a final bell.
