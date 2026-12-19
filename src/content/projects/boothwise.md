---
title: Boothwise
tagline: A free job fair planner for AI agents. Give it the fair's link and your CV, and it tells you which booths to visit and which jobs are really open.
brief: An agent skill where the AI proposes and code decides. The agent picks companies and drafts what to say. A Python script fetches each posting and decides its status, so the AI can never call a job open by itself. Every CV match has to quote the CV word for word, or the report won't build.
ai: ["Agent skill (SKILL.md)", "AI proposes, code decides", "Grounded CV matching", "Source links on every fact", "Python"]
year: 2026
order: 5
stamp: free · open source
status: Free and open source (MIT). It needs an AI agent with a shell and web access. LinkedIn and Glassdoor usually block automated reading, so jobs it can't check are marked "Not verified".
breakdown:
  - group: Agent skill
    items: ["Reads every exhibitor page and picks the companies that fit your CV", "Works with Claude Code, Codex CLI, Gemini CLI, GitHub Copilot and Cursor", "Saves progress after each company, so a run can resume"]
  - group: Verification
    items: ["A script fetches each posting and decides if the job is open", "Five statuses: confirmed open, listed for this fair, seen in browser, not verified, closed", "Reads public job board feeds from Greenhouse, Lever, Ashby, SmartRecruiters, Workable and Recruitee"]
  - group: Grounding
    items: ["Quotes your CV word for word for every match", "The report won't build if a company fact has no source link", "Score out of 100: up to 60 for fit, up to 40 for hiring evidence"]
  - group: Output
    items: ["One HTML page for your phone that works offline at the fair", "Visiting order with an opening line for each booth", "Share link that leaves out your CV details by default"]
  - group: Privacy
    items: ["Searches use company and role names only", "Contact details removed from the saved CV text", "Never applies, registers or uploads for you"]
repo: https://github.com/radwahamada1/boothwise
media: {"frame": "screen", "bg": "#121414", "bar": "Boothwise · demo", "note": "frames from the demo video, made-up CV", "shots": [{"src": "boothwise-verify.webp", "cap": "A script checks every job. The AI can't call one open"}, {"src": "boothwise-roles.webp", "cap": "The roles each company is hiring for, and whether you qualify"}, {"src": "boothwise-match.webp", "cap": "Each match quotes your CV word for word"}, {"src": "boothwise-route.webp", "cap": "Who to visit first, and what to say at the booth"}]}
source: Boothwise README
---

## The idea

A big job fair can have 40 or more companies and you have one afternoon. Exhibitor pages say "we are hiring" without saying for what, and many of the postings online closed months ago. Boothwise reads the whole fair, checks the jobs and gives you a short route.

## How it works

- **Read and shortlist.** The agent goes through every exhibitor, then picks the companies that fit your CV and target role.
- **Verify with code.** A Python script fetches each posting and looks for the exact job title and the company. Only the script can write a job's status.
- **Check before reporting.** The report won't build if a CV quote isn't in the CV, or if a company fact has no source.
- **Plan the visit.** You get a visiting order, an opening line for each booth, likely interview questions and a checklist, all in one page that works offline.

There is also a free [company guide for IEF25](https://radwahamada1.github.io/boothwise/guide/) to read, with nothing to install.
