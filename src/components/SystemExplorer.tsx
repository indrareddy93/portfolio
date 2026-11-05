import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { useTheme } from "../lib/theme";
import { kindLabel, type System } from "../systems";
import { ease } from "./Motion";

const SystemScene = lazy(() => import("./SystemScene"));

// Matches kindColor in SystemScene; duplicated so the legend doesn't pull in three.js.
const legendColor: Record<string, string> = {
  client: "#8b9099",
  bucket: "#5f9f75",
  queue: "#9a7cc4",
  compute: "#d98b45",
  database: "#5480c4",
  network: "#7a72c9",
  proxy: "#3f9c9a",
  cache: "#c9a33a",
};

const STEP_MS = 4800;

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type Props = {
  systems: System[];
  /** Unique per explorer on a page, so the animated tab pills don't jump between them. */
  id: string;
  /**
   * Unmount the WebGL canvas when it's far off-screen. Pages with several diagrams
   * need this, since browsers only allow a handful of live WebGL contexts.
   */
  unmountWhenFar?: boolean;
};

export function SystemExplorer({ systems, id, unmountWhenFar = false }: Props) {
  const { dark } = useTheme();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState(0);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const near = useInView(stage, { once: !unmountWhenFar, margin: "400px" });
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
              className={`relative shrink-0 rounded-full px-4 py-2 text-sm transition-colors ${
                i === tab ? "text-paper" : "text-ink-2 hover:text-ink"
              }`}
            >
              {i === tab && (
                <motion.span
                  layoutId={`${id}-tab`}
                  className="absolute inset-0 rounded-full bg-ink"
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
            <SceneBoundary fallback={<StaticFallback />}>
              <Suspense fallback={<StageLoading />}>
                {near && (
                  <SystemScene
                    system={system}
                    activeNodes={system.steps[step].nodes}
                    dark={dark}
                    animate={!reduce}
                    running={visible}
                  />
                )}
              </Suspense>
            </SceneBoundary>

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
                <span className="h-2 w-2 rounded-[3px]" style={{ background: legendColor[k] }} />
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
                      className="absolute bottom-0 left-0 h-0.5 bg-accent"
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

function StageLoading() {
  return (
    <div className="absolute inset-0 grid place-items-center">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-rule border-t-accent" />
    </div>
  );
}

function StaticFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center p-8 text-center text-sm text-muted">
      Your browser couldn't start WebGL, so the 3D diagram is hidden. The steps alongside describe the same flow.
    </div>
  );
}
