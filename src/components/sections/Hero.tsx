
"use client";

import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, CheckCircle2, Play } from "lucide-react";

const heroContent = {
  eyebrow: "SMART ENERGY. BETTER LIVING.",
  title: "Power Your Life With",
  highlight: "Clean Energy.",
  description:
    "Reliable solar installation, expert maintenance and professional energy consultations designed to keep your home and business powered.",
  primaryAction: "Book a Consultation",
  secondaryAction: "Explore Our Services",
};

export default function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-[760px] items-center overflow-hidden bg-[#102B46] pt-28 sm:min-h-[800px]"
    >
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=2400&q=90')",
        }}
      />

      {/* Image overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#081C2D] via-[#102B46]/90 to-[#102B46]/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#102B46]/70 via-transparent to-[#102B46]/20" />

      {/* Decorative glow */}
      <div className="absolute -left-32 top-1/3 h-80 w-80 rounded-full bg-[#B9E769]/10 blur-[100px]" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-5 py-24 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">

        {/* Hero content */}
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#B9E769]/30 bg-[#B9E769]/10 px-4 py-2"
          >
            <span className="h-2 w-2 rounded-full bg-[#B9E769]" />
            <span className="text-xs font-bold tracking-[0.16em] text-[#D7F5A4]">
              {heroContent.eyebrow}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12 }}
            className="text-5xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl lg:text-7xl xl:text-[82px]"
          >
            {heroContent.title}{" "}
            <span className="text-[#B9E769]">
              {heroContent.highlight}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg"
          >
            {heroContent.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-10 flex flex-col gap-4 sm:flex-row"
          >
            <a
              href="#booking"
              className="group flex items-center justify-center gap-3 rounded-full bg-[#B9E769] px-7 py-4 font-bold text-[#102B46] transition-all duration-300 hover:-translate-y-1 hover:bg-white"
            >
              {heroContent.primaryAction}
              <ArrowUpRight
                size={19}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>

            <a
              href="#services"
              className="flex items-center justify-center gap-3 rounded-full border border-white/30 px-7 py-4 font-semibold text-white transition-all duration-300 hover:border-[#B9E769] hover:bg-white/10"
            >
              {heroContent.secondaryAction}
              <ArrowRight size={18} />
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.65 }}
            className="mt-12 flex flex-wrap gap-x-7 gap-y-4"
          >
            {[
              "Professional Installation",
              "Expert Consultation",
              "Reliable Maintenance",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#B9E769]" />
                <span className="text-xs font-medium text-white/80">
                  {item}
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Floating information card */}
        <motion.div
          initial={{ opacity: 0, x: 35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="hidden justify-end lg:flex"
        >
          <div className="w-full max-w-[340px] rounded-3xl border border-white/20 bg-white/10 p-7 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-white/70">
                ENERGY SOLUTIONS
              </span>
              <span className="rounded-full bg-[#B9E769]/20 px-3 py-1 text-[10px] font-bold text-[#D7F5A4]">
                SMART POWER
              </span>
            </div>

            <h3 className="mt-7 text-2xl font-bold leading-snug text-white">
              Your Energy.
              <br />
              Your Control.
              <br />
              Your Future.
            </h3>

            <p className="mt-4 text-sm leading-7 text-white/65">
              Take the next step towards dependable, efficient and sustainable power.
            </p>

            <a
              href="#booking"
              className="mt-7 flex items-center justify-between rounded-xl bg-white/10 p-4 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              Start your solar journey
              <ArrowUpRight size={19} className="text-[#B9E769]" />
            </a>
          </div>
        </motion.div>
      </div>

      {/* Bottom scroll indicator */}
      <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
        <span className="text-[9px] font-bold tracking-[0.25em] text-white/50">
          SCROLL TO EXPLORE
        </span>
        <div className="h-9 w-5 rounded-full border border-white/40 p-1">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="mx-auto h-1.5 w-1.5 rounded-full bg-[#B9E769]"
          />
        </div>
      </div>
    </section>
  );
}
