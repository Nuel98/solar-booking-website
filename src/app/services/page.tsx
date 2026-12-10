
"use client";

import { useEffect, useState, type ComponentType } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Sun,
  Wrench,
  Lightbulb,
  CheckCircle2,
  Zap,
  ShieldCheck,
} from "lucide-react";

import SiteLayout from "@/components/layout/SiteLayout";
import { createClient } from "@/lib/supabase/client";

type Service = {
  id: string;
  title: string;
  slug: string;
  summary: string | null;
  description: string | null;
  features: string[] | null;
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
    className?: string;
  }>
> = {
  sun: Sun,
  solar: Sun,
  wrench: Wrench,
  maintenance: Wrench,
  lightbulb: Lightbulb,
  consultation: Lightbulb,
};

const benefits = [
  {
    icon: ShieldCheck,
    title: "Quality Assurance",
    description:
      "We prioritize quality components and professional installation standards.",
  },
  {
    icon: Zap,
    title: "Reliable Energy",
    description:
      "Our solutions are designed to provide dependable power for your everyday needs.",
  },
  {
    icon: CheckCircle2,
    title: "Professional Support",
    description:
      "We guide you through the process, from consultation to installation and beyond.",
  },
];

const process = [
  {
    number: "01",
    title: "Consultation",
    description:
      "We understand your power needs, property and energy requirements.",
  },
  {
    number: "02",
    title: "Assessment",
    description:
      "We assess your requirements and recommend a suitable solar solution.",
  },
  {
    number: "03",
    title: "Installation",
    description:
      "Our team handles the installation and system setup professionally.",
  },
  {
    number: "04",
    title: "Support",
    description:
      "We provide guidance and support to help you get the best from your system.",
  },
];

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadServices() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });

      if (error) {
        console.error("Error loading services:", error);
        setLoadError(
          "Unable to load our services right now. Please try again later."
        );
      } else {
        setServices((data ?? []) as Service[]);
      }

      setLoading(false);
    }

    loadServices();
  }, []);

  return (
    <SiteLayout>
      <main className="bg-[#F5F7F5]">
        {/* HERO */}
        <section className="relative overflow-hidden bg-[#102B46] px-6 py-24 text-white md:py-32">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#174F43]/40 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#B9E769]/10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="max-w-3xl"
            >
              <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-[#B9E769]">
                <Sun size={16} />
                What We Offer
              </span>

              <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
                Solar Energy Solutions Built Around Your Needs
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 md:text-lg">
                Discover our range of solar energy services designed to help
                homes and businesses enjoy reliable, efficient and sustainable
                power.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  href="/booking"
                  className="inline-flex items-center gap-3 rounded-full bg-[#B9E769] px-7 py-4 font-semibold text-[#102B46] transition hover:bg-white"
                >
                  Book a Consultation
                  <ArrowUpRight size={19} />
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-3 rounded-full border border-white/30 px-7 py-4 font-semibold text-white transition hover:bg-white hover:text-[#102B46]"
                >
                  Contact Us
                  <ArrowRight size={19} />
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SERVICES */}
        <section className="px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mb-14 max-w-2xl">
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                Our Services
              </span>

              <h2 className="mt-4 text-3xl font-bold leading-tight text-[#102B46] md:text-5xl">
                Practical Energy Solutions For Every Need
              </h2>

              <p className="mt-5 leading-8 text-gray-600">
                Explore the services we provide to help you make the most of
                solar energy.
              </p>
            </div>

            <div className="space-y-8">
              {loading ? (
                <div className="rounded-3xl bg-white p-12 text-center">
                  <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#174F43]/20 border-t-[#174F43]" />
                  <p className="mt-5 text-gray-500">
                    Loading our services...
                  </p>
                </div>
              ) : loadError ? (
                <div className="rounded-3xl bg-white p-12 text-center">
                  <p className="text-red-600">{loadError}</p>
                </div>
              ) : services.length === 0 ? (
                <div className="rounded-3xl bg-white p-12 text-center">
                  <Sun
                    className="mx-auto text-[#174F43]"
                    size={40}
                  />

                  <h3 className="mt-5 text-xl font-bold text-[#102B46]">
                    Services Coming Soon
                  </h3>

                  <p className="mx-auto mt-3 max-w-md leading-7 text-gray-600">
                    Our services are being updated. Please contact us to
                    discuss your solar energy requirements.
                  </p>

                  <Link
                    href="/contact"
                    className="mt-7 inline-flex items-center gap-2 font-semibold text-[#174F43]"
                  >
                    Contact Us
                    <ArrowRight size={18} />
                  </Link>
                </div>
              ) : (
                services.map((service, index) => {
                  const Icon =
                    serviceIcons[(service.icon ?? "").toLowerCase()] ?? Sun;

                  return (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.6 }}
                      className={`grid overflow-hidden rounded-3xl bg-white shadow-sm md:grid-cols-2 ${
                        index % 2 !== 0 ? "md:[&>div:first-child]:order-2" : ""
                      }`}
                    >
                      {/* SERVICE IMAGE */}
                      <div
                        className={`relative flex min-h-[280px] items-center justify-center overflow-hidden p-8 ${
                          index % 3 === 0
                            ? "bg-[#EAF2E6]"
                            : index % 3 === 1
                              ? "bg-[#E8EFF3]"
                              : "bg-[#E8F1ED]"
                        }`}
                      >
                        {service.image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={service.image_url}
                            alt={service.title}
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-40 w-40 items-center justify-center rounded-full border border-[#174F43]/15 bg-white/60">
                            <Icon
                              size={76}
                              strokeWidth={1.2}
                              className="text-[#174F43]"
                            />
                          </div>
                        )}
                      </div>

                      {/* SERVICE DETAILS */}
                      <div className="flex flex-col justify-center p-8 md:p-12">
                        <div className="mb-6 flex items-center justify-between">
                          <span className="text-sm font-bold tracking-widest text-[#174F43]">
                            SERVICE {String(index + 1).padStart(2, "0")}
                          </span>

                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF2E6] text-[#174F43]">
                            <Icon size={23} />
                          </div>
                        </div>

                        <h3 className="text-2xl font-bold text-[#102B46] md:text-3xl">
                          {service.title}
                        </h3>

                        <p className="mt-5 leading-8 text-gray-600">
                          {service.description || service.summary || ""}
                        </p>

                        {service.features &&
                          service.features.length > 0 && (
                            <ul className="mt-7 space-y-3">
                              {service.features.map((feature, featureIndex) => (
                                <li
                                  key={`${service.id}-${featureIndex}`}
                                  className="flex items-start gap-3 text-sm text-gray-700"
                                >
                                  <CheckCircle2
                                    size={18}
                                    className="mt-0.5 shrink-0 text-[#174F43]"
                                  />
                                  <span>{feature}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                        <Link
                          href="/booking"
                          className="mt-9 inline-flex w-fit items-center gap-3 rounded-full bg-[#174F43] px-6 py-3 font-semibold text-white transition hover:bg-[#102B46]"
                        >
                          Book This Service
                          <ArrowUpRight size={18} />
                        </Link>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* WHY CHOOSE US */}
        <section className="bg-white px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-16 max-w-2xl text-center">
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                Why Choose Us
              </span>

              <h2 className="mt-4 text-3xl font-bold text-[#102B46] md:text-5xl">
                More Than Just Solar Installation
              </h2>

              <p className="mt-5 leading-8 text-gray-600">
                We focus on providing practical energy solutions with quality,
                reliability and professional support at every stage.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;

                return (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="rounded-3xl border border-gray-100 bg-[#F5F7F5] p-8"
                  >
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#174F43] text-white">
                      <Icon size={27} />
                    </div>

                    <h3 className="text-xl font-bold text-[#102B46]">
                      {benefit.title}
                    </h3>

                    <p className="mt-4 leading-8 text-gray-600">
                      {benefit.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* OUR PROCESS */}
        <section className="px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mb-16 max-w-2xl">
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                How We Work
              </span>

              <h2 className="mt-4 text-3xl font-bold text-[#102B46] md:text-5xl">
                A Simple Process From Start To Finish
              </h2>

              <p className="mt-5 leading-8 text-gray-600">
                We make getting started with solar energy straightforward
                through a clear and organized process.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {process.map((step, index) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="relative rounded-3xl bg-white p-8 shadow-sm"
                >
                  <span className="text-4xl font-bold text-[#B9E769]">
                    {step.number}
                  </span>

                  <h3 className="mt-7 text-xl font-bold text-[#102B46]">
                    {step.title}
                  </h3>

                  <p className="mt-4 leading-7 text-gray-600">
                    {step.description}
                  </p>

                  {index !== process.length - 1 && (
                    <ArrowRight
                      size={22}
                      className="absolute right-6 top-10 hidden text-[#174F43]/40 lg:block"
                    />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-6 pb-20 md:pb-28">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#102B46] px-8 py-16 text-center text-white md:px-16 md:py-20">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#174F43]/40 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#B9E769]/10 blur-3xl" />

            <div className="relative mx-auto max-w-3xl">
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#B9E769]">
                Get Started Today
              </span>

              <h2 className="mt-5 text-3xl font-bold md:text-5xl">
                Ready To Make The Switch To Solar Energy?
              </h2>

              <p className="mt-6 leading-8 text-white/75">
                Let us help you find the right solar solution for your home or
                business. Get in touch with our team today.
              </p>

              <div className="mt-9 flex flex-wrap justify-center gap-4">
                <Link
                  href="/booking"
                  className="inline-flex items-center gap-3 rounded-full bg-[#B9E769] px-7 py-4 font-semibold text-[#102B46] transition hover:bg-white"
                >
                  Book a Consultation
                  <ArrowUpRight size={19} />
                </Link>

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-3 rounded-full border border-white/30 px-7 py-4 font-semibold text-white transition hover:bg-white hover:text-[#102B46]"
                >
                  Contact Us
                  <ArrowRight size={19} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}
