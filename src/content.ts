import { createContext, useContext } from "react";

export type Outcome = { figure: string; text: string };
export type Skill = { area: string; items: string };

export type Project = {
    title: string;
    kind: string[];
    date: string;
    featured?: boolean;
    description: string[];
    tech: string[];
    link: string | null;
    demo?: string | null;
    // Blob pathname of an uploaded demo video, served through /api/video.
    video?: string | null;
};

export type CareerItem = { year: string; role: string; company: string; description: string };
export type Publication = { title: string; url: string; year: string };

// Sections added from the admin page; rendered in the same layout as About.
export type CustomSection = { id: string; title: string; paragraphs: string[] };

export type Content = {
    landing: { headline: string[]; intro: string; status: string };
    about: { paragraphs: string[]; outcomes: Outcome[] };
    projects: Project[];
    skills: Skill[];
    sections: CustomSection[];
    career: CareerItem[];
    contact: {
        lead: string;
        email: string;
        phone: string;
        location: string;
        github: string;
        linkedin: string;
        certifications: string[];
        publications: Publication[];
    };
};

// Shipped with the bundle; used until an edited copy is saved from /admin.
export const defaultContent: Content = {
    landing: {
        headline: ["I build AI agents,", "then check whether", "their evaluations hold up."],
        intro: "I'm Vignesh Ram Sivakumar, an AI engineer in Chennai, India, with an MSc in Data Science from King's College London (Distinction, 2026). I work on agentic RAG, MCP servers, LLM fine-tuning and ML evaluation.",
        status: "Chennai, India. Immediate joiner. Available for full-time AI/ML engineering roles anywhere in India.",
    },
    about: {
        paragraphs: [
            "I hold an MSc in Data Science from King's College London (Distinction, 2026). I build AI systems end to end and check whether the numbers behind them hold up.",
            "Right now I'm building Pointwise, an open, small-scale version of TypeSafe's Jev: an LLM that answers many multiple-choice questions about one input in a single pass and returns trustworthy confidence scores instead of generated text. Before that, I built a production LangGraph RAG agent over 50,000 ArXiv papers with a CI-enforced RAGAS quality bar, and an MCP server that lets Claude Desktop and Claude Web drive an app directly.",
            "My final-year project (Awarded Distinction) audits a published IEEE TAFFC 2025 emotion-recognition benchmark and shows its headline number is an evaluation-leakage artefact, backed by statistically validated honest baselines. At a stealth startup I designed the authorization policy layer for an AI agent security runtime, mapping the OWASP Agentic and LLM Top 10 onto a Cedar-ready decision matrix.",
        ],
        outcomes: [
            {
                figure: "0.056",
                text: "Calibration error of Pointwise on 2,000 unseen questions, at 67.8% accuracy (Banking77 held out)",
            },
            {
                figure: "239K",
                text: "Training questions I built for Pointwise, with Banking77 held out for zero-shot testing",
            },
            {
                figure: "0.17pp",
                text: "Gap between my reproduction and a published 71.28% result, which I showed was leakage",
            },
            {
                figure: "0.80",
                text: "RAGAS faithfulness bar that CI enforces before any merge",
            },
        ],
    },
    projects: [
        {
            title: "Multimodal Emotion Recognition on SEED-VII: A Reproducibility Critique of Reported EEG–Eye Benchmark and an Honest Leak-Free Baseline (Awarded Distinction)",
            kind: ["Dissertation", "King's College London", "Supervised by Dr. Helen Yannakoudakis"],
            date: "Jan 2026 – Aug 2026",
            featured: true,
            description: [
                "Reproduced a published model and found the leak behind its score. I reimplemented MAET, a multimodal EEG + eye-tracking transformer (IEEE TAFFC 2025), in PyTorch for 7-class emotion recognition. Its reported 71.3% accuracy depends on train/test leakage. Under a leak-free protocol the same architecture scores 53.4%.",
                "Located the cause and measured it. Splitting the data at the level of individual windows pushed accuracy to 100%, which shows that neighbouring windows within a video clip are near-duplicates. A partial-leakage sweep across 20 subjects then reproduced the published figure to within 0.17pp, a statistically significant effect (Wilcoxon p < 2×10⁻⁶, Cohen's d = 3.72).",
                "Showed the limit comes from the data, not the model. I benchmarked three unrelated approaches under the honest protocol: self-supervised pretraining, a graph-convolutional network and an intensity-aware transformer. All three scored 42–48%. Leakage inflated MAET and the graph network by almost the same amount (+23.2pp vs +22.8pp).",
                "Confirmed it on a second dataset and made the results reproducible. The same leakage inflated accuracy by 13.8pp on a second dataset (MultiPhysio-HRC, 44 participants). I ran all experiments on A100 GPUs through SLURM. Every saved model is stored with the normalisation statistics it was evaluated with, so its reported score can be reproduced, and a 34-test suite covers the code.",
            ],
            tech: [
                "PyTorch",
                "Graph Neural Networks",
                "Transformers",
                "SLURM/HPC",
                "EEG Signal Processing",
                "Statistical Hypothesis Testing",
            ],
            link: "https://github.com/V1cky16112003/Kings-final-year-project",
        },
        {
            title: "Pointwise: Fast, Calibrated Decision Model",
            kind: ["Finetuning (inspired by TypeSafe's Jev)", "Personal Project"],
            date: "Sep 2026 – Nov 2026",
            description: [
                "What it does: Pointwise reads a piece of text once and answers up to 32 multiple-choice questions about it in a single forward pass. Each answer comes with a probability for every option, it can never fall outside the options you declared, and the model generates no text, so there is nothing to parse.",
                "The model: I fine-tuned Qwen3-1.7B with LoRA (an adapter that trains a small fraction of the weights) and added a pointer head that scores each option. A block attention mask lets all the questions share one encoding of the text, and temperature scaling (a single fitted number that softens over-confident scores) adjusts the confidence.",
                "Results on 2,500 held-out questions:\n- Accuracy: +3.8 points over the untrained base, and +29.8 on Banking77, a dataset it never trained on.\n- Calibration: error halved (0.056 vs 0.109).\n- Token use: 6.4x fewer input tokens than generating and parsing answers.\n- Honest losses: I also report where it falls short, such as emotion detection.",
                "Production: it runs as a FastAPI service on a T4 GPU through Docker and Modal, with a live demo.\n- Speed and load: a KV cache for repeated texts cuts p95 latency from 160 to 58 ms, and load shedding returns 503 with Retry-After.\n- Shutdown and monitoring: shutdown is graceful, and OpenTelemetry metrics go to a Grafana dashboard.\n- Testing: it was load-tested at about 6 requests/s with no server errors, and about 330 tests run in CI.",
            ],
            tech: [
                "Python",
                "PyTorch",
                "Hugging Face Transformers/PEFT/Datasets",
                "LoRA",
                "FastAPI",
                "Pydantic",
                "Modal",
                "Docker",
                "OpenTelemetry",
                "Grafana Cloud",
                "Gradio",
                "pytest",
                "GitHub Actions",
                "Kaggle",
            ],
            link: "https://github.com/V1cky16112003/pointwise",
            demo: "https://v1cky16112003--pointwise-demo-web.us-east.modal.run/",
            video: "videos/1797338843940-pointwise-demo-v4-4k.mp4",
        },
        {
            title: "ArXiv Research Intelligence Agent",
            kind: ["Production Agentic RAG System", "Personal Project"],
            date: "Jun 2026 – Aug 2026",
            description: [
                "Agentic architecture: Designed a LangGraph workflow (Planner → Executor → Reporter → Critic) that routes each question to the right tool: semantic search over papers, SQL aggregates for counts and trends, Neo4j queries for author and co-author relationships, or web search for anything outside the corpus. A Critic node checks each draft against the retrieved evidence and retries up to 3 times. It skips retries that can't improve the answer, which cut structured-query latency from ~100s.",
                "Retrieval and grounding: Built hybrid retrieval that fuses pgvector cosine search and BM25 with reciprocal rank fusion, then has an LLM rerank the results. Every answer cites its arXiv IDs. Aggregates are computed in Postgres rather than by the LLM, and graph queries use fixed Cypher templates rather than LLM-written ones, with an automatic Postgres fallback when Neo4j is down.",
                "Production reliability: Shipped a live, authenticated app (React on Vercel, FastAPI on Hugging Face Spaces) with a Groq → NVIDIA NIM → Gemini fallback gateway and Redis caching. It also has Supabase auth, per-user rate limits and daily quotas, and admission control. OpenTelemetry tracing and per-call cost and latency logs show where time and tokens go.",
                "Evaluation and optimization: Added a RAGAS quality gate to CI that holds faithfulness, answer relevancy and context precision at 0.80 or above, alongside ~190 unit tests and Playwright end-to-end tests. Switching embeddings to fp16 halfvec cut the database from 483 to 341 MB (−29%) with identical top-10 retrieval, keeping it under Neon's 512 MB free-tier limit.",
            ],
            tech: [
                "Python",
                "FastAPI",
                "LangGraph",
                "PostgreSQL",
                "pgvector",
                "Neo4j",
                "Redis",
                "Groq",
                "Gemini",
                "RAGAS",
                "MLflow",
                "OpenTelemetry",
                "React",
                "Docker",
                "GitHub Actions",
            ],
            link: "https://github.com/V1cky16112003/research-intelligence-agent",
            demo: "https://frontend-vert-eight-61.vercel.app/",
            video: "videos/1797406607926-rag-agent-reel-4k.mp4",
        },
        {
            title: "Chore Manager — Agentic Household Automation via MCP",
            kind: ["Full-Stack MCP Server", "Personal Project"],
            date: "Aug 2026 – Sep 2026",
            description: [
                "Built a full-stack Flask and SQLAlchemy web app for shared households. It has a chore board with drag-and-drop ordering, a weekly meal menu with a cooked/not-cooked toggle, and a password-protected admin panel for managing members, chores and menus.",
                "Designed an ordered round-robin rotation engine on a ChoreParticipant join table with an explicit rotation_order. Completing a recurring chore passes it to the next person, and removing a member reassigns their chores automatically.",
                "Built a remote MCP (Model Context Protocol) server with the official Python SDK, exposing 10 tools (list, assign, complete, add and remove chores and members). It runs over stateless Streamable HTTP, so Claude on web and mobile can query and update chores in natural language.",
                'Deployed the app and MCP server as two Vercel serverless functions on Postgres (Neon), with SQLite for local development. I protected the MCP endpoint with bearer-token auth and a host allowlist, fixed production-only failures by reading live logs (a 401 on the MCP endpoint, then 421 "Invalid Host" errors), and added a startup migration so the existing database kept working.',
            ],
            tech: [
                "Python",
                "FastMCP",
                "Starlette",
                "Model Context Protocol",
                "Vercel Serverless",
                "Bearer-Token Auth",
                "REST APIs",
            ],
            link: "https://github.com/V1cky16112003/chore-manager",
            video: "videos/1797338945440-kensal-house-demo-4k.mp4",
        },
        {
            title: "Doomsday Agent",
            kind: ["Autonomous Ticket-Booking Agent"],
            date: "Dec 2026",
            description: [
                "Built an autonomous browser agent that secured 8 adjacent seats for a high-demand movie premiere. It went from spotting the show to the checkout page in 7.6 seconds, after 750+ automated checks of the live listings.",
                "Designed the full observe–decide–act loop. The agent reads live listings, filters them by language, format and showtime, and navigates a real Chrome session. It confirms the selected seats and theatre before handing over.",
                "Wrote a constraint-based seat-selection algorithm that adapts to different theatre layouts, ranks group splits (8, 4+4, 5+3…) and never picks the three rows nearest the screen. It is covered by 16 assertion tests.",
                "Engineered for unattended use with a human in the loop. It restarts itself after crashes, monitors theatres social media accounts for ticket booking updates, and has a web control panel. It sends a push alert and phone call at checkout, leaving payment to the user.",
            ],
            tech: ["Node.js", "Playwright", "Twilio", "ntfy"],
            link: "https://github.com/V1cky16112003/Doomsday-Agent",
            video: "videos/1797341390735-doomsday-demo-4k.mp4",
        },
    ],
    skills: [
        {
            area: "Programming",
            items: "Python (proficient), SQL, JavaScript, Git, Agentic Coding (Claude Code, Codex, Antigravity)",
        },
        {
            area: "AI & ML",
            items: "PyTorch, TensorFlow, Scikit-Learn, GNNs, Transformers, HuggingFace, Multimodal AI, NLP, Computer Vision",
        },
        {
            area: "LLM Training & Evaluation",
            items: "Fine-Tuning (LoRA, QLoRA, PEFT), Multi-GPU Training (DDP), Mixed Precision (fp16), Attention Masking & KV Caching, Model Calibration (ECE, Temperature Scaling), RAGAS, Zero-Shot Evaluation",
        },
        {
            area: "Signals & Modelling",
            items: "EEG/EDA/BVP signal processing, Multimodal fusion, Uncertainty quantification, Transfer learning",
        },
        {
            area: "Engineering & Backend",
            items: "FastAPI, Pydantic, LangGraph, Docker, REST APIs, pgvector, MySQL, MCP (Model Context Protocol), Pytest",
        },
        {
            area: "Frontend & Deployment",
            items: "React.js, Vite, Vercel, Hugging Face Spaces, Kaggle GPU, GitHub Actions, MLflow",
        },
    ],
    sections: [],
    career: [
        {
            year: "2025-2026",
            role: "MSc in Data Science",
            company: "King's College London",
            description:
                "Distinction - GPA: 72% (UK First Class equivalent)\n\nCoursework: Programming for Data Scientists (Distinction), Telling Stories with Data (Distinction), Data Visualisation (Distinction), Pattern Recognition, Neural Networks & Deep Learning, Databases & Data Warehousing, Data Mining, Big Data Technologies, Statistics in Finance",
        },
        {
            year: "2026",
            role: "AI Security Researcher / Policy Architect",
            company: "Guard AI (stealth startup)",
            description:
                "Designed and stress-tested the authorization policy layer of a runtime security system mediating every action an autonomous AI agent proposes. Authored a Cedar-ready policy specification mapping the full OWASP Agentic & LLM Top 10 onto an action×resource decision matrix, and architected a core information-flow model — structural provenance tracking, two-axis authorization, and a bounded declassification lattice — validated against real production incidents including EchoLeak (CVE-2025-32711) and MCP Tool Poisoning.",
        },
        {
            year: "2021-2025",
            role: "B.Tech Computer Science & Engineering",
            company: "SRM Institute of Science & Technology",
            description:
                "First Class with Distinction — GPA 8.73/10. Built a strong foundation in algorithms, data structures, and software engineering across a 4-year programme.",
        },
        {
            year: "2024",
            role: "AI Intern, Clustering & Deep Learning",
            company: "4i Apps Solutions",
            description:
                "Built a K-Means segmentation pipeline on ~3–4 GB of purchase data for customer behavioural analysis. Trained and evaluated TensorFlow/Keras deep learning models for image classification and NLP tasks.",
        },
        {
            year: "2023",
            role: "Data Science Intern",
            company: "4i Apps Solutions",
            description:
                "Built an end-to-end classification pipeline — data cleaning with Pandas/NumPy, EDA, and model development with Scikit-Learn. Produced Matplotlib and Seaborn dashboards for client business reporting.",
        },
    ],
    contact: {
        lead: "I'm in Chennai, India, an immediate joiner for full-time AI/ML engineering roles anywhere in India, or in UK. Email is the fastest way to reach me.",
        email: "vigneshsiva9889@gmail.com",
        phone: "+91 9789015970, +44 7818460941",
        location: "Chennai, India",
        github: "https://github.com/V1cky16112003",
        linkedin: "https://www.linkedin.com/in/vignesh-ram-sivakumar",
        certifications: [
            "Model Context Protocol: Advanced Topics, Anthropic, 2026",
            "AI Fluency Framework & Foundations, Anthropic, 2026",
        ],
        publications: [
            {
                title: "Survey on Speech Recognition, Transcription & Summarisation Techniques",
                url: "https://doi.org/10.1063/5.0331220",
                year: "2024",
            },
        ],
    },
};

// The CV link goes through the API so a newly uploaded PDF is served without a redeploy.
export const CV_URL = "/api/cv";

// Saved content may predate fields added later; fill any gaps from the defaults.
export const withDefaults = (saved: Partial<Content>): Content => ({
    ...defaultContent,
    ...saved,
    landing: { ...defaultContent.landing, ...saved.landing },
    about: { ...defaultContent.about, ...saved.about },
    contact: { ...defaultContent.contact, ...saved.contact },
});

export const ContentContext = createContext<Content>(defaultContent);
export const useContent = () => useContext(ContentContext);

export const toTel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "").replace(/^\+440/, "+44")}`;
export const videoUrl = (path: string) => `/api/video?p=${encodeURIComponent(path)}`;
