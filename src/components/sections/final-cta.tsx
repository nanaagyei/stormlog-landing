import { button } from "@/components/ui/button";
import { CommandLine } from "@/components/ui/code";
import { Words } from "@/components/ui/section";
import { EXTERNAL_LINKS } from "@/data/navigation";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-clip">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[140%] bg-[radial-gradient(55%_60%_at_50%_100%,rgb(64_197_137/0.14),transparent_70%)]" />
      <div className="shell relative flex flex-col items-start gap-10 pt-32 pb-24 lg:pt-52 lg:pb-32">
        <h2 id="cta-title" data-rise className="text-[clamp(3rem,1rem+8.4vw,9rem)] leading-[0.96] font-medium tracking-[-0.055em]">
          <Words text="Profile your next run." mask />
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <span data-magnetic>
            <a href={EXTERNAL_LINKS.docs} target="_blank" rel="noopener noreferrer" className={button({ size: "lg" })}>
              Read the docs
            </a>
          </span>
          <CommandLine command="pip install stormlog" />
        </div>
      </div>
    </section>
  );
}
