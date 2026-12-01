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
      art="404"
      title="Nothing allocated here."
      description="No page lives at this address."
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
