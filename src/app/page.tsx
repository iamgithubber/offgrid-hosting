import { Hero } from "@/components/sections/Hero";
import { NextEvent } from "@/components/sections/NextEvent";
import { SignalTicker } from "@/components/sections/SignalTicker";
import { Sound } from "@/components/sections/Sound";
import { Manifesto } from "@/components/sections/Manifesto";
import { About } from "@/components/sections/About";
import { Artists } from "@/components/sections/Artists";
import { InstagramSection } from "@/components/sections/Instagram";
import { FinalCta } from "@/components/sections/FinalCta";
import { HeroLogoGuide } from "@/components/motion/HeroLogoGuide";
import { LivingSignal } from "@/components/motion/LivingSignal";
import { SectionReveals } from "@/components/motion/SectionReveals";

export default function HomePage() {
  return (
    <>
      <Hero />
      <SignalTicker />
      <NextEvent />
      <Sound />
      <Manifesto />
      <About />
      <Artists />
      <InstagramSection />
      <FinalCta />
      <HeroLogoGuide />
      <LivingSignal />
      <SectionReveals />
    </>
  );
}
