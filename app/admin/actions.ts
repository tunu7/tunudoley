"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAdmin, logIn, logOut } from "@/lib/admin-auth";
import { normalize, type Content } from "@/lib/content";
import { db } from "@/lib/db";

export async function signIn(_: string | null, form: FormData) {
  const error = await logIn(String(form.get("password") ?? ""));
  if (error) return error;
  redirect("/admin");
}

export async function signOut() {
  await logOut();
  redirect("/admin");
}

type Result = { ok: boolean; message: string; content?: Content };

export async function publish(input: Content): Promise<Result> {
  if (!(await isAdmin())) return { ok: false, message: "Your session has expired. Sign in again in another tab, then retry." };
  const content = normalize(input);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.contact.email)) return { ok: false, message: "That contact email doesn't look right." };
  await db()`insert into content_versions (data) values (${JSON.stringify(content)}::jsonb)`;
  revalidatePath("/", "layout");
  return { ok: true, message: "Published. It's live now.", content };
}

/** Puts the previous published version back, as a new version, so this can be undone too. */
export async function undo(): Promise<Result> {
  if (!(await isAdmin())) return { ok: false, message: "Your session has expired. Sign in again." };
  const sql = db();
  const rows = await sql`select data from content_versions order by id desc limit 2`;
  if (!rows.length) return { ok: false, message: "Nothing has been published yet." };
  const content = normalize(rows[1]?.data);
  await sql`insert into content_versions (data) values (${JSON.stringify(content)}::jsonb)`;
  revalidatePath("/", "layout");
  return { ok: true, message: "Restored the previous version.", content };
}
