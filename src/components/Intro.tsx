import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import type { PointerEvent } from "react";
import { facts, profile } from "../data";
import { CountUp, ease } from "./Motion";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

// The real shape of his main system — the one memorable, grounded motif.
const pipeline = ["S3", "SQS", "Lambda", "Postgres"];

function Pipeline() {
  const reduce = useReducedMotion();
  return (
    <div className="mt-10 inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-rule bg-paper-2/70 px-3 py-2 font-mono text-xs text-ink-2 backdrop-blur no-scrollbar">
      <span className="pr-1 text-muted">pipeline</span>
      {pipeline.map((node, i) => (
        <span key={node} className="flex items-center gap-1">
          <span className="relative rounded-md bg-paper-3 px-2 py-1 text-ink">
            {node}
            {!reduce && (
              <motion.span
                className="absolute inset-0 -z-0 rounded-md"
                style={{ background: "var(--grad)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.22, 0] }}
                transition={{ duration: 3.2, times: [0, 0.5, 1], repeat: Infinity, delay: i * 0.8, ease: "easeInOut" }}
              />
            )}
          </span>
          {i < pipeline.length - 1 && <ArrowRight size={12} className="shrink-0 text-muted" />}
        </span>
      ))}
    </div>
  );
}

function Portrait() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [7, -7]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-9, 9]), { stiffness: 160, damping: 18 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => (x.set(0), y.set(0));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, ease, delay: 0.25 }}
      className="hidden md:block [perspective:1000px]"
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      <motion.figure style={{ rotateX: rx, rotateY: ry }} className="relative [transform-style:preserve-3d]">
        {/* gradient glow ring */}
        <div
          aria-hidden
          className="absolute -inset-4 -z-10 rounded-[2rem] opacity-70 blur-2xl [transform:translateZ(-60px)]"
          style={{ background: "var(--grad)" }}
        />
        <div className="absolute -inset-px -z-10 rounded-[1.6rem] [background:var(--grad)] [transform:translateZ(-20px)]" />
        <img
          src={profile.portrait}
          alt="Portrait of Indra Sena Reddy"
          width={900}
          height={1074}
          className="aspect-[5/6] w-full rounded-[1.55rem] object-cover object-top shadow-[0_40px_80px_-40px_rgb(0_0_0/0.7)]"
        />
        <figcaption className="absolute -bottom-4 left-5 flex items-center gap-2 rounded-full border border-rule bg-paper-2 px-3.5 py-1.5 text-xs shadow-lg [transform:translateZ(45px)]">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {profile.location}
        </figcaption>
      </motion.figure>
    </motion.div>
  );
}

export function Intro() {
  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 hero-grid" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem] hero-glow" />

      <div className="wrap pt-14 pb-20 sm:pt-20 md:pt-24 lg:pt-28 lg:pb-28">
        <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_15rem] lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-20 xl:grid-cols-[minmax(0,1fr)_25rem]">
          <motion.div variants={container} initial="hidden" animate="show">
            <motion.div variants={item} className="flex flex-wrap items-center gap-3">
              <img
                src={profile.portrait}
                alt=""
                className="h-11 w-11 rounded-full object-cover object-top md:hidden"
              />
              <p className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper-2/70 px-3 py-1 text-xs text-ink-2 backdrop-blur sm:text-sm">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--grad)" }} />
                {profile.availability}
              </p>
            </motion.div>

            <motion.p variants={item} className="mt-7 font-mono text-sm text-muted">
              {profile.name} — {profile.role}
            </motion.p>

            <motion.h1
              variants={item}
              className="mt-3 text-[clamp(2.5rem,6.6vw,4.75rem)] font-extrabold leading-[1.02] tracking-[-0.03em]"
            >
              Backend &amp; cloud systems
              <br />
              <span className="gradient-text">that don&apos;t drop a record.</span>
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-7 max-w-[38rem] text-[1.05rem] leading-relaxed text-ink-2"
            >
              I'm a senior software engineer at Sujanix. I build web applications end to end — Django and Flask APIs,
              React frontends, PostgreSQL, and AWS serverless — for state electricity boards. I led the rebuild of
              TrueRead and designed the queue-based pipeline that takes in about 8&nbsp;million records a month without
              losing any.
            </motion.p>

            <motion.div variants={item}>
              <Pipeline />
            </motion.div>

            <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#contact" className="btn-primary group">
                Get in touch
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </a>
              <a href={profile.resume} target="_blank" rel="noreferrer" className="btn-ghost group">
                <Download size={15} /> Résumé
              </a>
              <div className="flex items-center gap-4 pl-1 text-sm">
                {[
                  { href: profile.github, label: "GitHub" },
                  { href: profile.linkedin, label: "LinkedIn" },
                  { href: profile.substack, label: "Substack" },
                ].map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-ink-2 transition-colors hover:text-accent"
                  >
                    {l.label} <ArrowUpRight size={13} />
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>

          <Portrait />
        </div>

        <motion.dl
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.55 }}
          className="mt-16 grid grid-cols-2 overflow-hidden rounded-2xl border border-rule bg-paper-2/60 backdrop-blur sm:mt-20 lg:grid-cols-4"
        >
          {facts.map((f, i) => (
            <div
              key={f.label}
              className={`p-5 sm:p-6 ${i % 2 === 1 ? "border-l border-rule" : ""} ${
                i >= 2 ? "border-t border-rule lg:border-t-0" : ""
              } ${i === 2 ? "lg:border-l" : ""}`}
            >
              <dt className="gradient-text text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-none tracking-tight">
                <CountUp value={f.value} />
              </dt>
              <dd className="mt-2 text-sm text-muted">{f.label}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
