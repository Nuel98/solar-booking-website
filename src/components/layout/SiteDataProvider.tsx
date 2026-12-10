
"use client";

import {
  createContext,
  useContext,
  type ReactNode,
} from "react";

export type BrandingSettings = {
  business_name: string | null;
  tagline: string | null;
  logo_url: string | null;
};

export type NavLink = {
  label: string;
  href: string;
};

type SiteDataContextType = {
  branding: BrandingSettings;
  customLinks: NavLink[];
};

const SiteDataContext = createContext<SiteDataContextType>({
  branding: {
    business_name: null,
    tagline: null,
    logo_url: null,
  },
  customLinks: [],
});

export default function SiteDataProvider({
  children,
  branding,
  customLinks,
}: {
  children: ReactNode;
  branding: BrandingSettings;
  customLinks: NavLink[];
}) {
  return (
    <SiteDataContext.Provider value={{ branding, customLinks }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
