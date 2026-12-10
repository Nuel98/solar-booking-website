
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Leaf,
  Target,
  HeartHandshake,
  Sun,
  Zap,
} from "lucide-react";

import SiteLayout from "@/components/layout/SiteLayout";
import { createClient } from "@/lib/supabase/client";

const values = [
  {
    icon: ShieldCheck,
    title: "Quality & Reliability",
    description:
      "We focus on dependable solar solutions, careful installation and quality workmanship.",
  },
  {
    icon: HeartHandshake,
    title: "Customer Commitment",
    description:
      "We listen to your energy needs and work towards solutions that suit your requirements.",
  },
  {
    icon: Leaf,
    title: "Sustainable Energy",
    description:
      "We believe in making cleaner and more sustainable energy solutions accessible.",
  },
  {
    icon: Target,
    title: "Purposeful Solutions",
    description:
      "Every recommendation should address a real energy need, not simply sell equipment.",
  },
];

export default function AboutPage() {
  const [mission, setMission] = useState(
    "To provide practical and dependable solar energy solutions that help homes and businesses meet their electricity needs."
  );

  const [vision, setVision] = useState(
    "To contribute to a future where reliable, cleaner energy is increasingly accessible to households and businesses."
  );

  useEffect(() => {
    async function loadAboutSettings() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("site_settings")
        .select("mission, vision")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        console.error("Error loading mission and vision:", error);
        return;
      }

      if (data) {
        if (data.mission?.trim()) {
          setMission(data.mission);
        }

        if (data.vision?.trim()) {
          setVision(data.vision);
        }
      }
    }

    loadAboutSettings();
  }, []);

  return (
    <SiteLayout>
      <main className="bg-[#F5F7F5]">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#102B46] px-6 pb-24 pt-36 md:pb-32 md:pt-44">
          <div className="absolute -right-20 top-10 h-80 w-80 rounded-full bg-[#174F43] opacity-40 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#B9E769] opacity-10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="max-w-3xl"
            >
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-[#B9E769]">
                Get to Know Us
              </p>

              <h1 className="mb-7 text-4xl font-bold leading-tight text-white md:text-6xl">
                Powering a Better Future Through Solar Energy.
              </h1>

              <p className="max-w-2xl text-base leading-8 text-white/70 md:text-lg">
                We are focused on helping homes and businesses explore
                dependable solar energy solutions designed around their
                everyday power needs.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Introduction */}
        <section className="px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="relative"
            >
              <div className="overflow-hidden rounded-[2rem]">
                <img
                  src="https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1200&q=85"
                  alt="Solar panels installed under sunlight"
                  className="h-[350px] w-full object-cover md:h-[500px]"
                />
              </div>

              <div className="absolute -bottom-6 -right-3 flex items-center gap-3 rounded-2xl bg-[#B9E769] p-5 shadow-xl md:-right-6">
                <Sun size={32} className="text-[#102B46]" />
                <div>
                  <p className="font-bold text-[#102B46]">
                    Cleaner Energy
                  </p>
                  <p className="text-sm text-[#102B46]/70">
                    A brighter direction
                  </p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
            >
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                Who We Are
              </p>

              <h2 className="mb-6 text-3xl font-bold leading-tight text-[#102B46] md:text-4xl">
                Helping You Take Control of Your Energy.
              </h2>

              <p className="mb-5 leading-8 text-gray-600">
                Access to reliable electricity is important for everyday
                living and business operations. Solar energy offers an
                alternative way to meet these needs.
              </p>

              <p className="mb-8 leading-8 text-gray-600">
                Our focus is on understanding each customer's requirements
                and providing appropriate solar installation, maintenance
                and energy consultation services.
              </p>

              <Link
                href="/services"
                className="inline-flex items-center gap-3 font-semibold text-[#174F43] transition hover:gap-5"
              >
                Explore Our Services
                <ArrowRight size={19} />
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Mission and Vision */}
        <section className="bg-white px-6 py-20 md:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-14 max-w-2xl text-center">
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                What Drives Us
              </p>

              <h2 className="text-3xl font-bold text-[#102B46] md:text-4xl">
                Our Mission and Vision
              </h2>
            </div>

            <div className="grid gap-7 md:grid-cols-2">
              <motion.div
                whileInView={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 25 }}
                viewport={{ once: true }}
                className="rounded-3xl bg-[#102B46] p-8 md:p-12"
              >
                <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B9E769] text-[#102B46]">
                  <Target size={27} />
                </div>

                <h3 className="mb-5 text-2xl font-bold text-white">
                  Our Mission
                </h3>

                <p className="leading-8 text-white/70">
                  {mission}
                </p>
              </motion.div>

              <motion.div
                whileInView={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 25 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 }}
                className="rounded-3xl bg-[#174F43] p-8 md:p-12"
              >
                <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#174F43]">
                  <Zap size={27} />
                </div>

                <h3 className="mb-5 text-2xl font-bold text-white">
                  Our Vision
                </h3>

                <p className="leading-8 text-white/75">
                  {vision}
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mb-14 max-w-2xl">
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                What Matters to Us
              </p>

              <h2 className="mb-5 text-3xl font-bold text-[#102B46] md:text-4xl">
                The Values Behind Our Work
              </h2>

              <p className="leading-8 text-gray-600">
                These principles guide how we approach our services
                and relationships with customers.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((value, index) => {
                const Icon = value.icon;

                return (
                  <motion.div
                    key={value.title}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="rounded-3xl border border-gray-200 bg-white p-7 transition hover:-translate-y-2 hover:shadow-xl"
                  >
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B9E769]/30 text-[#174F43]">
                      <Icon size={27} />
                    </div>

                    <h3 className="mb-4 text-lg font-bold text-[#102B46]">
                      {value.title}
                    </h3>

                    <p className="text-sm leading-7 text-gray-600">
                      {value.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-6 pb-20 md:pb-28">
          <div className="mx-auto max-w-7xl rounded-[2rem] bg-[#102B46] px-8 py-14 text-center md:px-16 md:py-20">
            <h2 className="mx-auto mb-6 max-w-2xl text-3xl font-bold text-white md:text-4xl">
              Let's Find the Right Solar Solution for You.
            </h2>

            <p className="mx-auto mb-9 max-w-xl leading-8 text-white/70">
              Tell us about your energy needs and let's discuss
              how we can help.
            </p>

            <Link
              href="/booking"
              className="inline-flex items-center gap-3 rounded-full bg-[#B9E769] px-8 py-4 font-semibold text-[#102B46] transition hover:bg-white"
            >
              Book a Consultation
              <ArrowUpRight size={19} />
            </Link>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}
