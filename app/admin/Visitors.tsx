import { db } from "@/lib/db";

const SECTIONS = ["Founder", "Manifesto", "The work", "Work with me", "Rules", "Contact"];
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (code: string) => {
  try {
    return regions.of(code) ?? code;
  } catch {
    return code;
  }
};

async function load() {
  const sql = db();
  const [totals, days, countries, sources, devices, reach] = await Promise.all([
    sql`
      with v as (select visitor, (created_at at time zone 'Asia/Kolkata')::date as day from visits
                 where created_at > now() - interval '31 days'),
           t as (select (now() at time zone 'Asia/Kolkata')::date as today)
      select
        count(*) filter (where day = today)::int as views_1,
        count(distinct visitor) filter (where day = today)::int as people_1,
        count(*) filter (where day > today - 7)::int as views_7,
        count(distinct visitor) filter (where day > today - 7)::int as people_7,
        count(*) filter (where day > today - 30)::int as views_30,
        count(distinct visitor) filter (where day > today - 30)::int as people_30
      from t left join v on true`,
    sql`
      select to_char(d, 'DD Mon') as label, count(v.id)::int as n
      from generate_series((now() at time zone 'Asia/Kolkata')::date - 29, (now() at time zone 'Asia/Kolkata')::date, '1 day') d
      left join visits v on (v.created_at at time zone 'Asia/Kolkata')::date = d::date
      group by d order by d`,
    sql`select country as name, count(*)::int as n from visits
        where created_at > now() - interval '30 days' and country is not null group by 1 order by 2 desc limit 8`,
    sql`select coalesce(referrer, 'Direct') as name, count(*)::int as n from visits
        where created_at > now() - interval '30 days' group by 1 order by 2 desc limit 8`,
    sql`select device as name, count(*)::int as n from visits
        where created_at > now() - interval '30 days' group by 1 order by 2 desc`,
    sql`select furthest, count(*)::int as n from visits
        where created_at > now() - interval '30 days' group by 1`,
  ]);
  return { totals: totals[0], days, countries, sources, devices, reach };
}

type Row = { name: string; n: number };

function Bars({ title, rows, of }: { title: string; rows: Row[]; of?: number }) {
  const max = of ?? Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className="rounded-2xl border border-line bg-[#faf9f6] p-5 sm:p-6">
      <h2 className="display text-2xl">{title}</h2>
      {rows.length ? (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.name}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate">{r.name}</span>
                <span className="tabular-nums text-ink/55">
                  {r.n}
                  {of ? ` · ${Math.round((r.n / max) * 100)}%` : ""}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/5">
                <div className="h-full rounded-full bg-forest" style={{ width: `${(r.n / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-ink/50">No visits yet.</p>
      )}
    </section>
  );
}

export async function Visitors() {
  const { totals, days, countries, sources, devices, reach } = await load();
  const max = Math.max(1, ...days.map((d) => d.n as number));
  const counted = reach.reduce((sum, r) => sum + (r.n as number), 0);
  const funnel = counted
    ? SECTIONS.map((name, i) => ({ name, n: reach.reduce((s, r) => s + ((r.furthest as number) >= i ? (r.n as number) : 0), 0) }))
    : [];

  return (
    <div className="space-y-5 pb-16">
      <div className="grid gap-5 sm:grid-cols-3">
        {([["Today", 1], ["Last 7 days", 7], ["Last 30 days", 30]] as const).map(([label, n]) => (
          <div key={n} className="rounded-2xl bg-forest p-6 text-paper">
            <p className="label text-paper/55">{label}</p>
            <p className="display mt-3 text-6xl tabular-nums">{totals[`people_${n}`]}</p>
            <p className="mt-2 text-sm text-paper/65">
              visitors · {totals[`views_${n}`]} page views
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-line bg-[#faf9f6] p-5 sm:p-6">
        <h2 className="display text-2xl">Page views, last 30 days</h2>
        <div className="mt-6 flex h-36 items-end gap-1">
          {days.map((d) => (
            <div key={d.label as string} title={`${d.label}: ${d.n}`} className="flex h-full flex-1 items-end">
              <div className={`w-full rounded-t ${d.n ? "bg-forest" : "bg-ink/10"}`} style={{ height: d.n ? `${((d.n as number) / max) * 100}%` : "2px" }} />
            </div>
          ))}
        </div>
        <div className="label mt-3 flex justify-between text-ink/45">
          <span>{days[0]?.label}</span>
          <span>{days.at(-1)?.label}</span>
        </div>
      </section>

      <div className="grid gap-5 sm:grid-cols-2">
        <Bars title="How far people get" rows={funnel} of={counted || undefined} />
        <Bars title="Where they come from" rows={sources as Row[]} />
        <Bars title="Countries" rows={(countries as Row[]).map((r) => ({ ...r, name: countryName(r.name) }))} />
        <Bars title="Devices" rows={devices as Row[]} />
      </div>
    </div>
  );
}
