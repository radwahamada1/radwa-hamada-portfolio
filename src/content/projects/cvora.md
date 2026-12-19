---
title: CVora
tagline: A desktop career assistant that tailors your resume to each job without inventing anything.
brief: LLM-powered resume tailoring with a grounding layer around the model. Requirement extraction and an explainable match score feed the LLM, and a fact gate blocks any invented number, skill or name before it reaches the PDF, even if the model is manipulated by text in a job post.
ai: ["Claude (Anthropic SDK)", "Grounded generation", "Fact gate", "Prompt-injection resistance", "Explainable scoring"]
year: 2026
order: 2
stamp: tested · beta
status: Tested end to end on realistic job pages, from opening a job to a checked PDF, from source and from the installed app (79 automated tests passing). Not yet verified on live LinkedIn and Indeed pages or with a real Claude call.
breakdown:
  - group: AI & LLM
    items: ["Anthropic Claude via the official SDK", "Offline fallback provider used by the whole pipeline in tests", "Grounded prompts (only facts from your verified profile)", "AI response cache", "Token and cost tracking", "Consent before any AI call"]
  - group: Matching & safety
    items: ["Requirement analysis (required / preferred skills, years, education)", "Deterministic explainable match score with synonyms", "Fact gate (blocks invented numbers, skills, names, role inflation and padding)", "Prompt-injection resistance tested with a hijacked model", "Contact details masked before AI resume import"]
  - group: Document pipeline
    items: ["Resume import from PDF / DOCX / TXT", "Job extraction from JSON-LD and HTML with hidden-character cleaning", "LaTeX typesetting with Tectonic", "Escaping so hostile job text stays literal", "PDF validation and glyph-loss reporting"]
  - group: Desktop app
    items: ["Python", "PySide6 (Qt)", "Floating orb with 9 states", "Tray menu and notifications", "Global hotkey", "Single-instance handover"]
  - group: Browser & bridge
    items: ["Browser extension that detects a trusted Apply click", "Single-page-app navigation and duplicate handling", "Local bridge with origin and token checks"]
  - group: Security & privacy
    items: ["API keys in Windows Credential Manager", "Viewed jobs not stored", "Delete all data"]
  - group: Packaging & testing
    items: ["PyInstaller frozen build with self-test", "Inno Setup per-user installer and clean uninstaller", "pytest suite (79 tests)"]
repo: https://github.com/radwahamada1/CVora
media: {"frame": "screen", "bar": "CVora · browser extension", "shots": [{"src": "cvora-popup.webp", "cap": "The browser extension, paired with the desktop app and waiting for a job page"}]}
source: CVora README and implementation tracker
---

## The idea

Browse jobs as usual. When you click **Apply** on LinkedIn or Indeed, CVora reads the posting, matches it against your verified Master Resume, tailors the resume and typesets it with LaTeX. You get a checked PDF to review. It never submits an application for you.

## How it works

- **Extraction and analysis.** The browser extension detects the Apply click and hands the posting to the desktop app, which pulls out required and preferred skills, years and education.
- **Explainable match score.** A deterministic score you can read line by line.
- **Fact gate.** Every tailored line is checked against your profile. Invented numbers, skills, names, inflated roles and padding are blocked before they reach the PDF, even if the AI model is manipulated.
- **LaTeX rendering** with escaping and validation, so hostile text in a job post stays plain text.
- **A floating orb** on the desktop shows what CVora is doing, with a global hotkey and tray menu.
