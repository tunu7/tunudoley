import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "./db";

const COOKIE = "admin_session";
const WEEK = 60 * 60 * 24 * 7;

const password = () => process.env.ADMIN_PASSWORD || null;
const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
// Signed with the password, so changing the password signs out every session.
const sign = (expires: string, key: string) => createHmac("sha256", key).update(`admin:${expires}`).digest("hex");

export const isConfigured = () => password() !== null;

export async function isAdmin() {
  const key = password();
  const value = (await cookies()).get(COOKIE)?.value;
  if (!key || !value) return false;
  const [expires, mac] = value.split(".");
  return Boolean(mac) && Number(expires) > Date.now() && same(mac, sign(expires, key));
}

export async function logIn(attempt: string): Promise<string | null> {
  const key = password();
  if (!key) return "No admin password has been set.";
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  const who = createHmac("sha256", key).update(ip).digest("hex");
  const sql = db();
  const [{ n }] = await sql`
    select count(*)::int as n from login_failures
    where who = ${who} and created_at > now() - interval '15 minutes'`;
  if (n >= 5) return "Too many attempts. Try again in 15 minutes.";
  if (!same(attempt, key)) {
    await sql`insert into login_failures (who) values (${who})`;
    return "That password isn't right.";
  }
  await sql`delete from login_failures where who = ${who} or created_at < now() - interval '1 day'`;
  const expires = String(Date.now() + WEEK * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, key)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: WEEK,
  });
  return null;
}

export async function logOut() {
  (await cookies()).delete(COOKIE);
}
