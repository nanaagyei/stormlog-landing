import { Footer } from "@/components/layout/footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BeforeAfter } from "@/components/sections/before-after";
import { Compatibility } from "@/components/sections/compatibility";
import { Diagnosis } from "@/components/sections/diagnosis";
import { FinalCta } from "@/components/sections/final-cta";
import { Hero } from "@/components/sections/hero";
import { Inference } from "@/components/sections/inference";
import { Integrations } from "@/components/sections/integrations";
import { OpenSource } from "@/components/sections/open-source";
import { Quickstart } from "@/components/sections/quickstart";
import { Releases } from "@/components/sections/releases";
import { RunComparison } from "@/components/sections/run-comparison";
import { Training } from "@/components/sections/training";
import { TuiShowcase } from "@/components/sections/tui-showcase";
import { Workflow } from "@/components/sections/workflow";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        <Hero />
        <Compatibility />
        <Training />
        <BeforeAfter />
        <Inference />
        <Diagnosis />
        <RunComparison />
        <TuiShowcase />
        <Workflow />
        <Quickstart />
        <Integrations />
        <Releases />
        <OpenSource />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
