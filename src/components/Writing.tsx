import { ArrowRight, ArrowUpRight } from "lucide-react";
import { profile } from "../data";
import { designs } from "../designs";
import { Reveal } from "./Motion";
import { Section } from "./Section";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function Writing() {
  const posts = designs
    .filter((d) => d.url.includes("substack.com"))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.series ?? 0) - (a.series ?? 0));

  return (
    <Section
      id="writing"
      eyebrow="Writing"
      title="System Design, Built for Real"
      intro={
        <>
          I write about the problems that only show up in production and the designs that hold up against them. New
          posts go out on{" "}
          <a href={profile.substack} target="_blank" rel="noreferrer" className="link">
            Substack
          </a>{" "}
          and{" "}
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="link">
            LinkedIn
          </a>
          .
        </>
      }
    >
      <div className="border-t border-rule">
        {posts.map((p, i) => (
          <Reveal key={p.slug} delay={Math.min(i * 0.05, 0.2)}>
            <a
              href={p.url}
              target="_blank"
              rel="noreferrer"
              className="group grid gap-1 border-b border-rule py-5 transition-colors sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6"
            >
              <span className="font-mono text-xs text-muted">
                {p.series ? `#${p.series}` : "Essay"} · {formatDate(p.date)}
              </span>
              <span className="min-w-0">
                <span className="block text-lg font-medium leading-snug transition-colors group-hover:text-accent">
                  {p.title}
                </span>
                <span className="mt-1 block text-sm text-ink-2">{p.summary}</span>
              </span>
              <span className="hidden items-center gap-1 text-sm text-muted transition-colors group-hover:text-accent sm:inline-flex">
                {p.minutes} min <ArrowUpRight size={14} />
              </span>
            </a>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-8">
        <a
          href="/designs/"
          className="group inline-flex items-center gap-2 rounded-full border border-rule px-5 py-3 text-sm font-medium transition-colors hover:border-ink"
        >
          See the full design series <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </a>
      </Reveal>
    </Section>
  );
}
