import type { Metadata } from "next";
import Link from "next/link";
import { isAdmin, isConfigured } from "@/lib/admin-auth";
import { getContent } from "@/lib/content";
import { hasDb } from "@/lib/db";
import { signOut } from "./actions";
import { Editor } from "./Editor";
import { Login } from "./Login";
import { Visitors } from "./Visitors";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!isConfigured() || !hasDb()) {
    return (
      <main className="grid min-h-svh place-items-center px-6 text-center">
        <div>
          <h1 className="display text-5xl">Almost <em>there.</em></h1>
          <p className="mx-auto mt-4 max-w-md text-ink/65">
            Add an environment variable called <code>ADMIN_PASSWORD</code> to this project in Vercel, then redeploy.
          </p>
        </div>
      </main>
    );
  }
  if (!(await isAdmin())) return <Login />;

  const editing = (await searchParams).tab === "edit";
  const tab = (on: boolean) => `label rounded-full px-4 py-2.5 ${on ? "bg-forest text-paper" : "text-ink/55 hover:text-ink"}`;
  return (
    <main className="mx-auto max-w-4xl px-5 py-8">
      <header className="mb-7 flex flex-wrap items-center gap-2">
        <h1 className="display mr-auto text-4xl">
          Tunu Doley <em>admin</em>
        </h1>
        <Link href="/admin" className={tab(!editing)}>Visitors</Link>
        <Link href="/admin?tab=edit" className={tab(editing)}>Edit pages</Link>
        <a href="/" target="_blank" className={tab(false)}>View site ↗</a>
        <form action={signOut}>
          <button className={tab(false)}>Sign out</button>
        </form>
      </header>
      {editing ? <Editor initial={await getContent()} /> : <Visitors />}
    </main>
  );
}
