import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { profile } from "../data";
import { useTheme } from "../lib/theme";
import { ease } from "./Motion";

export type Page = "home" | "designs";

const links = [
  { id: "systems", label: "Systems" },
  { id: "work", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "designs", label: "Designs" },
  { id: "freelance", label: "Freelance" },
  { id: "contact", label: "Contact" },
];

function hrefFor(id: string, page: Page) {
  if (id === "designs") return "/designs/";
  return page === "home" ? `#${id}` : `/#${id}`;
}

function useActiveSection(page: Page) {
  const [active, setActive] = useState<string | null>(page === "designs" ? "designs" : null);
  useEffect(() => {
    if (page !== "home") return;
    const els = links.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [page]);
  return active;
}

export function Header({ page = "home" }: { page?: Page }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { dark, toggle } = useTheme();
  const active = useActiveSection(page);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const ThemeIcon = dark ? Sun : Moon;

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,border-color] duration-300 ${
        scrolled || open ? "border-b border-rule bg-paper/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <a
          href={page === "home" ? "#top" : "/"}
          onClick={() => setOpen(false)}
          className="group flex items-center gap-2.5"
        >
          <span
            className="grid h-8 w-8 place-items-center rounded-lg text-sm font-bold text-white shadow-[0_6px_16px_-8px_var(--glow-a)] transition-transform group-hover:-rotate-6"
            style={{ background: "var(--grad)" }}
          >
            ir
          </span>
          <span className="font-semibold tracking-tight">{profile.name}</span>
        </a>

        <nav className="hidden items-center gap-1 text-sm lg:flex">
          {links.map((l) => (
            <a
              key={l.id}
              href={hrefFor(l.id, page)}
              aria-current={active === l.id ? "page" : undefined}
              className={`relative rounded-full px-3.5 py-1.5 transition-colors ${
                active === l.id ? "text-ink" : "text-ink-2 hover:text-ink"
              }`}
            >
              {active === l.id && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full border border-rule bg-paper-2"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <span className="relative">{l.label}</span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <a
            href={profile.resume}
            target="_blank"
            rel="noreferrer"
            className="hidden rounded-full px-4 py-1.5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_var(--glow-a)] transition-transform hover:-translate-y-0.5 sm:inline-block"
            style={{ background: "var(--grad)" }}
          >
            Résumé
          </a>
          <button
            onClick={toggle}
            className="grid h-9 w-9 place-items-center rounded-full text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={dark ? "sun" : "moon"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ThemeIcon size={17} />
              </motion.span>
            </AnimatePresence>
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="-mr-2 grid h-9 w-9 place-items-center rounded-full lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <motion.div
        style={{ scaleX: progress, background: "var(--grad)" }}
        className="absolute inset-x-0 bottom-[-1px] h-px origin-left"
      />

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className="overflow-hidden lg:hidden"
          >
            <div className="wrap flex flex-col pb-6">
              {[
                ...links.map((l) => ({ href: hrefFor(l.id, page), label: l.label })),
                { href: profile.resume, label: "Résumé" },
              ].map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i, duration: 0.3, ease }}
                  className="border-t border-rule py-3.5 font-serif text-2xl"
                >
                  {l.label}
                </motion.a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
