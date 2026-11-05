import type { ReactNode } from "react";
import { Reveal } from "./Motion";

type Props = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Section({ id, eyebrow, title, intro, children, className = "" }: Props) {
  return (
    <section id={id} className={`border-t border-rule ${className}`}>
      <div className="wrap py-[clamp(4rem,9vw,7rem)]">
        <Reveal className="mb-10 max-w-2xl md:mb-14">
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-4 font-serif text-[clamp(2rem,4.4vw,3.1rem)] leading-[1.08] tracking-tight">{title}</h2>
          {intro && <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-2">{intro}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
