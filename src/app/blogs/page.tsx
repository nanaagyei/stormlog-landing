import type { Metadata } from "next";
import Link from "next/link";
import { BLOG_SERIES } from "@/data/blogs";
import { formatPublished, getSeriesPosts, getStandalonePosts, type BlogPostPreview } from "@/lib/blogs";

const DESCRIPTION =
  "Guides and walkthroughs on profiling ML training memory and inference with Stormlog: setup, leak investigations, artifacts and distributed diagnostics.";

export const metadata: Metadata = {
  title: "Blog",
  description: DESCRIPTION,
  alternates: { canonical: "/blogs" },
  openGraph: {
    title: "Stormlog blog",
    description: DESCRIPTION,
    url: "/blogs",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Stormlog. Profile ML training and inference." }],
  },
};

function PostLink({ post }: { post: BlogPostPreview }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="press group -mx-4 block rounded-xl px-4 py-5 hover:bg-surface"
    >
      <h3 className="text-xl font-medium tracking-[-0.015em] text-ink sm:text-[1.375rem]">{post.title}</h3>
      <p className="mt-2 max-w-[68ch] leading-relaxed text-ink-2">{post.description}</p>
      <p className="mt-3 flex gap-5 text-sm text-ink-3">
        <time dateTime={post.publishedAt}>{formatPublished(post.publishedAt)}</time>
        <span>{post.readTimeLabel}</span>
      </p>
    </Link>
  );
}

export default function BlogsPage() {
  const seriesPosts = getSeriesPosts();
  const standalonePosts = getStandalonePosts();

  return (
    <div className="shell pt-16 pb-20 lg:pt-20 lg:pb-28">
      <h1 className="max-w-[18ch] text-[clamp(2.5rem,1.7rem+3.2vw,3.75rem)] leading-[1.04] font-medium tracking-[-0.038em]">
        Writing on memory and inference performance.
      </h1>

      {standalonePosts.length > 0 ? (
        <section aria-labelledby="latest" className="mt-16 grid gap-x-12 gap-y-4 lg:grid-cols-12">
          <h2 id="latest" className="pt-5 text-lg font-medium lg:col-span-4">
            Latest
          </h2>
          <div className="lg:col-span-8">
            {standalonePosts.map((post) => (
              <PostLink key={post.slug} post={post} />
            ))}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="series" className="mt-12 grid gap-x-12 gap-y-4 border-t border-line pt-8 lg:grid-cols-12">
        <div className="pt-5 lg:col-span-4">
          <h2 id="series" className="text-lg font-medium">
            {BLOG_SERIES.title}
          </h2>
          <p className="mt-2 max-w-[36ch] leading-relaxed text-ink-2">
            {seriesPosts.length} parts, best read in order. Each one also stands on its own.
          </p>
        </div>
        <ol className="lg:col-span-8">
          {seriesPosts.map((post) => (
            <li key={post.slug}>
              <PostLink post={post} />
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
