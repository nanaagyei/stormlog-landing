import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BlogMarkdown } from "@/components/blog/blog-markdown";
import { PostTableOfContents } from "@/components/blog/post-table-of-contents";
import { ReadingProgress } from "@/components/blog/reading-progress";
import { formatPublished, getBlogPost, getBlogPostSlugs, getSeriesPosts, type BlogPostPreview } from "@/lib/blogs";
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
      title: post.title,
      description: post.description,
      url: `/blogs/${post.slug}`,
      images: [{ url: post.thumbnail, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [post.thumbnail],
    },
  };
}

function PostLink({ label, post }: { label: string; post: BlogPostPreview }) {
  return (
    <Link href={`/blogs/${post.slug}`} className="press -mx-4 block rounded-xl px-4 py-4 hover:bg-surface">
      <span className="text-sm text-ink-3">{label}</span>
      <span className="mt-1 block text-lg font-medium tracking-[-0.01em]">{post.title}</span>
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
      <div className="shell pt-10 pb-20 lg:pt-14 lg:pb-28">
        <Link
          href="/blogs"
          className="press -ml-2 inline-flex h-10 items-center gap-2 rounded-lg px-2 text-sm text-ink-2 hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Blog
        </Link>

        <header className="mt-6 max-w-[52rem]">
          <h1 className="text-[clamp(2.125rem,1.5rem+2.4vw,3.25rem)] leading-[1.08] font-medium tracking-[-0.035em]">
            {post.title}
          </h1>
          <p className="lede mt-5">{post.description}</p>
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

        <div className="mt-12 border-t border-line pt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-16 lg:pt-14">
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

        <nav aria-label="More articles" className="mt-16 grid gap-x-12 gap-y-2 border-t border-line pt-8 md:grid-cols-2">
          {post.previousPost ? <PostLink label="Previous" post={post.previousPost} /> : null}
          {post.nextPost ? <PostLink label="Next" post={post.nextPost} /> : null}
          {related.map((item) => (
            <PostLink key={item.slug} label="Related" post={item} />
          ))}
        </nav>
      </div>
    </>
  );
}
