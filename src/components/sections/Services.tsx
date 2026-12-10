
"use client";

import { useEffect, useState, type ComponentType } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Sun,
  Wrench,
  ClipboardCheck,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type Service = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  is_published: boolean;
  sort_order: number;
};

const serviceIcons: Record<
  string,
  ComponentType<{
    size?: number;
    strokeWidth?: number;
  }>
> = {
  sun: Sun,
  solar: Sun,
  wrench: Wrench,
  maintenance: Wrench,
  clipboardcheck: ClipboardCheck,
  clipboard: ClipboardCheck,
  consultation: ClipboardCheck,
  lightbulb: ClipboardCheck,
};

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadServices() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("services")
        .select(
          "id, title, slug, summary, description, icon, image_url, is_published, sort_order"
        )
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .limit(3);

      if (error) {
        console.error("Error loading homepage services:", error);
        setLoadError("Unable to load our services right now.");
      } else {
        setServices((data ?? []) as Service[]);
      }

      setLoading(false);
    }

    loadServices();
  }, []);

  return (
    <section
      id="services"
      className="bg-[#F5F7F5] px-5 py-24 sm:py-28 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {/* SECTION HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-14 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <span className="text-xs font-bold tracking-[0.2em] text-[#648C38]">
              WHAT WE OFFER
            </span>

            <h2 className="mt-4 max-w-2xl text-4xl font-extrabold tracking-tight text-[#102B46] sm:text-5xl">
              Complete Solar Solutions
              <span className="text-[#8FCF45]"> For You.</span>
            </h2>
          </div>

          <p className="max-w-md text-base leading-7 text-[#64748B]">
            From installation to ongoing support, we provide dependable
            solar energy solutions designed around your needs.
          </p>
        </motion.div>

        {/* SERVICES GRID */}
        {loading ? (
          <div className="rounded-3xl border border-[#E2E8E2] bg-white p-12 text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#174F43]/20 border-t-[#174F43]" />
            <p className="mt-4 text-sm text-[#64748B]">
              Loading services...
            </p>
          </div>
        ) : loadError ? (
          <div className="rounded-3xl border border-[#E2E8E2] bg-white p-12 text-center">
            <p className="text-sm text-red-600">{loadError}</p>
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-3xl border border-[#E2E8E2] bg-white px-6 py-14 text-center">
            <Sun
              size={38}
              className="mx-auto text-[#174F43]"
            />

            <h3 className="mt-5 text-xl font-bold text-[#102B46]">
              Services Coming Soon
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#64748B]">
              Our services are currently being updated. Contact us to
              discuss your solar energy requirements.
            </p>

            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#174F43] hover:text-[#8FCF45]"
            >
              Contact Us
              <ArrowUpRight size={17} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {services.map((service, index) => {
              const iconKey = (service.icon ?? "")
                .toLowerCase()
                .replace(/[^a-z]/g, "");

              const Icon = serviceIcons[iconKey] ?? Sun;

              return (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 35 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.12,
                  }}
                  whileHover={{ y: -8 }}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2E8E2] bg-white transition-shadow duration-300 hover:shadow-xl"
                >
                  {/* OPTIONAL SERVICE IMAGE */}
                  {service.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.image_url}
                      alt={service.title}
                      className="h-48 w-full object-cover"
                    />
                  )}

                  <div className="flex flex-1 flex-col p-8 sm:p-9">
                    <div className="flex items-center justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B9E769]/25 text-[#174F43] transition-colors group-hover:bg-[#B9E769]">
                        <Icon size={27} strokeWidth={1.8} />
                      </div>

                      <span className="text-sm font-bold text-[#AAB5AE]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="mt-9 text-2xl font-bold text-[#102B46]">
                      {service.title}
                    </h3>

                    <p className="mt-4 min-h-20 text-sm leading-7 text-[#64748B]">
                      {service.summary ||
                        service.description ||
                        "Contact us to learn more about this service."}
                    </p>

                    <Link
                      href="/booking"
                      className="mt-7 inline-flex w-fit items-center gap-2 text-sm font-bold text-[#174F43] transition-colors hover:text-[#8FCF45]"
                    >
                      Get started
                      <ArrowUpRight size={17} />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* VIEW ALL SERVICES */}
        {!loading && !loadError && services.length > 0 && (
          <div className="mt-12 text-center">
            <Link
              href="/services"
              className="inline-flex items-center gap-3 rounded-full border border-[#174F43] px-7 py-3.5 text-sm font-bold text-[#174F43] transition-colors hover:bg-[#174F43] hover:text-white"
            >
              Explore All Services
              <ArrowUpRight size={17} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
