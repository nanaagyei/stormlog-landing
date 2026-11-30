"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { StatusScreen } from "@/components/layout/status-screen";
import { button } from "@/components/ui/button";

export default function NotFound() {
  // Prerendered at build time, where the real URL is unknown.
  const path = useSyncExternalStore(
    () => () => {},
    () => window.location.pathname,
    () => ""
  );

  return (
    <StatusScreen
      title="There is no page at this address."
      description="It may have been renamed, or the link that brought you here is out of date."
      detail={path}
      actions={
        <>
          <Link href="/" className={button()}>
            Go to the homepage
          </Link>
          <Link href="/blogs" className={button({ variant: "secondary" })}>
            Browse the blog
          </Link>
        </>
      }
    />
  );
}
