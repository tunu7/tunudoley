import { Clock } from "./Clock";
import { Mark } from "./Mark";

const LINKS = [
  { href: "#startup", label: "Himverse" },
  { href: "#journey", label: "Journey" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-5 text-ink mix-blend-difference sm:px-8 lg:px-12">
      <div className="flex h-20 items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-3 leading-none">
          <Mark className="size-9" />
          <span className="flex flex-col">
            <span className="caps text-[1.35rem] tracking-[0.04em]">Tunu Doley</span>
            <span className="label mt-1 text-[8.5px] opacity-60">Tech Entrepreneur</span>
          </span>
        </a>

        <nav aria-label="Main navigation" className="label hidden items-center gap-9 lg:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="link-line">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="label flex items-center gap-6">
          <span className="hidden opacity-60 sm:inline">
            <Clock />
          </span>
          <a href="#contact" className="link-line flex items-center gap-2">
            Get in touch <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </header>
  );
}
