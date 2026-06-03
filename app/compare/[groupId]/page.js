import { createClient } from "@/utils/supabase/server";
import { redirect, notFound } from "next/navigation";
import PageShell from "@/components/layout/PageShell";
import GroupComparisonView from "@/components/compare/GroupComparisonView";
import { getProductGroup } from "@/app/deals/actions";
import { APP_NAME, ROUTES } from "@/lib/constants";

export async function generateMetadata({ params }) {
  const { groupId } = await params;
  const group = await getProductGroup(groupId);
  return {
    title: group ? `${group.name} — ${APP_NAME}` : `Comparison — ${APP_NAME}`,
  };
}

export default async function CompareGroupPage({ params }) {
  const { groupId } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`${ROUTES.AUTH}?redirect=/compare/${groupId}`);
  }

  const group = await getProductGroup(groupId);
  if (!group) {
    notFound();
  }

  return (
    <PageShell user={user} activePage="compare" className="">
      <GroupComparisonView group={group} />
    </PageShell>
  );
}
