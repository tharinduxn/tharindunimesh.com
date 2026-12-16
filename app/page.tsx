import { Hero } from "@/components/hero";
import { Projects } from "@/components/projects";
import { About } from "@/components/about";
import { Experience } from "@/components/experience";
import { Moments } from "@/components/moments";
import { Expertise } from "@/components/expertise";
import { Process } from "@/components/process";
import { Contact } from "@/components/contact";
import { Header } from "@/components/header";
import { IntroLoader } from "@/components/intro-loader";
import { MotionEffects } from "@/components/motion-effects";
import { CreativeMotion } from "@/components/creative-motion";

export default function Home() {
  return (
    <>
      <IntroLoader />
      <Header home />
      <MotionEffects />
      <CreativeMotion />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <About />
        <Expertise />
        <Process />
        <Projects />
        <Experience />
        <Moments />
        <Contact />
      </main>
    </>
  );
}
