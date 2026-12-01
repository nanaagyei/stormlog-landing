import { notFound } from "next/navigation";
import { LEGAL_PAGES } from "@/data/legal";
import { ogCard } from "@/lib/og-card";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LEGAL_PAGES.map(({ slug }) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = LEGAL_PAGES.find((item) => item.slug === slug);
  if (!page) notFound();
  return ogCard({ title: page.title, detail: page.description, image: "/images/tui-overview-current.png" });
}
