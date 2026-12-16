import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { kindColor, kindLabel, type System } from "../systems";
import { ease } from "./Motion";
import { SystemDiagram } from "./SystemDiagram";

const STEP_MS = 4800;

type Props = {
  systems: System[];
  /** Unique per explorer on a page, so the animated tab pills don't jump between them. */
  id: string;
};

export function SystemExplorer({ systems, id }: Props) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState(0);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const visible = useInView(stage, { margin: "0px" });

  const system = systems[tab];
  const autoplay = !paused && visible && !reduce;

  useEffect(() => {
    if (!autoplay) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % system.steps.length), STEP_MS);
    return () => clearTimeout(t);
  }, [autoplay, step, system]);

  const pickTab = (i: number) => {
    setTab(i);
    setStep(0);
  };

  const kinds = [...new Set(system.nodes.map((n) => n.kind))];

  return (
    <div>
      {systems.length > 1 && (
        <div
          role="tablist"
          aria-label="Systems"
          className="no-scrollbar -mx-5 mb-6 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0"
        >
          {systems.map((s, i) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={i === tab}
              onClick={() => pickTab(i)}
              className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                i === tab ? "text-white" : "text-ink-2 hover:text-ink"
              }`}
            >
              {i === tab && (
                <motion.span
                  layoutId={`${id}-tab`}
                  className="absolute inset-0 rounded-full"
                  style={{ background: "var(--grad)" }}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{s.tab}</span>
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-3">
          <div
            ref={stage}
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
            className="stage relative aspect-[5/4] overflow-hidden rounded-2xl border border-rule sm:aspect-[16/10] lg:aspect-auto lg:min-h-[30rem] lg:flex-1"
          >
            <div className="absolute inset-0 p-4 sm:p-6">
              <SystemDiagram system={system} activeNodes={system.steps[step].nodes} />
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 sm:p-5">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">{system.project}</p>
              <p className="font-mono text-[0.7rem] tabular-nums text-muted">
                {String(step + 1).padStart(2, "0")} / {String(system.steps.length).padStart(2, "0")}
              </p>
            </div>
          </div>

          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 px-1">
            {kinds.map((k) => (
              <li key={k} className="flex items-center gap-1.5 text-xs text-muted">
                <span className="h-2 w-2 rounded-[3px]" style={{ background: kindColor[k] }} />
                {kindLabel[k]}
              </li>
            ))}
          </ul>
        </div>

        <ol
          className="grid content-start gap-1 sm:grid-cols-2 lg:grid-cols-1"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
        >
          {system.steps.map((s, i) => {
            const on = i === step;
            return (
              <li key={`${system.id}-${s.title}`}>
                <button
                  onClick={() => setStep(i)}
                  onFocus={() => setStep(i)}
                  aria-current={on}
                  className={`group relative w-full overflow-hidden rounded-xl px-4 py-3.5 text-left transition-colors ${
                    on ? "bg-paper-2" : "hover:bg-paper-2/60"
                  }`}
                >
                  <div className="flex items-baseline gap-3">
                    <span className={`font-mono text-xs tabular-nums ${on ? "text-accent" : "text-muted"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`font-medium ${on ? "text-ink" : "text-ink-2"}`}>{s.title}</span>
                  </div>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.p
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease }}
                        className="overflow-hidden pl-8 text-sm leading-relaxed text-ink-2"
                      >
                        <span className="block pt-1.5">{s.body}</span>
                      </motion.p>
                    )}
                  </AnimatePresence>
                  {on && autoplay && (
                    <motion.span
                      key={`${tab}-${step}`}
                      className="absolute bottom-0 left-0 h-0.5"
                      style={{ background: "var(--grad)" }}
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: STEP_MS / 1000, ease: "linear" }}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
