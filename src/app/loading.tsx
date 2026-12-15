import { Container } from "@/components/ui/section";
import { CardGridSkeleton, Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <Container className="py-14" aria-busy="true">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-10 w-2/3 max-w-lg" />
      <Skeleton className="mt-3 h-4 w-full max-w-xl" />
      <CardGridSkeleton className="mt-12" />
    </Container>
  );
}
