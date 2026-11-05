import { motion, MotionConfig } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageCircleQuestion, X } from "lucide-react";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { ease, Reveal } from "../components/Motion";
import { SystemExplorer } from "../components/SystemExplorer";
import { profile } from "../data";
import { designs, type Design } from "../designs";
import { ThemeProvider } from "../lib/theme";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const isSubstack = (d: Design) => d.url.includes("substack.com");

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="wrap pt-10 pb-14 sm:pt-16 md:pt-20 lg:pb-20">
        <motion.a
          href="/"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease }}
          className="group inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink"
        >
          <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-0.5" /> Back to portfolio
        </motion.a>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.05 }}
          className="mt-10 max-w-3xl"
        >
          <p className="eyebrow">Designs</p>
          <h1 className="mt-5 font-serif text-[clamp(2.5rem,7vw,4.75rem)] leading-[1.02] tracking-[-0.02em]">
            System Design, <em className="text-accent">Built for Real</em>
          </h1>
          <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed text-ink-2">
            A series where I take a problem that only shows up in production (double bookings, SMS abuse, cache
            stampedes, double charges) and design something that holds. Each one starts with the obvious fixes and why
            they break. Every diagram below is interactive, and the full write-ups with SQL and code are on Substack.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={profile.substack}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper transition-transform hover:-translate-y-0.5"
            >
              Read on Substack <ArrowUpRight size={15} />
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-rule px-5 py-3 text-sm font-medium transition-colors hover:border-ink"
            >
              Follow on LinkedIn <ArrowUpRight size={15} />
            </a>
          </div>
        </motion.div>

        <motion.ol
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.2 }}
          className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3"
        >
          {designs.map((d) => (
            <li key={d.slug} className="bg-paper">
              <a
                href={`#${d.slug}`}
                className="group flex h-full items-start gap-4 p-5 transition-colors hover:bg-paper-2/70"
              >
                <span className="mt-0.5 font-mono text-xs text-accent">{d.series ? `#${d.series}` : "—"}</span>
                <span className="min-w-0">
                  <span className="block font-medium leading-snug group-hover:text-accent">{d.title}</span>
                  <span className="mt-1 block font-mono text-xs text-muted">{d.tags.slice(0, 2).join(" · ")}</span>
                </span>
              </a>
            </li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}

function DesignArticle({ d }: { d: Design }) {
  return (
    <article id={d.slug} className="scroll-mt-16 border-t border-rule">
      <div className="wrap py-[clamp(3.5rem,8vw,6rem)]">
        <Reveal className="max-w-3xl">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
            <span className="text-accent">{d.series ? `Built for Real #${d.series}` : "Standalone design"}</span>
            <span aria-hidden>·</span>
            <time dateTime={d.date}>{formatDate(d.date)}</time>
            <span aria-hidden>·</span>
            <span>{d.minutes} min read</span>
          </p>
          <h2 className="mt-4 font-serif text-[clamp(1.9rem,4.4vw,3rem)] leading-[1.08] tracking-tight">{d.title}</h2>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink-2">{d.summary}</p>
          <ul className="mt-5 flex flex-wrap gap-1.5">
            {d.tags.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.08} className="mt-10">
          <SystemExplorer systems={[d.system]} id={d.slug} unmountWhenFar />
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Reveal className="card p-6 md:col-span-2 xl:col-span-1">
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Why the obvious fixes fail</h3>
            <ul className="mt-4 space-y-3">
              {d.pitfalls.map((p) => (
                <li key={p} className="flex gap-3 text-sm leading-relaxed text-ink-2">
                  <X size={15} className="mt-0.5 shrink-0 text-danger" />
                  {p}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.06} className="card bg-paper-2/60 p-6">
            <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">Where I draw the line</h3>
            <blockquote className="mt-4 font-serif text-xl italic leading-snug">“{d.rule}”</blockquote>
          </Reveal>

          <Reveal delay={0.12} className="card flex flex-col p-6">
            {d.question ? (
              <>
                <h3 className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-muted">
                  <MessageCircleQuestion size={14} /> Think about it
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-ink-2">{d.question}</p>
              </>
            ) : (
              <>
                <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-muted">The full story</h3>
                <p className="mt-4 text-sm leading-relaxed text-ink-2">
                  {isSubstack(d)
                    ? "The write-up goes through the SQL and code behind each step."
                    : "The original post walks through the architecture and request lifecycle."}
                </p>
              </>
            )}
            <a
              href={d.url}
              target="_blank"
              rel="noreferrer"
              className="group mt-6 inline-flex items-center gap-1.5 self-start text-sm font-medium text-accent"
            >
              {isSubstack(d) ? "Read the full write-up" : "Read the post on LinkedIn"}
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </Reveal>
        </div>
      </div>
    </article>
  );
}

function Closing() {
  return (
    <section className="border-t border-rule">
      <div className="wrap py-16 md:py-24">
        <Reveal className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-ink p-7 text-paper sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <p className="font-serif text-[clamp(1.6rem,3.4vw,2.25rem)] leading-tight">
              Need someone who thinks about the failure cases first?
            </p>
            <p className="mt-2 text-sm opacity-70">
              I'm open to full-time backend and full stack roles, and freelance work.
            </p>
          </div>
          <a
            href="/#contact"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-medium text-ink transition-transform hover:-translate-y-0.5"
          >
            Get in touch <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

export default function DesignsPage() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <Header page="designs" />
        <main>
          <Hero />
          {designs.map((d) => (
            <DesignArticle key={d.slug} d={d} />
          ))}
          <Closing />
        </main>
        <Footer />
      </MotionConfig>
    </ThemeProvider>
  );
}
