---
title: RADAR
tagline: An AI email assistant that lives in Chrome's side panel next to Gmail and acts only after you approve.
brief: A hybrid of classic ML and LLMs. A TF-IDF model with one logistic regression per label sorts mail into 11 classes with tuned thresholds and shown uncertainty, while Claude extracts tasks, deadlines and job updates with every fact quoted from the email. Actions are prepared by the assistant and run only with human approval.
ai: ["TF-IDF + logistic regression", "Multi-label classification", "Claude", "Grounded extraction", "Human-in-the-loop agent", "Anna app", "Agensi agent skill"]
year: 2026
order: 1
stamp: tested · simulated
status: All nine phases implemented and tested against a simulated Google account and a scripted AI model. Not yet verified with a real Google account, the real Claude model, or a cloud deployment.
breakdown:
  - group: One engine, three forms
    items: ["Chrome side panel next to Gmail, an Anna app and an Agensi skill for AI agents", "Anna app (RADAR Inbox Brief): paste emails or drop .eml / .txt files and get a Today brief, read-only", "Agensi skill (RADAR email intelligence): the taxonomy, priority rules and evidence checks packaged so any AI agent can run them", "The Anna engine is a JavaScript port of RADAR's rules, checked against the Python original with a parity test"]
  - group: Machine learning
    items: ["TF-IDF features (subject and body unigrams / bigrams + header flags)", "One logistic regression per label (11 labels)", "Per-label thresholds tuned on validation", "scikit-learn training", "Micro-F1 0.918 vs 0.705 rules baseline on held-out synthetic templates (no real gold set yet)", "Label corrections the model learns from", "Priority scoring with reasons"]
  - group: LLM & assistant
    items: ["Anthropic Claude", "Summaries whose facts quote the email as evidence", "Task / deadline / job-application extraction", "Assistant that prepares Gmail drafts / labels / calendar events", "Nothing runs until the exact content is approved"]
  - group: Chrome extension
    items: ["Manifest V3 side panel", "React 19", "TypeScript", "Tailwind CSS", "Vite", "Zod", "Vitest", "Playwright"]
  - group: Backend
    items: ["FastAPI", "Pydantic", "SQLAlchemy (async)", "PostgreSQL (asyncpg)", "Alembic migrations", "structlog", "Docker"]
  - group: Privacy & security
    items: ["Email bodies not stored", "OAuth tokens encrypted (cryptography)", "Bulk mail never sent to the AI", "AI can be switched off while classification keeps working"]
repo: https://github.com/radwahamada1/RADAR-AI-email-assistant
demo: https://radar-email-assistant.vercel.app
live: {"src": "https://radar-email-assistant.vercel.app/panel/index.html", "bar": "Gmail · RADAR side panel", "cap": "The real RADAR side panel with sample data. Click around: open an email, check tasks, ask the assistant."}
also: [{"name": "Anna app", "bar": "Anna · RADAR Inbox Brief", "note": "sample inbox, run on my PC with RADAR's rules only", "shots": [{"src": "radar-anna-today.webp", "cap": "Paste emails, get a Today brief. Every score shows the points behind it"}, {"src": "radar-anna-deadlines.webp", "cap": "Deadlines quoted word for word from the email"}]}, {"name": "Agensi skill", "bar": "Your AI agent · RADAR email intelligence skill", "note": "frames from the skill's demo video, sample data", "shots": [{"src": "radar-agensi-triage.webp", "cap": "An AI agent using the skill: priorities with reasons, deadlines with evidence"}, {"src": "radar-agensi-tasks.webp", "cap": "Real tasks only. Promotions and newsletters never create one"}]}]
source: RADAR README, PROJECT_STATUS, ML model card, the RADAR Inbox Brief Anna app and the Agensi skill reports
---

## The idea

Your inbox, understood. RADAR classifies and prioritizes email, pulls out tasks, deadlines and job-application updates, and offers an assistant that can prepare a Gmail draft, a label or a calendar event. Nothing happens until you approve the exact content.

## One engine, three forms

- **Chrome side panel** next to Gmail, the full assistant described below. The live demo runs the real panel with sample data.
- **Anna app, RADAR Inbox Brief.** Paste emails or drop `.eml` / `.txt` files and get a Today brief: priorities with reasons, deadlines quoted from the email, real tasks, a job tracker and reply drafts. Read-only; email bodies are never stored.
- **Agensi skill, RADAR email intelligence.** RADAR's 11-category taxonomy, priority scoring and evidence checks packaged as a skill any AI agent can use, with small scripts ported from RADAR's backend and checked against it with parity tests.

## How it works

- **Local classifier** sorts every email into 11 labels with uncertainty shown, and scores priority with reasons.
- **Grounded extraction.** An LLM extracts tasks and deadlines, and every fact in a summary quotes the email as evidence.
- **Today view** with honest countdowns, upcoming interviews and actions waiting for approval.
- **Jobs tracker** that follows applications from confirmation, interview and rejection emails.
