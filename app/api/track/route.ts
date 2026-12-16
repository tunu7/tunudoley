import { createHash } from "node:crypto";
import { isAdmin } from "@/lib/admin-auth";
import { db, hasDb } from "@/lib/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|curl|wget/i;

function source(referrer: unknown, host: string | null) {
  if (typeof referrer !== "string" || !referrer) return null;
  try {
    const name = new URL(referrer).hostname.replace(/^www\./, "");
    return name === host?.split(":")[0].replace(/^www\./, "") ? null : name.slice(0, 120);
  } catch {
    return null;
  }
}

/** Records one page view, and how far down the four sections it got. No cookies, no stored IPs. */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  if (!hasDb()) return done;
  const h = request.headers;
  const ua = h.get("user-agent") ?? "";
  if (!ua || BOT.test(ua) || h.get("sec-fetch-site") !== "same-origin" || (await isAdmin())) return done;

  let body: { id?: unknown; section?: unknown; referrer?: unknown };
  try {
    body = await request.json();
  } catch {
    return done;
  }
  const { id, section } = body ?? {};
  if (typeof id !== "string" || !UUID.test(id)) return done;
  if (typeof section !== "number" || !Number.isInteger(section) || section < 0 || section > 3) return done;

  // Changes every day and can't be reversed without the server secret.
  const day = new Date().toISOString().slice(0, 10);
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const visitor = createHash("sha256")
    .update([day, ip, ua, process.env.DATABASE_URL].join("|"))
    .digest("hex")
    .slice(0, 32);
  const device = /ipad|tablet/i.test(ua) ? "Tablet" : /mobi|iphone|android/i.test(ua) ? "Mobile" : "Desktop";

  await db()`
    insert into visits (id, visitor, country, referrer, device, furthest)
    values (${id}, ${visitor}, ${h.get("x-vercel-ip-country")}, ${source(body.referrer, h.get("host"))}, ${device}, ${section})
    on conflict (id) do update set furthest = greatest(visits.furthest, excluded.furthest)`;
  return done;
}
