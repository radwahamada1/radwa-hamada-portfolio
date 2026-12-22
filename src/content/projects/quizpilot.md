---
title: Quizpilot
tagline: A Chrome side panel that works through practice quizzes with Google Gemini. It reads the page, picks each answer, clicks it, checks the click worked and moves on.
brief: An agent that acts on a real web page. Each step sends Gemini a screenshot and the page's controls, and gets back a structured answer with a confidence and a reason. Code then clicks, checks that the page really changed, and refuses buttons like Reset or Clear form. Unsure answers get a second, deeper pass and an optional web search.
ai: ["Gemini Interactions API", "Screenshot + page text", "Structured output", "Browser agent", "Chrome extension (MV3)", "JavaScript"]
year: 2026
order: 8
stamp: v1.0.0 · free
status: Tested with 91 browser tests on local copies of Google Forms, Microsoft Forms and Moodle quiz pages, with a scripted stand-in for Gemini. Live runs with real Gemini on those copies scored 10/10, 4/4, 4/4 and 5/5 in 14 to 24 seconds. Not on the Chrome Web Store yet, so it installs in Developer mode, and it needs a free Gemini key.
breakdown:
  - group: The agent
    items: ["Reads the question from the page text and a screenshot, so it handles charts and pictures", "Answers several questions in one reply on long pages", "Every answer comes with a confidence and a one-line reason", "Answers under 75% sure are checked again with deeper thinking"]
  - group: Acting on the page
    items: ["Clicks radio buttons, checkboxes, text fields, native and custom dropdowns", "Checks after every click that the answer really took", "Scrolls down and back up on long pages and won't press Submit while a question is blank", "Never presses Reset, Clear form or Start over"]
  - group: Speed and limits
    items: ["Uses Gemini's lite models: about 6 seconds for a 10-question page", "Switches to another model when one is busy or out of free requests", "Shows Google's own reason when a request fails"]
  - group: Safety
    items: ["Only starts after you confirm the quiz is practice and AI help is allowed", "Stops if the page says it is graded or an exam", "Asks before the final Submit unless you turn that off"]
  - group: The panel
    items: ["Guided setup that checks your Gemini key as you paste it", "English and Arabic interface", "Run summary you can copy or save, kept after the panel closes", "Web search can be turned off"]
repo: https://github.com/radwahamada1/quizpilot
media: {"frame": "screen", "bg": "#141217", "bar": "Quizpilot · Chrome side panel", "note": "from the promo video, sound off. The model's replies in this run were scripted for the video", "shots": [{"src": "quizpilot-run.mp4", "poster": "quizpilot-run.webp", "cap": "The real extension answering a six-question quiz, pictures included"}, {"src": "quizpilot-panel.webp", "cap": "Each answer with how sure it is and why"}, {"src": "quizpilot-setup.webp", "cap": "Setup checks the Gemini key as soon as you paste it"}, {"src": "quizpilot-arabic.webp", "cap": "The same panel in Arabic"}]}
source: Quizpilot README
---

## The idea

Practice quizzes are good for learning when you can see why an answer is right. Quizpilot goes through the quiz on the page, answers it, and leaves a card for every question with the answer, how sure it is and the reason, so you can read through them afterwards.

## How it works

- **Look.** The extension reads the page's questions and controls and takes a screenshot.
- **Decide.** Gemini returns the answer for each question in a fixed format, with a confidence and a reason. Anything under 75% sure gets a second pass.
- **Act and check.** Code clicks the answer, then reads the page again to make sure it took. If it didn't, the next step is told so.
- **Finish.** On long pages it scrolls back to anything still blank, then asks you before the final Submit.

Install it from the [latest release](https://github.com/radwahamada1/quizpilot/releases/latest) by loading the folder in Chrome's Developer mode.
