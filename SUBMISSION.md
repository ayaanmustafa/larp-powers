# Devpost submission text

## Inspiration

The theme was "the more you LARP, the less you LARP". Most entries treat LARP as a punchline. We wanted it as a resource: something you spend, something that runs out, something that turns into the real thing if you commit hard enough.

## What it does

LARP POWERS is a 3-round browser boss fight where your fake superpower is real for the duration of the game.

1. You type a fake superpower: "I can talk to shadows", "I never lose a sock".
2. The AI Game Master (a small language model running entirely in your browser) turns it into a power card with a type and a weird limitation, then writes your boss and three escalating challenges.
3. Each round you pick one action:
   - **LARP HARD**: +25 LARP, +1 suspicion. Your power grows because your story grows.
   - **PROVE IT**: spend up to 50 LARP as damage. The only way to actually hurt the boss.
   - **PIVOT**: −15 LARP, −1 suspicion, +15 damage on your next proof.
4. Kill the boss and your ending rank is based on leftover LARP. "Actually Built" (0–5 left) beats "Peak LARP" (50+ left).

The paradox is the whole game: LARP is your attack stat and your remaining delusion. You have to charge it up, then spend it down to nothing at exactly the right moment.

## How we built it

Vanilla HTML/CSS/JS with no backend and no API keys. transformers.js runs a Qwen ONNX model locally (WebGPU when available, WASM fallback). The model generates structured JSON for the power, boss and rounds; a deterministic engine owns all the numbers so the model can only narrate, never break the game. Pixel characters are inline SVG with CSS step animations, and the whole thing deploys as a static site on GitHub Pages.

## Challenges

Small in-browser models are slow and sloppy at JSON. We constrained the prompt to one schema, validate and coerce every field, cap generation at a hard timeout, and ship a hand-written backup Game Master so a bad model output never produces a broken demo.

## Accomplishments

- A real game loop where the theme is a mechanic, not a label.
- Fully client-side AI: runs offline after first load, no keys, no server bills.
- The model writes the fiction; the engine guarantees the game is winnable and fair.

## What we learned

Constraining a tiny model with a schema and a deterministic engine beats asking it to be smart. The paradox mechanic needed tuning: early builds were unwinnable if you never LARPed, and trivially lost if you only LARPed. The sweet spot is two proofs and one big charge, which is exactly the theme.

## What's next

- Bigger SLM with the same schema
- More bosses with different suspicion rules
- Shareable pixel "LARP card" of your ending
