import { founder, principles, services, ventures } from "@/data/portfolio";
import { credits, layerImg } from "@/lib/images";
import { Nav } from "@/components/Nav";
import { Preloader } from "@/components/Preloader";
import { Exploded } from "@/components/Exploded";
import { HeroArt } from "@/components/HeroArt";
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
    <div className="mt-6 border-t border-ink lg:mt-8">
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

  const h2 = "display mt-4 text-[clamp(2.3rem,5vw,4.6rem)]";
  const layers = [
    {
      id: "top",
      label: "Founder",
      icon: "Atom" as const,
      photo: layerImg.hero,
      content: (
        <div className="hero-in grid w-full items-center gap-7 md:grid-cols-[1.2fr_1fr] md:gap-8">
          <div className="order-last text-center md:order-first md:text-left">
            <p className="label text-ink/55">
              {founder.role} · {founder.location}
            </p>
            <h1 className="caps mt-5 text-[clamp(3.7rem,11vw,11rem)]">
              Tunu
              <br />
              Doley
            </h1>
            <p className="display mt-6 text-[clamp(1.7rem,2.6vw,2.6rem)]">
              I build AI that <em className="scribble">actually</em> works.
            </p>
            <p className="label mt-7 text-ink/55">Scroll to take it apart ↓</p>
          </div>
          <HeroArt />
        </div>
      ),
    },
    {
      id: "about",
      label: "Manifesto",
      icon: "Code" as const,
      photo: layerImg.code,
      content: (
        <div className="mx-auto max-w-4xl">
          <Part n="02" name="Manifesto" />
          <h2 className="sr-only">Manifesto</h2>
          <div className="mt-7 [&_.manifesto]:text-[clamp(1.9rem,4.3vw,4.2rem)]">
            <Manifesto />
          </div>
          <p className="mt-7 max-w-xl leading-relaxed text-ink/65">
            AI just opened up a whole new pile of hard problems worth solving. So I&apos;m building a company
            around it, and I bring the same hands-on habit to every client project.
          </p>
        </div>
      ),
    },
    {
      id: "ventures",
      label: "The work",
      icon: "Network" as const,
      photo: layerImg.quantum,
      content: (
        <div className="mx-auto max-w-3xl">
          <Part n="03" name="The work" />
          <h2 className={h2}>
            Where my <em>hours go.</em>
          </h2>
          <Parts
            group="ventures"
            items={ventures.map((v, i) => ({ title: v.name, meta: v.status, body: v.description, icon: VENTURE_ART[i] }))}
          />
        </div>
      ),
    },
    {
      id: "work",
      label: "Work with me",
      icon: "Chip" as const,
      photo: layerImg.corridor,
      content: (
        <div className="mx-auto max-w-3xl">
          <Part n="04" name="Work with me" />
          <h2 className={h2}>
            Got a hard problem? <em>Good.</em>
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-ink/65">
            Your roadmap says &ldquo;add AI&rdquo;. Your team is stretched. A few projects at a time, full
            attention on each.
          </p>
          <Parts
            group="services"
            items={services.map((v, i) => ({ title: v.title, meta: `Service 0${i + 1}`, body: v.body, icon: SERVICE_ART[i] }))}
          />
        </div>
      ),
    },
    {
      id: "principles",
      label: "Rules",
      icon: "Prism" as const,
      photo: layerImg.array,
      content: (
        <div className="mx-auto max-w-5xl">
          <Part n="05" name="How I work" />
          <h2 className={h2}>
            The rules <em>I don&apos;t break.</em>
          </h2>
          <ol className="mt-6 grid border-t border-ink md:grid-cols-2 md:gap-x-12 lg:mt-10">
            {principles.map((rule, i) => (
              <li key={rule} className="flex items-baseline gap-4 border-b border-line py-2.5 md:py-5">
                <span className="label w-6 flex-none tabular-nums text-ink/45">{String(i + 1).padStart(2, "0")}</span>
                <p className="display text-[clamp(1.3rem,2.1vw,2.1rem)]">{rule}</p>
              </li>
            ))}
          </ol>
        </div>
      ),
    },
    {
      id: "contact",
      label: "Contact",
      icon: "Orbit" as const,
      photo: layerImg.nebula,
      content: (
        <div className="mx-auto flex w-full max-w-lg flex-col items-center">
          <div className="flex w-full flex-col items-center rounded-t-[999px] rounded-b-[14px] bg-forest px-6 pb-8 pt-12 text-center text-paper sm:px-12">
            <Atom className="size-16 text-paper/70 sm:size-20" />
            <h2 className="display mt-5 text-[clamp(2.2rem,3.8vw,3.8rem)]">
              Let&apos;s talk <em>about your project.</em>
            </h2>
            <p className="mb-6 mt-4 text-paper/65">Short emails get the fastest replies.</p>
            <CopyEmail email={founder.email} />
          </div>
          <footer className="label mt-6 w-full space-y-2 text-center text-ink/45">
            <p>
              © {new Date().getFullYear()} {founder.name} · {founder.headline}
            </p>
            <details>
              <summary className="cursor-pointer list-none hover:text-ink/75">Photo credits +</summary>
              <ul className="mt-3 space-y-1.5 normal-case tracking-normal">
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
          </footer>
        </div>
      ),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Preloader />
      <Nav />

      <main>
        <Exploded layers={layers} />
      </main>
    </>
  );
}
