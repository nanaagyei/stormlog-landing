import { Section, SectionHeading } from "@/components/ui/section";
import { EXTERNAL_LINKS } from "@/data/navigation";
import { PREVIOUS_RELEASES } from "@/data/release-history";
import { PRODUCT_UPDATES, WHATS_NEW_CONTENT_VERSION, WHATS_NEW_RELEASED_AT } from "@/data/updates";
import { getStormlogMeta } from "@/lib/stormlog-meta";
import { formatPublished } from "@/lib/blogs";

/** Merged upstream, absent from the latest PyPI release. Reviewed by hand. */
const UNRELEASED = "an experimental CUPTI collector, stormlog infer profile --trace cupti.";

export async function Releases() {
  const { version } = await getStormlogMeta();
  const notesFor = (v: string) => `${EXTERNAL_LINKS.releases}/tag/v${v}`;
  const history = [...PREVIOUS_RELEASES].reverse();

  return (
    <Section id="whats-new">
      <SectionHeading id="whats-new" title={`What changed in ${WHATS_NEW_CONTENT_VERSION}.`} />
      {version !== WHATS_NEW_CONTENT_VERSION ? (
        <p className="mt-4 text-ink-2">
          PyPI now has {version}.{" "}
          <a href={notesFor(version)} target="_blank" rel="noopener noreferrer" className="text-link">
            Read its release notes
          </a>
          .
        </p>
      ) : null}

      <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="text-[15px] text-ink-2 lg:col-span-3">
          <p className="font-mono text-ink">v{WHATS_NEW_CONTENT_VERSION}</p>
          <p className="mt-1">
            <time dateTime={WHATS_NEW_RELEASED_AT}>{formatPublished(WHATS_NEW_RELEASED_AT)}</time>
          </p>
          <p className="mt-4">
            <a href={notesFor(WHATS_NEW_CONTENT_VERSION)} target="_blank" rel="noopener noreferrer" className="text-link">
              Full release notes
            </a>
          </p>
        </div>
        <div className="lg:col-span-9">
          <ul>
            {PRODUCT_UPDATES.map((update) => (
              <li key={update.id} data-fade className="border-b border-line py-5 first:pt-0">
                <h3 className="text-[clamp(1.375rem,1rem+1.5vw,2.25rem)] leading-tight font-medium tracking-[-0.035em]">{update.title}</h3>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[15px] text-ink-2">
            <span className="text-warning">On main, not yet published:</span> {UNRELEASED}
          </p>

          <div className="mt-10 border-t border-line">
            <details className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-baseline gap-x-6 py-4 [&::-webkit-details-marker]:hidden">
                <span className="w-16 font-mono text-[15px]">v{WHATS_NEW_CONTENT_VERSION}</span>
                <span className="text-[15px] text-ink-3">in detail</span>
                <span aria-hidden="true" className="ml-auto text-sm text-ink-2 group-open:hidden">
                  Show
                </span>
                <span aria-hidden="true" className="ml-auto hidden text-sm text-ink-2 group-open:inline">
                  Hide
                </span>
              </summary>
              <ul className="max-w-[68ch] space-y-3 pb-6 sm:pl-[5.5rem]">
                {PRODUCT_UPDATES.map((update) => (
                  <li key={update.id} className="leading-relaxed text-ink-2">
                    <span className="text-ink">{update.title}. </span>
                    {update.summary}
                  </li>
                ))}
              </ul>
            </details>
            {history.map((release) => (
              <details key={release.version} className="group border-b border-line">
                <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-6 gap-y-1 py-4 hover:text-ink [&::-webkit-details-marker]:hidden">
                  <span className="w-16 font-mono text-[15px]">v{release.version}</span>
                  <span className="text-[15px] text-ink-3">
                    <time dateTime={release.releasedAt}>{formatPublished(release.releasedAt)}</time>
                  </span>
                  <span aria-hidden="true" className="ml-auto text-sm text-ink-2 group-open:hidden">
                    Show
                  </span>
                  <span aria-hidden="true" className="ml-auto hidden text-sm text-ink-2 group-open:inline">
                    Hide
                  </span>
                </summary>
                <div className="max-w-[68ch] pb-6 sm:pl-[5.5rem]">
                  <p className="leading-relaxed text-ink-2">{release.summary}</p>
                  <ul className="mt-4 space-y-2">
                    {release.features.map((feature) => (
                      <li key={feature.title}>
                        <span className="text-ink">{feature.title}. </span>
                        <span className="text-ink-2">{feature.summary}</span>
                      </li>
                    ))}
                  </ul>
                  <a href={release.releaseUrl} target="_blank" rel="noopener noreferrer" className="text-link mt-4 inline-block text-[15px]">
                    Release notes
                  </a>
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
