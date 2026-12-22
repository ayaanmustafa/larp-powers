import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";

env.allowLocalModels = false;

// Smallest first: this device has no GPU and a weak CPU.
// The loader walks the chain and keeps the first model that actually loads.
const MODELS = [
  { id: "LiquidAI/LFM2.5-230M-ONNX", dtype: "q4" },
  { id: "onnx-community/Qwen3-0.6B-ONNX", dtype: "q4" },
  { id: "onnx-community/Qwen2.5-0.5B-Instruct", dtype: "q4" },
];

const $ = (id) => document.getElementById(id);
const startEl = $("start");
const gameEl = $("game");
const endEl = $("end");
const powerInput = $("power");
const forgeBtn = $("forge");
const statusEl = $("status");
const statusText = $("status-text");
const barFill = $("bar-fill");
const errorEl = $("error");
const logEl = $("log");

const MAX_ROUNDS = 3;
const BOSS_MAX = 80;

const S = {
  larp: 60,
  bossHp: BOSS_MAX,
  suspicion: 0,
  round: 1,
  reveal: 0,
  totalDamage: 0,
  over: false,
  busy: false,
  content: null,
};

let generator = null;
let loadingPromise = null;

/* ---------- model ---------- */

function showStatus(msg, pct = null) {
  statusEl.classList.remove("hidden");
  statusText.textContent = msg;
  if (pct != null) barFill.style.width = `${Math.round(pct)}%`;
}
function hideStatus() {
  statusEl.classList.add("hidden");
  barFill.style.width = "0%";
}
function showError(msg) {
  errorEl.classList.remove("hidden");
  errorEl.textContent = msg;
}
function clearError() {
  errorEl.classList.add("hidden");
  errorEl.textContent = "";
}

async function loadModel() {
  if (generator) return generator;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    let lastErr = null;
    for (const m of MODELS) {
      const webgpu = !!navigator.gpu;
      const opts = {
        dtype: m.dtype,
        device: webgpu ? "webgpu" : "wasm",
        progress_callback: (p) => {
          if (p.status === "progress_total") showStatus(`loading ${m.id.split("/")[1]} · ${p.file || ""}`, p.progress ?? 0);
          else if (p.status === "ready") showStatus(`${m.id.split("/")[1]} ready`, 100);
        },
      };
      try {
        generator = await pipeline("text-generation", m.id, opts);
        console.log("LARP POWERS model:", m.id, opts.device);
        return generator;
      } catch (e) {
        lastErr = e;
        console.warn("model failed, trying next:", m.id, e?.message || e);
        showStatus(`model failed, trying next small one…`, 5);
      }
    }
    throw lastErr || new Error("no model could load");
  })();

  try {
    return await loadingPromise;
  } finally {
    loadingPromise = null;
  }
}

/* ---------- content generation ---------- */

function titleCase(s) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

function fallbackContent(input) {
  const clean = input.replace(/^i (can|am|have)\s+/i, "").replace(/[.!?]+$/, "").trim();
  const short = clean.split(/\s+/).slice(0, 4).join(" ") || "unnamed nonsense";
  const lower = input.toLowerCase();
  const type = /(hit|fight|fire|laser|destroy|punch|attack|blast)/.test(lower)
    ? "attack"
    : /(shield|heal|protect|survive|tank|armor)/.test(lower)
      ? "defense"
      : "utility";
  return {
    power: {
      name: titleCase(short),
      type,
      quirk: "Only works if you say it with a straight face.",
    },
    boss: { name: "Prof. Skeptor", taunt: "\"Cool story. Show me.\"" },
    rounds: [
      { challenge: "Prof. Skeptor folds his arms. \"So it just works?\"", larp: "Double down", prove: "Run it live", pivot: "Change the claim" },
      { challenge: "A live bug crawls out of your demo. The room goes quiet.", larp: "Blame the environment", prove: "Fix it in the open", pivot: "Make it a feature" },
      { challenge: "Prof. Skeptor opens your repo. Empty README, one commit: \"initial\".", larp: "Pitch the roadmap", prove: "Ship the one real thing", pivot: "Show the one thing that works" },
    ],
  };
}

function coerceContent(raw, input) {
  const fb = fallbackContent(input);
  const p = raw && typeof raw.power === "object" && raw.power ? raw.power : {};
  const b = raw && typeof raw.boss === "object" && raw.boss ? raw.boss : {};
  const rounds = Array.isArray(raw?.rounds) ? raw.rounds : [];
  const str = (v, alt, n = 140) => (typeof v === "string" && v.trim() ? v.trim().slice(0, n) : alt);

  return {
    power: {
      name: str(p.name, fb.power.name, 40),
      type: ["attack", "utility", "defense"].includes(p.type) ? p.type : fb.power.type,
      quirk: str(p.quirk, fb.power.quirk, 120),
    },
    boss: { name: str(b.name, fb.boss.name, 30), taunt: str(b.taunt, fb.boss.taunt, 100) },
    rounds: Array.from({ length: MAX_ROUNDS }, (_, i) => {
      const r = rounds[i] || {};
      const f = fb.rounds[i];
      return {
        challenge: str(r.challenge, f.challenge, 180),
        larp: str(r.larp, f.larp, 40),
        prove: str(r.prove, f.prove, 40),
        pivot: str(r.pivot, f.pivot, 40),
      };
    }),
  };
}

function extractJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

function withTimeout(promise, ms, label) {
  let t;
  const timeout = new Promise((_, reject) => {
    t = setTimeout(() => reject(new Error(label)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(t));
}

async function forgeContent(input) {
  try {
    const gen = await withTimeout(loadModel(), 90000, "model load too slow");
    showStatus("the game master is writing your power…", 85);
    const messages = [
      {
        role: "system",
        content:
          "You are the Game Master of LARP POWERS. LARP means pretending instead of building. You write short, punchy, funny game content. Output only valid JSON, no markdown, no explanation.",
      },
      {
        role: "user",
        content:
          `Player's fake superpower: "${input}".\n` +
          `Return exactly this JSON shape:\n` +
          `{"power":{"name":"<2-4 word power name>","type":"attack|utility|defense","quirk":"<funny limitation>"},"boss":{"name":"<villain name>","taunt":"<one line>"},"rounds":[{"challenge":"<escalating situation>","larp":"<flavor label for doubling down>","prove":"<flavor label for doing the real thing>","pivot":"<flavor label for changing approach>"},{"challenge":"...","larp":"...","prove":"...","pivot":"..."},{"challenge":"...","larp":"...","prove":"...","pivot":"..."}]}\n` +
          `Rules: every string under 120 characters. Escalate each round. The boss should attack the gap between the claim and the build. JSON only.`,
      },
    ];
    const out = await withTimeout(
      gen(messages, {
        max_new_tokens: 220,
        do_sample: true,
        temperature: 0.8,
        top_p: 0.9,
        repetition_penalty: 1.05,
      }),
      25000,
      "model too slow"
    );
    const text = out?.[0]?.generated_text;
    const raw = Array.isArray(text) ? text[text.length - 1]?.content ?? "" : String(text ?? "");
    return coerceContent(extractJson(raw), input);
  } catch (e) {
    console.error(e);
    showError("The model was too slow on this machine, so the backup Game Master stepped in. The game still works.");
    return fallbackContent(input);
  }
}

/* ---------- rendering ---------- */

function renderContent(c) {
  $("power-name").textContent = c.power.name;
  $("power-type").textContent = c.power.type;
  $("power-quirk").textContent = c.power.quirk;
  $("boss-name").textContent = c.boss.name;
  $("boss-sprite-name").textContent = c.boss.name.toUpperCase();
  $("boss-taunt").textContent = c.boss.taunt;
}

function retrigger(el, cls, ms = 650) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

function spawnFloat(text, cls = "", left = "50%") {
  const layer = $("float-layer");
  const el = document.createElement("div");
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = left;
  el.style.top = "28%";
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

function renderMeters() {
  $("larp-val").textContent = String(S.larp);
  $("larp-fill").style.width = `${S.larp}%`;
  $("boss-val").textContent = String(Math.max(0, S.bossHp));
  $("boss-fill").style.width = `${Math.max(0, (S.bossHp / BOSS_MAX) * 100)}%`;
  $("round-val").textContent = `${Math.min(S.round, MAX_ROUNDS)} / ${MAX_ROUNDS}`;
  $("suspicion").textContent = Array.from({ length: 3 }, (_, i) => (i < S.suspicion ? "●" : "○")).join(" ");
}

function renderRound() {
  const r = S.content.rounds[S.round - 1];
  $("round-num").textContent = String(S.round);
  $("challenge-text").textContent = r.challenge;
  $("larp-label").textContent = `LARP HARD · ${r.larp}`;
  $("prove-label").textContent = `PROVE IT · ${r.prove}`;
  $("pivot-label").textContent = `PIVOT · ${r.pivot}`;
  const proveSub = $("prove-sub");
  const maxDmg = Math.min(S.larp, 50) + S.reveal * 15;
  proveSub.textContent = `deal ${maxDmg} damage${S.reveal ? ` (+${S.reveal * 15} revealed)` : ""} · spend that LARP`;
  renderMeters();
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function log(text) {
  const div = document.createElement("div");
  div.className = "entry";
  div.innerHTML = text;
  logEl.appendChild(div);
  logEl.scrollTop = logEl.scrollHeight;
}

/* ---------- AI adjudication ---------- */

// The model rates how concrete your described move is: 0 = pure vibes, 3 = you actually built something.
// Its rating changes the numbers, so gameplay is not fully deterministic.
async function rateIntent(act) {
  const intent = $("intent").value.trim();
  if (!intent) return { rating: 0, line: "" };

  try {
    showStatus("the Game Master is judging your move…", 90);
    const gen = await withTimeout(loadModel(), 30000, "model load too slow");
    const messages = [
      {
        role: "system",
        content:
          "You judge how concrete a player's move is in a game about faking versus building. Reply with exactly one digit 0-3, then a pipe, then one short line. Example: 2|You named the real API.",
      },
      {
        role: "user",
        content:
          `Power: ${S.content.power.name} (${S.content.power.quirk}). Boss: ${S.content.boss.name}. Round ${S.round}. Action type: ${act}. Player says: "${intent}".\n` +
          `Rate 0 = pure vibes, 1 = vague claim, 2 = specific, 3 = concrete and build-like.`,
      },
    ];
    const out = await withTimeout(gen(messages, { max_new_tokens: 40, do_sample: false }), 15000, "judging too slow");
    const text = out?.[0]?.generated_text;
    const raw = Array.isArray(text) ? text[text.length - 1]?.content ?? "" : String(text ?? "");
    const m = raw.match(/([0-3])\s*\|?\s*([^\n]{0,120})/);
    return { rating: m ? Number(m[1]) : 0, line: (m?.[2] || "").trim() };
  } catch (e) {
    console.warn("judge failed", e);
    const words = intent.split(/\s+/).filter(Boolean).length;
    return { rating: Math.min(3, Math.floor(words / 5)), line: "" };
  } finally {
    hideStatus();
  }
}

/* ---------- game engine ---------- */

async function takeAction(act) {
  if (S.over || S.busy) return;
  S.busy = true;
  document.querySelectorAll(".action").forEach((b) => (b.disabled = true));
  const r = S.round;
  const judge = await rateIntent(act);
  const bonus = judge.rating;
  if (judge.line) log(`<span class="r">GM</span> ${esc(judge.line)}`);

  if (act === "larp") {
    const gain = Math.min(25 + bonus * 3, 100 - S.larp);
    S.larp += gain;
    S.suspicion = Math.min(3, S.suspicion + 1);
    retrigger($("hero-sprite"), "charge", 550);
    retrigger($("boss-sprite"), "laugh", 520);
    spawnFloat(`+${gain} LARP`, "", "16%");
    log(`<span class="r">R${r}</span> You LARP hard. <span class="gain">+${gain} LARP</span>. Suspicion rises. The story gets better. The code does not.`);
  } else if (act === "prove") {
    const spent = Math.min(S.larp, 50);
    const dmg = spent + S.reveal * 15 + bonus * 5;
    S.larp -= spent;
    S.bossHp -= dmg;
    S.totalDamage += dmg;
    S.reveal = 0;
    retrigger($("hero-sprite"), "attack", 400);
    retrigger($("boss-sprite"), "hit", 450);
    retrigger($("arena"), "shake", 350);
    spawnFloat(`-${dmg}`, "dmg", "64%");
    log(`<span class="r">R${r}</span> You prove it. <span class="dmg">${dmg} damage</span>. <span class="good">−${spent} LARP</span> converted into something real.`);
  } else {
    S.larp = Math.max(0, S.larp - 15);
    S.reveal += 1;
    S.suspicion = Math.max(0, S.suspicion - (bonus >= 2 ? 2 : 1));
    retrigger($("hero-sprite"), "pivot", 500);
    spawnFloat("PIVOT", "good", "16%");
    log(`<span class="r">R${r}</span> You pivot. <span class="good">−15 LARP</span>, suspicion drops, next PROVE hits <span class="dmg">+15</span>.`);
  }

  renderMeters();

  if (S.bossHp <= 0) return endGame("win");
  if (S.suspicion >= 3) return endGame("exposed");
  if (S.round >= MAX_ROUNDS) return endGame("survived");

  S.round += 1;
  renderRound();
  S.busy = false;
  document.querySelectorAll(".action").forEach((b) => (b.disabled = false));
}

function rankFor(state) {
  if (state === "exposed") return { title: "Exposed", line: "Three strikes of pure performance. The room stopped clapping." };
  if (state === "survived") return { title: "Boss Survived", line: "You ran out of rounds with the boss still standing. All LARP, no proof." };
  if (S.larp <= 5) return { title: "Actually Built", line: "You larpered it all away. Nothing left but the thing that works." };
  if (S.larp <= 25) return { title: "Reality Adjacent", line: "You left a little story on the table. The demo carried it." };
  if (S.larp <= 50) return { title: "Certified LARPer", line: "The boss fell, but the act stayed on. Charismatic, questionable." };
  return { title: "Peak LARP", line: "You beat the boss while staying completely fake. Bold strategy." };
}

function endGame(state) {
  S.over = true;
  document.querySelectorAll(".action").forEach((b) => (b.disabled = true));
  const { title, line } = rankFor(state);
  $("rank").textContent = title;
  $("rank-line").textContent = line;
  $("end-stats").innerHTML = [
    `leftover LARP <b>${S.larp}</b>`,
    `damage dealt <b>${S.totalDamage}</b>`,
    `boss HP <b>${Math.max(0, S.bossHp)}</b>`,
    `suspicion <b>${S.suspicion}/3</b>`,
  ]
    .map((x) => `<span>${x}</span>`)
    .join("");
  gameEl.classList.add("hidden");
  endEl.classList.remove("hidden");
  endEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- flow ---------- */

async function startGame() {
  const input = powerInput.value.trim();
  if (!input) {
    powerInput.focus();
    return;
  }
  forgeBtn.disabled = true;
  clearError();
  endEl.classList.add("hidden");
  startEl.classList.add("hidden");
  gameEl.classList.remove("hidden");
  logEl.innerHTML = "";
  Object.assign(S, { larp: 60, bossHp: BOSS_MAX, suspicion: 0, round: 1, reveal: 0, totalDamage: 0, over: false, content: null });
  renderMeters();

  showStatus("forging your power…", 5);
  S.content = await forgeContent(input);
  renderContent(S.content);
  renderRound();
  hideStatus();
  forgeBtn.disabled = false;
  document.querySelectorAll(".action").forEach((b) => (b.disabled = false));
  logEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

forgeBtn.addEventListener("click", startGame);
powerInput.addEventListener("keydown", (e) => e.key === "Enter" && startGame());
document.querySelectorAll(".action").forEach((b) => b.addEventListener("click", () => takeAction(b.dataset.act)));
$("again").addEventListener("click", () => {
  endEl.classList.add("hidden");
  startEl.classList.remove("hidden");
  powerInput.focus();
  powerInput.select();
});
