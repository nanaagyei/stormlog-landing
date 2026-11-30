"use client";

import Image from "next/image";
import { Tabs } from "radix-ui";
import { CommandLine } from "@/components/ui/code";
import { ExpandImage } from "@/components/ui/expandable-image";
import { DocLink, Section, SectionHeading } from "@/components/ui/section";
import { TUI_VIEWS } from "@/data/shots";
import { DOCS_BASE } from "@/data/navigation";

/** No autoplay: nothing moves unless the reader picks a tab. */
export function TuiShowcase() {
  return (
    <Section id="tui">
      <SectionHeading id="tui" title="Work through a run without leaving the terminal.">
        The terminal UI tracks memory live, loads saved artifacts and compares ranks. It works over
        SSH, on the machine where the job is running.
      </SectionHeading>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <CommandLine command={'pip install "stormlog[tui,torch]"'} />
        <DocLink href={`${DOCS_BASE}/tui.html`}>Terminal UI guide</DocLink>
      </div>

      <Tabs.Root defaultValue={TUI_VIEWS[0].value} className="mt-10 rounded-2xl border border-line bg-surface p-2">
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
      <p className="mt-4 text-sm text-ink-3">
        Captured while ResNet-18 trained on CIFAR-10 on an NVIDIA L4. The MLX tab is from an Apple
        M1 Pro.
      </p>
    </Section>
  );
}
