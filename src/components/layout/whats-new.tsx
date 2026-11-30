"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { button } from "@/components/ui/button";
import { EXTERNAL_LINKS } from "@/data/navigation";
import { PRODUCT_UPDATES, WHATS_NEW_CONTENT_VERSION, WHATS_NEW_VERSION } from "@/data/updates";
import { useStormlogVersion } from "@/components/providers/stormlog-version-provider";

const KEY = "stormlog:whats-new";
const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return WHATS_NEW_VERSION;
  }
};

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
    if (next) {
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
        <Dialog.Content className="sheet fixed inset-x-4 top-[8vh] z-[71] mx-auto max-h-[84vh] max-w-xl overflow-y-auto rounded-2xl border border-line-strong bg-surface p-6 outline-none sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-2xl font-medium tracking-[-0.02em]">
              What changed in {WHATS_NEW_CONTENT_VERSION}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="press -mt-1 -mr-2 grid size-10 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-elevated hover:text-ink"
            >
              <X aria-hidden="true" className="size-4" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Highlights of the latest published Stormlog release.
          </Dialog.Description>
          <ul className="mt-6 space-y-5">
            {PRODUCT_UPDATES.map((update) => (
              <li key={update.id}>
                <h3 className="font-medium">{update.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-2">{update.summary}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/#whats-new" onClick={() => setOpen(false)} className={button({ variant: "secondary", size: "sm" })}>
              Earlier releases
            </Link>
            <a
              href={`${EXTERNAL_LINKS.releases}/tag/v${WHATS_NEW_CONTENT_VERSION}`}
              target="_blank"
              rel="noopener noreferrer"
              className={button({ variant: "quiet", size: "sm" })}
            >
              Full release notes
            </a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
