import { Skeleton } from '../ui/skeleton'

/** Placeholder grid shown while events load. */
export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading events">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-white/[0.07] bg-panel">
          <Skeleton className="aspect-[4/3] rounded-none bg-white/[0.04]" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-6 w-3/4 bg-white/[0.06]" />
            <Skeleton className="h-4 w-1/2 bg-white/[0.04]" />
            <Skeleton className="h-4 w-full bg-white/[0.03]" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/10 px-6 py-20 text-center">
      <p className="font-display text-2xl text-white">{title}</p>
      {hint && <p className="mt-2 text-white/50">{hint}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
