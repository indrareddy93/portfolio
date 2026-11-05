import { MotionConfig } from "motion/react";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";
import { Freelance } from "./components/Freelance";
import { Header } from "./components/Header";
import { Intro } from "./components/Intro";
import { Projects } from "./components/Projects";
import { Skills } from "./components/Skills";
import { Systems } from "./components/Systems";
import { Work } from "./components/Work";
import { Writing } from "./components/Writing";
import { ThemeProvider } from "./lib/theme";

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <Header />
        <main>
          <Intro />
          <Systems />
          <Work />
          <Projects />
          <Writing />
          <Freelance />
          <Skills />
          <Contact />
        </main>
        <Footer />
      </MotionConfig>
    </ThemeProvider>
  );
}
