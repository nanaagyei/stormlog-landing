import { Section, SectionHeading } from "@/components/ui/section";
import { EXTERNAL_LINKS } from "@/data/navigation";
import { PREVIOUS_RELEASES } from "@/data/release-history";
import { PRODUCT_UPDATES, WHATS_NEW_CONTENT_VERSION, WHATS_NEW_RELEASED_AT } from "@/data/updates";
import { getStormlogMeta } from "@/lib/stormlog-meta";
import { formatPublished } from "@/lib/blogs";

/** Merged upstream, absent from the latest PyPI release. Reviewed by hand. */
const UNRELEASED = {
  title: "CUPTI profiler windows",
  summary:
    "stormlog infer profile --trace cupti records bounded CUDA activity with an experimental native collector. Build it from a source checkout.",
};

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
          <ul className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {PRODUCT_UPDATES.map((update) => (
              <li key={update.id}>
                <h3 className="text-lg font-medium tracking-[-0.01em]">{update.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-2">{update.summary}</p>
              </li>
            ))}
          </ul>

          <div className="mt-12 rounded-xl border border-line bg-surface p-5">
            <p className="text-sm text-warning">On the main branch, not yet published</p>
            <p className="mt-2 font-medium">{UNRELEASED.title}</p>
            <p className="mt-1 leading-relaxed text-ink-2">{UNRELEASED.summary}</p>
          </div>

          <div className="mt-10 border-t border-line">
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
