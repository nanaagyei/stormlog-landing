"use client";

import Image from "next/image";
import { button } from "@/components/ui/button";
import { Section, SectionHeading } from "@/components/ui/section";
import { useContributors } from "@/hooks/use-contributors";
import { MAINTAINERS } from "@/data/people";
import { EXTERNAL_LINKS } from "@/data/navigation";

function Contributors() {
  const { contributors, status, retry } = useContributors();

  return (
    <div aria-live="polite" aria-busy={status === "loading"} className="min-h-[96px]">
      {status === "loading" ? (
        <div className="flex gap-2">
          <span className="sr-only">Loading contributors</span>
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i} className="size-11 rounded-full bg-elevated" />
          ))}
        </div>
      ) : status === "error" ? (
        <div>
          <p className="text-ink-2">GitHub did not return the contributor list.</p>
          <p className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={retry} className={button({ variant: "secondary", size: "sm" })}>
              Try again
            </button>
            <a href={`${EXTERNAL_LINKS.github}/graphs/contributors`} className="text-link text-[15px]">
              See it on GitHub
            </a>
          </p>
        </div>
      ) : contributors.length === 0 ? (
        <p className="text-ink-2">No contributors listed yet besides the maintainers.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {contributors.map((person) => (
            <li key={person.github}>
              <a
                href={`https://github.com/${person.github}`}
                target="_blank"
                rel="noopener noreferrer"
                className="press block size-11 overflow-hidden rounded-full bg-elevated"
              >
                <Image src={person.avatar} alt={person.github} width={44} height={44} className="size-11" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function OpenSource() {
  return (
    <Section id="open-source">
      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHeading id="open-source" title="Built in the open.">
            Stormlog is MIT licensed. Bugs, design discussions and release work all happen on
            GitHub.
          </SectionHeading>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={EXTERNAL_LINKS.github} target="_blank" rel="noopener noreferrer" className={button({ variant: "secondary" })}>
              View the source
            </a>
            <a href={EXTERNAL_LINKS.contributing} target="_blank" rel="noopener noreferrer" className={button({ variant: "secondary" })}>
              Contribute
            </a>
          </div>
          <p className="mt-6 text-ink-2">
            Have a question or a workload we should profile?{" "}
            <a href={EXTERNAL_LINKS.discussions} target="_blank" rel="noopener noreferrer" className="text-link">
              Start a discussion
            </a>
            .
          </p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <h3 className="text-ink-3">Maintainers</h3>
          <ul className="mt-4 space-y-1">
            {MAINTAINERS.map((person) => (
              <li key={person.github}>
                <a
                  href={`https://github.com/${person.github}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press -mx-3 flex items-center gap-4 rounded-xl px-3 py-2 hover:bg-surface"
                >
                  <Image src={person.avatar} alt="" width={44} height={44} className="size-11 rounded-full bg-elevated" />
                  <span>
                    <span className="block">{person.name}</span>
                    <span className="block text-sm text-ink-3">{person.github}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <h3 className="mt-8 mb-4 text-ink-3">Contributors</h3>
          <Contributors />
        </div>
      </div>
    </Section>
  );
}
