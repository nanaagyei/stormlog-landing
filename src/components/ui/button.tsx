import { cva } from "class-variance-authority";

/** Classes only: every call site is a link or a plain button. */
export const button = cva(
  "press inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        primary: "bg-ink text-on-light hover:bg-white",
        secondary:
          "border border-line-strong bg-surface text-ink hover:border-ink-3 hover:bg-elevated",
        quiet: "text-ink-2 hover:bg-elevated hover:text-ink",
      },
      size: {
        md: "h-11 px-4 text-[15px]",
        sm: "h-9 px-3 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);
