
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowUpRight,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Send,
  CheckCircle2,
  Clock,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import SiteLayout from "@/components/layout/SiteLayout";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your full name."),
  email: z.string().email("Please enter a valid email address."),
  phone: z.string().min(7, "Please enter a valid phone number."),
  subject: z.string().min(3, "Please enter a subject."),
  message: z.string().min(10, "Your message must be at least 10 characters."),
});

type ContactFormData = z.infer<typeof contactSchema>;

type BusinessProfile = {
  contact_email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  service_areas: string | null;
};

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [businessProfile, setBusinessProfile] =
    useState<BusinessProfile | null>(null);

  const [profileLoading, setProfileLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  // Load business contact information from Supabase
  useEffect(() => {
    let isMounted = true;

    async function loadBusinessProfile() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("site_settings")
          .select(
            "contact_email, phone, whatsapp, address, service_areas"
          )
          .limit(1)
          .maybeSingle();

        if (error) {
          throw error;
        }

        if (isMounted && data) {
          setBusinessProfile(data);
        }
      } catch (error) {
        console.error(
          "Unable to load business profile:",
          error
        );
      } finally {
        if (isMounted) {
          setProfileLoading(false);
        }
      }
    }

    loadBusinessProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // Format WhatsApp number
  const whatsappNumber = businessProfile?.whatsapp?.replace(
    /[^0-9]/g,
    ""
  );

  // Submit contact enquiry
  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const supabase = createClient();

      const { error } = await supabase
        .from("contact_messages")
        .insert({
          name: data.name,
          email: data.email,
          phone: data.phone,
          subject: data.subject,
          message: data.message,
        });

      if (error) {
        throw error;
      }

      setSubmitted(true);
      reset();
    } catch (error) {
      console.error("Contact submission error:", error);

      setSubmitError(
        "We couldn't send your enquiry. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <main className="bg-[#F5F7F5]">

        {/* Hero */}
        <section className="relative overflow-hidden bg-[#102B46] px-6 pb-24 pt-36 md:pb-32 md:pt-44">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#174F43] opacity-40 blur-3xl" />

          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#B9E769] opacity-10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="max-w-3xl"
            >
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-[#B9E769]">
                Get in Touch
              </p>

              <h1 className="mb-7 text-4xl font-bold leading-tight text-white md:text-6xl">
                Let's Talk About Your Energy Needs.
              </h1>

              <p className="max-w-2xl text-base leading-8 text-white/70 md:text-lg">
                Have a question or need help choosing a solar solution?
                Send us a message and let's start a conversation.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Contact Content */}
        <section className="px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">

            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, x: -25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                Contact Information
              </p>

              <h2 className="mb-5 text-3xl font-bold text-[#102B46]">
                We'd Love to Hear From You.
              </h2>

              <p className="mb-10 leading-8 text-gray-600">
                Whether you're planning a new solar installation,
                need maintenance or simply want some guidance,
                we're ready to hear about your requirements.
              </p>

              <div className="space-y-5">

                {/* Email Enquiries */}
                <div className="flex gap-5 rounded-2xl bg-white p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B9E769]/30 text-[#174F43]">
                    <Mail size={23} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="mb-2 font-bold text-[#102B46]">
                      Email Enquiries
                    </h3>

                    {profileLoading ? (
                      <p className="text-sm text-gray-500">
                        Loading contact information...
                      </p>
                    ) : businessProfile?.contact_email ? (
                      <a
                        href={`mailto:${businessProfile.contact_email}`}
                        className="break-all text-sm text-gray-600 transition hover:text-[#174F43]"
                      >
                        {businessProfile.contact_email}
                      </a>
                    ) : (
                      <p className="text-sm leading-6 text-gray-600">
                        Use the contact form to send us your enquiry.
                      </p>
                    )}
                  </div>
                </div>

                {/* Phone Enquiries */}
                <div className="flex gap-5 rounded-2xl bg-white p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B9E769]/30 text-[#174F43]">
                    <Phone size={23} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="mb-2 font-bold text-[#102B46]">
                      Phone Enquiries
                    </h3>

                    {profileLoading ? (
                      <p className="text-sm text-gray-500">
                        Loading contact information...
                      </p>
                    ) : businessProfile?.phone ? (
                      <a
                        href={`tel:${businessProfile.phone}`}
                        className="text-sm text-gray-600 transition hover:text-[#174F43]"
                      >
                        {businessProfile.phone}
                      </a>
                    ) : (
                      <p className="text-sm leading-6 text-gray-600">
                        Please use our online contact form.
                      </p>
                    )}

                    {whatsappNumber && (
                      <a
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 block text-sm font-semibold text-[#174F43] hover:underline"
                      >
                        Chat with us on WhatsApp
                      </a>
                    )}
                  </div>
                </div>

                {/* Service Location */}
                <div className="flex gap-5 rounded-2xl bg-white p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B9E769]/30 text-[#174F43]">
                    <MapPin size={23} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="mb-2 font-bold text-[#102B46]">
                      Service Location
                    </h3>

                    {profileLoading ? (
                      <p className="text-sm text-gray-500">
                        Loading location information...
                      </p>
                    ) : (
                      <>
                        {businessProfile?.address && (
                          <p className="text-sm leading-6 text-gray-600">
                            {businessProfile.address}
                          </p>
                        )}

                        {businessProfile?.service_areas && (
                          <p className="mt-2 text-sm leading-6 text-gray-600">
                            <strong>Service Areas:</strong>{" "}
                            {businessProfile.service_areas}
                          </p>
                        )}

                        {!businessProfile?.address &&
                          !businessProfile?.service_areas && (
                            <p className="text-sm leading-6 text-gray-600">
                              Contact us to confirm our service locations.
                            </p>
                          )}
                      </>
                    )}
                  </div>
                </div>

                {/* Consultation */}
                <div className="flex gap-5 rounded-2xl bg-white p-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B9E769]/30 text-[#174F43]">
                    <Clock size={23} />
                  </div>

                  <div>
                    <h3 className="mb-2 font-bold text-[#102B46]">
                      Consultation
                    </h3>

                    <p className="text-sm leading-6 text-gray-600">
                      You can request a consultation through our
                      online booking page.
                    </p>
                  </div>
                </div>

              </div>

              <Link
                href="/booking"
                className="mt-8 inline-flex items-center gap-3 font-semibold text-[#174F43] transition hover:gap-5"
              >
                Book a Consultation
                <ArrowUpRight size={19} />
              </Link>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="rounded-[2rem] bg-white p-7 shadow-sm md:p-10"
            >
              <div className="mb-8">
                <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                  Send an Enquiry
                </p>

                <h2 className="text-2xl font-bold text-[#102B46] md:text-3xl">
                  How Can We Help?
                </h2>

                <p className="mt-3 text-sm leading-7 text-gray-600">
                  Complete the form below with a few details about
                  what you need.
                </p>
              </div>

              {submitted ? (
                <div className="rounded-2xl border border-[#B9E769] bg-[#F5F7F5] p-7">
                  <CheckCircle2
                    size={38}
                    className="mb-4 text-[#174F43]"
                  />

                  <h3 className="mb-3 text-xl font-bold text-[#102B46]">
                    Your Enquiry Has Been Sent!
                  </h3>

                  <p className="leading-7 text-gray-600">
                    Thank you for contacting us. Your enquiry has been
                    received successfully. We'll get back to you as
                    soon as possible.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setSubmitError("");
                    }}
                    className="mt-6 font-semibold text-[#174F43] hover:underline"
                  >
                    Submit another enquiry
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#102B46]">
                        Full Name
                      </label>

                      <input
                        {...register("name")}
                        placeholder="Enter your name"
                        className="w-full rounded-xl border border-gray-200 bg-[#F5F7F5] px-4 py-4 text-sm outline-none transition focus:border-[#174F43]"
                      />

                      {errors.name && (
                        <p className="mt-2 text-xs text-red-600">
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#102B46]">
                        Email Address
                      </label>

                      <input
                        {...register("email")}
                        type="email"
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-gray-200 bg-[#F5F7F5] px-4 py-4 text-sm outline-none transition focus:border-[#174F43]"
                      />

                      {errors.email && (
                        <p className="mt-2 text-xs text-red-600">
                          {errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#102B46]">
                        Phone Number
                      </label>

                      <input
                        {...register("phone")}
                        type="tel"
                        placeholder="Enter phone number"
                        className="w-full rounded-xl border border-gray-200 bg-[#F5F7F5] px-4 py-4 text-sm outline-none transition focus:border-[#174F43]"
                      />

                      {errors.phone && (
                        <p className="mt-2 text-xs text-red-600">
                          {errors.phone.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#102B46]">
                        Subject
                      </label>

                      <input
                        {...register("subject")}
                        placeholder="What is your enquiry about?"
                        className="w-full rounded-xl border border-gray-200 bg-[#F5F7F5] px-4 py-4 text-sm outline-none transition focus:border-[#174F43]"
                      />

                      {errors.subject && (
                        <p className="mt-2 text-xs text-red-600">
                          {errors.subject.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#102B46]">
                      Your Message
                    </label>

                    <textarea
                      {...register("message")}
                      rows={6}
                      placeholder="Tell us more about your energy needs..."
                      className="w-full resize-none rounded-xl border border-gray-200 bg-[#F5F7F5] px-4 py-4 text-sm outline-none transition focus:border-[#174F43]"
                    />

                    {errors.message && (
                      <p className="mt-2 text-xs text-red-600">
                        {errors.message.message}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                      {submitError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#102B46] px-8 py-4 font-semibold text-white transition hover:bg-[#174F43] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting
                      ? "Sending Enquiry..."
                      : "Submit Enquiry"}

                    <Send size={18} />
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="px-6 pb-20 md:pb-28">
          <div className="mx-auto max-w-7xl rounded-[2rem] bg-[#174F43] px-8 py-14 text-center md:px-16 md:py-20">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B9E769] text-[#102B46]">
              <MessageCircle size={27} />
            </div>

            <h2 className="mx-auto mb-6 max-w-2xl text-3xl font-bold text-white md:text-4xl">
              Not Sure Where to Start?
            </h2>

            <p className="mx-auto mb-9 max-w-xl leading-8 text-white/75">
              Schedule a consultation and let's discuss your
              solar energy requirements.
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
