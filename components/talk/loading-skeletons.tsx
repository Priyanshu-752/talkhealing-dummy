import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function PostListSkeleton({ count = 3, compactCommunity = false }: { count?: number; compactCommunity?: boolean }) {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading posts">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="overflow-hidden rounded-[16px] p-4 shadow-none">
          <div className="flex items-start gap-3">
            <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-4 w-28" />
                {!compactCommunity && <Skeleton className="h-5 w-24 rounded-full" />}
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="mt-3 h-5 w-3/4" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-11/12" />
              <Skeleton className="mt-2 h-4 w-2/3" />
              {index === 0 && <Skeleton className="mt-4 h-44 w-full rounded-[12px]" />}
            </div>
          </div>
          <div className={compactCommunity ? 'mt-4 flex gap-2' : 'mt-4 flex gap-2 sm:ml-14'}>
            <Skeleton className="h-8 w-16 rounded-full" />
            <Skeleton className="h-8 w-16 rounded-full" />
            <Skeleton className="h-8 w-20 rounded-full" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export function CommunityGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]" aria-busy="true" aria-label="Loading communities">
      <main className="min-w-0">
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <Skeleton className="h-6 w-48" />
              <Skeleton className="mt-2 h-4 w-64" />
            </div>
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {Array.from({ length: count }).map((_, index) => (
              <Card key={index} className="h-full overflow-hidden">
                <Skeleton className="h-[122px] w-full rounded-none" />
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Skeleton className="h-5 w-36" />
                    <Skeleton className="h-8 w-16 rounded-[10px]" />
                  </div>
                  <Skeleton className="mt-4 h-4 w-full" />
                  <Skeleton className="mt-2 h-4 w-11/12" />
                  <Skeleton className="mt-2 h-4 w-2/3" />
                  <div className="mt-4 flex gap-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[#edf0eb] pt-3">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </main>
      <aside className="space-y-4">
        <Card className="p-5">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="mt-4 h-5 w-44" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-4/5" />
        </Card>
        <Card className="p-5">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="mt-4 h-5 w-36" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
        </Card>
      </aside>
    </div>
  );
}

export function ResearchListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading research summaries">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index} className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="mt-3 h-5 w-3/4" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-5/6" />
              <Skeleton className="mt-4 h-3 w-48" />
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <Skeleton className="h-9 w-28 rounded-[10px]" />
              <Skeleton className="h-9 w-9 rounded-lg" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function AdminWorkspaceSkeleton() {
  return (
    <main className="min-h-screen bg-[#faf9f4] px-4 py-7 text-[#20231f] sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading community workspace">
      <div className="mx-auto max-w-[1280px]">
        <Skeleton className="mb-6 h-5 w-44" />
        <Card className="mb-6 flex flex-col gap-4 rounded-[17px] p-5 shadow-[0_7px_22px_rgba(36,53,39,0.045)] sm:flex-row sm:items-center sm:p-6">
          <Skeleton className="h-[68px] w-[68px] shrink-0 rounded-[17px]" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="mt-3 h-4 w-80 max-w-full" />
          </div>
          <Skeleton className="h-11 w-40 rounded-[10px]" />
        </Card>
        <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="h-fit rounded-[17px] border border-[#d9ddd2] bg-white p-3 shadow-[0_7px_22px_rgba(36,53,39,0.045)]">
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full rounded-[12px]" />
              ))}
            </div>
          </aside>
          <section className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <Skeleton className="h-8 w-72" />
                <Skeleton className="mt-3 h-4 w-96 max-w-full" />
              </div>
              <Skeleton className="h-4 w-28" />
            </div>
            <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Card key={index} className="rounded-[17px] p-5 shadow-[0_7px_22px_rgba(36,53,39,0.045)]">
                  <Skeleton className="mb-3 h-10 w-10 rounded-[11px]" />
                  <Skeleton className="h-7 w-16" />
                  <Skeleton className="mt-2 h-4 w-28" />
                </Card>
              ))}
            </div>
            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
              <Card className="rounded-[17px] p-5 shadow-[0_7px_22px_rgba(36,53,39,0.045)]">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="mt-5 h-16 w-full" />
                <Skeleton className="mt-3 h-16 w-full" />
                <Skeleton className="mt-3 h-16 w-full" />
              </Card>
              <Card className="rounded-[17px] p-5 shadow-[0_7px_22px_rgba(36,53,39,0.045)]">
                <Skeleton className="h-6 w-36" />
                <Skeleton className="mt-5 h-4 w-full" />
                <Skeleton className="mt-3 h-4 w-5/6" />
                <Skeleton className="mt-6 h-10 w-full rounded-[10px]" />
              </Card>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export function InlineLoadingSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-[10px] bg-[#f4f6f0] p-4" aria-busy="true">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-4 w-full" />
      ))}
    </div>
  );
}
