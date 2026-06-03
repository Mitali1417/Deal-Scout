import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import PageShell from "@/components/layout/PageShell";
import DashboardContent from "@/components/dashboard/DashboardContent";
import { APP_NAME, ROUTES } from "@/lib/constants";

export const metadata = {
  title: `Dashboard — ${APP_NAME}`,
  description: "Manage and track your saved products and price alerts.",
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function getDisplayName(user) {
  return (
    user?.user_metadata?.full_name?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "there"
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(ROUTES.AUTH);
  }

  return (
    <PageShell user={user} activePage="dashboard">
      <DashboardContent
        user={user}
        greeting={getGreeting()}
        firstName={getDisplayName(user)}
      />
    </PageShell>
  );
}
