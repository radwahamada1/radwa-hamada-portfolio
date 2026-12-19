---
title: Wordgait
tagline: A free skill that makes AI write like you. Paste one short text into your AI's settings and it applies to everything written after that.
brief: Prompt design with a test behind it. The skill has the model note your facts, write from them, take out AI habits and check the facts again. I ran its Python checker on 1,200 human and AI texts. Human writing had 0.2 to 0.5 strong signs per 1,000 words, and GPT-4o models had 3.1 to 6.2.
ai: ["Agent skill (SKILL.md)", "Prompt design", "Checker tested on 1,200 texts", "Python"]
year: 2026
order: 6
stamp: v1.2.0 · open source
status: Free and open source (MIT). The checker was tested on human and AI text. The whole skill has not been benchmarked on live agents, and it makes no promise about AI detectors.
breakdown:
  - group: The skill
    items: ["Writes from your facts and asks when there are too few", "Copies your habits from samples of your writing", "Never invents numbers, quotes or stories", "Makes only the edit you ask for"]
  - group: Setup
    items: ["One text to paste, under 1,500 characters", "Works in Claude, ChatGPT, Codex and Cursor"]
  - group: Checker
    items: ["Python script that lists likely AI phrasing with line numbers", "Needs no network", "Tested on 500 human and 700 AI texts from the HAP-E corpus", "Much weaker on fiction and scripts"]
repo: https://github.com/radwahamada1/wordgait
media: {"frame": "screen", "bg": "#17130E", "bar": "Wordgait · demo", "note": "frames from the demo video", "shots": [{"src": "wordgait-cross.webp", "cap": "It crosses out the sentences that say nothing"}, {"src": "wordgait-email.webp", "cap": "Then it writes the email from the facts you gave"}, {"src": "wordgait-chat.webp", "cap": "The same question with and without Wordgait"}]}
source: Wordgait README
---

## The idea

Your gait is how you walk, and people can recognize you by it. Wordgait is the same idea for your words.

## How it works

- **Facts first.** It notes what you told it and writes from those notes. If there are almost no facts, it asks you for a rough version.
- **AI habits out.** Empty greetings, "not just X, it was Y" and teaser lines go. It works out what the sentence was trying to say and writes that.
- **Your style stays.** It follows your samples, leaves dialect alone and never adds mistakes to look human.
- **A checker you can run.** `check.py` lists likely AI phrasing in an English text. It misses some habits, so treat the result as places to look.
