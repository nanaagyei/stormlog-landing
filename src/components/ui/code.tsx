"use client";

import { Fragment } from "react";
import { Check, Copy } from "lucide-react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { cn } from "@/lib/utils";

/** Comments recede, strings and flags separate. Enough for short snippets. */
const TOKEN = /(#.*$)|("[^"\n]*"|'[^'\n]*')|((?<=\s)--?[a-z][\w-]*)/gm;

function highlight(code: string) {
  const parts = code.split(TOKEN).filter((part) => part !== undefined && part !== "");
  return parts.map((part, i) => {
    const tone = part.startsWith("#")
      ? "text-ink-3"
      : /^["']/.test(part)
        ? "text-[#9fd8bb]"
        : /^--?[a-z]/.test(part)
          ? "text-ink-2"
          : null;
    return tone ? (
      <span key={i} className={tone}>
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    );
  });
}

function CopyAction({
  status,
  onCopy,
  label,
  className,
}: {
  status: "idle" | "copied" | "failed";
  onCopy: () => void;
  label: string;
  className?: string;
}) {
  return (
    <>
      <button
        type="button"
        onClick={onCopy}
        aria-label={label}
        className={cn(
          "press grid size-9 shrink-0 place-items-center rounded-md text-ink-3 hover:bg-elevated hover:text-ink",
          className
        )}
      >
        {status === "copied" ? (
          <Check aria-hidden="true" className="size-4 text-ink" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
      </button>
      <span role="status" className="sr-only">
        {status === "copied" ? "Copied" : ""}
      </span>
    </>
  );
}

function CopyFailed({ show }: { show: boolean }) {
  return (
    <span role="alert" className={show ? "block px-4 pb-3 text-[13px] text-warning" : "sr-only"}>
      {show ? "Clipboard is blocked. The text is selected, so copy it with your keyboard." : ""}
    </span>
  );
}

export function CodeBlock({
  code,
  label,
  className,
}: {
  code: string;
  label?: string;
  className?: string;
}) {
  const { status, copy, fallbackRef } = useCopyToClipboard<HTMLElement>();
  return (
    <div className={cn("relative min-w-0 rounded-xl border border-line bg-surface", className)}>
      {label ? (
        <div className="flex h-11 items-center border-b border-line pl-4 text-[13px] text-ink-3">
          {label}
        </div>
      ) : null}
      <CopyAction
        status={status}
        onCopy={() => copy(code)}
        label={label ? `Copy ${label}` : "Copy code"}
        className="absolute top-1 right-1 bg-surface"
      />
      <pre
        tabIndex={0}
        aria-label={label ?? "Code"}
        className="overflow-x-auto py-4 pr-14 pl-4 font-mono text-[13px] leading-[1.75]"
      >
        <code ref={fallbackRef}>{highlight(code)}</code>
      </pre>
      <CopyFailed show={status === "failed"} />
    </div>
  );
}

export function CommandLine({ command, className }: { command: string; className?: string }) {
  const { status, copy, fallbackRef } = useCopyToClipboard<HTMLElement>();
  return (
    <div className={cn("inline-block max-w-full rounded-lg border border-line bg-surface", className)}>
      <div className="flex h-[42px] items-center justify-between gap-2 pr-1 pl-4">
        <code ref={fallbackRef} className="truncate font-mono text-sm">
          {command}
        </code>
        <CopyAction status={status} onCopy={() => copy(command)} label={`Copy ${command}`} />
      </div>
      <CopyFailed show={status === "failed"} />
    </div>
  );
}
