# INTERVIEW LARP

**Land the job. You don't have the skills.**

Built at LARPATHON 2026. Live: https://ayaanmustafa.github.io/larp-powers/

## The paradox

The theme is *the more you LARP, the less you LARP*. LARP is composure: it is both the fuel you spend to sound credible and the thing that runs out when you overplay your hand.

- Answer well and the interviewer's **trust** rises, but composure drains.
- Answer smoothly-but-vaguely and, if it is not caught, you **earn composure back**. That is the loop: successful LARP funds more LARP.
- Get caught and **doubt** rises. Three doubts and you are out.
- **Boosters** cost composure: charismatic smile (+trust), improved posture (−doubt), firm handshake (next answer judged higher).

Win by filling the trust bar to 100 before five questions run out.

## The build

- 5 roles: Software Engineer, ML Engineer, Product Manager, Data Analyst, Cybersecurity Analyst.
- Resume builder on a 50 point budget. Every item you add enters your question pool.
- Question bank = role questions + per-resume-item questions. The AI interviewer picks the next question from context.
- The AI interviewer is a small ONNX model running in your browser via transformers.js (LFM2.5-230M first, Qwen3-0.6B and Qwen2.5-0.5B fallbacks). It decides trust points 0-30 per answer.
- A deterministic engine owns trust, doubt, composure, budget and endings, so the model can flavor but never break the game.

## Stack

Vanilla HTML/CSS/JS · transformers.js · inline SVG pixel art · GitHub Pages. No backend, no API keys.

## Run locally

```bash
python -m http.server 5500
```

Open `http://localhost:5500/larp-powers/`.
