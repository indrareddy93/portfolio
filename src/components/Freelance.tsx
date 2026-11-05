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
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent-soft text-accent">
                <Icon size={18} />
              </span>
              <h3 className="mt-5 font-medium">{o.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{o.body}</p>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-ink p-6 text-paper sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="font-serif text-2xl">Have something in mind?</p>
          <p className="mt-1 text-sm opacity-70">{freelance.terms}</p>
        </div>
        <a
          href="#contact"
          className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-medium text-ink transition-transform hover:-translate-y-0.5"
        >
          Tell me about it <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
        </a>
      </Reveal>
    </Section>
  );
}
