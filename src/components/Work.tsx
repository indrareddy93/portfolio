import { motion } from "motion/react";
import { GraduationCap } from "lucide-react";
import { education, jobs, principles } from "../data";
import { ease, Reveal } from "./Motion";
import { Section } from "./Section";

export function Work() {
  return (
    <Section
      id="work"
      eyebrow="Experience"
      title="Two years, one company, a lot of production"
      intro="I joined Sujanix, a CMMI Level 3 firm, as an intern straight after my degree in 2024. I've gone from intern to senior engineer by taking on more of the systems along the way."
    >
      {jobs.map((job) => (
        <div key={job.company} className="grid gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16">
          <Reveal className="lg:sticky lg:top-24 lg:self-start">
            <p className="font-mono text-sm text-muted">{job.period}</p>
            <h3 className="mt-2 text-xl font-medium leading-snug">{job.role}</h3>
            <p className="mt-1 text-ink-2">
              {job.company}, {job.location}
            </p>

            <ol className="relative mt-8 space-y-5 border-l border-rule pl-6">
              {job.path.map((p, i) => (
                <motion.li
                  key={p.title}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 * i, duration: 0.5, ease }}
                  className="relative"
                >
                  <span
                    className={`absolute -left-[1.84rem] top-1.5 h-3 w-3 rounded-full border-2 ${
                      i === job.path.length - 1 ? "border-accent bg-accent" : "border-rule bg-paper"
                    }`}
                  />
                  <p className="text-sm font-medium">{p.title}</p>
                  <p className="font-mono text-xs text-muted">{p.date}</p>
                </motion.li>
              ))}
            </ol>

            <ul className="mt-8 flex flex-wrap gap-1.5">
              {job.stack.map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>

          <ul>
            {job.points.map((p, i) => (
              <motion.li
                key={p}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, ease }}
                className="flex gap-4 border-t border-rule py-5 first:border-t-0 first:pt-0"
              >
                <span className="mt-1 font-mono text-xs text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <p className="leading-relaxed text-ink-2">{p}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      ))}

      <Reveal className="mt-16 flex flex-col gap-4 rounded-2xl border border-rule p-6 sm:flex-row sm:items-center sm:p-7">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-paper-2 text-accent">
          <GraduationCap size={20} />
        </span>
        <div className="flex-1">
          <h3 className="font-medium">{education.degree}</h3>
          <p className="text-sm text-muted">
            {education.school}, {education.location}
          </p>
        </div>
        <p className="font-mono text-sm text-muted">{education.period}</p>
      </Reveal>

      <div className="mt-16">
        <Reveal>
          <h3 className="font-serif text-[clamp(1.5rem,3vw,2rem)] italic">How I like to work</h3>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {principles.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.08} className="card p-6">
              <p className="font-mono text-xs text-accent">0{i + 1}</p>
              <h4 className="mt-3 font-medium">{p.title}</h4>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{p.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
