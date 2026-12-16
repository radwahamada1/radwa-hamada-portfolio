# Radwa Hamada · portfolio

A lab notebook with live figures. Built with Astro + TypeScript, Canvas 2D and hand-written CSS.

## Run it

```powershell
npm install
npm run dev
```

Open http://localhost:4321. `npm run build` type-checks and writes the static site to `dist/`.

## Change content without touching layout

| What | Where |
|---|---|
| Name, role, email, LinkedIn / GitHub, night toggle, portrait | `src/data/site.ts` |
| The "my path" graph (dots, labels, arrows) | `src/data/path.ts` |
| Achievements and leadership (field notes) | `src/data/notes.ts` |
| Event photos | `src/data/photos.ts` + files in `public/photos/` |
| Projects | one Markdown file each in `src/content/projects/` |

### Add your portrait
Put the photo at `public/photos/portrait.jpg`, then set `portrait: '/photos/portrait.jpg'` in `src/data/site.ts`.

### Add event photos
Put files in `public/photos/` and list them under the event id in `src/data/photos.ts`, for example
`'gdsc-global': [{ src: '/photos/gdsc-graduation.jpg', alt: 'On stage at the GDSC Global Graduation' }]`.
The first photo also appears when someone hovers that dot on the path graph.

### Add social profiles
Fill in the `url` of each entry in `socials` in `src/data/site.ts` (GitHub, LinkedIn, Hugging Face, Kaggle, X, Medium) with the full profile URL. Each one appears in "say hi" as soon as its URL is set; empty ones stay hidden.

## Rules this site follows
- Every fact comes from the resume or a project's own README. Status stamps say honestly what is and isn't tested.
