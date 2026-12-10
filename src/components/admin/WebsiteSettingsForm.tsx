
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Save, Upload, Loader2, Image as ImageIcon } from "lucide-react";

type WebsiteSettings = {
  id: number;
  business_name: string | null;
  tagline: string | null;
  logo_url: string | null;
  contact_email: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  service_areas: string[] | null;
  mission: string | null;
  vision: string | null;
  about_intro: string | null;
};

type Props = {
  initialSettings: WebsiteSettings;
};

export default function WebsiteSettingsForm({ initialSettings }: Props) {
  const supabase = createClient();

  const [form, setForm] = useState({
    business_name: initialSettings.business_name ?? "",
    tagline: initialSettings.tagline ?? "",
    logo_url: initialSettings.logo_url ?? "",
    contact_email: initialSettings.contact_email ?? "",
    phone: initialSettings.phone ?? "",
    whatsapp: initialSettings.whatsapp ?? "",
    address: initialSettings.address ?? "",
    service_areas: initialSettings.service_areas?.join(", ") ?? "",
    mission: initialSettings.mission ?? "",
    vision: initialSettings.vision ?? "",
    about_intro: initialSettings.about_intro ?? "",
  });

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleLogoUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, WebP or AVIF image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("The image must not exceed 10 MB.");
      return;
    }

    setUploading(true);

    try {
      const fileExtension = file.name.split(".").pop() || "png";
      const filePath = `branding/logo-${Date.now()}.${fileExtension}`;

      const { error: uploadError } = await supabase.storage
        .from("website-media")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: true,
          contentType: file.type,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("website-media")
        .getPublicUrl(filePath);

      setForm((current) => ({
        ...current,
        logo_url: data.publicUrl,
      }));

      setMessage("Logo uploaded. Save your settings to apply it.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload logo."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const { error: updateError } = await supabase
        .from("site_settings")
        .update({
          business_name: form.business_name.trim(),
          tagline: form.tagline.trim(),
          logo_url: form.logo_url || null,
          contact_email: form.contact_email.trim(),
          phone: form.phone.trim(),
          whatsapp: form.whatsapp.trim(),
          address: form.address.trim(),
          service_areas: form.service_areas
            .split(",")
            .map((area) => area.trim())
            .filter(Boolean),
          mission: form.mission.trim(),
          vision: form.vision.trim(),
          about_intro: form.about_intro.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", initialSettings.id);

      if (updateError) throw updateError;

      setMessage("Website settings saved successfully.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save website settings."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-[#102B46] outline-none transition focus:border-[#174F43] focus:ring-2 focus:ring-[#174F43]/10";

  const labelClass = "text-sm font-medium text-[#102B46]";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-[#102B46]">
          Business Identity
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Your business name, tagline and logo.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="business_name">
              Business Name
            </label>
            <input
              id="business_name"
              name="business_name"
              value={form.business_name}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="tagline">
              Tagline
            </label>
            <input
              id="tagline"
              name="tagline"
              value={form.tagline}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-6">
          <label className={labelClass}>Business Logo</label>

          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-24 w-32 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
              {form.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.logo_url}
                  alt="Business logo preview"
                  className="h-full w-full object-contain p-2"
                />
              ) : (
                <ImageIcon className="text-gray-400" size={30} />
              )}
            </div>

            <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-[#102B46] hover:bg-gray-50">
              {uploading ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Upload size={17} />
              )}
              {uploading ? "Uploading..." : "Upload Logo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleLogoUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            JPG, PNG, WebP or AVIF. Maximum size: 10 MB.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-[#102B46]">
          Contact Information
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          How customers can reach your business.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label className={labelClass} htmlFor="contact_email">
              Business Email
            </label>
            <input
              id="contact_email"
              name="contact_email"
              type="email"
              value={form.contact_email}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="phone">
              Phone Number
            </label>
            <input
              id="phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="whatsapp">
              WhatsApp Number
            </label>
            <input
              id="whatsapp"
              name="whatsapp"
              value={form.whatsapp}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="address">
              Business Address
            </label>
            <input
              id="address"
              name="address"
              value={form.address}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-5">
          <label className={labelClass} htmlFor="service_areas">
            Service Areas
          </label>
          <input
            id="service_areas"
            name="service_areas"
            value={form.service_areas}
            onChange={handleChange}
            placeholder="e.g. Lagos, Ogun, Ibadan"
            className={inputClass}
          />
          <p className="mt-2 text-xs text-gray-500">
            Separate locations with commas.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-[#102B46]">
          About Your Business
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Your mission, vision and introductory description.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label className={labelClass} htmlFor="about_intro">
              About Introduction
            </label>
            <textarea
              id="about_intro"
              name="about_intro"
              rows={4}
              value={form.about_intro}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="mission">
              Our Mission
            </label>
            <textarea
              id="mission"
              name="mission"
              rows={3}
              value={form.mission}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="vision">
              Our Vision
            </label>
            <textarea
              id="vision"
              name="vision"
              rows={3}
              value={form.vision}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || uploading}
          className="inline-flex items-center gap-2 rounded-lg bg-[#174F43] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#123F36] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Save size={18} />
          )}
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}
