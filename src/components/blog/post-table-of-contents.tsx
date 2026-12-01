"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import type { BlogHeading } from "@/lib/blogs";
import { cn } from "@/lib/utils";

interface PostTableOfContentsProps {
  headings: BlogHeading[];
  collapsible?: boolean;
  className?: string;
}

export function PostTableOfContents({
  headings,
  collapsible = false,
  className,
}: PostTableOfContentsProps) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  const marker = useId();

  const headingIds = useMemo(() => headings.map((heading) => heading.id), [headings]);

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headingIds
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => Boolean(element));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleEntries[0]?.target.id) {
          setActiveId(visibleEntries[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0.2, 0.5, 1] }
    );

    for (const element of elements) observer.observe(element);
    return () => observer.disconnect();
  }, [headingIds, headings.length]);

  if (headings.length === 0) return null;

  const list = (
    <nav aria-label="Table of contents">
      <ol className="border-l border-line">
        {headings.map((heading) => (
          <li key={heading.id} className="relative">
            {activeId === heading.id ? (
              <motion.span
                layoutId={`toc${marker}`}
                aria-hidden="true"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
                className="absolute inset-y-0 -left-px w-0.5 rounded-full bg-brand"
              />
            ) : null}
            <Link
              href={`#${heading.id}`}
              aria-current={activeId === heading.id ? "location" : undefined}
              className={cn(
                "block py-1.5 pl-4 text-sm leading-snug text-ink-3 transition-colors duration-150 hover:text-ink aria-[current]:text-ink",
                heading.level === 3 && "pl-8"
              )}
            >
              {heading.text}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );

  if (!collapsible) {
    return (
      <div className={className}>
        <p className="mb-3 text-sm text-ink-2">On this page</p>
        {list}
      </div>
    );
  }

  return (
    <details className={cn("group rounded-xl border border-line bg-surface", className)}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-[15px] [&::-webkit-details-marker]:hidden">
        On this page
        <ChevronDown aria-hidden="true" className="size-4 text-ink-3 group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-4">{list}</div>
    </details>
  );
}
