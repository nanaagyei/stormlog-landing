"use client";

import Link from "next/link";
import { useEffect } from "react";
import { StatusScreen } from "@/components/layout/status-screen";
import { button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // The digest is the only handle a reader can quote back.
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      title="This page failed to render."
      description="Trying again often clears it. If it keeps failing, open an issue and include the reference below."
      detail={error.digest}
      actions={
        <>
          <button type="button" onClick={reset} className={button()}>
            Try again
          </button>
          <Link href="/" className={button({ variant: "secondary" })}>
            Go to the homepage
          </Link>
        </>
      }
    />
  );
}
