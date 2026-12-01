export const CONSENT_KEY = "stormlog:consent";

/** Values a visitor may refuse. Keep in step with legal/cookies.md. */
export const OPTIONAL_STORAGE = { whatsNew: "stormlog:whats-new", contributors: "stormlog:contributors:v1" };

/** Read directly, so callers do not wait for the consent dialog to load. */
export function allowsPreferences(): boolean {
  try {
    const consent = JSON.parse(localStorage.getItem(CONSENT_KEY) ?? "null");
    return Boolean(consent?.categories?.includes("preferences")) && consent.expirationTime > Date.now();
  } catch {
    return false;
  }
}

export function clearPreferences() {
  try {
    localStorage.removeItem(OPTIONAL_STORAGE.whatsNew);
    sessionStorage.removeItem(OPTIONAL_STORAGE.contributors);
  } catch {
    // Storage is blocked, so there is nothing to clear.
  }
}
