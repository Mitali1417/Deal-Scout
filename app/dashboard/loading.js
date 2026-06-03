import PageShell from "@/components/layout/PageShell";
import { DashboardSkeleton } from "@/components/skeletons/PageSkeletons";

export default function DashboardLoading() {
  return (
    <PageShell user={null} activePage="dashboard">
      <DashboardSkeleton />
    </PageShell>
  );
}
