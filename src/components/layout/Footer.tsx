
import Link from "next/link";
import { Sun, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

const links = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Our Projects", href: "/projects" },
  { label: "Contact", href: "/contact" },
];

export default async function Footer() {
  const supabase = await createClient();

  const { data: settings } = await supabase
    .from("site_settings")
    .select(
      "business_name, tagline, logo_url, contact_email, phone, whatsapp, address, service_areas"
    )
    .limit(1)
    .maybeSingle();

  const businessName = settings?.business_name || "SOLARENERGY";
  const tagline =
    settings?.tagline ||
    "Reliable solar installation, maintenance and energy consultation for homes and businesses.";

  return (
    <footer className="bg-[#081C2D] px-5 py-14 text-white lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <Link href="/" className="flex items-center gap-3">
              {settings?.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={`${businessName} logo`}
                  className="h-11 w-11 rounded-xl object-contain"
                />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B9E769] text-[#102B46]">
                  <Sun size={24} />
                </span>
              )}

              <span className="text-xl font-extrabold">
                {businessName}
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">
              {tagline}
            </p>

            {settings?.service_areas && (
              <p className="mt-3 text-sm leading-6 text-white/50">
                Service Areas: {settings.service_areas}
              </p>
            )}
          </div>

          <div>
            <h3 className="font-bold">Quick Links</h3>

            <div className="mt-5 flex flex-col items-start gap-3">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-white/60 transition hover:text-[#B9E769]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-bold">Ready to get started?</h3>

            <p className="mt-4 text-sm leading-7 text-white/60">
              Let's discuss a reliable energy solution for your home
              or business.
            </p>

            {settings?.phone && (
              <p className="mt-3 text-sm text-white/60">
                Phone: {settings.phone}
              </p>
            )}

            {settings?.contact_email && (
              <p className="mt-2 text-sm text-white/60">
                Email: {settings.contact_email}
              </p>
            )}

            <Link
              href="/booking"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#B9E769] px-5 py-3 text-sm font-bold text-[#102B46] transition hover:bg-white"
            >
              Book a Consultation
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-6 text-sm text-white/40">
          © {new Date().getFullYear()} {businessName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
