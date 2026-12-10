
"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { MessageCircle, Star, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Testimonial = {
  id: string;
  customer_name: string;
  customer_role: string | null;
  message: string;
  rating: number | null;
};

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTestimonials() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("testimonials")
        .select("id, customer_name, customer_role, message, rating")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });

      if (error) {
        console.error("Error loading testimonials:", error);
      } else {
        setTestimonials((data ?? []) as Testimonial[]);
      }

      setLoading(false);
    }

    loadTestimonials();
  }, []);

  return (
    <section className="bg-[#F5F7F5] px-5 py-24 sm:py-28 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <span className="text-xs font-bold tracking-[0.2em] text-[#648C38]">
            CUSTOMER EXPERIENCES
          </span>

          <h2 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-[#102B46] sm:text-5xl">
            Trusted Service.
            <span className="text-[#8FCF45]"> Real Experiences.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#64748B]">
            We believe every successful solar project should deliver
            confidence, dependable performance and a positive customer
            experience.
          </p>
        </motion.div>

        {loading ? (
          <div className="rounded-3xl bg-white px-6 py-16 text-center text-gray-500">
            Loading customer experiences...
          </div>
        ) : testimonials.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <motion.article
                key={testimonial.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: index * 0.1 }}
                className="rounded-3xl border border-[#E4EAE4] bg-white p-8 shadow-sm"
              >
                <MessageCircle size={32} className="text-[#8FCF45]" />

                {testimonial.rating != null && testimonial.rating > 0 && (
                  <div className="mt-6 flex gap-1">
                    {Array.from({
                      length: Math.min(5, Math.max(0, testimonial.rating)),
                    }).map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        fill="#B9E769"
                        className="text-[#8FCF45]"
                      />
                    ))}
                  </div>
                )}

                <p className="mt-5 text-sm leading-8 text-[#64748B]">
                  "{testimonial.message}"
                </p>

                <div className="mt-7 border-t border-[#E8EDE8] pt-5">
                  <h3 className="font-bold text-[#102B46]">
                    {testimonial.customer_name}
                  </h3>

                  {testimonial.customer_role && (
                    <p className="mt-1 text-xs text-[#64748B]">
                      {testimonial.customer_role}
                    </p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#C9D8C9] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B9E769]/25 text-[#174F43]">
              <MessageCircle size={29} />
            </div>

            <h3 className="mt-6 text-xl font-bold text-[#102B46]">
              Customer stories will appear here.
            </h3>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#64748B]">
              We're preparing a collection of genuine customer experiences.
              Check back soon.
            </p>

            <Link
              href="/booking"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#B9E769] px-6 py-3.5 text-sm font-bold text-[#102B46] transition hover:bg-[#A6D957]"
            >
              Start Your Solar Journey
              <ArrowUpRight size={17} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
