/** Origin for absolute addresses, without a trailing slash. */
export const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.stormlog.dev").replace(/\/+$/, "");
