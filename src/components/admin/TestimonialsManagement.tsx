
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Pencil, Plus, Star, Trash2, X } from "lucide-react";

type Testimonial = {
  id: string;
  customer_name: string;
  customer_role: string | null;
  message: string;
  rating: number | null;
  is_published: boolean | null;
  sort_order: number | null;
};

type Props = {
  initialTestimonials: Testimonial[];
};

const emptyForm = {
  customer_name: "",
  customer_role: "",
  message: "",
  rating: "5",
  is_published: false,
  sort_order: "0",
};

export default function TestimonialsManagement({
  initialTestimonials,
}: Props) {
  const supabase = createClient();

  const [testimonials, setTestimonials] =
    useState<Testimonial[]>(initialTestimonials);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  function startNew() {
    setEditingId(null);
    setForm(emptyForm);
    setNotice("");
    setShowForm(true);
  }

  function startEdit(item: Testimonial) {
    setEditingId(item.id);
    setForm({
      customer_name: item.customer_name,
      customer_role: item.customer_role ?? "",
      message: item.message,
      rating: String(item.rating ?? 5),
      is_published: item.is_published ?? false,
      sort_order: String(item.sort_order ?? 0),
    });
    setNotice("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setNotice("");

    const payload = {
      customer_name: form.customer_name.trim(),
      customer_role: form.customer_role.trim() || null,
      message: form.message.trim(),
      rating: Number(form.rating),
      is_published: form.is_published,
      sort_order: Number(form.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    if (!payload.customer_name || !payload.message) {
      setNotice("Please enter the customer's name and testimonial.");
      setSaving(false);
      return;
    }

    const result = editingId
      ? await supabase
          .from("testimonials")
          .update(payload)
          .eq("id", editingId)
      : await supabase.from("testimonials").insert(payload);

    if (result.error) {
      setNotice(`Unable to save testimonial: ${result.error.message}`);
      setSaving(false);
      return;
    }

    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      setNotice(`Saved, but could not refresh the list: ${error.message}`);
    } else {
      setTestimonials(data ?? []);
      closeForm();
      setNotice(editingId ? "Testimonial updated." : "Testimonial added.");
    }

    setSaving(false);
  }

  async function togglePublished(item: Testimonial) {
    const nextValue = !(item.is_published ?? false);

    const { error } = await supabase
      .from("testimonials")
      .update({
        is_published: nextValue,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (error) {
      setNotice(`Unable to update publishing status: ${error.message}`);
      return;
    }

    setTestimonials((current) =>
      current.map((testimonial) =>
        testimonial.id === item.id
          ? { ...testimonial, is_published: nextValue }
          : testimonial
      )
    );

    setNotice(
      nextValue
        ? "Testimonial published."
        : "Testimonial unpublished."
    );
  }

  async function deleteTestimonial(item: Testimonial) {
    if (!window.confirm(`Delete the testimonial from ${item.customer_name}?`)) {
      return;
    }

    const { error } = await supabase
      .from("testimonials")
      .delete()
      .eq("id", item.id);

    if (error) {
      setNotice(`Unable to delete testimonial: ${error.message}`);
      return;
    }

    setTestimonials((current) =>
      current.filter((testimonial) => testimonial.id !== item.id)
    );

    setNotice("Testimonial deleted.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#102B46]">
            Customer Testimonials
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Add and manage customer feedback displayed on your website.
          </p>
        </div>

        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#102B46] px-5 py-3 text-sm font-semibold text-white hover:bg-[#174F43]"
        >
          <Plus size={17} />
          Add Testimonial
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">
          {notice}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-[#102B46]">
              {editingId ? "Edit Testimonial" : "Add New Testimonial"}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close form"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            >
              <X size={19} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Customer name *
              </label>
              <input
                required
                value={form.customer_name}
                onChange={(event) =>
                  setForm({ ...form, customer_name: event.target.value })
                }
                placeholder="e.g. John Ade"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Customer role (optional)
              </label>
              <input
                value={form.customer_role}
                onChange={(event) =>
                  setForm({ ...form, customer_role: event.target.value })
                }
                placeholder="e.g. Homeowner"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Testimonial *
            </label>
            <textarea
              required
              rows={5}
              value={form.message}
              onChange={(event) =>
                setForm({ ...form, message: event.target.value })
              }
              placeholder="Enter the customer's feedback..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Rating
              </label>
              <select
                value={form.rating}
                onChange={(event) =>
                  setForm({ ...form, rating: event.target.value })
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              >
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} {rating === 1 ? "Star" : "Stars"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Display order
              </label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(event) =>
                  setForm({ ...form, sort_order: event.target.value })
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(event) =>
                setForm({ ...form, is_published: event.target.checked })
              }
              className="h-4 w-4 accent-[#174F43]"
            />
            Publish this testimonial on the website
          </label>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#102B46] px-5 py-3 text-sm font-semibold text-white hover:bg-[#174F43] disabled:opacity-60"
            >
              {saving ? "Saving..." : editingId ? "Update Testimonial" : "Save Testimonial"}
            </button>
          </div>
        </form>
      )}

      {testimonials.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
          <Star className="mx-auto text-gray-400" size={30} />
          <h3 className="mt-3 font-semibold text-[#102B46]">
            No testimonials yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Add your first customer testimonial to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {testimonials.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[#102B46]">
                      {item.customer_name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        item.is_published
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {item.is_published ? "Published" : "Draft"}
                    </span>
                  </div>

                  {item.customer_role && (
                    <p className="mt-1 text-sm text-gray-500">
                      {item.customer_role}
                    </p>
                  )}

                  <div className="mt-2 flex items-center gap-1 text-amber-500">
                    {Array.from({ length: item.rating ?? 0 }).map((_, index) => (
                      <Star key={index} size={15} fill="currentColor" />
                    ))}
                    <span className="ml-1 text-xs text-gray-500">
                      {item.rating ?? "No rating"}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                    {item.message}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    aria-label="Edit testimonial"
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTestimonial(item)}
                    aria-label="Delete testimonial"
                    className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="mt-4 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => togglePublished(item)}
                  className="text-sm font-semibold text-[#174F43] hover:underline"
                >
                  {item.is_published ? "Unpublish testimonial" : "Publish testimonial"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
