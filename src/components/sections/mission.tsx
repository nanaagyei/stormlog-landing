import { LogoCarousel } from "@/components/sections/logo-carousel";
import { Words } from "@/components/ui/section";

export function Mission() {
  return (
    <section aria-label="What Stormlog is for" className="overflow-clip py-24 lg:py-40">
      <div className="shell">
        <p data-words className="max-w-[19ch] text-[clamp(2.125rem,1rem+4.6vw,5rem)] leading-[1.06] font-medium tracking-[-0.042em]">
          <Words text="Stormlog measures what a model does to the hardware it runs on, and keeps the evidence." />
        </p>
      </div>
      <LogoCarousel />
    </section>
  );
}
