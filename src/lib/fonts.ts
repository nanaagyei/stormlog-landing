import localFont from "next/font/local";

// Geist Sans and Geist Mono 1.x, SIL OFL 1.1 (src/app/fonts/Geist-OFL.txt),
// subset to Latin, punctuation, arrows and math. Other scripts use the fallback.
export const geistSans = localFont({
  src: "../app/fonts/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  display: "swap",
  weight: "100 900",
});

export const geistMono = localFont({
  src: "../app/fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  display: "swap",
  weight: "100 900",
  preload: false,
});
