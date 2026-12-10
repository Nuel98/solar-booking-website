"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  MapPin,
  CheckCircle2,
  Send,
  Zap,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import SiteLayout from "@/components/layout/SiteLayout";

const bookingSchema = z.object({
  fullName: z.string().min(2, "Please enter your full name."),
  email: z.string().email("Enter a valid email address."),
  phone: z.string().min(7, "Enter a valid phone number."),
  service: z.string().min(1, "Please select a service."),
  propertyType: z.string().min(1, "Please select your property type."),
  location: z.string().min(3, "Please enter your location."),
  bookingDate: z.string().min(1, "Please select a preferred date."),
  bookingTime: z.string().min(1, "Please select a preferred time."),
  message: z.string().min(10, "Please provide at least 10 characters."),
});

type BookingFormData = z.infer<typeof bookingSchema>;

export default function BookingPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [minBookingDate, setMinBookingDate] = useState("");

  useEffect(() => {
    const today = new Date();

    const localDate = new Date(
      today.getTime() - today.getTimezoneOffset() * 60000
    )
      .toISOString()
      .slice(0, 10);

    setMinBookingDate(localDate);
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
  });

  const onSubmit = async (data: BookingFormData) => {
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const supabase = createClient();

      const { error } = await supabase.from("bookings").insert({
        full_name: data.fullName,
        email: data.email,
        phone: data.phone,
        service: data.service,
        property_type: data.propertyType,
        location: data.location,
        booking_date: data.bookingDate,
        booking_time: data.bookingTime,
        message: data.message,
      });

      if (error) {
        throw error;
      }

      setSubmitted(true);
      reset();
    } catch (error) {
      console.error("Booking submission error:", error);

      setSubmitError(
        "We couldn't submit your booking request. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-[#F5F7F5] px-4 py-4 text-sm text-[#102B46] outline-none transition focus:border-[#174F43]";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#102B46]";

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
                Book a Consultation
              </p>

              <h1 className="mb-7 text-4xl font-bold leading-tight text-white md:text-6xl">
                Let's Plan Your Solar Energy Solution.
              </h1>

              <p className="max-w-2xl text-base leading-8 text-white/70 md:text-lg">
                Tell us a little about your energy requirements and
                choose a convenient date for a consultation.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Booking form */}
        <section className="px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.75fr_1.25fr]">
            {/* Information panel */}
            <motion.div
              initial={{ opacity: 0, x: -25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                Start Here
              </p>

              <h2 className="mb-6 text-3xl font-bold leading-tight text-[#102B46] md:text-4xl">
                Tell Us What You Need.
              </h2>

              <p className="mb-10 leading-8 text-gray-600">
                Whether you need a new solar installation, maintenance
                or professional guidance, provide your details so
                we can understand your requirements.
              </p>

              <div className="space-y-7">
                <div className="flex gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B9E769]/40 text-[#174F43]">
                    <Zap size={24} />
                  </div>

                  <div>
                    <h3 className="mb-2 font-bold text-[#102B46]">
                      Choose Your Service
                    </h3>
                    <p className="text-sm leading-7 text-gray-600">
                      Tell us whether you need installation,
                      maintenance or consultation.
                    </p>
                  </div>
                </div>

                <div className="flex gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B9E769]/40 text-[#174F43]">
                    <CalendarDays size={24} />
                  </div>

                  <div>
                    <h3 className="mb-2 font-bold text-[#102B46]">
                      Choose a Preferred Date
                    </h3>
                    <p className="text-sm leading-7 text-gray-600">
                      Select a date and time that works best for you.
                    </p>
                  </div>
                </div>

                <div className="flex gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B9E769]/40 text-[#174F43]">
                    <MapPin size={24} />
                  </div>

                  <div>
                    <h3 className="mb-2 font-bold text-[#102B46]">
                      Share Your Location
                    </h3>
                    <p className="text-sm leading-7 text-gray-600">
                      Let us know where the property is located.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-10 rounded-2xl bg-[#102B46] p-7">
                <div className="mb-4 flex items-center gap-3 text-[#B9E769]">
                  <Clock size={22} />
                  <span className="font-semibold">Booking Notice</span>
                </div>

                <p className="text-sm leading-7 text-white/70">
                  Your selected date and time are preferences.
                  A booking will only be confirmed after the
                  business reviews and accepts your request.
                </p>
              </div>
            </motion.div>

            {/* Form panel */}
            <motion.div
              initial={{ opacity: 0, x: 25 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="rounded-[2rem] bg-white p-7 shadow-sm md:p-10"
            >
              <div className="mb-8">
                <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                  Consultation Request
                </p>

                <h2 className="text-2xl font-bold text-[#102B46] md:text-3xl">
                  Booking Information
                </h2>

                <p className="mt-3 text-sm leading-7 text-gray-600">
                  Fields marked with an asterisk (*) are required.
                </p>
              </div>

              {submitted ? (
                <div className="rounded-2xl border border-[#B9E769] bg-[#F5F7F5] p-7">
                  <CheckCircle2
                    size={42}
                    className="mb-5 text-[#174F43]"
                  />

                  <h3 className="mb-3 text-xl font-bold text-[#102B46]">
                    Booking Request Received!
                  </h3>

                  <p className="leading-7 text-gray-600">
                    Your booking request has been received. Your
                    preferred date and time are not yet confirmed;
                    we'll review your request and get back to you.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setSubmitError("");
                    }}
                    className="mt-6 font-semibold text-[#174F43] hover:underline"
                  >
                    Make another booking request
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-7"
                >
                  {/* Customer information */}
                  <div>
                    <h3 className="mb-5 border-b border-gray-100 pb-4 font-bold text-[#102B46]">
                      01. Personal Information
                    </h3>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className={labelClass}>
                          Full Name *
                        </label>
                        <input
                          {...register("fullName")}
                          placeholder="Enter your full name"
                          className={inputClass}
                        />
                        {errors.fullName && (
                          <p className="mt-2 text-xs text-red-600">
                            {errors.fullName.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>
                          Email Address *
                        </label>
                        <input
                          {...register("email")}
                          type="email"
                          placeholder="you@example.com"
                          className={inputClass}
                        />
                        {errors.email && (
                          <p className="mt-2 text-xs text-red-600">
                            {errors.email.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>
                          Phone Number *
                        </label>
                        <input
                          {...register("phone")}
                          type="tel"
                          placeholder="Enter phone number"
                          className={inputClass}
                        />
                        {errors.phone && (
                          <p className="mt-2 text-xs text-red-600">
                            {errors.phone.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Service details */}
                  <div>
                    <h3 className="mb-5 border-b border-gray-100 pb-4 font-bold text-[#102B46]">
                      02. Service Requirements
                    </h3>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Service Required *
                        </label>

                        <select
                          {...register("service")}
                          defaultValue=""
                          className={inputClass}
                        >
                          <option value="" disabled>
                            Select a service
                          </option>
                          <option value="Solar Installation">
                            Solar Installation
                          </option>
                          <option value="Solar Maintenance">
                            Solar Maintenance
                          </option>
                          <option value="Energy Consultation">
                            Energy Consultation
                          </option>
                        </select>

                        {errors.service && (
                          <p className="mt-2 text-xs text-red-600">
                            {errors.service.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>
                          Property Type *
                        </label>

                        <select
                          {...register("propertyType")}
                          defaultValue=""
                          className={inputClass}
                        >
                          <option value="" disabled>
                            Select property type
                          </option>
                          <option value="Residential">
                            Residential
                          </option>
                          <option value="Commercial">
                            Commercial
                          </option>
                          <option value="Industrial">
                            Industrial
                          </option>
                          <option value="Other">
                            Other
                          </option>
                        </select>

                        {errors.propertyType && (
                          <p className="mt-2 text-xs text-red-600">
                            {errors.propertyType.message}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label className={labelClass}>
                          Property Location *
                        </label>

                        <input
                          {...register("location")}
                          placeholder="Enter your city, area or address"
                          className={inputClass}
                        />

                        {errors.location && (
                          <p className="mt-2 text-xs text-red-600">
                            {errors.location.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Appointment preferences */}
                  <div>
                    <h3 className="mb-5 border-b border-gray-100 pb-4 font-bold text-[#102B46]">
                      03. Preferred Appointment
                    </h3>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Preferred Date *
                        </label>

                        <input
                          {...register("bookingDate")}
                          type="date"
                          min={minBookingDate}
                          className={inputClass}
                        />

                        {errors.bookingDate && (
                          <p className="mt-2 text-xs text-red-600">
                            {errors.bookingDate.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className={labelClass}>
                          Preferred Time *
                        </label>

                        <input
                          {...register("bookingTime")}
                          type="time"
                          className={inputClass}
                        />

                        {errors.bookingTime && (
                          <p className="mt-2 text-xs text-red-600">
                            {errors.bookingTime.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Additional information */}
                  <div>
                    <h3 className="mb-5 border-b border-gray-100 pb-4 font-bold text-[#102B46]">
                      04. Additional Information
                    </h3>

                    <label className={labelClass}>
                      Describe Your Energy Needs *
                    </label>

                    <textarea
                      {...register("message")}
                      rows={5}
                      placeholder="Tell us about your current power situation, appliances, energy requirements or any other relevant details..."
                      className={`${inputClass} resize-none`}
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
                    className="inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#102B46]
                     px-8 py-4 font-semibold text-white transition hover:bg-[#174F43] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting
                      ? "Submitting Request..."
                      : "Submit Booking Request"}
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
            <h2 className="mx-auto mb-6 max-w-2xl text-3xl font-bold text-white md:text-4xl">
              Have Questions Before Booking?
            </h2>

            <p className="mx-auto mb-9 max-w-xl leading-8 text-white/75">
              Visit our contact page if you need more information
              before making your consultation request.
            </p>

            <Link
              href="/contact"
              className="inline-flex items-center gap-3 rounded-full bg-[#B9E769] px-8 py-4 font-semibold text-[#102B46] transition hover:bg-white"
            >
              Contact Us
              <ArrowUpRight size={19} />
            </Link>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}