import { classNames } from '../../utils/formatters'

export default function Skeleton({ className = '', circle = false, style }) {
  return (
    <div
      className={classNames('skeleton', circle ? 'rounded-full' : 'rounded-lg', className)}
      style={style}
    />
  )
}

export function TableSkeleton({ rows = 6, columns = 6 }) {
  return (
    <div className="space-y-3 p-5">
      <div className="flex gap-3">
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} className="h-4 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, row) => (
        <div key={row} className="flex items-center gap-3 py-2">
          {Array.from({ length: columns }).map((_, column) => (
            <Skeleton key={column} className="h-6 flex-1 opacity-70" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="card p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-9 w-9" />
            </div>
            <div className="mt-4 flex items-end justify-between">
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-7 w-20" />
            </div>
            <Skeleton className="mt-5 h-3 w-32" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-12">
        <div className="card h-80 xl:col-span-4">
          <div className="p-5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="mt-2 h-3 w-48" />
          </div>
          <div className="flex justify-center pt-4">
            <Skeleton circle className="h-44 w-44" />
          </div>
        </div>
        <div className="card h-80 p-5 xl:col-span-8">
          <Skeleton className="h-4 w-36" />
          <div className="mt-10 flex h-44 items-end gap-4">
            {[45, 76, 60, 88, 52, 70, 82, 66].map((height, index) => (
              <Skeleton key={index} className="flex-1" style={{ height: `${height}%` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
