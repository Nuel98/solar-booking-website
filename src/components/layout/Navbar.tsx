
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, ArrowUpRight, Sun } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

const defaultNavLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Our Projects", href: "/projects" },
  { label: "Contact", href: "/contact" },
];

type BrandingSettings = {
  business_name: string | null;
  tagline: string | null;
  logo_url: string | null;
};

type CustomPage = {
  title: string;
  slug: string;
  nav_label: string | null;
  show_in_navigation: boolean;
  is_published: boolean;
  sort_order: number;
};

type NavLink = {
  label: string;
  href: string;
};

export default function Navbar({
  transparent = false,
}: {
  transparent?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const [branding, setBranding] = useState<BrandingSettings>({
    business_name: null,
    tagline: null,
    logo_url: null,
  });

  const [customLinks, setCustomLinks] = useState<NavLink[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadWebsiteData() {
      const supabase = createClient();

      const [brandingResult, pagesResult] = await Promise.all([
        supabase
          .from("site_settings")
          .select("business_name, tagline, logo_url")
          .limit(1)
          .maybeSingle(),

        supabase
          .from("site_pages")
          .select(
            "title, slug, nav_label, show_in_navigation, is_published, sort_order"
          )
          .eq("is_published", true)
          .eq("show_in_navigation", true)
          .order("sort_order", { ascending: true }),
      ]);

      if (!isMounted) return;

      if (brandingResult.error) {
        console.error(
          "Unable to load website branding:",
          brandingResult.error
        );
      } else if (brandingResult.data) {
        setBranding(brandingResult.data);
      }

      if (pagesResult.error) {
        console.error(
          "Unable to load website navigation pages:",
          pagesResult.error
        );
        return;
      }

      if (pagesResult.data) {
        // These routes already have dedicated public pages.
        const reservedSlugs = [
          "about",
          "services",
          "projects",
          "contact",
          "booking",
          "admin",
          "login",
        ];

        const existingHrefs = defaultNavLinks.map((link) => link.href);

        const links = (pagesResult.data as CustomPage[])
          .filter(
            (page) =>
              page.slug &&
              !reservedSlugs.includes(page.slug.toLowerCase()) &&
              !existingHrefs.includes(`/${page.slug}`)
          )
          .map((page) => ({
            label: page.nav_label?.trim() || page.title,
            href: `/${page.slug}`,
          }));

        setCustomLinks(links);
      }
    }

    loadWebsiteData();

    return () => {
      isMounted = false;
    };
  }, []);

  const businessName = branding.business_name?.trim() || "SOLARENERGY";
  const tagline = branding.tagline?.trim() || "POWERING YOUR FUTURE";

  const navLinks = [...defaultNavLinks, ...customLinks];

  return (
    <header
      className={
        transparent
          ? "absolute inset-x-0 top-0 z-50"
          : "relative z-50 bg-[#102B46]"
      }
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          onClick={() => setMenuOpen(false)}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#B9E769] text-[#102B46]">
            {branding.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={branding.logo_url}
                alt={`${businessName} logo`}
                className="h-full w-full object-contain p-1"
              />
            ) : (
              <Sun size={23} strokeWidth={2.2} />
            )}
          </div>

          <div className="min-w-0">
            <span className="block max-w-[220px] truncate text-lg font-extrabold tracking-tight text-white sm:max-w-none">
              {businessName}
            </span>

            {tagline && (
              <span className="block max-w-[220px] truncate text-[9px] font-semibold tracking-[0.22em] text-white/60 sm:max-w-none">
                {tagline}
              </span>
            )}
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-white/80 transition-colors duration-300 hover:text-[#B9E769]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Booking Button */}
        <Link
          href="/booking"
          className="hidden items-center gap-2 rounded-full bg-[#B9E769] px-6 py-3 text-sm font-bold text-[#102B46] transition-all duration-300 hover:-translate-y-1 hover:bg-white lg:flex"
        >
          Book a Consultation
          <ArrowUpRight size={17} />
        </Link>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 text-white lg:hidden"
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="mx-4 rounded-2xl border border-white/10 bg-[#102B46] p-5 shadow-2xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-[#B9E769]"
                >
                  {link.label}
                </Link>
              ))}

              <Link
                href="/booking"
                onClick={() => setMenuOpen(false)}
                className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#B9E769] px-5 py-3.5 text-sm font-bold text-[#102B46]"
              >
                Book a Consultation
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
