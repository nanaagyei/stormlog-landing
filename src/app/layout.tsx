import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { geistMono, geistSans } from "@/lib/fonts";
import { EffectsLoader } from "@/components/motion/effects-loader";
import { MotionProvider } from "@/components/providers/motion-provider";
import { StormlogVersionProvider } from "@/components/providers/stormlog-version-provider";
import { getStormlogMeta } from "@/lib/stormlog-meta";
import "./globals.css";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://stormlog.dev";

const DESCRIPTION =
  "An open-source memory and performance profiling toolkit for ML training and inference. Track allocator behavior in PyTorch, TensorFlow, JAX and MLX, and measure, compare and diagnose OpenAI-compatible inference servers.";

const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Stormlog. Profile ML training and inference.",
  type: "image/png",
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Stormlog: memory and performance profiling for ML training and inference",
    template: "%s | Stormlog",
  },
  description: DESCRIPTION,
  keywords: [
    "ML profiling",
    "inference profiling",
    "LLM inference benchmark",
    "TTFT",
    "SLO goodput",
    "vLLM",
    "GPU memory profiler",
    "PyTorch memory",
    "JAX memory",
    "TensorFlow memory",
    "MLX",
    "CUDA out of memory",
    "terminal UI",
  ],
  authors: [
    { name: "Stormlog", url: "https://github.com/Silas-Asamoah/stormlog" },
  ],
  creator: "Stormlog",
  publisher: "Stormlog",
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large" as const,
    "max-snippet": -1,
    "max-video-preview": -1,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large" as const,
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: baseUrl,
    siteName: "Stormlog",
    title: "Profile ML training and inference with Stormlog",
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Profile ML training and inference with Stormlog",
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  icons: {
    icon: [
      { url: "/images/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/images/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/images/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  category: "technology",
  applicationName: "Stormlog",
  other: {
    "google-site-verification": process.env.GOOGLE_SITE_VERIFICATION || "",
  },
};

export const viewport: Viewport = {
  themeColor: "#090b0c",
  width: "device-width",
  initialScale: 1,
};

function JsonLd({ version }: { version: string }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Stormlog",
    url: baseUrl,
    description: DESCRIPTION,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Linux, macOS, Windows",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    author: {
      "@type": "Organization",
      name: "Stormlog",
      url: "https://github.com/Silas-Asamoah/stormlog",
    },
    image: `${baseUrl}/og.png`,
    screenshot: `${baseUrl}/images/tui-diagnostics-current.png`,
    featureList: [
      "Training memory timelines for PyTorch, TensorFlow, JAX and MLX",
      "OOM flight recorder",
      "OpenAI-compatible inference profiling",
      "SLO attainment and goodput",
      "Run comparison with gates",
      "Inference diagnosis with evidence",
      "Terminal UI, CLI and Python API",
      "Prometheus and OpenTelemetry export",
    ],
    softwareVersion: version,
    softwareRequirements:
      "Python 3.10 or newer",
    license: "https://opensource.org/license/mit",
    installUrl: "https://pypi.org/project/stormlog/",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { version } = await getStormlogMeta();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <JsonLd version={version} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          disableTransitionOnChange
        >
          <StormlogVersionProvider version={version}>
            <MotionProvider>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-on-light"
              >
                Skip to content
              </a>
              {children}
              <EffectsLoader />
            </MotionProvider>
          </StormlogVersionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
