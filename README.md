<div align="center">

<a href="https://radwa-hamada.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/hero-night.webp">
    <img src="docs/readme/hero-light.webp" alt="The first page of Radwa Hamada's notebook portfolio: her name drawn in ink dots over a gold highlighter, a taped polaroid and coloured chapter tabs" width="860">
  </picture>
</a>

# radwa.notebook

**Radwa Hamada · Machine Learning & AI Engineer, Cairo**<br>
My portfolio is a notebook on a desk. You open it, turn its pages and play with what's on them.

[![Open the notebook](https://img.shields.io/badge/open_the_notebook-radwa--hamada.vercel.app-7928CA?style=for-the-badge)](https://radwa-hamada.vercel.app)

![Astro](https://img.shields.io/badge/Astro_7-1B0F2E?logo=astro&logoColor=FF75A8)
![TypeScript](https://img.shields.io/badge/TypeScript-1B0F2E?logo=typescript&logoColor=FFC83D)
![Canvas 2D](https://img.shields.io/badge/Canvas_2D-1B0F2E)
![Web Audio](https://img.shields.io/badge/Web_Audio-1B0F2E)

<sub>👆 The picture above follows your GitHub theme. Switch GitHub to dark mode and the notebook turns to its night page.</sub>

</div>

---

## Turn the pages

Every clip below is the real site, recorded in a browser.

<table>
<tr>
<td width="50%" valign="top">

**The desk**<br>
A sticky note shows the time in Cairo right now. The radio plays rain, the mug plays music and the lamp switches night mode. Click the cover and the camera dives into the notebook.

</td>
<td width="50%"><img src="docs/readme/desk.webp" alt="The desk at night: the lamp is clicked on and the camera dives into the notebook"></td>
</tr>
<tr>
<td><img src="docs/readme/ink.webp" alt="The cursor scatters the ink dots of the name, they spring back, and the page switches to night"></td>
<td valign="top">

**Chapter 1 · hi**<br>
Move through my name and the ink scatters, then springs back into its shape. One switch turns paper into the night notebook.

</td>
</tr>
<tr>
<td valign="top">

**Chapter 2 · my path**<br>
A hand-drawn graph of what I did and in what order. Click any dot or arrow and its story opens inside the notebook, photos included.

</td>
<td><img src="docs/readme/path.webp" alt="A dot on the path graph is clicked, the Huawei story opens and its photo flips over"></td>
</tr>
<tr>
<td><img src="docs/readme/terminal.webp" alt="The hidden terminal runs train --fun, a training bar fills epoch by epoch, then theme night darkens the page"></td>
<td valign="top">

**The hidden terminal**<br>
Press <kbd>~</kbd> anywhere. A sticky note opens with a terminal on it. The commands are in the next section.

</td>
</tr>
<tr>
<td valign="top">

**Chapter 5 · let's talk**<br>
Quptan, my AI companion, takes your message and delivers it to my inbox. The dumbbell on the fun fact counts reps when you click it.

</td>
<td><img src="docs/readme/reps.webp" alt="The fun-fact sticky note: a dumbbell lifts with every click and the rep counter goes up"></td>
</tr>
</table>

<details>
<summary><b>🔑 Spoilers: what the terminal understands</b></summary>
<br>

```console
visitor@radwa.notebook:~$ help
whoami            who wrote this notebook
ls projects       things I've built
open <project>    read one in full
skills            my toolbox
awards            wins worth taping in
contact           say hi
train --fun       …try it
theme night|paper
goto <section>    turn to a page
clear · exit
```

<kbd>↑</kbd> <kbd>↓</kbd> go through your history and <kbd>Tab</kbd> completes a command. There is also one command that `help` doesn't list. It starts with `sudo`.

</details>

<details>
<summary><b>🎧 Things you can hear</b></summary>
<br>

None of these are audio files. The browser generates them all with the Web Audio API:

- lo-fi music, played from the mug or the ♫ switch, in Fmaj7, Em7, Dm7 and Cmaj7 at 74 BPM
- rain or café noise, played from the radio
- a thumb riffling paper whenever a page turns

</details>

---

## My path

The same graph as chapter 2. Arrows mean "then".

```mermaid
flowchart TD
  A(["Huawei ICT · Cloud Platinum<br/>2022–23"]) --> B("founded GDSC EELU<br/>Aug 2023")
  A --> F("Huawei ICT · Computing Platinum<br/>2024–25")
  B --> C("Google MENA · Tech Mentor<br/>Mar–Jun 2024")
  B --> D("#1 MENA · Global Graduation<br/>2024")
  C --> D
  D --> E("GDG / WTM Beni Suef lead<br/>2024–25")
  D --> H(("builds · 2026"))
  E --> H
  F --> H
  G(["ECPC · 4th at university<br/>2024"]) --> H
  classDef source fill:#FFC83D,stroke:#1B0F2E,color:#1B0F2E
  classDef step fill:#C9A7F5,stroke:#1B0F2E,color:#1B0F2E
  classDef hub fill:#FF75A8,stroke:#1B0F2E,color:#1B0F2E
  class A,G source
  class B,C,D,E,F step
  class H hub
```

## What I build

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/projects-night.webp">
  <img src="docs/readme/projects-light.webp" alt="Chapter 3, What I build: a list of projects beside the RADAR card, which shows the real RADAR side panel running live" width="860">
</picture>

| | Project | What it does | Status |
|---|---|---|---|
| 📡 | [**RADAR**](https://github.com/radwahamada1/RADAR-AI-email-assistant) | An AI email assistant in Chrome's side panel next to Gmail. It acts only after you approve. [Live demo](https://radar-email-assistant.vercel.app) | tested · simulated |
| 📄 | [**CVora**](https://github.com/radwahamada1/CVora) | A desktop career assistant that tailors your resume to each job without inventing anything | tested · beta |
| 🧕 | [**Quptan**](https://github.com/radwahamada1/quptan) | An animated AI companion who floats on the Windows desktop, talks with you and does real things on your PC | running on my PC |
| 🎓 | [**CogniAdvisor**](https://github.com/radwahamada1/-AI-Academic-Advisor) | Academic advising that builds conflict-free study plans and answers bylaw questions in plain language | built |
| 🧭 | [**Boothwise**](https://github.com/radwahamada1/boothwise) | Give your AI agent a job fair link and your CV, and it tells you which booths to visit and which jobs are really open | free · open source |
| ✍️ | [**Wordgait**](https://github.com/radwahamada1/wordgait) | A skill that makes AI write like you | v1.2.0 · open source |
| 📝 | [**Quizpilot**](https://github.com/radwahamada1/quizpilot) | A Chrome side panel that works through practice quizzes with Gemini: it picks each answer, clicks it and checks the click worked | v1.0.0 · free |
| 🌙 | [**Evening on the Nile**](https://github.com/radwahamada1/nile-street) | Just for fun: a pixel-art Egyptian street for your desktop wallpaper, where everyone dances when you play a song. [Live demo](https://radwahamada1.github.io/nile-street/) | live |

The site opens each project in the notebook, with its real screens and an honest status stamp.

---

<details>
<summary><b>🛠️ Run it on your machine</b></summary>
<br>

```powershell
npm install
npm run dev
```

Open http://localhost:4321. `npm run build` type-checks the code and writes the static site to `dist/`.

To let the chat send messages directly, put a [Web3Forms](https://web3forms.com) key in `.env` as `PUBLIC_WEB3FORMS_KEY`. Without one, Quptan gives the visitor a ready-made email to send instead.

</details>

<details>
<summary><b>✏️ Change the content without touching the layout</b></summary>
<br>

| What | Where |
|---|---|
| Name, role, contact, portrait, CV file, night switch | `src/data/site.ts` |
| Social links (empty ones stay hidden) | `socials` in `src/data/site.ts` |
| The path graph: dots, labels, arrows | `src/data/path.ts` |
| The story behind each dot | `src/data/notes.ts` |
| Event photos and how each set appears | `src/data/photos.ts`, files in `public/photos/` |
| Skills on the crossing tapes | `src/data/skills.ts` |
| Projects | one Markdown file each in `src/content/projects/` |

</details>

<details>
<summary><b>📐 How it's made</b></summary>
<br>

- Astro + TypeScript: a static site with no UI framework. Each chapter is an Astro component.
- Canvas 2D: the ink name is a field of dots on springs. Move the cursor and they scatter; let go and they return.
- Hand-written CSS: the notebook frame, the page-curl turns, both themes and the tape.
- Web Audio: all the sounds, generated in the browser.

Every fact comes from my resume or a project's own README. Status stamps say what is and isn't tested.

</details>

<div align="center">
<br>

**[Open the notebook →](https://radwa-hamada.vercel.app)**

<sub>drawn by hand, built with Astro ✶</sub>

</div>
