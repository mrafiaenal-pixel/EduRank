import { PageContainer } from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <PageContainer className="py-10">
      <div className="space-y-6">
        <div className="space-y-2 border-b border-border pb-8">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-96 max-w-full" />
          <Skeleton className="h-5 w-[520px] max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    </PageContainer>
  );
}
