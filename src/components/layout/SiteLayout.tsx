
import type { ReactNode } from "react";
import Navbar from "@/components/layout/Navbar";

type SiteLayoutProps = {
  children: ReactNode;
  transparentNavbar?: boolean;
};

export default function SiteLayout({
  children,
  transparentNavbar = false,
}: SiteLayoutProps) {
  return (
    <>
      <Navbar transparent={transparentNavbar} />
      {children}
    </>
  );
}
