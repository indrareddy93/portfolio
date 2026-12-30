import { ArrowUpRight } from "lucide-react";
import { otherWork, projects, type Project } from "../data";
import { Reveal } from "./Motion";
import { Section } from "./Section";

function hostname(url: string) {
  return new URL(url).hostname.replace(/^www\./, "");
}

function Meta({ p }: { p: Project }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <p className="font-mono text-xs text-muted">{p.period}</p>
      {p.url ? (
        <a
          href={p.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-full border border-rule px-2.5 py-1 font-mono text-xs text-accent transition-colors hover:border-accent"
        >
          {hostname(p.url)} <ArrowUpRight size={12} />
        </a>
      ) : (
        <span className="font-mono text-xs text-muted">Private / client work</span>
      )}
    </div>
  );
}

function Stack({ items }: { items: string[] }) {
  return (
    <ul className="mt-auto flex flex-wrap gap-1.5 pt-6">
      {items.map((s) => (
        <li key={s} className="chip">
          {s}
        </li>
      ))}
    </ul>
  );
}

function FeaturedCard({ p }: { p: Project }) {
  return (
    <Reveal className="card card-hover relative flex flex-col overflow-hidden p-6 sm:p-8 lg:p-10">
      <div aria-hidden className="absolute inset-x-0 top-0 h-[3px]" style={{ background: "var(--grad)" }} />
      <Meta p={p} />
      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-12">
        <div>
          <p className="eyebrow">Featured</p>
          <h3 className="mt-3 text-[clamp(1.75rem,3.4vw,2.5rem)] font-bold leading-tight tracking-tight">{p.name}</h3>
          {p.context && <p className="mt-2 text-sm text-muted">{p.context}</p>}
          <p className="mt-5 leading-relaxed text-ink-2">{p.summary}</p>
          <Stack items={p.stack} />
        </div>
        <ul className="grid gap-px self-start overflow-hidden rounded-xl border border-rule bg-rule sm:grid-cols-2">
          {p.highlights?.map((h) => (
            <li
              key={h}
              className="bg-paper p-5 text-sm leading-relaxed text-ink-2 sm:[&:last-child:nth-child(odd)]:col-span-2"
            >
              {h}
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}

export function Projects() {
  const featured = projects.filter((p) => p.highlights);
  const rest = projects.filter((p) => !p.highlights);

  return (
    <Section
      id="projects"
      eyebrow="Projects"
      title="Selected work"
      intro="Most of these are client systems, so the code isn't public. Where there's a live site, it's linked."
    >
      <div className="grid gap-4">
        {featured.map((p) => (
          <FeaturedCard key={p.name} p={p} />
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {rest.map((p, i) => (
          <Reveal key={p.name} delay={(i % 2) * 0.08} className="card card-hover flex flex-col p-6 sm:p-8">
            <Meta p={p} />
            <h3 className="mt-5 text-xl font-medium">{p.name}</h3>
            {p.context && <p className="mt-1 text-sm text-muted">{p.context}</p>}
            <p className="mt-4 text-[0.95rem] leading-relaxed text-ink-2">{p.summary}</p>
            <Stack items={p.stack} />
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-12">
        <h3 className="font-medium">Also worked on</h3>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {otherWork.map((w) => (
            <li key={w.name} className="border-t border-rule pt-4 text-sm leading-relaxed text-ink-2">
              <span className="block font-medium text-ink">{w.name}</span>
              {w.note}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
