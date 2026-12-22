# INTERVIEW LARP

**Land the job. You don't have the skills.**

Live: https://ayaanmustafa.github.io/larp-powers/

A browser interview sim where your resume is a build, the interviewer is a boss, and LARP is a resource.

## The paradox

The theme is *the more you LARP, the less you LARP*. LARP is composure: the fuel you spend to sound credible, and the thing that runs out when you overplay your hand.

- Concrete answers raise **trust** but burn composure.
- Smooth-but-vague answers that go undetected **refill composure** and raise **heat**.
- Heat 3 = caught. Composure 0 = frozen. Trust 100 = offer. Five questions = polite rejection.

## How a run works

1. **Choose an interviewer**: Auto (detects your device), Qwen3.5-2B, Qwen3.5-0.8B, or LFM2.5-230M. Auto picks 2B on high-end devices (WebGPU, 8+ cores, 8+ GB) and 0.8B otherwise.
2. **Pick a role**: 8 roles (SWE, ML, Data Scientist, PM, Security, Quant, Game Dev, DevOps/SRE).
3. **Build a resume** on a 50-point budget. Every item has `cost / trust / LARP / cards / heat`. Universal pool plus 6 role-specific items.
4. **Read the generated resume**: identity (name, address, email, phone) is randomized each run and editable, and item details (company, project) are filled in. It doubles as a memory test; incorrect information loses points.
5. **Face the interviewer**: type answers, 40-word cap (the interviewer's wife keeps calling). A small language model judges each answer into a bucket 0-3, and the engine turns that into trust, composure and heat. Cite cards, four boosters.

## AI + engine

- **Runtime**: [wllama](https://github.com/ngxson/wllama) (llama.cpp compiled to WebAssembly), GGUF models, WebGPU layer offload when available.
- **Models**: Qwen3.5-2B / Qwen3.5-0.8B / LFM2.5-230M, chosen by device tier or manually.
- **Division of labor**: the model judges credibility and picks the next question. The engine owns every number: trust, heat, composure, budget, word limit, fact-check, endings. The model can flavor the interview, never break it.
- **Deterministic fact-check**: the engine compares your answer against your own resume (name, company, city) and caps the score when you contradict it.

## Stack

Vanilla HTML/CSS/JS · wllama · inline SVG pixel art · CSS step animations · GitHub Pages. No backend, no API keys.

## Run locally

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`.

## Docs

- `SUBMISSION.md` - Devpost write-up
- `brag-output/brag.mp4` - 25s launch video
- `VIDEO_SCRIPT.md` - 90s demo shot list
