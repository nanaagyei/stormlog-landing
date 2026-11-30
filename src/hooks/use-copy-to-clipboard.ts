"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type CopyStatus = "idle" | "copied" | "failed";

/**
 * When the clipboard is unavailable (denied permission, insecure context) the
 * text in `fallbackRef` is selected so it can be copied by hand.
 */
export function useCopyToClipboard<T extends HTMLElement>(resetDelay = 2000) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const fallbackRef = useRef<T>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string) => {
      clearTimeout(timer.current);
      try {
        await navigator.clipboard.writeText(text);
        setStatus("copied");
        timer.current = setTimeout(() => setStatus("idle"), resetDelay);
      } catch {
        setStatus("failed");
        const selection = window.getSelection();
        if (fallbackRef.current && selection) {
          selection.selectAllChildren(fallbackRef.current);
        }
      }
    },
    [resetDelay]
  );

  return { status, copy, fallbackRef };
}
