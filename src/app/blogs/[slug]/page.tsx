import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BlogMarkdown } from "@/components/blog/blog-markdown";
import { PostTableOfContents } from "@/components/blog/post-table-of-contents";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { formatPublished, getBlogPost, getBlogPostSlugs, getSeriesPosts, type BlogPostPreview } from "@/lib/blogs";
import { OG_SIZE } from "@/lib/og-card";
import { notFound } from "next/navigation";

type BlogPostPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  return getBlogPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blogs/${post.slug}` },
    openGraph: {
      type: "article",
      siteName: "Stormlog",
      publishedTime: post.publishedAt,
      authors: [post.author],
      section: post.category,
      title: post.title,
      description: post.description,
      url: `/blogs/${post.slug}`,
      images: [{ url: `/blogs/${post.slug}/og.png`, ...OG_SIZE, type: "image/png", alt: `${post.title}. Stormlog blog.` }],
    },
  };
}

function PostLink({ label, post }: { label: string; post: BlogPostPreview }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      data-spot
      data-fade
      className="flex min-h-36 flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7"
    >
      <span className="text-sm text-ink-3">{label}</span>
      <span className="mt-6 block text-xl leading-snug font-medium tracking-[-0.025em]">{post.title}</span>
    </Link>
  );
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const neighbors = [post.previousPost, post.nextPost].filter((p) => p !== null);
  const related = post.relatedPosts.filter((p) => !neighbors.some((n) => n.slug === p.slug));

  return (
    <>
      <ReadingProgress />
      <div className="relative -mt-[76px] overflow-x-clip pt-[76px]">
      <div aria-hidden="true" className="hero-light absolute inset-x-0 top-0 h-[760px]" />
      <div className="shell relative pt-10 pb-20 lg:pt-14 lg:pb-28">
        <Link
          href="/blogs"
          className="press -ml-2 inline-flex h-10 items-center gap-2 rounded-lg px-2 text-sm text-ink-2 hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Blog
        </Link>

        <header className="mt-8 max-w-[64rem]">
          <h1 className="hero-in text-[clamp(2.25rem,1.4rem+3.4vw,4.5rem)] leading-[1.03] font-medium tracking-[-0.045em]">
            {post.title}
          </h1>
          <p className="lede hero-in mt-6 [animation-delay:80ms]">{post.description}</p>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-3">
            <time dateTime={post.publishedAt}>{formatPublished(post.publishedAt)}</time>
            <span>{post.readTimeLabel}</span>
            <span>{post.author}</span>
            {post.series ? (
              <span>
                Part {post.series.order} of {getSeriesPosts().length}
              </span>
            ) : null}
          </p>
        </header>

        {/* Phones start with the text: the capture is unreadable there and delays the first paint. */}
        <div data-lay className="mt-12 max-sm:hidden lg:mt-16">
          <div data-tilt="2">
            <div data-spot className="rounded-2xl border border-line-strong/60 bg-surface p-2 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.9)]">
              <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-[#1e1e1e] lg:aspect-[21/9]">
                <Image src={post.thumbnail} alt="" fill sizes="(min-width: 1296px) 1216px, 94vw" className="object-cover object-[0%_8%]" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-2 lg:mt-20 lg:grid lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-16 lg:pt-14">
          <div className="min-w-0">
            <PostTableOfContents headings={post.headings} collapsible className="mb-10 lg:hidden" />
            <article id="blog-article-content" className="max-w-[48rem]">
              <BlogMarkdown content={post.content} />
            </article>
          </div>
          <aside className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto">
            <PostTableOfContents headings={post.headings} />
          </aside>
        </div>

        <nav aria-label="More articles" className="mt-24 grid gap-5 md:grid-cols-2">
          {post.previousPost ? <PostLink label="Previous" post={post.previousPost} /> : null}
          {post.nextPost ? <PostLink label="Next" post={post.nextPost} /> : null}
          {related.map((item) => (
            <PostLink key={item.slug} label="Related" post={item} />
          ))}
        </nav>
      </div>
      </div>
    </>
  );
}
