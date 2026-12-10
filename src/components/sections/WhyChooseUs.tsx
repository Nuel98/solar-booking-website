
"use client";

import { motion } from "motion/react";
import {
  ShieldCheck,
  SlidersHorizontal,
  Headphones,
  BadgeCheck,
  ArrowUpRight,
} from "lucide-react";

const benefits = [
  {
    number: "01",
    title: "Tailored Energy Solutions",
    description:
      "Every property has different energy needs. We help you choose a solar solution designed around your power requirements and budget.",
    icon: SlidersHorizontal,
  },
  {
    number: "02",
    title: "Professional Installation",
    description:
      "We focus on proper system design, quality components and careful installation to deliver dependable solar power.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Reliable Aftercare",
    description:
      "Our support doesn't end after installation. We provide maintenance and guidance to help keep your system performing efficiently.",
    icon: Headphones,
  },
  {
    number: "04",
    title: "Quality You Can Trust",
    description:
      "We prioritise practical recommendations, quality workmanship and solutions that deliver long-term value.",
    icon: BadgeCheck,
  },
];

export default function WhyChooseUs() {
  return (
    <section className="overflow-hidden bg-white px-5 py-24 sm:py-28 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <span className="text-xs font-bold tracking-[0.2em] text-[#648C38]">
            WHY CHOOSE US
          </span>

          <h2 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-[#102B46] sm:text-5xl">
            More Than Solar.
            <span className="text-[#8FCF45]"> A Better Energy Experience.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#64748B]">
            Choosing solar is an important investment. We make the journey
            easier with professional guidance, dependable installation
            and support you can count on.
          </p>
        </motion.div>

        {/* Benefits */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.article
                key={benefit.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: index * 0.1 }}
                whileHover={{ y: -7 }}
                className="group rounded-3xl border border-[#E8EDE8] bg-[#F8FAF8] p-7 transition-all duration-300 hover:border-[#B9E769] hover:bg-white hover:shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B9E769]/25 text-[#174F43] transition-colors duration-300 group-hover:bg-[#B9E769]">
                    <Icon size={26} strokeWidth={1.8} />
                  </div>

                  <span className="text-sm font-bold text-[#B6C1B9]">
                    {benefit.number}
                  </span>
                </div>

                <h3 className="mt-8 text-xl font-bold leading-snug text-[#102B46]">
                  {benefit.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#64748B]">
                  {benefit.description}
                </p>

                <div className="mt-7 flex items-center justify-end">
                  <ArrowUpRight
                    size={20}
                    className="text-[#8FCF45] transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                  />
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-16 flex flex-col items-center justify-between gap-6 rounded-3xl bg-[#102B46] p-8 sm:flex-row sm:p-10"
        >
          <div>
            <h3 className="text-2xl font-bold text-white sm:text-3xl">
              Ready to make the switch to solar?
            </h3>

            <p className="mt-3 text-sm leading-7 text-white/65">
              Let's find a dependable energy solution for your property.
            </p>
          </div>

          <a
            href="/booking"
            className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#B9E769] px-7 py-4 text-sm font-bold text-[#102B46] transition-all duration-300 hover:-translate-y-1 hover:bg-white"
          >
            Talk to Our Team
            <ArrowUpRight size={18} />
          </a>
        </motion.div>

      </div>
    </section>
  );
}
