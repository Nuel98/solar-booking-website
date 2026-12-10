
"use client";

import { motion } from "motion/react";
import {
  MessageSquareText,
  ClipboardList,
  FileCheck,
  Sun,
  ArrowUpRight,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Initial Consultation",
    description:
      "Tell us about your power needs, property and expectations. We discuss your requirements and answer your questions.",
    icon: MessageSquareText,
  },
  {
    number: "02",
    title: "Energy Assessment",
    description:
      "We assess your energy consumption and identify a suitable solar system configuration for your needs.",
    icon: ClipboardList,
  },
  {
    number: "03",
    title: "Solution & Planning",
    description:
      "We recommend an appropriate solution, explain the proposed system and plan the installation.",
    icon: FileCheck,
  },
  {
    number: "04",
    title: "Installation & Support",
    description:
      "Our team carries out the installation and provides guidance on maintaining your solar system.",
    icon: Sun,
  },
];

export default function Process() {
  return (
    <section className="overflow-hidden bg-[#F5F7F5] px-5 py-24 sm:py-28 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <span className="text-xs font-bold tracking-[0.2em] text-[#648C38]">
            HOW WE WORK
          </span>

          <h2 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-[#102B46] sm:text-5xl">
            Your Journey to
            <span className="text-[#8FCF45]"> Reliable Solar Power.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#64748B]">
            We make the process straightforward, from understanding your
            energy requirements to installing a solution that works for you.
          </p>
        </motion.div>

        {/* Process steps */}
        <div className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-4">

          {/* Connecting line on desktop */}
          <div className="absolute left-[12%] right-[12%] top-8 hidden h-px border-t-2 border-dashed border-[#B9E769] lg:block" />

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.article
                key={step.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: index * 0.12 }}
                className="relative"
              >
                <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#DCE8D5] bg-white text-[#174F43] shadow-sm">
                  <Icon size={27} strokeWidth={1.8} />
                </div>

                <span className="mt-7 block text-xs font-bold tracking-[0.18em] text-[#8FCF45]">
                  STEP {step.number}
                </span>

                <h3 className="mt-3 text-xl font-bold text-[#102B46]">
                  {step.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-[#64748B]">
                  {step.description}
                </p>
              </motion.article>
            );
          })}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-20 flex flex-col items-center justify-between gap-6 rounded-3xl bg-[#102B46] p-8 sm:flex-row sm:p-10"
        >
          <div>
            <h3 className="text-2xl font-bold text-white sm:text-3xl">
              Let's get your solar journey started.
            </h3>
            <p className="mt-3 text-sm leading-7 text-white/65">
              Speak with us about your energy requirements.
            </p>
          </div>

          <a
            href="/booking"
            className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#B9E769] px-7 py-4 text-sm font-bold text-[#102B46] transition-all hover:-translate-y-1 hover:bg-white"
          >
            Book a Consultation
            <ArrowUpRight size={18} />
          </a>
        </motion.div>

      </div>
    </section>
  );
}
