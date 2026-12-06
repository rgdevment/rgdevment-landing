import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { isCalendarDate } from "../scripts/dates.mjs";

const docs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./.wikis/out" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    seoDescription: z.string().optional(),
    product: z.string(),
    locale: z.enum(["en", "es"]),
    page: z.string(),
    twin: z.string().nullable(),
    section: z.string(),
    order: z.number(),
    updated: z.string(),
    source: z.url(),
  }),
});

const policy = z.object({
  title: z.string(),
  product: z.string(),
  source: z.url(),
  updated: z.string().refine(isCalendarDate, "expected a valid YYYY-MM-DD date").optional(),
});

const privacy = defineCollection({
  loader: glob({ pattern: "*.md", base: "./.wikis/privacy" }),
  schema: policy,
});

const terms = defineCollection({
  loader: glob({ pattern: "*.md", base: "./.wikis/terms" }),
  schema: policy,
});

const news = defineCollection({
  loader: glob({ pattern: "*/*/{en,es}.md", base: "./src/news" }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        description: z.string().max(170),
        seoDescription: z.string().max(160).optional(),
        date: z.coerce.date().optional(),
        release: z.string().regex(/^\d+\.\d+\.\d+$/).optional(),
        page: z.string().regex(/^[a-z0-9-]+$/).optional(),
        cover: image().optional(),
        video: z.string().regex(/^\/[a-z0-9-]+$/).optional(),
        shows: z.string().optional(),
      })
      .refine((one) => one.date || one.release, "an article needs a date, or the release it waits for")
      .refine((one) => !one.cover || one.shows, "a cover needs the words that say what it shows")
      .refine((one) => !one.video || one.shows, "a video needs the words that say what it shows"),
});

export const collections = { docs, privacy, terms, news };
