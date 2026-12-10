
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";

import {
  LayoutDashboard,
  Settings,
  Zap,
  Images,
  CalendarDays,
  MessageSquare,
  FileText,
  Users,
  ArrowUpRight,
} from "lucide-react";

const modules = [
  {
    title: "Website Settings",
    description: "Manage your business details and contact information.",
    icon: Settings,
    href: "/admin/settings",
  },
  {
    title: "Services",
    description: "Add and manage your solar services.",
    icon: Zap,
    href: "/admin/services",
  },
  {
    title: "Projects",
    description: "Manage your completed solar projects and gallery.",
    icon: Images,
    href: "/admin/projects",
  },
  {
    title: "Bookings",
    description: "View and manage customer booking requests.",
    icon: CalendarDays,
    href: "/admin/bookings",
  },
  {
    title: "Contact Messages",
    description: "Read and respond to customer enquiries.",
    icon: MessageSquare,
    href: "/admin/messages",
  },
  {
    title: "Website Pages",
    description: "Manage your website pages and homepage sections.",
    icon: FileText,
    href: "/admin/pages",
  },
  {
    title: "Testimonials",
    description: "Manage genuine customer testimonials.",
    icon: Users,
    href: "/admin/testimonials",
  },
];

async function AdminDashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: claimsData,
    error: authError,
  } = await supabase.auth.getClaims();

  if (authError || !claimsData?.claims?.sub) {
    redirect("/admin/login");
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", claimsData.claims.sub)
    .maybeSingle();

  if (adminError || !admin) {
    redirect("/admin/login");
  }

  const { data: settings } = await supabase
    .from("site_settings")
    .select("business_name")
    .limit(1)
    .maybeSingle();

  const businessName = settings?.business_name || "SOLARENERGY";

  return (
    <main className="min-h-screen bg-[#F5F7F5]">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xl font-bold text-[#102B46]">
              {businessName}
            </p>

            <p className="text-xs text-gray-500">
              Administration Portal
            </p>
          </div>

          <AdminLogoutButton />
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10">
          <div className="mb-3 flex items-center gap-2 text-sm font-medium text-[#174F43]">
            <LayoutDashboard size={18} />
            Admin Dashboard
          </div>

          <h1 className="text-3xl font-bold text-[#102B46]">
            Welcome back
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your website, services and customer enquiries from one
            place.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => {
            const Icon = module.icon;

            const cardContent = (
              <>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#174F43]/10 text-[#174F43]">
                  <Icon size={23} />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-semibold text-[#102B46]">
                    {module.title}
                  </h2>

                  {module.href && (
                    <ArrowUpRight
                      size={18}
                      className="shrink-0 text-[#174F43] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  )}
                </div>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {module.description}
                </p>

                <span
                  className={`mt-5 inline-block text-xs font-medium ${
                    module.href ? "text-[#174F43]" : "text-gray-400"
                  }`}
                >
                  {module.href
                    ? "Open module"
                    : "Management module coming next"}
                </span>
              </>
            );

            return module.href ? (
              <Link
                key={module.title}
                href={module.href}
                className="group rounded-2xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:border-[#174F43]/30 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174F43] focus-visible:ring-offset-2"
              >
                {cardContent}
              </Link>
            ) : (
              <div
                key={module.title}
                aria-disabled="true"
                className="rounded-2xl border border-gray-200 bg-white p-6 opacity-80"
              >
                {cardContent}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F5F7F5]">
          <p className="text-sm text-gray-500">
            Loading administrator dashboard...
          </p>
        </main>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
