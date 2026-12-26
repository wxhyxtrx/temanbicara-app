import React from "react";
import HeroSection from "./hero-section";
import ServicesSection from "./services-section";
import StepsSection from "./steps-section";
import SupportSection from "./support-section";
import StartSection from "./start-section";

export default function Landing() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <SupportSection />
      <StepsSection />
      <StartSection />
    </>
  );
}
