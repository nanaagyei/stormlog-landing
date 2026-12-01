"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { button } from "@/components/ui/button";
import { StormlogMark } from "@/components/ui/stormlog-mark";
import { WhatsNew } from "@/components/layout/whats-new";
import { NAV_ITEMS, type NavItem } from "@/data/navigation";
import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/utils";

const SECTIONS = ["training", "inference", "tui"];

function NavLink({ item, current, className, onClick }: { item: NavItem; current: boolean; className?: string; onClick?: () => void }) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={current ? (item.href.startsWith("/#") ? "location" : "page") : undefined}
      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={className}
    >
      {item.label}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  // Articles show reading progress instead.
  const article = pathname.startsWith("/blogs/");
  const section = useActiveSection(SECTIONS);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  const isCurrent = (item: NavItem) =>
    item.href.startsWith("/#")
      ? pathname === "/" && item.href === `/#${section}`
      : !item.external && pathname.startsWith(item.href);

  return (
    <header className="pointer-events-none sticky top-0 z-50 pt-3 pb-2 before:absolute before:inset-x-0 before:top-0 before:h-24 before:bg-linear-to-b before:from-canvas before:from-35% before:to-transparent">

      <div className="mx-auto w-full max-w-[1256px] px-3 sm:px-5">
      <div className="pointer-events-auto relative flex h-14 items-center gap-4 overflow-hidden rounded-2xl border border-line-strong/60 bg-canvas/75 pr-2 pl-4 backdrop-blur-xl">
        {article ? null : <span data-progress aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-brand" />}
        <Link href="/" className="press -ml-2 flex h-10 items-center gap-2.5 rounded-lg px-2 text-[17px] font-medium tracking-[-0.02em]">
          <StormlogMark className="size-[22px]" />
          Stormlog
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex" onPointerLeave={() => setHovered(null)}>
            {NAV_ITEMS.map((item) => (
              <li key={item.label} className="relative" onPointerEnter={() => setHovered(item.label)}>
                {hovered === item.label ? (
                  <motion.span
                    layoutId="nav-hover"
                    aria-hidden="true"
                    transition={{ type: "spring", stiffness: 480, damping: 38 }}
                    className="absolute inset-0 rounded-lg bg-elevated"
                  />
                ) : null}
                <NavLink
                  item={item}
                  current={isCurrent(item)}
                  className="press relative flex h-10 items-center rounded-lg px-3 text-sm text-ink-2 hover:text-ink aria-[current]:text-ink"
                />
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <WhatsNew />
          <Link href="/#quickstart" className={cn(button({ variant: "secondary", size: "sm" }), "hidden sm:inline-flex")}>
            Quickstart
          </Link>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              aria-label="Open menu"
              className="press grid size-11 place-items-center rounded-lg text-ink hover:bg-elevated lg:hidden"
            >
              <Menu aria-hidden="true" className="size-5" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content
                aria-describedby={undefined}
                className="sheet fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-canvas outline-none lg:hidden"
              >
                <div className="shell flex h-[60px] shrink-0 items-center justify-between border-b border-line">
                  <Dialog.Title className="text-[17px] font-medium">Menu</Dialog.Title>
                  <Dialog.Close aria-label="Close menu" className="press -mr-1 grid size-11 place-items-center rounded-lg hover:bg-elevated">
                    <X aria-hidden="true" className="size-5" />
                  </Dialog.Close>
                </div>
                <nav aria-label="Mobile" className="shell py-6">
                  <ul>
                    {[...NAV_ITEMS, { label: "Quickstart", href: "/#quickstart" }, { label: "Releases", href: "/#whats-new" }].map((item) => (
                      <li key={item.label}>
                        <NavLink
                          item={item}
                          current={isCurrent(item)}
                          onClick={() => setOpen(false)}
                          className="flex min-h-14 items-center text-2xl font-medium tracking-[-0.02em] text-ink-2 aria-[current]:text-ink"
                        />
                      </li>
                    ))}
                  </ul>
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
      </div>
    </header>
  );
}
