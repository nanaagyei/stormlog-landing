"use client";

import Link from "next/link";
import { useState, useSyncExternalStore, type ComponentType } from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { BarWord } from "@/components/art/bar-word";
import { CompactArt, ExportArt, SlowWindowArt } from "@/components/art/glyphs";
import { button } from "@/components/ui/button";
import { CommandLine } from "@/components/ui/code";
import { OPTIONAL_STORAGE, allowsPreferences } from "@/lib/consent";
import { EXTERNAL_LINKS } from "@/data/navigation";
import { PRODUCT_UPDATES, WHATS_NEW_CONTENT_VERSION, WHATS_NEW_RELEASED_AT, WHATS_NEW_VERSION } from "@/data/updates";
import { useStormlogVersion } from "@/components/providers/stormlog-version-provider";

const KEY = OPTIONAL_STORAGE.whatsNew;
const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return WHATS_NEW_VERSION;
  }
};

function MlxArt() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/logos/mlx.webp" alt="" width={472} height={160} className="h-14 w-auto" />
  );
}

const ART: Record<string, ComponentType> = {
  "infer-diagnostics": SlowWindowArt,
  "telemetry-export": ExportArt,
  "mlx-support": MlxArt,
  "compact-artifacts": CompactArt,
};
const FALLBACK = [SlowWindowArt, ExportArt, CompactArt];

const released = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
  new Date(WHATS_NEW_RELEASED_AT)
);

/** Opens only on request. A dot marks a release this browser has not seen. */
export function WhatsNew() {
  const version = useStormlogVersion();
  const [open, setOpen] = useState(false);
  const seen = useSyncExternalStore(
    () => () => {},
    read,
    () => WHATS_NEW_VERSION
  );

  const onOpenChange = (next: boolean) => {
    if (next && allowsPreferences()) {
      try {
        localStorage.setItem(KEY, WHATS_NEW_VERSION);
      } catch {
        // Storage can be unavailable; the dot simply stays.
      }
    }
    setOpen(next);
  };

  const unseen = seen !== WHATS_NEW_VERSION;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger className="press inline-flex h-10 items-center gap-2 rounded-lg px-2.5 font-mono text-[13px] text-ink-2 hover:bg-elevated hover:text-ink">
        v{version}
        {unseen ? <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" /> : null}
        <span className="sr-only">: what changed{unseen ? ", not read yet" : ""}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-[70] bg-black/70" />
        <Dialog.Content className="sheet scroll-thin fixed inset-x-3 top-[5vh] z-[71] mx-auto max-h-[90vh] max-w-4xl overflow-y-auto rounded-3xl border border-line-strong bg-canvas shadow-[0_60px_160px_-20px_rgb(0_0_0)] outline-none sm:inset-x-6">
          <div className="relative overflow-hidden px-6 pt-6 sm:px-10 sm:pt-8">
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_90%_at_75%_0%,rgb(64_197_137/0.2),transparent_70%)]" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="text-2xl font-medium tracking-[-0.03em] sm:text-3xl">
                  What changed in {WHATS_NEW_CONTENT_VERSION}
                </Dialog.Title>
                <p className="mt-1 text-ink-2">{released}</p>
              </div>
              <Dialog.Close
                aria-label="Close"
                className="press -mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-xl text-ink-2 hover:bg-elevated hover:text-ink"
              >
                <X aria-hidden="true" className="size-5" />
              </Dialog.Close>
            </div>
            <div className="relative flex flex-col gap-4 pt-4 pb-6 sm:flex-row sm:items-end sm:justify-between sm:pt-0">
              <CommandLine command="pip install --upgrade stormlog" />
              <BarWord text={WHATS_NEW_CONTENT_VERSION} className="order-first block h-[110px] w-full max-w-[400px] font-sans sm:order-none sm:-mt-12 sm:mr-12 sm:h-[150px]" />
            </div>
          </div>
          <Dialog.Description className="sr-only">Highlights of the latest published Stormlog release.</Dialog.Description>
          <ul className="grid gap-4 px-4 pt-2 sm:grid-cols-2 sm:px-8">
            {PRODUCT_UPDATES.map((update, i) => {
              // Generated releases bring new ids, so the art falls back by position.
              const Art = ART[update.id] ?? FALLBACK[i % FALLBACK.length];
              return (
                <li
                  key={update.id}
                  data-spot
                  style={{ animationDelay: `${120 + i * 70}ms` }}
                  className="sheet-item flex flex-col overflow-hidden rounded-2xl border border-line bg-surface p-6"
                >
                  <div className="grid h-[120px] place-items-center">
                    <Art />
                  </div>
                  <h3 className="mt-5 text-lg leading-snug font-medium tracking-[-0.025em]">{update.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{update.summary}</p>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-3 p-6 sm:px-10 sm:py-8">
            <Link href="/#whats-new" onClick={() => setOpen(false)} className={button({ variant: "secondary" })}>
              Earlier releases
            </Link>
            <a
              href={`${EXTERNAL_LINKS.releases}/tag/v${WHATS_NEW_CONTENT_VERSION}`}
              target="_blank"
              rel="noopener noreferrer"
              className={button({ variant: "quiet" })}
            >
              Full release notes
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
