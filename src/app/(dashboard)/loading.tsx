export default function DashboardLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-36 rounded-3xl border border-slate-200 bg-white p-6">
        <div className="h-5 w-36 rounded-full bg-slate-200" />
        <div className="mt-4 h-7 w-56 rounded-lg bg-slate-200" />
        <div className="mt-2 h-4 w-72 max-w-full rounded-lg bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-3">
                <div className="h-4 w-24 rounded bg-slate-200" />
                <div className="h-7 w-14 rounded bg-slate-200" />
              </div>
              <div className="h-11 w-11 rounded-2xl bg-slate-100" />
            </div>
            <div className="mt-4 h-3 w-28 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
