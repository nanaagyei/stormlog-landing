import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Section shell. */
export function Section({
  id,
  className,
  divided = false,
  light = false,
  children,
}: {
  id?: string;
  className?: string;
  divided?: boolean;
  /** A soft wash that drifts against the scroll. */
  light?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={cn("relative", divided && "border-t border-line", light && "overflow-x-clip")}>
      {light ? <div aria-hidden="true" data-parallax="22" className="section-light" /> : null}
      <div className={cn("shell relative py-20 sm:py-24 lg:py-32", className)}>{children}</div>
    </section>
  );
}

/** Word spans for the scroll effects. Complete and readable without them. */
export function Words({ text, mask = false }: { text: string; mask?: boolean }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 ? " " : null}
      <span className={mask ? "word-mask" : undefined}>
        <span data-word className="inline-block">
          {word}
        </span>
      </span>
    </Fragment>
  ));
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
      <h2 id={id ? `${id}-title` : undefined} data-rise className="heading-section">
        <Words text={title} mask />
      </h2>
      {children ? (
        <p data-fade="0.15" className="lede mt-5">
          {children}
        </p>
      ) : null}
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
