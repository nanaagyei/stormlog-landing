export default function Loading() {
  return (
    <div className="shell pt-12 pb-20" role="status" aria-busy="true">
      <span className="sr-only">Loading article</span>
      <div className="h-5 w-16 rounded bg-surface" />
      <div className="mt-8 h-24 max-w-3xl rounded-lg bg-surface" />
      <div className="mt-14 max-w-2xl space-y-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="h-4 rounded bg-surface" />
        ))}
      </div>
    </div>
  );
}
