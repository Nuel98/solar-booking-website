
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import TestimonialsManagement from "@/components/admin/TestimonialsManagement";

async function TestimonialsContent() {
  await connection();

  const supabase = await createClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (!userId) {
    redirect("/admin/login");
  }

  const { data: admin } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!admin) {
    redirect("/admin/login");
  }

  const { data: testimonials, error } = await supabase
    .from("testimonials")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Testimonials loading error:", error);

    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
        Unable to load testimonials. Please check your database permissions.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7F5] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <TestimonialsManagement
          initialTestimonials={testimonials ?? []}
        />
      </div>
    </div>
  );
}

export default function TestimonialsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7F5] p-8 text-center text-gray-500">
          Loading testimonials...
        </div>
      }
    >
      <TestimonialsContent />
    </Suspense>
  );
}
