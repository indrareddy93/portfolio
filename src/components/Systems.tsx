import { ArrowRight } from "lucide-react";
import { systems } from "../systems";
import { Reveal } from "./Motion";
import { Section } from "./Section";
import { SystemExplorer } from "./SystemExplorer";

export function Systems() {
  return (
    <Section
      id="systems"
      eyebrow="Systems"
      title="Some of the systems I've designed"
      intro="These are simplified versions of real architectures from my work. Each one plays through on its own; pick a step to follow it yourself, or move your cursor over the diagram to tilt it."
    >
      <Reveal>
        <SystemExplorer systems={systems} id="home" />
      </Reveal>
      <Reveal className="mt-10">
        <a href="/designs/" className="group inline-flex items-center gap-2 text-sm font-medium">
          <span className="link">More designs from my System Design, Built for Real series</span>
          <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </a>
      </Reveal>
    </Section>
  );
}
