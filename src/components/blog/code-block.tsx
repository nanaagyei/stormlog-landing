"use client";

import { Check, Copy } from "lucide-react";
import type { ReactNode } from "react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

export function CodeBlock({ code, language, children }: { code: string; language?: string; children: ReactNode }) {
  const { status, copy, fallbackRef } = useCopyToClipboard<HTMLPreElement>();
  const name = language && language !== "plaintext" ? language : "code";

  return (
    <div data-fade data-spot className="my-7 overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex h-11 items-center justify-between border-b border-line pr-1.5 pl-5 text-[13px] text-ink-3">
        <span>{name}</span>
        <button
          type="button"
          onClick={() => copy(code)}
          aria-label={`Copy ${name} snippet`}
          className="press inline-flex h-8 items-center gap-2 rounded-md px-2.5 text-ink-2 hover:bg-elevated hover:text-ink"
        >
          {status === "copied" ? (
            <Check aria-hidden="true" className="size-3.5" />
          ) : (
            <Copy aria-hidden="true" className="size-3.5" />
          )}
          {status === "copied" ? "Copied" : "Copy"}
        </button>
      </div>
      {/* Must stay a <pre>: it carries `white-space: pre`. */}
      <pre ref={fallbackRef} tabIndex={0} aria-label={`${name} snippet`} className="overflow-x-auto">
        {children}
      </pre>
      {status === "failed" ? (
        <p role="alert" className="px-5 pb-3 text-[13px] text-warning">
          Clipboard is blocked. The text is selected, so copy it with your keyboard.
        </p>
      ) : null}
    </div>
  );
}
