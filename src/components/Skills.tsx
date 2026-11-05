import { skills } from "../data";
import { Reveal } from "./Motion";
import { Section } from "./Section";

export function Skills() {
  return (
    <Section id="skills" eyebrow="Skills" title="What I work with">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((s, i) => (
          <Reveal key={s.group} delay={(i % 3) * 0.06} className="card p-6">
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">{s.group}</h3>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {s.items.map((item) => (
                <li key={item} className="chip chip-lg">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
