
import { connection } from "next/server";

import { createClient } from "@/lib/supabase/server";
import SiteDataProvider, {
  type BrandingSettings,
  type NavLink,
} from "@/components/layout/SiteDataProvider";

import type { ReactNode } from "react";

type CustomPage = {
  title: string;
  slug: string;
  nav_label: string | null;
  show_in_navigation: boolean;
  is_published: boolean;
  sort_order: number;
};

const defaultBranding: BrandingSettings = {
  business_name: null,
  tagline: null,
  logo_url: null,
};

const reservedSlugs = [
  "about",
  "services",
  "projects",
  "contact",
  "booking",
  "admin",
  "login",
];

const defaultNavHrefs = [
  "/",
  "/about",
  "/services",
  "/projects",
  "/contact",
];

export default async function SiteDataLoader({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  let branding = defaultBranding;
  let customLinks: NavLink[] = [];

  try {
    const supabase = await createClient();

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

    if (brandingResult.error) {
      console.error(
        "Unable to load website branding:",
        brandingResult.error
      );
    } else if (brandingResult.data) {
      branding = brandingResult.data;
    }

    if (pagesResult.error) {
      console.error(
        "Unable to load website navigation:",
        pagesResult.error
      );
    } else if (pagesResult.data) {
      customLinks = (pagesResult.data as CustomPage[])
        .filter((page) => {
          const slug = page.slug?.trim().toLowerCase();

          return (
            slug &&
            !reservedSlugs.includes(slug) &&
            !defaultNavHrefs.includes(`/${slug}`)
          );
        })
        .map((page) => ({
          label: page.nav_label?.trim() || page.title,
          href: `/${page.slug}`,
        }));
    }
  } catch (error) {
    console.error("Unable to load website data:", error);
  }

  return (
    <SiteDataProvider
      branding={branding}
      customLinks={customLinks}
    >
      {children}
    </SiteDataProvider>
  );
}
