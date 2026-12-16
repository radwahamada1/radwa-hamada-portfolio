---
title: CogniAdvisor
tagline: An academic advising system that builds conflict-free study plans and answers bylaw questions in plain language.
brief: Classical AI and LLMs in one system. A Constraint Satisfaction solver with topological sorting plans conflict-free semesters, and a RAG pipeline (e5-large-v2 embeddings, FAISS, DeepSeek-R1-0528-Qwen3-8B) answers regulation questions grounded in the retrieved bylaw text.
ai: ["RAG", "CSP solving", "e5-large-v2", "FAISS", "DeepSeek-R1-0528-Qwen3-8B"]
year: 2026
order: 4
stamp: built
status: Built in 2026.
breakdown:
  - group: Classical AI planning
    items: ["Constraint Satisfaction Problem (CSP) solving", "Topological sorting for prerequisite order", "Personalized conflict-free study plans"]
  - group: Retrieval-augmented generation
    items: ["LangChain", "Document chunking", "Dense vector indexing with FAISS", "Semantic retrieval", "Sentence Transformers e5-large-v2 embeddings", "DeepSeek-R1-0528-Qwen3-8B for answers", "Hugging Face"]
  - group: Language & deployment
    items: ["Python", "Docker"]
math: constraint
repo: https://github.com/radwahamada1/-AI-Academic-Advisor
media: {"frame": "browser", "bar": "CogniAdvisor · web app", "shots": [{"src": "cogni-plan.webp", "cap": "A study plan built from prerequisites, credit limits and what’s left to graduate"}, {"src": "cogni-chatbot.webp", "cap": "The bylaws chatbot answers from the university rules (RAG)"}, {"src": "cogni-register.webp", "cap": "Students enter the courses they finished and their grades"}]}
source: Resume, Selected Projects
---

## The idea

Students need two things from an advisor: a plan that actually works, and quick answers about the rules. CogniAdvisor does both in one system.

## How it works

- **Planning engine.** Personalized, conflict-free study plans from Constraint Satisfaction Problem (CSP) solving, combined with topological sorting so every course comes after its prerequisites.
- **RAG over the bylaws.** Documents are chunked and indexed as dense vectors in FAISS using e5-large-v2 embeddings. DeepSeek-R1-0528-Qwen3-8B answers regulation questions grounded in the retrieved text.
- **One system.** Rule-based planning and LLM-assisted Q&A work together, so plans respect the constraints while students ask about regulations in natural language.
- **Containerized** with Docker for deployment.
