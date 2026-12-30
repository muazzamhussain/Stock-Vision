import { redirect } from "next/navigation";
import { getProfileSummary } from "@/lib/actions/profile.actions";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProfileClient } from "@/components/ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const data = await getProfileSummary();
  if (!data) redirect("/sign-in");

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Profile" }]} />
      <ProfileClient initialData={data} />
    </div>
  );
}
