
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ServicesManagement from "@/components/admin/ServicesManagement";

async function ServicesContent() {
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

  const { data: services, error } = await supabase
    .from("services")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
        Unable to load services. Please check your database.
      </div>
    );
  }

  return <ServicesManagement initialServices={services ?? []} />;
}

export default function AdminServicesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[#174F43]">
          ADMINISTRATION
        </p>

        <h1 className="mt-2 text-3xl font-bold text-[#102B46]">
          Services
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Add, edit, publish and manage the services displayed on your website.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            Loading services...
          </div>
        }
      >
        <ServicesContent />
      </Suspense>
    </div>
  );
}
