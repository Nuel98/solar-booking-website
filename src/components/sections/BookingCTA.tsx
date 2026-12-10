"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, CalendarDays } from "lucide-react";

export default function BookingCTA() {
  return (
    <section className="bg-[#F5F7F5] px-6 py-20 md:py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-[2rem] bg-[#102B46] px-8 py-16 text-center md:px-16 md:py-24"
        >
          {/* Decorative background elements */}
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#174F43] opacity-40 blur-3xl" />

          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#B9E769] opacity-10 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-3xl">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B9E769] text-[#102B46]">
              <CalendarDays size={26} />
            </div>

            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#B9E769]">
              Let's Get Started
            </p>

            <h2 className="mb-6 text-3xl font-bold leading-tight text-white md:text-5xl">
              Ready to Make the Switch to Reliable Solar Energy?
            </h2>

            <p className="mx-auto mb-10 max-w-2xl text-base leading-8 text-white/70 md:text-lg">
              Let's discuss your energy needs and find a solar solution
              that works for your home or business.
            </p>

            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center gap-3 rounded-full bg-[#B9E769] px-8 py-4 font-semibold text-[#102B46] transition hover:bg-white"
              >
                Book a Consultation
                <ArrowUpRight size={19} />
              </Link>

              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full border border-white/30 px-8 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}