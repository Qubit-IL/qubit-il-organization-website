import { JsonLd, organizationSchema } from "@/lib/structured-data";
import { Hero } from "@/components/home/Hero";
import { Mission, NextSteps, Platform, Series, Spotlight, WhatsNew } from "@/components/home/Sections";

export default function Home() {
  return (
    <>
      <JsonLd data={organizationSchema()} />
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
