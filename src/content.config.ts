import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: file('src/data/projects.json'),
  schema: z.object({
    name: z.string(),
    section: z.enum(['wargames', 'other']),
    blurb: z.string(),
    url: z.url().optional(),
    repo: z.url().optional(),
    offline: z.boolean().default(false),
    star: z.boolean().default(false),
    hub: z.boolean().default(false),
  }),
});

const mentalSpace = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/mental-space' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    placeholder: z.boolean().default(false),
  }),
});

export const collections = { projects, mentalSpace };
