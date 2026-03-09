import { defineCollection, z } from 'astro:content';

const podcastsCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    type: z.literal('podcast'),
    status: z.enum(['draft', 'published']),
    themes: z.array(z.string()).default([]),
    date: z.coerce.date(),
    growth: z.enum(['seedling', 'budding', 'evergreen']),
    host: z.string(),
    artwork: z.string().optional(),
    link: z.string().url().optional(),
    show: z.string(),
    relatedContent: z.array(z.string()).default([]),
  }),
});

export const collections = { podcasts: podcastsCollection };
