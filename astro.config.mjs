// @ts-check
import { defineConfig } from 'astro/config';

// Static output; deploy target is decided later (Vercel or GitHub Pages).
export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
});
