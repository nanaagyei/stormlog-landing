import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogMarkdown } from "@/components/blog/blog-markdown";
import { PostTableOfContents } from "@/components/blog/post-table-of-contents";
import { LEGAL_PAGES, LEGAL_UPDATED } from "@/data/legal";
import { extractHeadings, formatPublished } from "@/lib/blogs";
import { OG_SIZE } from "@/lib/og-card";

type LegalPageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LEGAL_PAGES.map(({ slug }) => ({ slug }));
}

const find = (slug: string) => LEGAL_PAGES.find((page) => page.slug === slug);

export async function generateMetadata({ params }: LegalPageProps): Promise<Metadata> {
  const page = find((await params).slug);
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/legal/${page.slug}` },
    openGraph: {
      type: "website",
      siteName: "Stormlog",
      title: page.title,
      description: page.description,
      url: `/legal/${page.slug}`,
      images: [{ url: `/legal/${page.slug}/og.png`, ...OG_SIZE, type: "image/png", alt: `${page.title}. Stormlog.` }],
    },
  };
}

export default async function LegalPage({ params }: LegalPageProps) {
  const page = find((await params).slug);
  if (!page) notFound();

  const content = fs.readFileSync(path.join(process.cwd(), "legal", `${page.slug}.md`), "utf8");
  const headings = extractHeadings(content).filter((heading) => heading.level === 2);

  return (
    <div className="relative -mt-[76px] overflow-x-clip pt-[76px]">
      <div aria-hidden="true" className="hero-light absolute inset-x-0 top-0 h-[760px]" />
      <div className="shell relative pt-14 pb-20 lg:pt-24 lg:pb-28">
        <header className="max-w-[64rem]">
          <h1 className="hero-in text-[clamp(2.25rem,1.4rem+3.4vw,4.5rem)] leading-[1.03] font-medium tracking-[-0.045em]">
            {page.title}
          </h1>
          <p className="lede hero-in mt-6 [animation-delay:80ms]">{page.description}</p>
          <p className="mt-6 text-sm text-ink-3">
            Last updated <time dateTime={LEGAL_UPDATED}>{formatPublished(LEGAL_UPDATED)}</time>
          </p>
        </header>

        <div className="mt-14 lg:mt-20 lg:grid lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-16">
          <div className="min-w-0">
            <PostTableOfContents headings={headings} collapsible className="mb-10 lg:hidden" />
            <article className="max-w-[48rem] [&_td_code]:whitespace-nowrap">
              <BlogMarkdown content={content} />
            </article>
          </div>
          <aside className="hidden lg:sticky lg:top-24 lg:block lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto">
            <PostTableOfContents headings={headings} />
          </aside>
        </div>

        <nav aria-label="Other policies" className="mt-24 grid gap-5 md:grid-cols-2">
          {LEGAL_PAGES.filter(({ slug }) => slug !== page.slug).map(({ slug, title, description }) => (
            <Link
              key={slug}
              href={`/legal/${slug}`}
              data-spot
              data-fade
              className="flex min-h-36 flex-col justify-between rounded-2xl border border-line bg-surface p-6 sm:p-7"
            >
              <span className="text-xl leading-snug font-medium tracking-[-0.025em]">{title}</span>
              <span className="mt-6 text-sm text-ink-2">{description}</span>
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
