import Image from "next/image";
import { founder, principles, services, ventures } from "@/data/portfolio";
import { img, credits } from "@/lib/images";
import { Nav } from "@/components/Nav";
import { Preloader } from "@/components/Preloader";
import { ExplodedStage } from "@/components/ExplodedStage";
import { Manifesto } from "@/components/Manifesto";
import { CopyEmail } from "@/components/CopyEmail";
import { Atom, glyphs, type GlyphName } from "@/components/Glyphs";

const VENTURE_ART: GlyphName[] = ["Atom", "Orbit", "Wave"];
const SERVICE_ART: GlyphName[] = ["Network", "Chip", "Prism"];

function Part({ n, name }: { n: string; name: string }) {
  return (
    <p className="label flex items-center gap-4 text-ink/50">
      <span>Part {n}</span>
      <span className="rule" />
      <span>{name}</span>
    </p>
  );
}

function Parts({ group, items }: { group: string; items: { title: string; meta: string; body: string; icon: GlyphName }[] }) {
  return (
    <div className="mt-10 border-t border-ink">
      {items.map((it, i) => {
        const Icon = glyphs[it.icon];
        return (
          <details key={it.title} name={group} open={i === 0} className="fold">
            <summary>
              <span className="fold-mark arch">
                <Icon className="size-9" />
              </span>
              <span>
                <span className="label block text-ink/45">{it.meta}</span>
                <h3 className="display mt-1 text-[clamp(1.7rem,2.5vw,2.5rem)]">{it.title}</h3>
              </span>
              <span aria-hidden="true" className="fold-plus">+</span>
            </summary>
            <p className="max-w-lg pb-6 pl-[4.75rem] leading-relaxed text-ink/65">{it.body}</p>
          </details>
        );
      })}
    </div>
  );
}

export default function HomePage() {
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
        name: `${founder.name} | Founder Building in AI`,
        isPartOf: { "@id": `${site}/#website` },
        mainEntity: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: founder.name,
        url: site,
        email: `mailto:${founder.email}`,
        jobTitle: "Founder",
        description: founder.description,
        address: { "@type": "PostalAddress", addressCountry: "IN" },
        knowsAbout: [
          "Artificial Intelligence",
          "AI Agents",
          "Technology Entrepreneurship",
          "Product Development",
          "Software Engineering",
          "Technical Strategy",
        ],
        makesOffer: services.map((service) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: service.title, description: service.body },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Preloader />
      <Nav />

      <main>
        <div className="exploded">
          <ExplodedStage />

          <div className="exploded-copy">
            <section id="top" data-rail="01" aria-labelledby="hero-heading" className="chapter chapter-hero">
              <div className="hero-in">
                <p className="label text-ink/55">
                  {founder.role} · {founder.location}
                </p>
                <h1 id="hero-heading" className="caps mt-6 text-[clamp(4.6rem,11vw,11.5rem)]">
                  Tunu
                  <br />
                  Doley
                </h1>
                <p className="display mt-7 max-w-md text-[clamp(1.8rem,2.6vw,2.6rem)]">
                  I build AI that <em>actually</em> works.
                </p>
                <p className="label mt-10 text-ink/55">Scroll to take it apart ↓</p>
              </div>
            </section>

            <section id="about" data-rail="02" aria-labelledby="about-heading" className="chapter">
              <Part n="02" name="Manifesto" />
              <h2 id="about-heading" className="sr-only">Manifesto</h2>
              <div className="mt-10 [&_.manifesto]:text-[clamp(2.1rem,3.7vw,4rem)]">
                <Manifesto />
              </div>
              <p className="mt-10 max-w-md leading-relaxed text-ink/65">
                AI just opened up a whole new pile of hard problems worth solving. So I&apos;m building a company
                around it, and I bring the same hands-on habit to every client project.
              </p>
            </section>

            <section id="ventures" data-rail="03" aria-labelledby="ventures-heading" className="chapter">
              <Part n="03" name="The work" />
              <h2 id="ventures-heading" className="display mt-6 text-[clamp(2.8rem,5.4vw,5.5rem)]">
                Where my <em>hours go.</em>
              </h2>
              <Parts
                group="ventures"
                items={ventures.map((v, i) => ({ title: v.name, meta: v.status, body: v.description, icon: VENTURE_ART[i] }))}
              />
            </section>

            <section id="work" data-rail="04" aria-labelledby="work-heading" className="chapter">
              <Part n="04" name="Work with me" />
              <h2 id="work-heading" className="display mt-6 text-[clamp(2.8rem,5.4vw,5.5rem)]">
                Got a hard problem? <em>Good.</em>
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/65">
                Your roadmap says &ldquo;add AI&rdquo;. Your team is stretched. A few projects at a time, full
                attention on each.
              </p>
              <Parts
                group="services"
                items={services.map((v, i) => ({ title: v.title, meta: `Service 0${i + 1}`, body: v.body, icon: SERVICE_ART[i] }))}
              />
            </section>

            <section id="principles" data-rail="05" aria-labelledby="principles-heading" className="chapter">
              <Part n="05" name="How I work" />
              <h2 id="principles-heading" className="display mt-6 text-[clamp(2.8rem,5.4vw,5.5rem)]">
                The rules <em>I don&apos;t break.</em>
              </h2>
              <ol className="mt-10 border-t border-ink">
                {principles.map((rule, i) => (
                  <li key={rule} className="reveal flex items-baseline gap-5 border-b border-line py-5">
                    <span className="label w-6 flex-none tabular-nums text-ink/45">{String(i + 1).padStart(2, "0")}</span>
                    <p className="display text-[clamp(1.6rem,2.2vw,2.3rem)]">{rule}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        {/* Contact */}
        <section
          id="contact"
          data-rail="06"
          aria-labelledby="contact-heading"
          className="relative flex min-h-[100svh] flex-col overflow-hidden bg-forest px-5 pb-8 pt-28 text-paper sm:px-8 lg:px-24"
        >
          <div className="my-auto grid items-center gap-14 py-12 lg:grid-cols-12">
            <div className="reveal lg:col-span-7">
              <p className="label text-paper/55">Part 06 · Contact</p>
              <h2 id="contact-heading" className="display mt-6 text-[clamp(3.4rem,8vw,7.5rem)]">
                Let&apos;s talk
                <br />
                <em>about your project.</em>
              </h2>
              <p className="mt-6 max-w-md leading-relaxed text-paper/65">Short emails get the fastest replies.</p>
              <div className="mt-10">
                <CopyEmail email={founder.email} />
              </div>
            </div>
            <div className="relative mx-auto w-[min(80vw,22rem)] lg:col-span-4 lg:col-start-9">
              <div className="arch relative aspect-[3/4]">
                <Image
                  src={img.hero}
                  alt="Clouds over Southeast Asia at sunrise, seen from orbit"
                  fill
                  sizes="22rem"
                  placeholder="blur"
                  className="parallax object-cover"
                />
              </div>
              <Atom className="absolute -bottom-8 -left-10 size-28 text-paper/60" />
            </div>
          </div>

          <div className="focus-in pb-10 pt-6 text-center">
            <p className="caps text-[clamp(3.4rem,15vw,14rem)] leading-[0.8]">Tunu Doley</p>
          </div>

          <footer className="border-t border-paper/15 pt-6">
            <div className="label flex flex-col justify-between gap-2 text-paper/45 sm:flex-row">
              <p>
                © {new Date().getFullYear()} {founder.name} · {founder.headline}
              </p>
              <details className="sm:text-right">
                <summary className="cursor-pointer list-none hover:text-paper/75">Photo credits +</summary>
                <ul className="mt-4 space-y-1.5 normal-case tracking-normal">
                  {credits.map((c) => (
                    <li key={c.href}>
                      <a href={c.href} className="link-line" rel="noopener noreferrer" target="_blank">
                        {c.what}
                      </a>{" "}
                      · {c.who} · {c.license}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </footer>
        </section>
      </main>
    </>
  );
}
