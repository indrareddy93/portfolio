import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import type { PointerEvent } from "react";
import { facts, profile } from "../data";
import { CountUp, ease } from "./Motion";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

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
      transition={{ duration: 1, ease, delay: 0.2 }}
      className="hidden md:block [perspective:1000px]"
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      <motion.figure style={{ rotateX: rx, rotateY: ry }} className="relative [transform-style:preserve-3d]">
        <div className="absolute -inset-3 -z-10 rounded-[1.75rem] border border-rule [transform:translateZ(-40px)]" />
        <img
          src={profile.portrait}
          alt="Portrait of Indra Sena Reddy"
          width={900}
          height={1074}
          className="aspect-[5/6] w-full rounded-2xl object-cover object-top shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]"
        />
        <figcaption className="absolute -bottom-4 left-5 flex items-center gap-2 rounded-full border border-rule bg-paper px-3.5 py-1.5 text-xs shadow-sm [transform:translateZ(40px)]">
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
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 -z-10" />

      <div className="wrap pt-10 pb-16 sm:pt-16 md:pt-20 lg:pt-24 lg:pb-24">
        <div className="grid items-center gap-12 md:grid-cols-[minmax(0,1fr)_15rem] lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-20 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <motion.div variants={container} initial="hidden" animate="show">
            <motion.div variants={item} className="flex items-center gap-3">
              <img src={profile.portrait} alt="" className="h-12 w-12 rounded-full object-cover object-top md:hidden" />
              <p className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper/70 px-3 py-1 text-xs text-ink-2 backdrop-blur sm:text-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {profile.availability}
              </p>
            </motion.div>

            <motion.h1
              variants={item}
              className="mt-6 font-serif text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.98] tracking-[-0.02em]"
            >
              Indra Sena Reddy
            </motion.h1>
            <motion.p variants={item} className="mt-4 text-[clamp(1.05rem,2vw,1.3rem)] text-ink-2">
              {profile.role} <span className="text-muted">·</span> {profile.focus}
            </motion.p>

            <motion.div
              variants={item}
              className="mt-8 max-w-[36rem] space-y-4 text-[1.02rem] leading-relaxed text-ink-2"
            >
              <p>
                I'm a senior software engineer at Sujanix, where I joined as an intern in 2024. I build web applications
                end to end: Django and Flask APIs, React frontends, PostgreSQL, and a fair amount of AWS serverless
                (Lambda, SQS, S3 events) holding it together.
              </p>
              <p>
                Most of my work is for state electricity boards. I led the rebuild of TrueRead, our meter-reading
                platform for Bihar and West Bengal, and designed the queue-based pipeline that now takes in about 8
                million records a month without losing any.
              </p>
            </motion.div>

            <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#contact"
                className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper transition-transform hover:-translate-y-0.5"
              >
                Get in touch
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-rule px-5 py-3 text-sm font-medium transition-colors hover:border-ink"
              >
                <Download size={15} /> Résumé
              </a>
              <div className="flex items-center gap-4 pl-2 text-sm">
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
                    className="link inline-flex items-center gap-0.5"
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
          transition={{ duration: 0.8, ease, delay: 0.6 }}
          className="mt-16 grid grid-cols-2 overflow-hidden rounded-2xl border border-rule bg-paper/60 backdrop-blur sm:mt-20 lg:grid-cols-4"
        >
          {facts.map((f, i) => (
            <div
              key={f.label}
              className={`p-5 sm:p-6 ${i % 2 === 1 ? "border-l border-rule" : ""} ${i >= 2 ? "border-t border-rule lg:border-t-0" : ""} ${
                i === 2 ? "lg:border-l" : ""
              }`}
            >
              <dt className="font-serif text-[clamp(2rem,4vw,2.75rem)] leading-none">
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
