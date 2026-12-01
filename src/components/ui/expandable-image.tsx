"use client";

import Image from "next/image";
import { Dialog } from "radix-ui";
import { Maximize2, X } from "lucide-react";

export interface Shot {
  src: string;
  width: number;
  height: number;
  /** Height of the window title bar, cropped from inline views. */
  chrome: number;
  alt: string;
}

/** "Open full size" trigger plus the dialog that shows the uncropped capture. */
export function ExpandImage({ shot, label }: { shot: Shot; label: string }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger className="press inline-flex h-9 shrink-0 items-center gap-2 rounded-md px-2.5 text-sm text-ink-2 hover:bg-elevated hover:text-ink">
        <Maximize2 aria-hidden="true" className="size-3.5" />
        Full size
        <span className="sr-only">: {label}</span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay fixed inset-0 z-[70] bg-black/85" />
        <Dialog.Content
          aria-describedby={undefined}
          className="sheet fixed inset-0 z-[71] flex flex-col p-3 outline-none sm:p-6"
        >
          <div className="flex items-center justify-between gap-4 pb-3">
            <Dialog.Title className="text-sm text-ink-2">{label}</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="press grid size-10 place-items-center rounded-lg bg-elevated text-ink"
            >
              <X aria-hidden="true" className="size-4" />
            </Dialog.Close>
          </div>
          {/* Scrolls both ways on small screens so text stays readable. */}
          <div className="min-h-0 flex-1 overflow-auto" tabIndex={0} role="region" aria-label={label}>
            <Image
              src={shot.src}
              alt={shot.alt}
              width={shot.width}
              height={shot.height}
              sizes="(min-width: 1024px) 94vw, 1000px"
              className="mx-auto h-auto w-[1000px] max-w-none rounded-lg lg:max-h-full lg:w-auto lg:max-w-full"
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
