import PageShell from "@/components/layout/PageShell";
import { ComparePageSkeleton } from "@/components/skeletons/PageSkeletons";

export default function CompareLoading() {
  return (
    <PageShell user={null} activePage="compare">
      <ComparePageSkeleton />
    </PageShell>
  );
}
