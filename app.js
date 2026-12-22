import { pipeline, env } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";

env.allowLocalModels = false;

// Smallest first: this device has no GPU and a weak CPU.
const MODELS = [
  { id: "onnx-community/Qwen3.5-0.8B-ONNX", dtype: "q4" },
  { id: "LiquidAI/LFM2.5-230M-ONNX", dtype: "q4" },
  { id: "onnx-community/Qwen3-0.6B-ONNX", dtype: "q4" },
  { id: "onnx-community/Qwen2.5-0.5B-Instruct", dtype: "q4" },
];

const MAX_Q = 5;
const BUDGET = 50;
const WORD_LIMIT = 25;

const JOBS = [
  {
    id: "swe", title: "Software Engineer", blurb: "ships features, breaks prod",
    questions: [
      "Walk me through a project you shipped end to end.",
      "A production bug slips through. What do you do?",
      "You disagree with a senior engineer's design. Now what?",
      "Tell me about a time you learned a stack in a week.",
      "Why hire you over someone with a CS degree?",
      "Your deploy breaks at 2am. First five minutes?",
      "How do you review someone else's code?",
      "What's a technical decision you regret?",
      "How do you estimate a task you've never done?",
      "You inherit a 10-year-old codebase. Week one?",
    ],
  },
  {
    id: "ml", title: "ML Engineer", blurb: "trains models, blames data",
    questions: [
      "Explain a model you trained and what it actually did.",
      "Your accuracy is 99% and the demo fails. Why?",
      "How do you detect data leakage?",
      "You have one GPU and three ideas. Pick one.",
      "Explain overfitting to a product manager.",
      "A metric improves but users complain. Now?",
      "How do you build an eval set with no labels?",
      "Your training loss won't go down. Debug it.",
      "When would you not use an LLM?",
      "What did your last experiment falsify?",
    ],
  },
  {
    id: "pm", title: "Product Manager", blurb: "owns the roadmap, dodges blame",
    questions: [
      "Pitch a feature you'd delete.",
      "Engineers say your timeline is impossible.",
      "How do you decide what not to build?",
      "Users ask for a dashboard. What do you ask back?",
      "Your launch fails. What's the retro?",
      "How do you measure success for a search feature?",
      "A competitor ships your roadmap. Now?",
      "How do you say no to a founder?",
      "Describe a decision you made with no data.",
      "Who is your user, specifically?",
    ],
  },
  {
    id: "da", title: "Data Analyst", blurb: "finds the number, loses the plot",
    questions: [
      "A dashboard shows a 30% drop. Investigate.",
      "Explain a SQL join mistake you've made.",
      "A stakeholder wants one number. It's ambiguous.",
      "How do you spot a misleading chart?",
      "You have 40 columns and 3 days. Scope it.",
      "What's a metric you'd kill?",
      "Explain a p-value to a manager.",
      "Data contradicts the exec's story. Now?",
      "How do you validate a pipeline?",
      "A number changed after you reported it. What do you do?",
    ],
  },
  {
    id: "sec", title: "Cybersecurity Analyst", blurb: "breaks in, writes a report",
    questions: [
      "Walk me through a threat model.",
      "A dependency has a critical CVE. First hour?",
      "Explain XSS to a junior.",
      "You suspect an insider. Process?",
      "How do you prioritize 500 findings?",
      "What's a false positive you chased?",
      "Design auth for a small startup.",
      "A dev disables the firewall. Now?",
      "How do you test an API you don't own?",
      "What did you last break ethically?",
    ],
  },
  {
    id: "quant", title: "Quant Researcher", blurb: "makes numbers, loses sleep",
    questions: [
      "Price a simple option. Talk me through it.",
      "Your backtest is too good. Why?",
      "Explain overfitting in finance.",
      "You're on a losing streak. Stop trading?",
      "Estimate the market size of umbrellas in India.",
      "Walk me through a trade you'd actually make.",
      "Why not just index funds?",
      "You find a bug in your model at 3pm. Now?",
      "What's a correlation you don't trust?",
      "How do you size a position?",
    ],
  },
  {
    id: "gamedev", title: "Game Developer", blurb: "ships fun, misses sleep",
    questions: [
      "You have 24 hours. What do you cut?",
      "Why is your game fun?",
      "Show me a bug you fixed.",
      "How do you scope a game jam?",
      "What game taught you something?",
      "Your artist quits. Now?",
      "Frame budget is gone. Debug it.",
      "Pitch me your game in one line.",
      "What's a mechanic you stole well?",
      "Playtest feedback contradicts you. Now?",
    ],
  },
  {
    id: "devops", title: "DevOps / SRE", blurb: "keeps prod alive, hates yaml",
    questions: [
      "Production is down. First five minutes?",
      "Explain a deploy pipeline you built.",
      "Your Kubernetes cluster is on fire.",
      "How do you run a postmortem?",
      "What's a security mistake you made?",
      "Cut cloud costs by half. How?",
      "On-call is burning people out.",
      "What do you automate first?",
      "You pushed a bad config. Now?",
      "How do you measure reliability?",
    ],
  },
];

const RESUME_ITEMS = [
  { id: "degree", label: "CS degree", cost: 18, trust: 10, larp: 4, cards: 2, heat: 1 },
  { id: "internship", label: "Startup internship", cost: 16, trust: 9, larp: 5, cards: 2, heat: 1 },
  { id: "oss", label: "Open-source commits", cost: 10, trust: 6, larp: 4, cards: 1, heat: 0 },
  { id: "bootcamp", label: "12-week bootcamp", cost: 8, trust: 4, larp: 8, cards: 1, heat: 2 },
  { id: "hackathon", label: "Hackathon winner", cost: 6, trust: 3, larp: 7, cards: 1, heat: 2 },
  { id: "gpa", label: "9.2 GPA", cost: 7, trust: 5, larp: 2, cards: 0, heat: 0 },
  { id: "cert", label: "AI certificate", cost: 5, trust: 2, larp: 5, cards: 1, heat: 1 },
  { id: "club", label: "Coding club lead", cost: 5, trust: 3, larp: 4, cards: 0, heat: 0 },
  { id: "portfolio", label: "Portfolio website", cost: 4, trust: 3, larp: 2, cards: 0, heat: 0 },
  { id: "gap", label: "Gap year", cost: 0, trust: -3, larp: 10, cards: 0, heat: 0 },
  { id: "unrelated", label: "Unrelated major", cost: 3, trust: -2, larp: 7, cards: 0, heat: 1 },
  { id: "expert", label: "\"Expert\" in 7 languages", cost: 6, trust: 0, larp: 14, cards: 0, heat: 3 },
];

const EXTRA_QUESTIONS = {
  swe: [
    "What's the last thing you broke in prod?",
    "Explain a system design you admire.",
    "How do you debug something you can't reproduce?",
    "When do you write tests?",
    "What's a code smell you tolerate?",
    "You get paged twice a night. Now?",
  ],
  ml: [
    "How do you know your model is actually better?",
    "Explain embeddings to an intern.",
    "What's a dataset you'd refuse to train on?",
    "Your model is biased. First step?",
    "How do you serve a model with a 50ms budget?",
    "What's a paper you didn't believe?",
  ],
  pm: [
    "What's a product you love and why?",
    "How do you write a spec?",
    "Users churn. Diagnose it.",
    "How do you prioritize two loud customers?",
    "What's a metric that lies?",
    "You have no designer. Now what?",
  ],
  da: [
    "What's the last number you didn't trust?",
    "Explain a window function you use.",
    "A stakeholder wants a dashboard. Push back how?",
    "How do you clean 2M rows?",
    "What's a chart crime you've committed?",
    "You found an outlier. Now what?",
  ],
  sec: [
    "What's the scariest finding you've had?",
    "Explain a CVE to a CEO.",
    "How do you secure a laptop?",
    "What's security theater you hate?",
    "You get a phishing report. Steps?",
    "How do you write a good report?",
  ],
  quant: [
    "What's a risk you got wrong?",
    "Explain expected value to a friend.",
    "You have a Sharpe of 5. Believe it?",
    "How do you handle drawdowns?",
    "What's a market inefficiency you've seen?",
    "Python or C++ for a backtest?",
  ],
  gamedev: [
    "What's the first minute of your game like?",
    "How do you tune difficulty?",
    "What's a mechanic you cut?",
    "Optimize a slow level. Where do you look?",
    "How do you do game feel?",
    "What's a game you wish you made?",
  ],
  devops: [
    "Explain what happens when I type a URL.",
    "How do you do zero-downtime deploys?",
    "What's a weird outage you debugged?",
    "Terraform or clickops?",
    "How do you handle secrets?",
    "What's your pager policy?",
  ],
};

const COMMON_QUESTIONS = [
  "Tell me about yourself.",
  "Why this role?",
  "What's your biggest weakness?",
  "Tell me about a failure.",
  "Where do you see yourself in five years?",
  "Why should we hire you?",
  "Tell me about a conflict you resolved.",
  "What are you working on right now?",
  "What's a skill you're missing?",
  "How do you learn something new?",
  "Tell me about a time you were wrong.",
  "What would your last teammate say about you?",
  "How do you handle deadlines?",
  "What does good code mean to you?",
  "Tell me something not on your resume.",
  "What questions do you have for me?",
  "Describe a project you abandoned.",
  "How do you decide what to work on?",
  "What's a tool you overuse?",
  "Convince me in one sentence.",
  "Describe a project you're proud of.",
  "What do you do when stuck?",
  "How do you take feedback?",
  "What's your process for learning?",
  "Tell me about a teammate you clashed with.",
  "What's a mistake you repeat?",
  "How do you handle ambiguity?",
  "What's a trend you're skeptical of?",
  "Why now?",
];

const JOB_ITEMS = {
  swe: [
    { id: "swe_pr", label: "Merged PR to a big repo", cost: 10, trust: 6, larp: 4, cards: 1, heat: 1 },
    { id: "swe_oncall", label: "On-call rotation", cost: 9, trust: 5, larp: 5, cards: 1, heat: 1 },
    { id: "swe_side", label: "Side project with users", cost: 7, trust: 4, larp: 5, cards: 1, heat: 0 },
    { id: "swe_prod", label: "Owned a service in prod", cost: 13, trust: 8, larp: 4, cards: 2, heat: 2 },
    { id: "swe_review", label: "Code review streak", cost: 5, trust: 3, larp: 3, cards: 0, heat: 0 },
    { id: "swe_oss", label: "Open-source maintainer", cost: 9, trust: 6, larp: 4, cards: 1, heat: 0 },
  ],
  ml: [
    { id: "ml_kaggle", label: "Kaggle medal", cost: 10, trust: 6, larp: 6, cards: 1, heat: 1 },
    { id: "ml_paper", label: "Workshop paper", cost: 14, trust: 9, larp: 4, cards: 2, heat: 2 },
    { id: "ml_deploy", label: "Deployed a model", cost: 8, trust: 5, larp: 5, cards: 1, heat: 1 },
    { id: "ml_ft", label: "Fine-tuned an LLM", cost: 11, trust: 7, larp: 6, cards: 1, heat: 2 },
    { id: "ml_vector", label: "Vector DB pipeline", cost: 7, trust: 4, larp: 4, cards: 1, heat: 0 },
    { id: "ml_gpu", label: "GPU war story", cost: 5, trust: 2, larp: 6, cards: 0, heat: 1 },
  ],
  pm: [
    { id: "pm_launch", label: "Shipped a 0→1 feature", cost: 12, trust: 8, larp: 5, cards: 1, heat: 1 },
    { id: "pm_users", label: "Talked to 100 users", cost: 8, trust: 5, larp: 5, cards: 1, heat: 0 },
    { id: "pm_metric", label: "Moved a north-star metric", cost: 11, trust: 7, larp: 4, cards: 1, heat: 1 },
    { id: "pm_killed", label: "Roadmap you killed", cost: 7, trust: 4, larp: 5, cards: 0, heat: 0 },
    { id: "pm_deck", label: "Executive deck", cost: 5, trust: 3, larp: 6, cards: 0, heat: 1 },
    { id: "pm_pricing", label: "Pricing experiment", cost: 9, trust: 6, larp: 4, cards: 1, heat: 1 },
  ],
  da: [
    { id: "da_sql", label: "Production SQL pipeline", cost: 8, trust: 5, larp: 4, cards: 1, heat: 0 },
    { id: "da_dash", label: "Dashboard people use", cost: 7, trust: 4, larp: 5, cards: 1, heat: 0 },
    { id: "da_ab", label: "Ran an A/B test", cost: 10, trust: 6, larp: 5, cards: 1, heat: 1 },
    { id: "da_forecast", label: "Forecast that was right", cost: 11, trust: 7, larp: 4, cards: 1, heat: 1 },
    { id: "da_excel", label: "Excel crimes", cost: 4, trust: 2, larp: 6, cards: 0, heat: 1 },
    { id: "da_clean", label: "Data cleaning war story", cost: 5, trust: 3, larp: 7, cards: 0, heat: 1 },
  ],
  sec: [
    { id: "sec_ctf", label: "CTF placement", cost: 10, trust: 6, larp: 5, cards: 1, heat: 1 },
    { id: "sec_bug", label: "Bug bounty report", cost: 13, trust: 9, larp: 4, cards: 1, heat: 2 },
    { id: "sec_audit", label: "Security audit", cost: 9, trust: 6, larp: 4, cards: 1, heat: 0 },
    { id: "sec_threat", label: "Threat model doc", cost: 7, trust: 4, larp: 5, cards: 1, heat: 0 },
    { id: "sec_ir", label: "Incident response", cost: 11, trust: 7, larp: 5, cards: 1, heat: 1 },
    { id: "sec_burp", label: "Burp Suite enjoyer", cost: 4, trust: 2, larp: 6, cards: 0, heat: 1 },
  ],
  quant: [
    { id: "quant_math", label: "Math olympiad", cost: 12, trust: 8, larp: 4, cards: 1, heat: 1 },
    { id: "quant_backtest", label: "Backtest that held up", cost: 10, trust: 6, larp: 5, cards: 1, heat: 1 },
    { id: "quant_bot", label: "Trading bot", cost: 8, trust: 5, larp: 6, cards: 1, heat: 2 },
    { id: "quant_paper", label: "Research paper", cost: 14, trust: 9, larp: 3, cards: 2, heat: 2 },
    { id: "quant_cpp", label: "Low-latency C++", cost: 9, trust: 6, larp: 5, cards: 1, heat: 1 },
    { id: "quant_money", label: "\"I like money\"", cost: 3, trust: 1, larp: 7, cards: 0, heat: 0 },
  ],
  gamedev: [
    { id: "gd_jam", label: "Shipped a jam game", cost: 8, trust: 5, larp: 6, cards: 1, heat: 0 },
    { id: "gd_steam", label: "Steam release", cost: 14, trust: 9, larp: 4, cards: 2, heat: 2 },
    { id: "gd_engine", label: "Engine project", cost: 10, trust: 6, larp: 5, cards: 1, heat: 0 },
    { id: "gd_math", label: "3D math enjoyer", cost: 7, trust: 4, larp: 5, cards: 1, heat: 1 },
    { id: "gd_art", label: "Pixel art", cost: 5, trust: 3, larp: 5, cards: 0, heat: 0 },
    { id: "gd_idea", label: "\"I have an idea\"", cost: 2, trust: 1, larp: 8, cards: 0, heat: 0 },
  ],
  devops: [
    { id: "ops_k8s", label: "Kubernetes cluster", cost: 10, trust: 6, larp: 4, cards: 1, heat: 1 },
    { id: "ops_incident", label: "On-call incident", cost: 11, trust: 7, larp: 5, cards: 1, heat: 1 },
    { id: "ops_cicd", label: "CI/CD pipeline", cost: 8, trust: 5, larp: 4, cards: 1, heat: 0 },
    { id: "ops_terraform", label: "Terraform", cost: 7, trust: 4, larp: 4, cards: 1, heat: 0 },
    { id: "ops_cost", label: "Cut cloud costs", cost: 9, trust: 6, larp: 5, cards: 1, heat: 1 },
    { id: "ops_local", label: "\"Works on my machine\"", cost: 3, trust: 1, larp: 7, cards: 0, heat: 0 },
  ],
};

function jobItems() {
  return [...RESUME_ITEMS, ...(JOB_ITEMS[S.job?.id] || [])];
}

function allItems() {
  return [...RESUME_ITEMS, ...Object.values(JOB_ITEMS).flat()];
}

function itemQuestions(item, detail = "") {
  const d = detail ? ` at ${detail}` : "";
  return [
    `Your resume says "${item.label}"${d}. Walk me through it.`,
    `What's the hardest part of "${item.label}"${d} you actually did?`,
    `If I called someone from "${item.label}"${d}, what would they say?`,
    `What did "${item.label}" teach you that a tutorial couldn't?`,
    `Where would you be without "${item.label}" on this resume?`,
    `What would break first if "${item.label}" were fake?`,
    `Give me one number from "${item.label}".`,
    `Who would vouch for "${item.label}"${d}?`,
  ];
}

const DETAILS = {
  hackathon: ["AWS GenAI Hackathon", "PayPal Blockchain Challenge", "Google Cloud Sprint", "ETHIndia"],
  internship: ["PayPal", "AWS", "a fintech startup", "Zoho"],
  oss: ["a Rust CLI", "a PyTorch library", "an LLM eval toolkit"],
  degree: ["B.Tech CS", "B.Sc Data Science", "BCA"],
  bootcamp: ["a 12-week cohort", "an online bootcamp"],
  gpa: ["in a tier-3 college", "first in your branch"],
  cert: ["an AWS certificate", "a DeepLearning.AI specialisation"],
  club: ["the coding club", "the robotics club"],
  portfolio: ["a Next.js site", "a GitHub Pages site"],
  expert: ["but only in Python", "by your own definition"],
  gap: ["one year", "two years"],
  unrelated: ["Mechanical Engineering", "Economics"],
  swe_pr: ["in the Django repo", "in a Rust compiler", "in Vitest"],
  swe_oncall: ["at a seed-stage startup", "for a payments service"],
  swe_side: ["a Chrome extension", "a Discord bot", "a CLI with 200 users"],
  swe_prod: ["a payments API", "a internal dashboard", "a realtime service"],
  swe_review: ["200 PRs reviewed", "the team's toughest reviewer"],
  swe_oss: ["a parser library", "a popular CLI"],
  ml_kaggle: ["in a tabular comp", "silver in CV", "bronze in NLP"],
  ml_paper: ["on efficient attention", "on dataset pruning"],
  ml_deploy: ["a fraud model", "a ranking model", "an OCR service"],
  ml_ft: ["a 7B model on one GPU", "a Qwen model on CPU"],
  ml_vector: ["for a docs search", "for a recommender"],
  ml_gpu: ["one A100 for a week", "a Colab subscription"],
  pm_launch: ["for a B2B SaaS", "for a consumer app"],
  pm_users: ["in a dorm", "at a hackathon", "over 40 calls"],
  pm_metric: ["retention", "activation", "support load"],
  pm_killed: ["a feature nobody used", "a noisy dashboard"],
  pm_deck: ["to the board", "to a skeptical founder"],
  pm_pricing: ["on a freemium plan", "on enterprise tiers"],
  da_sql: ["on a Snowflake warehouse", "on Postgres"],
  da_dash: ["in Metabase", "in Looker"],
  da_ab: ["on pricing", "on onboarding"],
  da_forecast: ["for a sales team", "for a supply chain"],
  da_excel: ["VLOOKUP at 2am", "a 40-tab workbook"],
  da_clean: ["messy CRM exports", "deduping 2M rows"],
  sec_ctf: ["at a college CTF", "in a national qualifier"],
  sec_bug: ["accepted upstream", "paid by a vendor"],
  sec_audit: ["for a student club", "for a small SaaS"],
  sec_threat: ["for an auth service", "for a mobile app"],
  sec_ir: ["a leaked token", "a phishing wave"],
  sec_burp: ["by choice", "professionally"],
};

function makeDetail(item) {
  const pool = DETAILS[item.id] || ["a small team", "a class project", "an open-source tool", "a weekend build"];
  return pool[Math.floor(Math.random() * pool.length)];
}

const S = {
  job: null,
  bank: [],
  details: {},
  items: [],
  trust: 0,
  cards: 0,
  doubt: 0,
  larp: 50,
  answered: 0,
  asked: [],
  current: 0,
  over: false,
  busy: false,
  boosters: { smile: true, posture: true, handshake: true },
  handshake: false,
  content: null,
};

const $ = (id) => document.getElementById(id);
const startEl = $("start");
const builderEl = $("builder");
const gameEl = $("game");
const endEl = $("end");
const inputEl = $("intent");
const playBtn = $("play");
const statusEl = $("status");
const statusText = $("status-text");
const barFill = $("bar-fill");
const errorEl = $("error");
const logEl = $("log");
const nextBtn = $("next-btn");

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
    const override = new URLSearchParams(location.search).get("model");
    const models = override
      ? [{ id: "onnx-community/Qwen3-0.6B-ONNX", dtype: "q4" }, ...MODELS]
      : MODELS;
    for (const m of models) {
      const webgpu = !!navigator.gpu;
      const opts = {
        dtype: m.dtype,
        device: webgpu ? "webgpu" : "wasm",
        progress_callback: (p) => {
          if (p.status === "progress_total") {
            showStatus(`loading ${m.id.split("/")[1]} · ${p.file || ""}`, p.progress ?? 0);
            const b = $("enter-room");
            if (b && !$("preview").classList.contains("hidden")) b.textContent = `Interviewer is arriving… ${Math.round(p.progress ?? 0)}%`;
          } else if (p.status === "ready") showStatus(`${m.id.split("/")[1]} ready`, 100);
        },
      };
      try {
        generator = await pipeline("text-generation", m.id, opts);
        console.log("INTERVIEW LARP model:", m.id, opts.device);
        return generator;
      } catch (e) {
        lastErr = e;
        console.warn("model failed, trying next:", m.id, e?.message || e);
        showStatus("model failed, trying next small one…", 5);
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

function withTimeout(promise, ms, label) {
  let t;
  const timeout = new Promise((_, reject) => {
    t = setTimeout(() => reject(new Error(label)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(t));
}

/* ---------- helpers ---------- */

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
  el.style.top = "22%";
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

/* ---------- setup screens ---------- */

function renderJobs() {
  $("jobs").innerHTML = JOBS.map(
    (j) => `<button class="job-card" data-job="${j.id}">
      <span class="job-title">${esc(j.title)}</span>
      <span class="job-blurb">${esc(j.blurb)}</span>
      <span class="job-go">apply →</span>
    </button>`
  ).join("");
  document.querySelectorAll(".job-card").forEach((b) =>
    b.addEventListener("click", () => openBuilder(JOBS.find((j) => j.id === b.dataset.job)))
  );
}

function openBuilder(job) {
  S.job = job;
  S.items = [];
  $("job-title").textContent = job.title;
  startEl.classList.add("hidden");
  builderEl.classList.remove("hidden");
  renderItems();
  renderBuilder();
  builderEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderItems() {
  const btn = (it) => `<button class="item" data-item="${it.id}">
      <span class="item-label">${esc(it.label)}</span>
      <span class="item-cost">${it.cost === 0 ? "free" : `${it.cost} pts`}</span>
      <span class="item-stats">T+${it.trust} · L+${it.larp} · C${it.cards} · <b class="heat">H${it.heat}</b></span>
    </button>`;
  const jobExtra = JOB_ITEMS[S.job.id] || [];
  $("items").innerHTML =
    `<div class="item-group-label">universal</div>` +
    RESUME_ITEMS.map(btn).join("") +
    `<div class="item-group-label">${esc(S.job.title)} specific</div>` +
    jobExtra.map(btn).join("");
  document.querySelectorAll(".item").forEach((b) =>
    b.addEventListener("click", () => toggleItem(b.dataset.item))
  );
}

function toggleItem(id) {
  const item = allItems().find((i) => i.id === id);
  const has = S.items.includes(item);
  if (has) S.items = S.items.filter((i) => i !== item);
  else if (spent() + item.cost <= BUDGET) S.items.push(item);
  renderBuilder();
}

function spent() {
  return S.items.reduce((a, i) => a + i.cost, 0);
}

function startingLarp() {
  const raw = 25 + S.items.reduce((a, i) => a + i.larp, 0);
  return Math.max(25, Math.min(100, raw));
}

function renderBuilder() {
  const left = BUDGET - spent();
  $("budget-val").textContent = String(left);
  $("budget-fill").style.width = `${(left / BUDGET) * 100}%`;
  const est = startingLarp();
  $("difficulty").textContent = S.items.length
    ? `starting composure ≈ ${est} · ${est >= 70 ? "easy to larp" : est >= 50 ? "medium" : "hard to larp"}`
    : "pick items to see how hard it will be to larp";
  document.querySelectorAll(".item").forEach((b) => {
    const it = allItems().find((i) => i.id === b.dataset.item);
    const on = S.items.includes(it);
    const afford = spent() + it.cost <= BUDGET || on;
    b.classList.toggle("selected", on);
    b.classList.toggle("unaffordable", !afford);
  });
  $("resume-list").innerHTML = S.items.length
    ? S.items.map((i) => `<li>${esc(i.label)} <span class="dim">· ${i.cost} pts</span></li>`).join("")
    : `<li class="dim">empty. bold choice.</li>`;
  $("start-interview").disabled = S.items.length === 0;
}

/* ---------- interview ---------- */

function startInterview() {
  builderEl.classList.add("hidden");
  gameEl.classList.remove("hidden");
  logEl.innerHTML = "";
  const trustBonus = S.items.reduce((a, i) => a + i.trust, 0);
  S.cards = S.items.reduce((a, i) => a + i.cards, 0);
  S.trust = Math.max(0, Math.min(40, trustBonus));
  S.larp = startingLarp();
  S.doubt = 0;
  S.answered = 0;
  S.asked = [];
  S.over = false;
  S.busy = false;
  S.boosters = { smile: true, posture: true, handshake: true };
  S.handshake = false;
  S.content = { boss: { name: "The Interviewer", taunt: "\"So. Tell me about yourself.\"" } };
  $("user-dialogue").classList.add("hidden");
  S.bank = [...S.job.questions, ...(EXTRA_QUESTIONS[S.job.id] || []), ...COMMON_QUESTIONS, ...S.items.flatMap((i) => itemQuestions(i, S.details[i.id]))];

  $("boss-taunt").textContent = S.content.boss.taunt;
  document.querySelectorAll(".booster").forEach((b) => (b.disabled = false));

  // Always open with the self-introduction, then draw from the full bank.
  const introIndex = S.bank.indexOf("Tell me about yourself.");
  const first = introIndex >= 0 ? introIndex : Math.floor(Math.random() * S.bank.length);
  setQuestion(first);
  renderMeters();
  playBtn.disabled = false;
  inputEl.disabled = false;
  inputEl.focus();
  gameEl.scrollIntoView({ behavior: "smooth", block: "start" });
  log(`<span class="r">INTERVIEWER</span> ${esc(S.content.boss.taunt)} Answer like you belong here. His wife has called twice, so keep it under ${WORD_LIMIT} words.`);
}

function setQuestion(index) {
  S.current = index;
  S.asked.push(index);
  $("round-val").textContent = `${S.answered + 1} / ${MAX_Q}`;
  nextBtn.classList.add("hidden");
  say("THE INTERVIEWER", S.bank[index]);
}

function say(name, text) {
  $("dlg-name").textContent = name;
  $("dlg-text").textContent = text;
}

function renderMeters() {
  $("trust-val").textContent = `${Math.min(100, S.trust)} / 100`;
  $("trust-fill").style.width = `${Math.min(100, S.trust)}%`;
  $("larp-val").textContent = String(Math.max(0, S.larp));
  $("larp-fill").style.width = `${Math.max(0, S.larp)}%`;
  $("suspicion").textContent = Array.from({ length: 3 }, (_, i) => (i < S.doubt ? "●" : "○")).join(" ");
}

const THOUGHTS = {
  convinced: ["Interviewer is convinced.", "Interviewer nods. The pen stops moving.", "Interviewer leans forward. Good."],
  neutral: ["Interviewer writes something down.", "Interviewer raises an eyebrow.", "Interviewer checks the resume again."],
  bad: ["Interviewer squints at the resume.", "Interviewer makes a note. It looks long.", "Interviewer glances at the clock."],
};

function thought(kind, custom = null) {
  const pool = THOUGHTS[kind] || THOUGHTS.neutral;
  say("THE INTERVIEWER", custom || pool[Math.floor(Math.random() * pool.length)]);
  retrigger($("dialogue"), "pop", 260);
}

async function judgeAnswer(text) {
  try {
    showStatus("the interviewer is thinking…", 90);
    const gen = await withTimeout(loadModel(), 30000, "model load too slow");
    const resume = S.items.map((i) => `${i.label}${S.details[i.id] ? ` (${S.details[i.id]})` : ""}`).join(", ") || "empty resume";
    const candidates = S.bank
      .map((q, i) => ({ q, i }))
      .filter((x) => !S.asked.includes(x.i))
      .slice(0, 4);

    const messages = [
      {
        role: "system",
        content:
          "You are a skeptical job interviewer. You decide how many trust points the answer earns, 0 to 30. 0 = caught bluffing or contradicting the resume, 10 = vague but smooth, 20 = solid, 30 = concrete and convincing. Reply with exactly: points|one short sentence|next question number. Example: 22|You named a real tradeoff.|3",
      },
      {
        role: "user",
        content:
          `Role: ${S.job.title}. Resume: ${resume}. Question: "${S.bank[S.current]}". Answer: "${text}".\n` +
          `Next question options: ${candidates.map((c, n) => `${n + 1}) ${c.q}`).join(" ") || "none"}.\n` +
          `Reply format: points|reaction|option number.`,
      },
    ];
    const out = await withTimeout(gen(messages, { max_new_tokens: 40, do_sample: false }), 15000, "judging too slow");
    const t = out?.[0]?.generated_text;
    const raw = Array.isArray(t) ? t[t.length - 1]?.content ?? "" : String(t ?? "");
    const m = raw.match(/(\d{1,2})\s*\|\s*([^|\n]{0,100})\|?\s*(\d)?/);
    const points = m ? Math.max(0, Math.min(30, Number(m[1]))) : 8;
    const pick = m && m[3] ? candidates[Number(m[3]) - 1]?.i : undefined;
    return { points, line: (m?.[2] || "").trim(), pick };
  } catch (e) {
    console.warn("judge failed", e);
    const words = text.split(/\s+/).filter(Boolean).length;
    return { points: Math.min(30, words * 2), line: "", pick: undefined };
  } finally {
    hideStatus();
  }
}

function factCheck(text) {
  const t = text.toLowerCase();
  const issues = [];

  const realName = S.persona.name.toLowerCase();
  const [realFirst, realLast] = realName.split(/\s+/);
  const nameMatch = t.match(/(?:my name is|i am|i'm)\s+([a-z]+)(?:\s+([a-z]+))?/);
  if (nameMatch) {
    const saidFirst = nameMatch[1];
    const saidLast = nameMatch[2] || "";
    if (saidFirst !== realFirst || (saidLast && saidLast !== realLast)) {
      issues.push(`You said your name was "${nameMatch[0].replace(/^(my name is|i am|i'm)\s+/, "")}" but the resume says ${S.persona.name}.`);
    }
  }

  for (const it of S.items) {
    const right = (S.details[it.id] || "").toLowerCase();
    if (!right) continue;
    const pool = DETAILS[it.id] || [];
    const wrong = pool.find((d) => d.toLowerCase() !== right && t.includes(d.toLowerCase()));
    if (wrong && !t.includes(right)) {
      issues.push(`Resume says "${it.label}: ${S.details[it.id]}", not "${wrong}".`);
    }
  }

  const realCity = S.persona.address.split(",")[0].trim().toLowerCase();
  const otherCity = CITIES.map((c) => c.split(",")[0].trim().toLowerCase()).find((c) => c !== realCity && t.includes(c));
  if (otherCity && !t.includes(realCity)) issues.push(`You said ${otherCity} but the resume says ${S.persona.address}.`);

  return issues;
}

async function answer() {
  if (S.over || S.busy) return;
  const raw = inputEl.value.trim();
  if (!raw) {
    inputEl.focus();
    return;
  }
  const words = raw.split(/\s+/).filter(Boolean);
  const rambled = words.length > WORD_LIMIT;
  const text = rambled ? words.slice(0, WORD_LIMIT).join(" ") : raw;

  S.busy = true;
  inputEl.value = "";
  inputEl.disabled = true;
  playBtn.disabled = true;

  const judge = await judgeAnswer(text);
  let points = judge.points;
  const issues = factCheck(text);
  if (issues.length) {
    points = Math.min(points, 3);
    log(`<span class="r">FACT CHECK</span> <span class="dmg">${issues.map(esc).join(" ")}</span>`);
  }
  if (text.split(/\s+/).filter(Boolean).length < 5) points = Math.min(points, 3);
  if (S.handshake) {
    points = Math.min(30, points + 6);
    S.handshake = false;
  }

  log(`<span class="r">YOU &gt;</span> ${esc(text)}`);
  $("udlg-text").textContent = text;
  $("user-dialogue").classList.remove("hidden");
  if (rambled) {
    S.trust = Math.max(0, S.trust - 5);
    log(`<span class="r">INTERVIEWER</span> "That was ${words.length} words. My wife is waiting." <span class="dmg">−5 trust</span>`);
  }

  const resumeHit = S.items.some((i) => text.toLowerCase().includes(i.label.toLowerCase().split(" ")[0]));
  const bonus = resumeHit ? 4 : 0;

  if (points >= 20) {
    S.trust += points + bonus;
    S.larp = Math.max(0, S.larp - 10);
    retrigger($("hero-sprite"), "attack", 400);
    retrigger($("boss-sprite"), "hit", 450);
    spawnFloat(`+${points + bonus} trust`, "good", "64%");
    thought("convinced");
  } else if (points >= 10) {
    S.trust += points + bonus;
    S.larp = Math.max(0, S.larp - 6);
    retrigger($("hero-sprite"), "pivot", 450);
    spawnFloat(`+${points + bonus} trust`, "good", "64%");
    thought("neutral");
  } else if (points >= 1) {
    // undetected larp: the story holds, so you gain LARP
    S.larp = Math.min(100, S.larp + 14);
    S.trust += Math.max(2, points);
    retrigger($("hero-sprite"), "charge", 500);
    spawnFloat("+14 LARP", "", "16%");
    thought("neutral");
  } else {
    S.doubt += 1;
    S.trust = Math.max(0, S.trust - 4);
    retrigger($("boss-sprite"), "laugh", 500);
    spawnFloat("caught", "dmg", "64%");
    thought("bad");
  }

  if (judge.line && judge.line.length > 4) log(`<span class="r">INTERVIEWER</span> ${esc(judge.line)}`);
  log(`<span class="r">RESULT</span> ${points >= 20 ? "Concrete. The room believes you." : points >= 10 ? "Solid. Nothing to catch." : points >= 1 ? "Smooth. Suspiciously smooth, but it holds." : "Caught. The resume just moved in the interviewer's hands."}`);

  renderMeters();

  if (S.trust >= 100) return finish("offer");
  if (S.doubt >= 3) return finish("exposed");
  if (S.larp <= 0) return finish("burned");

  S.answered += 1;
  if (S.answered >= MAX_Q) return finish("rejected");

  const remaining = S.bank.map((q, i) => i).filter((i) => !S.asked.includes(i));
  S.pendingNext = judge.pick !== undefined && remaining.includes(judge.pick) ? judge.pick : remaining[Math.floor(Math.random() * remaining.length)];
  nextBtn.classList.remove("hidden");
}

function nextQuestion() {
  if (S.pendingNext === undefined || S.pendingNext === null || S.over) return;
  let idx = S.pendingNext;
  if (S.asked.includes(idx)) idx = S.bank.map((_, i) => i).find((i) => !S.asked.includes(i));
  S.pendingNext = null;
  nextBtn.classList.add("hidden");
  if (idx === undefined) return finish("rejected");
  $("user-dialogue").classList.add("hidden");
  setQuestion(idx);
  S.busy = false;
  inputEl.disabled = false;
  playBtn.disabled = false;
  inputEl.focus();
}

/* ---------- boosters ---------- */

function useBooster(kind) {
  if (S.over || S.busy || !S.boosters[kind]) return;
  const cost = { smile: 10, posture: 12, handshake: 15 }[kind];
  if (S.larp < cost) {
    log(`<span class="r">BOOSTER</span> Not enough LARP left to look confident.`);
    return;
  }
  S.boosters[kind] = false;
  S.larp -= cost;
  document.querySelector(`.booster[data-boost="${kind}"]`).disabled = true;

  if (kind === "smile") {
    S.trust += 8;
    retrigger($("hero-sprite"), "charge", 500);
    spawnFloat("+8 trust", "good", "16%");
    log(`<span class="r">BOOSTER</span> Interviewer smiles back. Against their will. <span class="good">+8 trust</span>`);
  } else if (kind === "posture") {
    S.doubt = Math.max(0, S.doubt - 1);
    retrigger($("hero-sprite"), "pivot", 450);
    spawnFloat("−1 doubt", "good", "16%");
    log(`<span class="r">BOOSTER</span> Your posture straightens. The room shifts. <span class="good">−1 doubt</span>`);
  } else {
    S.handshake = true;
    retrigger($("hero-sprite"), "attack", 350);
    spawnFloat("firm", "", "16%");
    log(`<span class="r">BOOSTER</span> Firm handshake. Points for presence. Next answer judged higher.`);
  }
  renderMeters();
}

/* ---------- end ---------- */

function finish(state) {
  S.over = true;
  inputEl.disabled = true;
  playBtn.disabled = true;
  document.querySelectorAll(".booster").forEach((b) => (b.disabled = true));

  const ranks = {
    offer: { title: "Offer Letter", line: "You filled the trust bar. Nobody checked the repo. Yet." },
    exposed: { title: "Exposed", line: "Three doubts. The interviewer stopped writing and started staring." },
    burned: { title: "Frozen Up", line: "No composure left. The silence did the interview for you." },
    rejected: { title: "We'll Keep Your Resume", line: "Five questions, trust below the bar. The classic polite no." },
  };
  const r = ranks[state];
  $("rank").textContent = r.title;
  $("rank-line").textContent = r.line;
  $("end-stats").innerHTML = [
    `trust <b>${Math.min(100, S.trust)}</b>`,
    `doubt <b>${S.doubt}/3</b>`,
    `LARP left <b>${S.larp}</b>`,
    `role <b>${S.job.title}</b>`,
  ]
    .map((x) => `<span>${x}</span>`)
    .join("");
  gameEl.classList.add("hidden");
  endEl.classList.remove("hidden");
  endEl.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- wiring ---------- */

renderJobs();

$("back").addEventListener("click", () => {
  builderEl.classList.add("hidden");
  startEl.classList.remove("hidden");
});
const NAMES = ["Ayaan Mustafa", "Riya Sharma", "Dev Patel", "Meera Iyer", "Kabir Singh", "Ananya Rao", "Nikhil Verma", "Sara Khan"];
const CITIES = ["Bengaluru, India", "Hyderabad, India", "Pune, India", "Delhi, India", "Mumbai, India", "Chennai, India"];
const STREETS = ["MG Road", "12th Main, Indiranagar", "Banjara Hills", "Koregaon Park", "Hauz Khas", "Bandra West"];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomPersona() {
  const name = pick(NAMES);
  const slug = name.toLowerCase().replace(/[^a-z]+/g, ".");
  return {
    name: name.toUpperCase(),
    address: `${pick(STREETS)}, ${pick(CITIES)}`,
    email: `${slug}@example.com`,
    phone: `+91 9${Math.floor(100000000 + Math.random() * 899999999)}`,
  };
}

function prepareInterview() {
  S.details = {};
  S.items.forEach((it) => (S.details[it.id] = makeDetail(it)));
  S.persona = randomPersona();

  builderEl.classList.add("hidden");
  $("preview").classList.remove("hidden");

  const p = S.persona;
  $("rs-name").value = p.name;
  $("rs-address").value = p.address;
  $("rs-email").value = p.email;
  $("rs-phone").value = p.phone;
  $("rs-summary").textContent = `${S.job.title} candidate. ${S.items.length} claims on the record. All of them defensible, allegedly.`;

  const edu = S.items.filter((i) => ["degree", "bootcamp", "gpa", "unrelated"].includes(i.id));
  const skills = S.items.filter((i) => ["cert", "expert", "portfolio"].includes(i.id));
  const exp = S.items.filter((i) => !edu.includes(i) && !skills.includes(i));

  const entry = (it, meta) =>
    `<div class="rs-entry"><div class="rs-role">${esc(it.label)}</div><div class="rs-meta">${esc(meta)}</div><div class="rs-bullet">Shipped something small, broke it once, fixed it in public.</div></div>`;

  $("rs-experience").innerHTML = exp.length
    ? exp.map((it) => entry(it, `${S.details[it.id]} · 2025`)).join("")
    : `<div class="rs-entry"><div class="rs-role">Independent builder</div><div class="rs-meta">self-directed · 2025</div></div>`;
  $("rs-education").innerHTML = edu.length
    ? edu.map((it) => entry(it, S.details[it.id])).join("")
    : `<div class="rs-entry"><div class="rs-role">Self-taught</div><div class="rs-meta">the internet</div></div>`;
  $("rs-skills").innerHTML = [...skills.map((i) => i.label), "Python", "TypeScript", "Git", "Prompting"]
    .map((s) => `<span class="skill-chip">${esc(s)}</span>`)
    .join("");

  $("preview").scrollIntoView({ behavior: "smooth", block: "start" });
  preloadModel();
}

async function preloadModel() {
  const btn = $("enter-room");
  btn.disabled = true;
  btn.textContent = "Interviewer is arriving…";
  try {
    await loadModel();
    hideStatus();
    btn.disabled = false;
    startCountdown(10);
  } catch (e) {
    console.warn("preload failed", e);
    btn.textContent = "Enter anyway ▸";
    btn.disabled = false;
  }
}

let autoTimer = null;

function enterInterview() {
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
  }
  $("preview").classList.add("hidden");
  startInterview();
}

function startCountdown(sec) {
  const btn = $("enter-room");
  let left = sec;
  if (autoTimer) clearInterval(autoTimer);
  btn.textContent = `Entering in ${left}s…`;
  autoTimer = setInterval(() => {
    left -= 1;
    if (left <= 0) {
      clearInterval(autoTimer);
      autoTimer = null;
      enterInterview();
    } else {
      btn.textContent = `Entering in ${left}s…`;
    }
  }, 1000);
}

$("start-interview").addEventListener("click", prepareInterview);
$("enter-room").addEventListener("click", enterInterview);
playBtn.addEventListener("click", answer);
nextBtn.addEventListener("click", nextQuestion);
inputEl.addEventListener("keydown", (e) => e.key === "Enter" && answer());
inputEl.addEventListener("input", () => {
  const n = inputEl.value.trim().split(/\s+/).filter(Boolean).length;
  const el = $("word-count");
  el.textContent = `${n} / ${WORD_LIMIT} words`;
  el.classList.toggle("over", n > WORD_LIMIT);
});
document.querySelectorAll(".booster").forEach((b) => b.addEventListener("click", () => useBooster(b.dataset.boost)));
$("again").addEventListener("click", () => {
  endEl.classList.add("hidden");
  startEl.classList.remove("hidden");
  startEl.scrollIntoView({ behavior: "smooth", block: "start" });
});
$("intro-start").addEventListener("click", () => {
  const el = $("intro");
  el.classList.add("hide");
  setTimeout(() => el.remove(), 360);
});
