import { MemoryPlot } from "@/components/charts/memory-plot";
import { Compare } from "@/components/ui/compare";
import { Section, SectionHeading } from "@/components/ui/section";

const frame = "flex h-full sm:min-h-[470px] flex-col p-5 sm:p-7";

function Before() {
  return (
    <div className={`${frame} bg-surface`}>
      <p className="text-sm text-ink-2">Printing from the script</p>
      <pre className="mt-6 overflow-x-auto font-mono text-[14px] leading-8 text-ink-2">
        {`$ python train.py
epoch 1 loss 2.2542 val 2.2685
epoch 2 loss 2.3257 val 2.2728
epoch 3 loss 2.3053 val 2.3554
allocated 402.2 MiB`}
      </pre>
      <p className="mt-auto max-w-[34ch] pt-8 leading-relaxed text-ink-2 sm:max-w-[min(34ch,calc(50%-1.25rem))]">
        One number at the end. It does not say when memory grew, or what was running when it did.
      </p>
    </div>
  );
}

function After() {
  return (
    <div className={`${frame} bg-canvas`}>
      <p className="text-sm sm:text-right text-ink-2">Tracking with Stormlog</p>
      <div className="mt-12 flex-1" role="img" aria-label="Stormlog timeline: allocated memory is flat in training phases and climbs in each validation phase, from 0 to 402 MiB.">
        <MemoryPlot showDetached={false} className="h-full min-h-[240px]" />
      </div>
      <div className="mt-6 flex flex-col gap-2 sm:items-end sm:text-right">
        <p className="max-w-[40ch] leading-relaxed text-ink-2 sm:max-w-[min(40ch,calc(50%-1.25rem))]">
          Flat in training, about 17 MiB more on every validation step, and none of it released.
        </p>
      </div>
    </div>
  );
}

export function BeforeAfter() {
  return (
    <Section id="before-after" divided={false} className="pt-0 lg:pt-0">
      <SectionHeading id="before-after" title="One leak, seen two ways.">
        The leaking run from above. The script printed one total; Stormlog kept
        the timeline.
      </SectionHeading>
      <div className="mt-10">
        <Compare before={<Before />} after={<After />} beforeLabel="Print output" afterLabel="Stormlog timeline" />
      </div>
    </Section>
  );
}
