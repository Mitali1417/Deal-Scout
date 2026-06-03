import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import PageShell from "@/components/layout/PageShell";
import ComparePageContent from "@/components/compare/ComparePageContent";
import { APP_NAME, ROUTES } from "@/lib/constants";

export const metadata = {
  title: `Compare Deals — ${APP_NAME}`,
  description:
    "Compare prices across Amazon, Flipkart, Myntra, and Ajio. Find the best deal instantly.",
};

export default async function ComparePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`${ROUTES.AUTH}?redirect=/compare`);
  }

  return (
    <PageShell user={user} activePage="compare">
      <ComparePageContent />
    </PageShell>
  );
}
