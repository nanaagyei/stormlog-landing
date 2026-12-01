"use client";

import Image from "next/image";
import { Tabs } from "radix-ui";
import { CommandLine } from "@/components/ui/code";
import { ExpandImage } from "@/components/ui/expandable-image";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { TUI_VIEWS } from "@/data/shots";
import { DOCS_BASE } from "@/data/navigation";

/** No autoplay: the view changes only when the reader picks a tab. */
export function TuiShowcase() {
  return (
    <Section id="tui" light>
      <SectionHeading id="tui" title="The whole run, in your terminal.">
        Live, over SSH, on the machine doing the work.
      </SectionHeading>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <CommandLine command={'pip install "stormlog[tui,torch]"'} />
        <DocLink href={`${DOCS_BASE}/tui.html`}>Terminal UI guide</DocLink>
      </div>

      <div data-lay className="mt-14">
      <div data-tilt="2.5">
      <Tabs.Root data-spot defaultValue={TUI_VIEWS[0].value} className="rounded-2xl border border-line-strong/60 bg-surface p-2 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]">
        <Tabs.List
          aria-label="Terminal UI views"
          className="scroll-thin flex gap-1 overflow-x-auto pb-2"
        >
          {TUI_VIEWS.map((view) => (
            <Tabs.Trigger
              key={view.value}
              value={view.value}
              className="press h-11 shrink-0 rounded-lg px-3.5 text-[15px] text-ink-2 hover:text-ink focus-visible:-outline-offset-2 data-[state=active]:bg-elevated data-[state=active]:text-ink"
            >
              {view.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {TUI_VIEWS.map((view) => (
          <Tabs.Content key={view.value} value={view.value} className="view-in">
            <div
              tabIndex={0}
              role="region"
              aria-label={`${view.label} screenshot`}
              className="@container aspect-[4/3] overflow-auto rounded-lg bg-[#1e1e1e] sm:aspect-[3452/2164] sm:overflow-hidden"
            >
              <Image
                src={view.shot.src}
                alt={view.shot.alt}
                width={view.shot.width}
                height={view.shot.height}
                sizes="(min-width: 1296px) 1216px, (min-width: 640px) 94vw, 720px"
                style={{ marginTop: `calc(${view.shot.chrome / view.shot.width} * -1 * var(--w))` }}
                className="h-auto w-[720px] max-w-none [--w:720px] sm:w-full sm:[--w:100cqw]"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-2 pt-2">
              <p className="py-2 text-[15px] text-ink-2">{view.caption}</p>
              <ExpandImage shot={view.shot} label={`${view.label} tab`} />
            </div>
          </Tabs.Content>
        ))}
      </Tabs.Root>
      </div>
      </div>
      <p className="mt-4 text-sm text-ink-3">
        ResNet-18 on CIFAR-10, NVIDIA L4. MLX tab: Apple M1 Pro.
      </p>
    </Section>
  );
}
