
"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Save,
  X,
  Loader2,
  FileText,
  Eye,
  EyeOff,
  Globe,
  ExternalLink,
} from "lucide-react";

type SitePage = {
  id: string;
  title: string;
  slug: string;
  nav_label: string | null;
  excerpt: string | null;
  content: Record<string, unknown> | null;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean | null;
  show_in_navigation: boolean | null;
  sort_order: number | null;
  created_at: string | null;
  updated_at: string | null;
};

type PageForm = {
  title: string;
  slug: string;
  nav_label: string;
  excerpt: string;
  body: string;
  seo_title: string;
  seo_description: string;
  is_published: boolean;
  show_in_navigation: boolean;
  sort_order: number;
};

const emptyForm: PageForm = {
  title: "",
  slug: "",
  nav_label: "",
  excerpt: "",
  body: "",
  seo_title: "",
  seo_description: "",
  is_published: false,
  show_in_navigation: true,
  sort_order: 0,
};

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function getPageBody(content: SitePage["content"]) {
  if (!content || typeof content !== "object") return "";

  const body = content.body;

  return typeof body === "string" ? body : "";
}

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PagesManagement({
  initialPages,
}: {
  initialPages: SitePage[];
}) {
  const supabase = createClient();

  const [pages, setPages] = useState(initialPages);
  const [search, setSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PageForm>(emptyForm);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredPages = useMemo(() => {
    const term = search.toLowerCase().trim();

    return pages.filter((page) =>
      [page.title, page.slug, page.nav_label ?? ""].some((value) =>
        value.toLowerCase().includes(term)
      )
    );
  }, [pages, search]);

  const publishedCount = pages.filter((page) => page.is_published).length;
  const draftCount = pages.length - publishedCount;

  function updateField<K extends keyof PageForm>(
    field: K,
    value: PageForm[K]
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openNewPage() {
    setEditingId(null);
    setForm(emptyForm);
    setSlugManuallyEdited(false);
    setFeedback(null);
    setEditorOpen(true);
  }

  function openEditPage(page: SitePage) {
    setEditingId(page.id);
    setForm({
      title: page.title,
      slug: page.slug,
      nav_label: page.nav_label ?? "",
      excerpt: page.excerpt ?? "",
      body: getPageBody(page.content),
      seo_title: page.seo_title ?? "",
      seo_description: page.seo_description ?? "",
      is_published: Boolean(page.is_published),
      show_in_navigation: page.show_in_navigation ?? true,
      sort_order: page.sort_order ?? 0,
    });
    setSlugManuallyEdited(true);
    setFeedback(null);
    setEditorOpen(true);
  }

  function closeEditor() {
    if (saving) return;

    setEditorOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const title = form.title.trim();
    const slug = makeSlug(form.slug);

    if (!title || !slug) {
      setFeedback({
        type: "error",
        text: "Please provide a page title and URL slug.",
      });
      return;
    }

    setSaving(true);

    const now = new Date().toISOString();

    const pageData = {
      title,
      slug,
      nav_label: form.nav_label.trim() || null,
      excerpt: form.excerpt.trim() || null,
      content: {
        body: form.body,
      },
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
      is_published: form.is_published,
      show_in_navigation: form.show_in_navigation,
      sort_order: Number(form.sort_order) || 0,
      updated_at: now,
    };

    const result = editingId
      ? await supabase
          .from("site_pages")
          .update(pageData)
          .eq("id", editingId)
          .select()
          .single()
      : await supabase
          .from("site_pages")
          .insert(pageData)
          .select()
          .single();

    if (result.error) {
      setFeedback({
        type: "error",
        text: `Could not save page: ${result.error.message}`,
      });
      setSaving(false);
      return;
    }

    const savedPage = result.data as SitePage;

    setPages((current) => {
      const updated = editingId
        ? current.map((page) =>
            page.id === editingId ? savedPage : page
          )
        : [...current, savedPage];

      return updated.sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
      );
    });

    setFeedback({
      type: "success",
      text: editingId
        ? "Website page updated successfully."
        : "Website page created successfully.",
    });

    setSaving(false);
    setEditorOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function deletePage(page: SitePage) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${page.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(page.id);
    setFeedback(null);

    const { error } = await supabase
      .from("site_pages")
      .delete()
      .eq("id", page.id);

    if (error) {
      setFeedback({
        type: "error",
        text: `Could not delete page: ${error.message}`,
      });
      setDeletingId(null);
      return;
    }

    setPages((current) =>
      current.filter((item) => item.id !== page.id)
    );

    setFeedback({
      type: "success",
      text: "Website page deleted successfully.",
    });

    setDeletingId(null);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#174F43]">
            <FileText size={17} />
            Website Management
          </div>

          <h1 className="text-2xl font-bold text-[#102B46] sm:text-3xl">
            Website Pages
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create and manage the pages available on your website.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewPage}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174F43] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#123E35]"
        >
          <Plus size={18} />
          Add New Page
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {[
          { label: "Total Pages", value: pages.length },
          { label: "Published", value: publishedCount },
          { label: "Drafts", value: draftCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-3 text-3xl font-bold text-[#102B46]">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Feedback */}
      {feedback && !editorOpen && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Editor */}
      {editorOpen && (
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7"
        >
          <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-[#102B46]">
                {editingId ? "Edit Website Page" : "Create Website Page"}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Enter the page details and content below.
              </p>
            </div>

            <button
              type="button"
              onClick={closeEditor}
              disabled={saving}
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
              aria-label="Close editor"
            >
              <X size={20} />
            </button>
          </div>

          {feedback && (
            <div
              className={`rounded-xl border px-4 py-3 text-sm ${
                feedback.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Page Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => {
                  const value = e.target.value;
                  updateField("title", value);

                  if (!slugManuallyEdited) {
                    updateField("slug", makeSlug(value));
                  }
                }}
                placeholder="e.g. About Us"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                URL Slug *
              </label>
              <input
                required
                value={form.slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  updateField("slug", makeSlug(e.target.value));
                }}
                placeholder="about-us"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              />
              <p className="mt-1 text-xs text-gray-400">
                Example: about-us
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Navigation Label
              </label>
              <input
                value={form.nav_label}
                onChange={(e) => updateField("nav_label", e.target.value)}
                placeholder="e.g. About"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Page Excerpt
              </label>
              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => updateField("excerpt", e.target.value)}
                placeholder="A short introduction to this page..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Page Content
              </label>
              <textarea
                rows={10}
                value={form.body}
                onChange={(e) => updateField("body", e.target.value)}
                placeholder="Write the main content of this page..."
                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm leading-7 outline-none focus:border-[#174F43]"
              />
              <p className="mt-1 text-xs text-gray-400">
                This text is stored in the JSONB content field as its body property.
              </p>
            </div>
          </div>

          {/* SEO */}
          <div className="space-y-4 border-t border-gray-100 pt-5">
            <div>
              <h3 className="font-semibold text-[#102B46]">
                Search Engine Optimization
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Add the title and description search engines should use.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                SEO Title
              </label>
              <input
                value={form.seo_title}
                onChange={(e) => updateField("seo_title", e.target.value)}
                placeholder="Page title for search engines"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                SEO Description
              </label>
              <textarea
                rows={3}
                value={form.seo_description}
                onChange={(e) =>
                  updateField("seo_description", e.target.value)
                }
                placeholder="A short description of this page for search results..."
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
              />
            </div>
          </div>

          {/* Publishing settings */}
          <div className="space-y-4 border-t border-gray-100 pt-5">
            <h3 className="font-semibold text-[#102B46]">
              Page Settings
            </h3>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Display Order
              </label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) =>
                  updateField("sort_order", Number(e.target.value))
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43] sm:max-w-xs"
              />
              <p className="mt-1 text-xs text-gray-400">
                Lower numbers appear first when pages are ordered.
              </p>
            </div>

            <label className="flex items-start gap-3 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) =>
                  updateField("is_published", e.target.checked)
                }
                className="mt-0.5 h-4 w-4 accent-[#174F43]"
              />
              <span>
                <span className="block font-medium text-[#102B46]">
                  Publish this page
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Allow the public website to display this page, subject to its page-rendering setup.
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={form.show_in_navigation}
                onChange={(e) =>
                  updateField("show_in_navigation", e.target.checked)
                }
                className="mt-0.5 h-4 w-4 accent-[#174F43]"
              />
              <span>
                <span className="block font-medium text-[#102B46]">
                  Show in website navigation
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Include this page in navigation when the public navigation is connected to these records.
                </span>
              </span>
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeEditor}
              disabled={saving}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174F43] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#123E35] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  {editingId ? "Save Changes" : "Create Page"}
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="relative max-w-md">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search pages by title or slug..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#174F43]"
        />
      </div>

      {/* Page list */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#102B46]">
            All Website Pages
          </h2>
          <span className="text-sm text-gray-500">
            {filteredPages.length}{" "}
            {filteredPages.length === 1 ? "page" : "pages"}
          </span>
        </div>

        {filteredPages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <FileText size={36} className="mx-auto mb-4 text-gray-300" />
            <h3 className="font-semibold text-[#102B46]">
              No website pages found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              {pages.length === 0
                ? "Create your first page to get started."
                : "Try a different search term."}
            </p>
          </div>
        ) : (
          filteredPages.map((page) => (
            <div
              key={page.id}
              className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-[#102B46]">
                    {page.title}
                  </h3>

                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                      page.is_published
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-amber-200 bg-amber-50 text-amber-700"
                    }`}
                  >
                    {page.is_published ? "Published" : "Draft"}
                  </span>

                  {page.show_in_navigation && (
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs text-blue-700">
                      In Navigation
                    </span>
                  )}
                </div>

                <p className="mt-2 truncate text-sm text-gray-500">
                  /{page.slug}
                </p>

                {page.excerpt && (
                  <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                    {page.excerpt}
                  </p>
                )}

                <p className="mt-2 text-xs text-gray-400">
                  Updated {formatDate(page.updated_at)}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditPage(page)}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-[#174F43] hover:text-[#174F43]"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => deletePage(page)}
                  disabled={deletingId === page.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  aria-label={`Delete ${page.title}`}
                >
                  {deletingId === page.id ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Trash2 size={15} />
                  )}
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
