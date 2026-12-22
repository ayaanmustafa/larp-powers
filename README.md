# LARP POWERS

**Larp a power. The game makes it real.**

Built at [LARPATHON 2026](https://larpathon1.devpost.com/) by Ayaan Mustafa.

## The paradox

The theme is *the more you LARP, the less you LARP*, so LARP is both your power source and your health bar:

- **LARP** is a meter from 0 to 100. Your attacks scale with it.
- **PROVE IT** spends LARP as damage. The more you have, the harder you hit, and the less you have left.
- **LARP HARD** refills the meter but raises boss suspicion.
- **PIVOT** trims LARP, cools suspicion, and lines up a stronger next hit.
- Beat the boss and your final rank depends on the LARP you have **left over**. Lower is more real.

To win you have to LARP enough to have something to prove, then prove it all away. Greed charges you up and also kills you.

## The AI

The AI Game Master runs **in your browser** with [transformers.js](https://huggingface.co/docs/transformers.js) on a small Qwen instruct model. You type a fake superpower, and the model writes your power card, its quirk, the boss, its taunt, and three escalating round challenges. A deterministic rules engine owns all HP, LARP, suspicion and damage numbers, so the model can only flavor the game, never break it.

If the model is slow or the JSON is malformed, a built-in backup Game Master takes over with hand-written content. The game always works.

## Stack

- Vanilla HTML/CSS/JS, no build step, no backend, no API keys
- transformers.js + ONNX Qwen model, WebGPU when available, WASM fallback
- Pixel-art characters drawn as inline SVG, CSS step animations
- Deployed with GitHub Pages

## Run locally

```bash
python -m http.server 5500
```

Open `http://localhost:5500`. The first model run downloads a few hundred MB into the browser cache.

## Controls

Enter a fake superpower, hit **Forge it**, then pick one action per round for three rounds.
