import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Projects ("experiments"). Facts come only from the resume and each project's README / status file.
 * - brief / ai: what the preview card shows, written for an AI Engineer profile
 * - breakdown: the complete list of components, shown on the Details page
 * - status: honest about what is tested and what is not
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    brief: z.string(),
    ai: z.array(z.string()),
    /** true for a project made for play: it goes in the "Just for fun" section instead of the experiments */
    fun: z.boolean().default(false),
    year: z.number(),
    order: z.number(),
    stamp: z.string(),
    status: z.string(),
    breakdown: z.array(z.object({ group: z.string(), items: z.array(z.string()) })),
    math: z.enum(['constraint', 'f1']).optional(),
    repo: z.url().nullable().default(null),
    /** live, publicly reachable demo (only when one really exists) */
    demo: z.url().nullable().default(null),
    /** real screenshots / clips shown beside the project in the spotlight (files in /public/projects) */
    media: z.object({
      frame: z.enum(['screen', 'video']),
      /** colour around a screen that doesn't fill the frame */
      bg: z.string().optional(),
      bar: z.string(),
      note: z.string().optional(),
      shots: z.array(z.object({ src: z.string(), cap: z.string(), poster: z.string().optional() })).min(1),
    }).optional(),
    /** a real, interactive version of the app shown in the spotlight in an iframe (only when one is publicly hosted) */
    live: z.object({ src: z.url(), bar: z.string(), cap: z.string() }).optional(),
    /** other forms of the same project, each with real screenshots */
    also: z.array(z.object({
      name: z.string(),
      bar: z.string(),
      note: z.string().optional(),
      shots: z.array(z.object({ src: z.string(), cap: z.string() })).min(1),
    })).optional(),
    source: z.string(),
  }),
});

export const collections = { projects };
