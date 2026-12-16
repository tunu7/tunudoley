import { cache } from "react";
import { founder } from "@/data/portfolio";
import { db, hasDb } from "./db";

/** Everything on the site that can be edited from /admin. */
export type Content = {
  seo: { title: string; description: string; shareDescription: string };
  hero: { role: string; location: string; before: string; emphasis: string; after: string };
  startup: {
    heading: string;
    emphasis: string;
    status: string;
    body: string;
    link: string;
    linkLabel: string;
    items: { title: string; body: string }[];
  };
  journey: {
    heading: string;
    emphasis: string;
    items: { when: string; role: string; place: string; body: string }[];
  };
  contact: { heading: string; emphasis: string; note: string; email: string; linkedin: string; github: string; footer: string };
};

export const defaults: Content = {
  seo: {
    title: "Tunu Doley | Tech Entrepreneur, Founder of Himverse.AI",
    description: founder.description,
    shareDescription: founder.shortDescription,
  },
  hero: {
    role: founder.role,
    location: founder.location,
    before: "I latch onto hard problems and",
    emphasis: "don't",
    after: "let go.",
  },
  startup: {
    heading: "Himverse",
    emphasis: ".AI",
    status: "Founder · Pre-MVP · 2026",
    body: "Planning a trip in the Himalayas means ten tabs, five phone calls and someone's cousin who knows a driver. I'm building Himverse to put all of it in one place. Tell it your budget, your days and how you like to travel, and its AI builds the itinerary.",
    link: "https://himverse.vercel.app",
    linkLabel: "See Himverse",
    items: [
      { title: "Discover", body: "The places worth the climb, matched to your interests and not to whoever paid for the top search result." },
      { title: "Transport", body: "How you actually get there, planned around the way you prefer to move." },
      { title: "Stays", body: "Where you sleep, chosen to fit your budget and your style of travel." },
      { title: "Activities", body: "What you do once you arrive, sized to the number of days you really have." },
      { title: "Costs", body: "What the whole trip will take out of your pocket, visible before you commit." },
      { title: "Weather", body: "In the mountains the sky decides. The plan should know what it's thinking." },
      { title: "Local life", body: "The food, the people and the experiences that never make it into a brochure." },
    ],
  },
  journey: {
    heading: "How I",
    emphasis: "got here.",
    items: [
      { when: "2020 – 24", role: "B.Sc. Physics", place: "Dera Natung Government College, Itanagar", body: "Learned to take a problem apart until only the true bits are left. I still debug like that." },
      { when: "2023 – 24", role: "Sales", place: "Miam Horizon", body: "Found the leads, had the conversations, closed the deals. Learned that nothing exists until somebody buys it." },
      { when: "2024 – now", role: "Co-founder", place: "YourSocialWing", body: "Websites, mobile apps, digital marketing and custom tech for businesses. I ran sales and partnerships, managed creators, and took clients from first requirement to delivery." },
      { when: "2026", role: "Technical Manager", place: "NortheastPSC", body: "Ran technical development, implementation and delivery, turning what the business needed into software that did it. Then left to build my own thing full tilt." },
      { when: "2026 – now", role: "Founder", place: "Himverse.AI", body: "Everything above, pointed at one problem: product, technology, business model, go-to-market, partnerships and the MVP." },
    ],
  },
  contact: {
    heading: "Let's build",
    emphasis: "something.",
    note: "You run a homestay, drive the hill roads, invest in early companies, or have a product that needs building. I want to hear from you.",
    email: founder.email,
    linkedin: "https://www.linkedin.com/in/tunu7/",
    github: "https://github.com/tunu7",
    footer: "Tech entrepreneur. Made in Arunachal.",
  },
};

/**
 * Coerces untrusted or older data into the shape of `defaults`: unknown keys are dropped, missing
 * ones filled in, strings capped. Lists can change length.
 */
export function normalize(input: unknown): Content {
  const walk = (value: unknown, shape: unknown): unknown => {
    if (typeof shape === "string") return typeof value === "string" ? value.slice(0, 2000) : shape;
    if (Array.isArray(shape)) {
      if (!Array.isArray(value)) return shape;
      return value.slice(0, 12).map((v) => walk(v, shape[0]));
    }
    const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
    return Object.fromEntries(
      Object.entries(shape as object).map(([k, s]) => [k, walk(source[k], s)]),
    );
  };
  return walk(input, defaults) as Content;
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
