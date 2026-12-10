
"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  Upload,
  Loader2,
  Eye,
  EyeOff,
  Image as ImageIcon,
} from "lucide-react";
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
  created_at?: string;
  updated_at?: string;
};

type Props = {
  initialServices: Service[];
};

const emptyForm = {
  title: "",
  slug: "",
  summary: "",
  description: "",
  features: "",
  icon: "",
  image_url: "",
  is_published: false,
  sort_order: 0,
};

export default function ServicesManagement({
  initialServices,
}: Props) {
  const supabase = createClient();

  const [services, setServices] = useState<Service[]>(initialServices);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-[#102B46] outline-none focus:border-[#174F43] focus:ring-2 focus:ring-[#174F43]/10";

  const labelClass = "text-sm font-medium text-[#102B46]";

  function createSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function handleTitleChange(value: string) {
    setForm((current) => ({
      ...current,
      title: value,
      slug: editingId ? current.slug : createSlug(value),
    }));
  }

  function openNewForm() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      sort_order: services.length,
    });
    setError("");
    setMessage("");
    setFormOpen(true);
  }

  function openEditForm(service: Service) {
    setEditingId(service.id);
    setForm({
      title: service.title,
      slug: service.slug,
      summary: service.summary ?? "",
      description: service.description ?? "",
      features: service.features?.join("\n") ?? "",
      icon: service.icon ?? "",
      image_url: service.image_url ?? "",
      is_published: service.is_published,
      sort_order: service.sort_order,
    });
    setError("");
    setMessage("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>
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
      setError("Choose a JPG, PNG, WebP or AVIF image.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("The image must not exceed 10 MB.");
      return;
    }

    setUploading(true);

    try {
      const extension = file.name.split(".").pop() || "jpg";
      const filePath = `services/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("website-media")
        .upload(filePath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("website-media")
        .getPublicUrl(filePath);

      setForm((current) => ({
        ...current,
        image_url: data.publicUrl,
      }));

      setMessage("Image uploaded. Save the service to apply it.");
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload image."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      title: form.title.trim(),
      slug: createSlug(form.slug),
      summary: form.summary.trim() || null,
      description: form.description.trim() || null,
      features: form.features
        .split("\n")
        .map((feature) => feature.trim())
        .filter(Boolean),
      icon: form.icon.trim() || null,
      image_url: form.image_url || null,
      is_published: form.is_published,
      sort_order: Number(form.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    if (!payload.title || !payload.slug) {
      setError("Please provide a service title.");
      setSaving(false);
      return;
    }

    try {
      if (editingId) {
        const { data, error: updateError } = await supabase
          .from("services")
          .update(payload)
          .eq("id", editingId)
          .select("*")
          .single();

        if (updateError) throw updateError;

        setServices((current) =>
          current
            .map((service) =>
              service.id === editingId ? (data as Service) : service
            )
            .sort((a, b) => a.sort_order - b.sort_order)
        );

        setMessage("Service updated successfully.");
      } else {
        const { data, error: insertError } = await supabase
          .from("services")
          .insert(payload)
          .select("*")
          .single();

        if (insertError) throw insertError;

        setServices((current) =>
          [...current, data as Service].sort(
            (a, b) => a.sort_order - b.sort_order
          )
        );

        setMessage("Service created successfully.");
      }

      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save service."
      );
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(service: Service) {
    setError("");
    setMessage("");

    const { data, error: updateError } = await supabase
      .from("services")
      .update({
        is_published: !service.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", service.id)
      .select("*")
      .single();

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setServices((current) =>
      current.map((item) =>
        item.id === service.id ? (data as Service) : item
      )
    );

    setMessage(
      service.is_published
        ? "Service unpublished."
        : "Service published."
    );
  }

  async function deleteService(service: Service) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${service.title}"? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(service.id);
    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("services")
      .delete()
      .eq("id", service.id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setServices((current) =>
        current.filter((item) => item.id !== service.id)
      );
      setMessage("Service deleted successfully.");
    }

    setDeletingId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-[#102B46]">
            All Services
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {services.length} {services.length === 1 ? "service" : "services"}{" "}
            in your database.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#174F43] px-5 py-3 text-sm font-semibold text-white hover:bg-[#123F36]"
        >
          <Plus size={18} />
          Add New Service
        </button>
      </div>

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

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl border border-gray-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#102B46]">
                {editingId ? "Edit Service" : "Add New Service"}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Enter the information for this service.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="title">
                Service Title *
              </label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={(event) => handleTitleChange(event.target.value)}
                className={inputClass}
                placeholder="Enter service title"
                required
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="slug">
                URL Slug
              </label>
              <input
                id="slug"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                className={inputClass}
                placeholder="service-url"
                required
              />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="summary">
              Short Summary
            </label>
            <textarea
              id="summary"
              name="summary"
              rows={2}
              value={form.summary}
              onChange={handleChange}
              className={inputClass}
              placeholder="A short introduction to this service."
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="description">
              Full Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              value={form.description}
              onChange={handleChange}
              className={inputClass}
              placeholder="Describe what this service involves."
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="features">
              Service Features
            </label>
            <textarea
              id="features"
              name="features"
              rows={4}
              value={form.features}
              onChange={handleChange}
              className={inputClass}
              placeholder={"Enter one feature per line"}
            />
            <p className="mt-2 text-xs text-gray-500">
              Enter each feature on a separate line.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="icon">
                Icon Name (optional)
              </label>
              <input
                id="icon"
                name="icon"
                value={form.icon}
                onChange={handleChange}
                className={inputClass}
                placeholder="e.g. solar-panel"
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="sort_order">
                Display Order
              </label>
              <input
                id="sort_order"
                name="sort_order"
                type="number"
                value={form.sort_order}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Service Image</label>

            <div className="mt-2 flex flex-wrap items-center gap-4">
              {form.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={form.image_url}
                  alt="Service preview"
                  className="h-24 w-36 rounded-lg border border-gray-200 object-cover"
                />
              ) : (
                <div className="flex h-24 w-36 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50">
                  <ImageIcon className="text-gray-400" size={28} />
                </div>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-4 py-3 text-sm font-medium text-[#102B46] hover:bg-gray-50">
                {uploading ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Upload size={17} />
                )}
                {uploading ? "Uploading..." : "Upload Image"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm text-[#102B46]">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  is_published: event.target.checked,
                }))
              }
              className="h-4 w-4 accent-[#174F43]"
            />
            Publish this service on the website
          </label>

          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-lg bg-[#174F43] px-5 py-3 text-sm font-semibold text-white hover:bg-[#123F36] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {saving ? "Saving..." : "Save Service"}
            </button>
          </div>
        </form>
      )}

      {services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <ImageIcon className="mx-auto text-gray-400" size={36} />
          <h3 className="mt-4 font-semibold text-[#102B46]">
            No services added yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Add your first service to start managing your website content.
          </p>
          <button
            type="button"
            onClick={openNewForm}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#174F43] px-5 py-3 text-sm font-semibold text-white hover:bg-[#123F36]"
          >
            <Plus size={18} />
            Add Your First Service
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div className="flex h-20 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 sm:w-28">
                {service.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={service.image_url}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageIcon className="text-gray-400" size={28} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-[#102B46]">
                    {service.title}
                  </h3>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      service.is_published
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {service.is_published ? "Published" : "Draft"}
                  </span>
                </div>

                <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                  {service.summary || service.description || "No description added."}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  URL: /services/{service.slug} · Order: {service.sort_order}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublished(service)}
                  title={
                    service.is_published ? "Unpublish service" : "Publish service"
                  }
                  className="rounded-lg border border-gray-200 p-2.5 text-gray-600 hover:bg-gray-50"
                >
                  {service.is_published ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openEditForm(service)}
                  className="rounded-lg border border-gray-200 p-2.5 text-[#174F43] hover:bg-gray-50"
                  title="Edit service"
                >
                  <Pencil size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => deleteService(service)}
                  disabled={deletingId === service.id}
                  className="rounded-lg border border-red-100 p-2.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                  title="Delete service"
                >
                  {deletingId === service.id ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Trash2 size={17} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
