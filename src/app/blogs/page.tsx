import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BarWord } from "@/components/art/bar-word";
import { SectionHeading } from "@/components/ui/section";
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

function Meta({ post }: { post: BlogPostPreview }) {
  return (
    <p className="mt-4 flex gap-5 text-sm text-ink-3">
      <time dateTime={post.publishedAt}>{formatPublished(post.publishedAt)}</time>
      <span>{post.readTimeLabel}</span>
    </p>
  );
}

function Cover({ post, sizes, className }: { post: BlogPostPreview; sizes: string; className: string }) {
  return (
    <div className={`relative overflow-hidden bg-[#1e1e1e] ${className}`}>
      <Image
        src={post.thumbnail}
        alt=""
        fill
        sizes={sizes}
        className="object-cover object-[0%_12%] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
    </div>
  );
}

const CARD = "group flex h-full min-w-0 overflow-hidden rounded-2xl border border-line bg-surface";

export default function BlogsPage() {
  const seriesPosts = getSeriesPosts();
  const standalonePosts = getStandalonePosts();

  return (
    <>
      <div className="relative -mt-[76px] overflow-clip pt-[76px]">
        <div aria-hidden="true" className="hero-light absolute inset-0" />
        <div className="shell relative grid items-end gap-6 pt-14 pb-14 lg:grid-cols-2 lg:pt-24 lg:pb-20">
          <BarWord text="Blog" className="hero-in block h-[clamp(120px,22vw,300px)] w-[min(100%,620px)] font-sans lg:order-2 lg:justify-self-end" />
          <h1 className="hero-in max-w-[20ch] text-[clamp(2.25rem,1.4rem+3.2vw,4rem)] leading-[1.04] font-medium tracking-[-0.042em] [animation-delay:80ms]">
            Writing on memory and inference performance.
          </h1>
        </div>
      </div>

      <div className="shell pb-24 lg:pb-36">
        {standalonePosts.length > 0 ? (
          <section aria-labelledby="latest">
            <h2 id="latest" className="sr-only">
              Latest
            </h2>
            <div className="grid gap-5">
              {standalonePosts.map((post) => (
                <div key={post.slug} data-lay>
                  <div data-tilt="2">
                    <Link href={`/blogs/${post.slug}`} data-spot className={`${CARD} flex-col lg:grid lg:grid-cols-12`}>
                      <Cover post={post} sizes="(min-width: 1024px) 760px, 94vw" className="order-2 aspect-[16/9] max-sm:hidden lg:col-span-7 lg:aspect-auto lg:min-h-[420px]" />
                      <div className="flex flex-col justify-end p-6 sm:p-8 lg:col-span-5 lg:p-10">
                        <h3 className="text-[clamp(1.5rem,1.1rem+1.5vw,2.375rem)] leading-[1.12] font-medium tracking-[-0.035em]">{post.title}</h3>
                        <p className="mt-4 leading-relaxed text-ink-2">{post.description}</p>
                        <Meta post={post} />
                      </div>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section aria-labelledby="series-title" className="mt-24 lg:mt-36">
          <SectionHeading id="series" title={BLOG_SERIES.title}>
            {seriesPosts.length} parts. Read in order, or start anywhere.
          </SectionHeading>
          <ol className="mt-14 grid gap-5 lg:grid-cols-6">
            {seriesPosts.map((post, i) => (
              <li key={post.slug} data-fade={(i % 3) * 0.08} className={i < 2 ? "min-w-0 lg:col-span-3" : "min-w-0 lg:col-span-2"}>
                <Link href={`/blogs/${post.slug}`} data-spot className={`${CARD} flex-col`}>
                  <Cover post={post} sizes="(min-width: 1024px) 600px, 94vw" className="aspect-[16/8]" />
                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <span aria-hidden="true" className="text-5xl leading-none font-medium tracking-[-0.06em] text-brand">
                      {i + 1}
                    </span>
                    <h3 className="mt-5 text-xl leading-snug font-medium tracking-[-0.025em]">{post.title}</h3>
                    <div className="mt-auto">
                      <Meta post={post} />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
