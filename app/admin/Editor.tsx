"use client";

import { useEffect, useState, useTransition } from "react";
import type { Content } from "@/lib/content";
import { publish, undo } from "./actions";

const input = "w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-base text-ink outline-none focus:border-forest";
const small = "label rounded-full border border-line px-3 py-2 text-ink/60 hover:border-forest hover:text-ink disabled:opacity-30";

function Field({ label, value, onChange, long }: { label: string; value: string; onChange: (v: string) => void; long?: boolean }) {
  return (
    <label className="block">
      <span className="label mb-1.5 block text-ink/50">{label}</span>
      {long ? (
        <textarea className={input} rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={input} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 rounded-2xl border border-line bg-surface p-5 sm:p-7">
      <h2 className="display text-3xl">{title}</h2>
      {children}
    </section>
  );
}

function List<T>({ items, onChange, blank, max, noun, render }: {
  items: T[];
  onChange: (items: T[]) => void;
  blank: T;
  max: number;
  noun: string;
  render: (item: T, set: (item: T) => void) => React.ReactNode;
}) {
  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="space-y-3 rounded-xl border border-line p-3.5">
          {render(item, (v) => onChange(items.map((x, j) => (j === i ? v : x))))}
          <div className="flex gap-2">
            <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${noun} ${i + 1} up`}>↑</button>
            <button type="button" className={small} disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${noun} ${i + 1} down`}>↓</button>
            <button type="button" className={`${small} ml-auto`} disabled={items.length === 1} onClick={() => onChange(items.filter((_, j) => j !== i))}>Remove</button>
          </div>
        </div>
      ))}
      <button type="button" className={small} disabled={items.length >= max} onClick={() => onChange([...items, blank])}>
        + Add {noun}
      </button>
    </div>
  );
}

export function Editor({ initial }: { initial: Content }) {
  const [c, setC] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(c) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = <S extends keyof Content>(section: S, patch: Partial<Content[S]>) => {
    setStatus(null);
    setC((old) => ({ ...old, [section]: { ...old[section], ...patch } }));
  };
  const run = (action: () => ReturnType<typeof publish>) =>
    start(async () => {
      try {
        const r = await action();
        setStatus(r);
        if (r.ok && r.content) {
          setC(r.content);
          setSaved(r.content);
        }
      } catch {
        setStatus({ ok: false, message: "That didn't go through. Check your connection and try again." });
      }
    });

  return (
    <div className="space-y-5 pb-28">
      <Card title="Home">
        <Field label="Role line" value={c.hero.role} onChange={(role) => set("hero", { role })} />
        <Field label="Location" value={c.hero.location} onChange={(location) => set("hero", { location })} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Tagline, start" value={c.hero.before} onChange={(before) => set("hero", { before })} />
          <Field label="Underlined word" value={c.hero.emphasis} onChange={(emphasis) => set("hero", { emphasis })} />
          <Field label="Tagline, end" value={c.hero.after} onChange={(after) => set("hero", { after })} />
        </div>
      </Card>

      <Card title="Startup">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" value={c.startup.heading} onChange={(heading) => set("startup", { heading })} />
          <Field label="Name, italic part" value={c.startup.emphasis} onChange={(emphasis) => set("startup", { emphasis })} />
        </div>
        <Field label="Status line" value={c.startup.status} onChange={(status) => set("startup", { status })} />
        <Field long label="Description" value={c.startup.body} onChange={(body) => set("startup", { body })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Link (https://…)" value={c.startup.link} onChange={(link) => set("startup", { link })} />
          <Field label="Link text" value={c.startup.linkLabel} onChange={(linkLabel) => set("startup", { linkLabel })} />
        </div>
        <List items={c.startup.items} onChange={(items) => set("startup", { items })} max={7} noun="summit"
          blank={{ title: "New", body: "" }}
          render={(v, up) => (
            <>
              <Field label="Title" value={v.title} onChange={(title) => up({ ...v, title })} />
              <Field long label="Description" value={v.body} onChange={(body) => up({ ...v, body })} />
            </>
          )} />
      </Card>

      <Card title="Journey">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Heading" value={c.journey.heading} onChange={(heading) => set("journey", { heading })} />
          <Field label="Heading, italic part" value={c.journey.emphasis} onChange={(emphasis) => set("journey", { emphasis })} />
        </div>
        <List items={c.journey.items} onChange={(items) => set("journey", { items })} max={8} noun="chapter"
          blank={{ when: "2026", role: "New role", place: "", body: "" }}
          render={(v, up) => (
            <>
              <Field label="When" value={v.when} onChange={(when) => up({ ...v, when })} />
              <Field label="Role" value={v.role} onChange={(role) => up({ ...v, role })} />
              <Field label="Where" value={v.place} onChange={(place) => up({ ...v, place })} />
              <Field long label="Description" value={v.body} onChange={(body) => up({ ...v, body })} />
            </>
          )} />
      </Card>

      <Card title="Contact">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Heading" value={c.contact.heading} onChange={(heading) => set("contact", { heading })} />
          <Field label="Heading, italic part" value={c.contact.emphasis} onChange={(emphasis) => set("contact", { emphasis })} />
        </div>
        <Field long label="Note" value={c.contact.note} onChange={(note) => set("contact", { note })} />
        <Field label="Email" value={c.contact.email} onChange={(email) => set("contact", { email })} />
        <Field label="LinkedIn link" value={c.contact.linkedin} onChange={(linkedin) => set("contact", { linkedin })} />
        <Field label="GitHub link" value={c.contact.github} onChange={(github) => set("contact", { github })} />
        <Field label="Footer line" value={c.contact.footer} onChange={(footer) => set("contact", { footer })} />
      </Card>

      <Card title="Google & link previews">
        <Field label="Page title" value={c.seo.title} onChange={(title) => set("seo", { title })} />
        <Field long label="Google description" value={c.seo.description} onChange={(description) => set("seo", { description })} />
        <Field long label="Description when the link is shared" value={c.seo.shareDescription} onChange={(shareDescription) => set("seo", { shareDescription })} />
      </Card>

      <div className="fixed inset-x-0 bottom-0 border-t border-line bg-paper/95 px-5 py-3">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-3">
          <p role="status" className={`min-w-0 flex-1 basis-40 text-sm ${status && !status.ok ? "text-red-400" : "text-ink/60"}`}>
            {pending ? "Working…" : status?.message ?? (dirty ? "You have unpublished changes." : "Everything is published.")}
          </p>
          <button type="button" className={small} disabled={pending || dirty}
            onClick={() => window.confirm("Put the previous published version back on the live site?") && run(undo)}>
            Undo last publish
          </button>
          <button type="button" className={small} disabled={pending || !dirty} onClick={() => { setC(saved); setStatus(null); }}>
            Discard
          </button>
          <button type="button" disabled={pending || !dirty} onClick={() => run(() => publish(c))}
            className="label rounded-full bg-forest px-5 py-2.5 text-paper disabled:opacity-30">
            Publish
          </button>
        </div>
      </div>
    </div>
  );
}
