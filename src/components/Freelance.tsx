import { ArrowRight, Database, LayoutDashboard, Server, Workflow } from "lucide-react";
import { freelance } from "../data";
import { Reveal } from "./Motion";
import { Section } from "./Section";

const icons = [Server, Workflow, Database, LayoutDashboard];

export function Freelance() {
  return (
    <Section id="freelance" eyebrow="Freelance" title="Available for freelance projects" intro={freelance.intro}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {freelance.offers.map((o, i) => {
          const Icon = icons[i % icons.length];
          return (
            <Reveal key={o.title} delay={i * 0.06} className="card card-hover p-6">
              <span className="grid h-10 w-10 place-items-center rounded-lg text-white" style={{ background: "var(--grad)" }}>
                <Icon size={18} />
              </span>
              <h3 className="mt-5 font-semibold">{o.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{o.body}</p>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="relative mt-6 overflow-hidden rounded-2xl border border-rule p-6 sm:p-8">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-60 hero-glow" />
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-2xl font-bold tracking-tight">Have something in mind?</p>
            <p className="mt-1 text-sm text-ink-2">{freelance.terms}</p>
          </div>
          <a href="#contact" className="btn-primary group shrink-0">
            Tell me about it <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </Reveal>
    </Section>
  );
}
