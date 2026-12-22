# Devpost submission text

## Inspiration

The theme was "the more you LARP, the less you LARP". We took it literally: LARP is a resource. You build a resume out of it, you spend it in the interview, and you earn more of it by getting away with it. The paradox is the whole game: the more you LARP, the less you have to prove with.

## What it does

INTERVIEW LARP is a browser interview sim where the resume is a build and the interviewer is the boss.

1. Pick one of 5 roles: Software Engineer, ML Engineer, Product Manager, Data Analyst, Cybersecurity Analyst.
2. Build a resume on a 50-point budget. Every item you add is something the interviewer will ask about: degree, bootcamp, internship, open-source commits, a hackathon win, a gap year, "expert in 7 languages".
3. Face the interviewer. Each question is drawn from a bank that is role questions + questions generated from *your* resume items. The AI picks the next question based on your last answer.
4. Answer in your own words. The AI interviewer decides how many trust points your answer earns, 0 to 30, and reacts in a thought bubble: convinced, neutral, or suspicious.
5. Win by filling the trust bar to 100 before five questions run out. Lose if doubt hits 3, composure (LARP) hits 0, or the questions run out.

Mechanics under the hood:
- **LARP / composure** is fuel. Getting away with a smooth but vague answer *earns* LARP back. Being caught costs doubt.
- **Boosters** cost LARP: charismatic smile (+trust), improved posture (−doubt), firm handshake (next answer judged higher).
- There is no free reset. Every dodge has a cost.

## How we built it

Vanilla HTML/CSS/JS, no backend, deployed on GitHub Pages. The interviewer is a small ONNX language model running locally in the browser through transformers.js (LFM2.5-230M first, with Qwen3-0.6B and Qwen2.5-0.5B as fallbacks if the device can't load it). The model judges answers and picks the next question; a deterministic engine owns trust, doubt, composure, budget and win conditions, so the model can flavor the interview but never break it.

## Challenges

Small in-browser models are slow on weak CPUs and sloppy at structured output. We cap generation with a hard timeout, parse leniently, clamp every AI-chosen number, and fall back to heuristics so a bad model output never bricks a run.

## Accomplishments

- A real game loop where the theme is a resource, not a label.
- The resume you build literally becomes the question pool.
- Fully client-side AI: no API keys, no server bill.

## What we learned

Constraining a tiny model beats asking it to be smart. And balancing is harder than building: early versions were unwinnable, later ones were a trust vending machine. The interesting middle is when LARPing is profitable but risky.

## What's next

- More roles and resume items, bigger banks.
- Follow-up questions that quote your own resume back at you.
- A shareable pixel "offer letter" card.
