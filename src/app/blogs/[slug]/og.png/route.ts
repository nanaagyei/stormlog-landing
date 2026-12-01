import { notFound } from "next/navigation";
import { formatPublished, getBlogPost, getBlogPostSlugs } from "@/lib/blogs";
import { ogCard } from "@/lib/og-card";

// A route, not opengraph-image.tsx: that file cannot give each article its own alt text and stay prerendered.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogPostSlugs().map((slug) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = getBlogPost((await params).slug);
  if (!post) notFound();
  return ogCard({
    title: post.title,
    detail: `${formatPublished(post.publishedAt)}  ·  ${post.readTimeLabel}`,
    image: post.thumbnail,
  });
}
