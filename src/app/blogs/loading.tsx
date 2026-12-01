export default function Loading() {
  return (
    <div className="shell pt-16 pb-20 lg:pt-20" role="status" aria-busy="true">
      <span className="sr-only">Loading articles</span>
      <div className="h-14 max-w-xl rounded-lg bg-surface" />
      <div className="mt-16 space-y-10 lg:ml-[34%]">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-3">
            <div className="h-6 max-w-lg rounded bg-surface" />
            <div className="h-4 max-w-2xl rounded bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
