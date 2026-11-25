import { Hero } from "@/components/home/Hero";
import { Mission, NextSteps, Platform, Series, Spotlight, WhatsNew } from "@/components/home/Sections";

export default function Home() {
  return (
    <>
      <Hero />
      <Mission />
      <Platform />
      <WhatsNew />
      <Series />
      <Spotlight />
      <NextSteps />
    </>
  );
}
