"use client";

import { useEffect } from "react";
import { CONSENT_KEY, allowsPreferences, clearPreferences } from "@/lib/consent";

async function load() {
  const consent = await import("vanilla-cookieconsent");
  const enforce = () => {
    if (!allowsPreferences()) clearPreferences();
  };
  enforce();
  // Later calls return at once: the library runs a single time per page load.
  await consent.run({
    // Local storage, so the choice is not sent with every request and the site sets no cookies.
    cookie: { name: CONSENT_KEY, useLocalStorage: true },
    categories: { necessary: { enabled: true, readOnly: true }, preferences: {} },
    guiOptions: {
      consentModal: { layout: "cloud inline", position: "bottom center", equalWeightButtons: true },
      preferencesModal: { layout: "box", equalWeightButtons: true },
    },
    onChange: enforce,
    language: {
      default: "en",
      translations: {
        en: {
          consentModal: {
            label: "Cookie consent",
            title: "Cookies and storage",
            description:
              'This site sets no cookies and has no trackers. May it keep two small preferences in your browser? <a href="/legal/cookies">Cookie Policy</a>',
            acceptAllBtn: "Accept",
            acceptNecessaryBtn: "Reject",
            showPreferencesBtn: "Settings",
          },
          preferencesModal: {
            title: "Cookie settings",
            acceptAllBtn: "Accept all",
            acceptNecessaryBtn: "Reject all",
            savePreferencesBtn: "Save",
            closeIconLabel: "Close",
            sections: [
              {
                title: "Necessary",
                description: "Remembers the choice you make here.",
                linkedCategory: "necessary",
              },
              {
                title: "Preferences",
                description:
                  "Remembers which release you last opened, and keeps the public contributor list until you close the tab.",
                linkedCategory: "preferences",
              },
              { description: 'Details are in the <a href="/legal/cookies">Cookie Policy</a>.' },
            ],
          },
        },
      },
    },
  });
  // Lenis would otherwise take the wheel from the settings list.
  document.getElementById("cc-main")?.setAttribute("data-lenis-prevent", "");
  return consent;
}

/** The banner, loaded after first paint. */
export function CookieConsent() {
  useEffect(() => {
    // If the download fails, nothing optional is stored.
    const start = () => void load().catch(() => {});
    if (!("requestIdleCallback" in window)) {
      const timer = setTimeout(start, 800);
      return () => clearTimeout(timer);
    }
    const idle = requestIdleCallback(start, { timeout: 2000 });
    return () => cancelIdleCallback(idle);
  }, []);
  return null;
}

export function CookieSettings({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => void load().then((consent) => consent.showPreferences(), () => {})}>
      Cookie settings
    </button>
  );
}
