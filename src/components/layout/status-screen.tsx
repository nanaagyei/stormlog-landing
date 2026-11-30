import Link from "next/link";
import type { ReactNode } from "react";
import { StormlogMark } from "@/components/ui/stormlog-mark";

/** Shared chrome for the failure routes, which render outside the site header. */
export function StatusScreen({
  title,
  description,
  detail,
  actions,
}: {
  title: string;
  description: ReactNode;
  /** The requested path or error digest. */
  detail?: string;
  actions: ReactNode;
}) {
  return (
    <main id="main-content" className="shell flex min-h-dvh flex-col py-6">
      <Link href="/" className="inline-flex w-fit items-center gap-2.5 text-[17px] font-medium tracking-[-0.02em]">
        <StormlogMark className="size-[22px]" />
        Stormlog
      </Link>
      <div className="flex max-w-2xl flex-1 flex-col justify-center py-16">
        <h1 className="heading-section">{title}</h1>
        <p className="lede mt-5">{description}</p>
        {detail ? <code className="mt-5 block font-mono text-sm break-all text-ink-3">{detail}</code> : null}
        <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
      </div>
    </main>
  );
}
