import { cache } from "react";
import { founder, principles, services, ventures } from "@/data/portfolio";
import { db, hasDb } from "./db";

/** Everything on the site that can be edited from /admin. */
export type Content = {
  seo: { title: string; description: string; shareDescription: string };
  hero: { role: string; location: string; before: string; emphasis: string; after: string };
  manifesto: { lines: [string, string, string, string]; body: string };
  ventures: {
    heading: string;
    emphasis: string;
    items: { name: string; status: string; description: string }[];
  };
  work: { heading: string; emphasis: string; intro: string; items: { title: string; body: string }[] };
  rules: { heading: string; emphasis: string; items: string[] };
  contact: { heading: string; emphasis: string; note: string; email: string; footer: string };
};

export const defaults: Content = {
  seo: {
    title: "Tunu Doley | Founder Building in AI",
    description:
      "Tunu Doley is a founder building an AI company, and takes on a few paid projects: AI features and agents, zero-to-one products, and technical direction.",
    shareDescription: founder.shortDescription,
  },
  hero: {
    role: founder.role,
    location: founder.location,
    before: "I build AI that",
    emphasis: "actually",
    after: "works.",
  },
  manifesto: {
    lines: [
      "Some people pitch. I'd rather ship. I write the code,",
      "talk to the users",
      "and fix the thing at 2am,",
      "because that's how you actually find out what works.",
    ],
    body: "AI just opened up a whole new pile of hard problems worth solving. So I'm building a company around it, and I bring the same hands-on habit to every client project.",
  },
  ventures: {
    heading: "Where my",
    emphasis: "hours go.",
    items: ventures.map(({ name, status, description }) => ({ name, status, description })),
  },
  work: {
    heading: "Got a hard problem?",
    emphasis: "Good.",
    intro: "Your roadmap says “add AI”. Your team is stretched. A few projects at a time, full attention on each.",
    items: services.map(({ title, body }) => ({ title, body })),
  },
  rules: { heading: "The rules", emphasis: "I don't break.", items: [...principles] },
  contact: {
    heading: "Let's talk",
    emphasis: "about your project.",
    note: "Short emails get the fastest replies.",
    email: founder.email,
    footer: founder.headline,
  },
};

/**
 * Coerces untrusted or older data into the shape of `defaults`: unknown keys are dropped, missing
 * ones filled in, strings capped. Lists can change length; the manifesto keeps its four lines.
 */
export function normalize(input: unknown): Content {
  const walk = (value: unknown, shape: unknown, key: string): unknown => {
    if (typeof shape === "string") return typeof value === "string" ? value.slice(0, 2000) : shape;
    if (Array.isArray(shape)) {
      if (!Array.isArray(value)) return shape;
      if (key === "lines") return shape.map((s, i) => walk(value[i], s, key));
      return value.slice(0, 12).map((v) => walk(v, shape[0], key));
    }
    const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
    return Object.fromEntries(
      Object.entries(shape as object).map(([k, s]) => [k, walk(source[k], s, k)]),
    );
  };
  return walk(input, defaults, "") as Content;
}

/**
 * The published content. A database error is deliberately thrown rather than swallowed: when a
 * background revalidation throws, Next.js keeps serving the last good page, whereas falling back
 * to `defaults` would silently publish the old copy over your edits.
 */
export const getContent = cache(async (): Promise<Content> => {
  if (!hasDb()) return defaults;
  const rows = await db()`select data from content_versions order by id desc limit 1`;
  return rows.length ? normalize(rows[0].data) : defaults;
});
