import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Section shell. Dividers are the only ornament between sections. */
export function Section({
  id,
  className,
  divided = true,
  children,
}: {
  id?: string;
  className?: string;
  divided?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn(divided && "border-t border-line")}>
      <div className={cn("shell py-20 lg:py-28", className)}>{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  title,
  children,
  className,
}: {
  id?: string;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <h2 id={id ? `${id}-title` : undefined} className="heading-section">
        {title}
      </h2>
      {children ? <p className="lede mt-5">{children}</p> : null}
    </div>
  );
}

export function DocLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-link text-[15px]">
      {children}
    </a>
  );
}
