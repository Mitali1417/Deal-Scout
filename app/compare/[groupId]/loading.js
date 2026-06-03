import PageShell from "@/components/layout/PageShell";
import { CompareGroupSkeleton } from "@/components/skeletons/PageSkeletons";

export default function CompareGroupLoading() {
  return (
    <PageShell user={null} activePage="compare">
      <CompareGroupSkeleton />
    </PageShell>
  );
}
