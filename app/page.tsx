import { Hero } from "@/components/home/Hero";
import { SolveShowcase } from "@/components/home/SolveShowcase";
import { CalculatorsShowcase } from "@/components/home/CalculatorsShowcase";
import { LearnShowcase } from "@/components/home/LearnShowcase";
import { CTASection } from "@/components/home/CTASection";

export default function Home() {
  return (
    <>
      <Hero />
      <SolveShowcase />
      <CalculatorsShowcase />
      <LearnShowcase />
      <CTASection />
    </>
  );
}
