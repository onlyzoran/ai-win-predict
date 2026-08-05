import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'

const ROW_COUNT = 6

export function TeamProbabilityListSkeleton() {
  return (
    <Card className="w-full p-0 sm:max-w-xs sm:min-w-3xs" aria-hidden="true">
      <CardHeader className="px-4 pt-4">
        <div className="flex justify-between">
          <div className="flex items-center gap-2">
            <Skeleton className="size-4 rounded-sm" />
            <Skeleton className="h-5 w-32" />
          </div>
          <Skeleton className="size-8 rounded-md" />
        </div>
        <Skeleton className="mt-4 h-1 w-full" />
      </CardHeader>
      <CardContent className="p-0">
        {Array.from({ length: ROW_COUNT }, (_, index) => (
          <div key={index}>
            <div className="flex h-10 items-center justify-between px-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-5 w-12 rounded-full" />
            </div>
            {index < ROW_COUNT - 1 ? <Separator /> : null}
          </div>
        ))}
      </CardContent>
      <CardFooter className="px-4 pb-4">
        <Skeleton className="h-9 w-full" />
      </CardFooter>
    </Card>
  )
}
