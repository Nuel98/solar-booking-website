
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HomepageManagement from "@/components/admin/HomepageManagement";

async function HomepageContent() {
  await connection();

  const supabase = await createClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (!claims?.sub) {
    redirect("/admin/login");
  }

  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", claims.sub)
    .maybeSingle();

  if (!admin) {
    redirect("/admin/login");
  }

  const { data: sections, error } = await supabase
    .from("homepage_sections")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
        Unable to load homepage sections. Please check your database.
      </div>
    );
  }

  return <HomepageManagement initialSections={sections ?? []} />;
}

export default function AdminHomepagePage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#174F43]">
          WEBSITE MANAGEMENT
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#102B46]">
          Homepage
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your homepage content, section visibility and display order.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            Loading homepage settings...
          </div>
        }
      >
        <HomepageContent />
      </Suspense>
    </div>
  );
}
