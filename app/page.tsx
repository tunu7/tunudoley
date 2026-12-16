import { founder } from "@/data/portfolio";
import { getContent } from "@/lib/content";
import { Track } from "@/components/Track";
import { Drip } from "@/components/Drip";
import { Nav } from "@/components/Nav";
import { Preloader } from "@/components/Preloader";
import { HeroArt } from "@/components/HeroArt";
import { Summits } from "@/components/Summits";
import { CopyEmail } from "@/components/CopyEmail";

const isLink = (url: string) => url.startsWith("https://");

function Kicker({ n, name }: { n: string; name: string }) {
  return (
    <p className="label flex items-center gap-4 opacity-55">
      <span>{n}</span>
      <span className="rule" />
      <span>{name}</span>
    </p>
  );
}

export default async function HomePage() {
  const c = await getContent();
  const site = founder.website;
  const personId = `${site}/#person`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${site}/#website`,
        url: site,
        name: founder.name,
        inLanguage: "en",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        "@id": `${site}/#profile`,
        url: site,
        name: c.seo.title,
        isPartOf: { "@id": `${site}/#website` },
        mainEntity: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: founder.name,
        url: site,
        email: `mailto:${c.contact.email}`,
        jobTitle: c.hero.role,
        description: c.seo.description,
        address: { "@type": "PostalAddress", addressLocality: "Itanagar", addressRegion: "Arunachal Pradesh", addressCountry: "IN" },
        sameAs: [c.contact.linkedin, c.contact.github].filter(isLink),
        alumniOf: "Dera Natung Government College",
        knowsAbout: ["Technology Entrepreneurship", "Artificial Intelligence", "Travel Technology", "Product Development", "Sales", "Digital Marketing"],
      },
    ],
  };

  const h2 = "display reveal mt-6 max-w-6xl text-[clamp(3rem,9vw,9rem)] !leading-[0.95]";
  const wrap = "mx-auto w-full max-w-[88rem] sm:px-3 lg:px-7";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Track />
      <Preloader />
      <Nav />

      <main className="overflow-x-clip">
        <section id="top" aria-label="Home" className="band-black relative flex min-h-svh flex-col justify-end pt-24">
          <HeroArt className="absolute left-1/2 top-[8svh] w-[min(112vw,48svh)] -translate-x-1/2 md:left-auto md:right-[-6vw] md:top-[46%] md:w-[min(66vw,100svh)] md:-translate-x-0 md:-translate-y-1/2" />
          <div className="hero-in relative px-5 sm:px-8 lg:px-12">
            <p className="label opacity-60">
              {c.hero.role} · {c.hero.location}
            </p>
            <h1 className="caps mt-4 text-[clamp(5.5rem,min(19vw,25svh),19rem)] !leading-[0.9]">
              Tunu
              <br />
              Doley
            </h1>
            <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <p className="display max-w-2xl text-[clamp(1.6rem,2.7vw,2.8rem)] !leading-[1.08]">
                {c.hero.before} <em className="scribble">{c.hero.emphasis}</em> {c.hero.after}
              </p>
              <a href="#startup" className="capsule self-start md:self-auto">
                What I&apos;m building <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <div className="tape mb-7 mt-10 md:mt-16" aria-hidden="true">
            <div className="tape-run caps text-2xl tracking-[0.06em] md:text-3xl">
              {[0, 1].map((half) => (
                <span key={half}>
                  {Array.from({ length: 4 }, () => `${c.hero.role}  ✦  Founder, ${c.startup.heading}${c.startup.emphasis}  ✦  ${c.hero.location}  ✦  `).join("")}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section id="startup" aria-label="Startup" className="band band-bone">
          <Drip from="black" />
          <div className={wrap}>
            <Kicker n="02" name="What I'm building" />
            <h2 className="display reveal mt-6 text-[clamp(3.6rem,15vw,15rem)] !leading-[0.9]">
              {c.startup.heading}
              <em>{c.startup.emphasis}</em>
            </h2>
            <div className="mt-8 grid gap-8 md:grid-cols-[1.4fr_0.6fr] md:items-end">
              <p className="reveal max-w-2xl text-lg leading-relaxed opacity-75 md:text-xl">{c.startup.body}</p>
              <div className="flex flex-col items-start gap-5 md:items-end">
                <p className="label opacity-60">{c.startup.status}</p>
                {isLink(c.startup.link) && (
                  <a href={c.startup.link} target="_blank" rel="noopener noreferrer" className="capsule capsule-ink">
                    {c.startup.linkLabel} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            </div>
            <Summits items={c.startup.items} />
          </div>
        </section>

        <section id="journey" aria-label="Journey" className="band band-black">
          <Drip from="bone" />
          <div className={wrap}>
            <Kicker n="03" name="Journey" />
            <h2 className={h2}>
              {c.journey.heading} <em>{c.journey.emphasis}</em>
            </h2>
            <ol className="mx-auto mt-16 max-w-4xl">
              {c.journey.items.map((job, i) => (
                <li key={i} className="chapter" style={{ "--i": i, "--tilt": `${[-1.6, 1.3, -0.9, 1.6, 0][i % 5]}deg` } as React.CSSProperties}>
                  <div className="label flex justify-between gap-4 opacity-60">
                    <span>{job.when}</span>
                    <span>Chapter {String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="display mt-8 text-[clamp(2.4rem,6vw,5.4rem)] !leading-[0.95]">{job.role}</h3>
                  <p className="mt-2 font-serif text-2xl italic md:text-3xl">{job.place}</p>
                  <p className="mt-auto max-w-2xl pt-8 leading-relaxed opacity-70 md:text-lg">{job.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="contact" aria-label="Contact" className="band band-bone flex min-h-svh flex-col !pb-8">
          <Drip from="black" />
          <div className={`${wrap} my-auto grid items-center gap-6 md:grid-cols-[1.15fr_0.85fr]`}>
            <div>
              <Kicker n="04" name="Contact" />
              <h2 className="display mt-6 text-[clamp(3.4rem,9vw,9rem)] !leading-[0.95]">
                {c.contact.heading} <em>{c.contact.emphasis}</em>
              </h2>
              <p className="mt-8 max-w-lg text-lg leading-relaxed opacity-70">{c.contact.note}</p>
              <p className="label mt-9 opacity-55">I want to…</p>
              <ul className="label mt-4 flex max-w-xl flex-wrap gap-2.5">
                {["Partner with Himverse", "Talk investment", "Get something built", "Say hello"].map((intent) => (
                  <li key={intent}>
                    <a className="intent inline-block" href={`mailto:${c.contact.email}?subject=${encodeURIComponent(intent)}`}>
                      {intent}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-9 max-w-sm">
                <CopyEmail email={c.contact.email} />
              </div>
            </div>
            <HeroArt className="relative mx-auto w-full max-w-sm md:max-w-none" />
          </div>
          <footer className={`${wrap} label mt-16 flex flex-col gap-3 border-t border-paper/15 pt-6 opacity-65 sm:flex-row sm:justify-between`}>
            <p>
              © {new Date().getFullYear()} {founder.name} · {c.contact.footer}
            </p>
            <p className="flex gap-6">
              {isLink(c.contact.linkedin) && (
                <a href={c.contact.linkedin} className="link-line" target="_blank" rel="me noopener noreferrer">LinkedIn ↗</a>
              )}
              {isLink(c.contact.github) && (
                <a href={c.contact.github} className="link-line" target="_blank" rel="me noopener noreferrer">GitHub ↗</a>
              )}
            </p>
          </footer>
        </section>
      </main>
    </>
  );
}
