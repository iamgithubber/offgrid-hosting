import { Hero } from "@/components/sections/Hero";
import { NextEvent } from "@/components/sections/NextEvent";
import { Sound } from "@/components/sections/Sound";
import { About } from "@/components/sections/About";
import { Artists } from "@/components/sections/Artists";
import { InstagramSection } from "@/components/sections/Instagram";
import { FinalCta } from "@/components/sections/FinalCta";
import { LivingSignal } from "@/components/motion/LivingSignal";
import { LogoJourney } from "@/components/motion/LogoJourney";
import { SectionReveals } from "@/components/motion/SectionReveals";

export default function HomePage() {
  return (
    <>
      <Hero />
      <NextEvent />
      <Sound />
      <About />
      <Artists />
      <InstagramSection />
      <FinalCta />
      <LivingSignal />
      <LogoJourney />
      <SectionReveals />
    </>
  );
}
