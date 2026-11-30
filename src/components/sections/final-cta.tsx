import { button } from "@/components/ui/button";
import { CommandLine } from "@/components/ui/code";
import { EXTERNAL_LINKS } from "@/data/navigation";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="border-t border-line bg-surface">
      <div className="shell flex flex-col gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-24">
        <h2 id="cta-title" className="text-[clamp(2.25rem,1.5rem+3vw,3.75rem)] leading-[1.04] font-medium tracking-[-0.038em]">
          Profile your next run.
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <CommandLine command="pip install stormlog" className="bg-canvas" />
          <a
            href={EXTERNAL_LINKS.docs}
            target="_blank"
            rel="noopener noreferrer"
            className={button()}
          >
            Read the docs
          </a>
        </div>
      </div>
    </section>
  );
}
