
"use client";

import { useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  ImagePlus,
  FolderKanban,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

type Project = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  description: string | null;
  image_url: string | null;
  gallery_urls: string[] | null;
  is_published: boolean;
  sort_order: number;
};

type Props = {
  initialProjects: Project[];
};

const emptyForm = {
  title: "",
  slug: "",
  category: "",
  description: "",
  image_url: "",
  gallery_urls: [] as string[],
  is_published: false,
  sort_order: 0,
};

export default function ProjectsManagement({
  initialProjects,
}: Props) {
  const supabase = createClient();

  const [projects, setProjects] = useState(initialProjects);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const publishedCount = projects.filter(
    (project) => project.is_published
  ).length;

  const draftCount = projects.length - publishedCount;

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function updateField(
    field: keyof typeof emptyForm,
    value: string | boolean | number | string[]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function createSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setError("");

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `projects/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("website-media")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("website-media")
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Image upload failed."
      );
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleMainImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = await uploadImage(file);

    if (url) {
      updateField("image_url", url);
    }

    event.target.value = "";
  }

  async function handleGalleryUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;

    const urls: string[] = [];

    for (const file of files) {
      const url = await uploadImage(file);
      if (url) urls.push(url);
    }

    if (urls.length) {
      updateField("gallery_urls", [
        ...form.gallery_urls,
        ...urls,
      ]);
    }

    event.target.value = "";
  }

  function editProject(project: Project) {
    setForm({
      title: project.title,
      slug: project.slug,
      category: project.category ?? "",
      description: project.description ?? "",
      image_url: project.image_url ?? "",
      gallery_urls: project.gallery_urls ?? [],
      is_published: project.is_published,
      sort_order: project.sort_order,
    });

    setEditingId(project.id);
    setShowForm(true);
    setMessage("");
    setError("");
  }

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      title: form.title.trim(),
      slug: createSlug(form.slug || form.title),
      category: form.category.trim() || null,
      description: form.description.trim() || null,
      image_url: form.image_url || null,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingId) {
        const { data, error: updateError } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();

        if (updateError) throw updateError;

        setProjects((previous) =>
          previous.map((project) =>
            project.id === editingId ? data : project
          )
        );

        resetForm();
        setMessage("Project updated successfully.");
      } else {
        const { data, error: insertError } = await supabase
          .from("projects")
          .insert(payload)
          .select()
          .single();

        if (insertError) throw insertError;

        setProjects((previous) =>
          [...previous, data].sort(
            (a, b) => a.sort_order - b.sort_order
          )
        );

        resetForm();
        setMessage("Project created successfully.");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(project: Project) {
    const { error: updateError } = await supabase
      .from("projects")
      .update({
        is_published: !project.is_published,
        updated_at: new Date().toISOString(),
      })
      .eq("id", project.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setProjects((previous) =>
      previous.map((item) =>
        item.id === project.id
          ? { ...item, is_published: !item.is_published }
          : item
      )
    );
  }

  async function deleteProject(project: Project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"?`
    );

    if (!confirmed) return;

    const { error: deleteError } = await supabase
      .from("projects")
      .delete()
      .eq("id", project.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setProjects((previous) =>
      previous.filter((item) => item.id !== project.id)
    );

    setMessage("Project deleted successfully.");
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#174F43]">
            ADMINISTRATION
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#102B46]">
            Projects
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your portfolio projects and control what appears
            on your website.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174F43] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102B46]"
        >
          <Plus size={18} />
          Add Project
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Projects",
            value: projects.length,
            icon: FolderKanban,
          },
          {
            label: "Published",
            value: publishedCount,
            icon: Eye,
          },
          {
            label: "Drafts",
            value: draftCount,
            icon: EyeOff,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  {item.label}
                </p>
                <Icon className="text-[#174F43]" size={20} />
              </div>
              <p className="mt-3 text-3xl font-bold text-[#102B46]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {message && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-[#102B46]">
              {editingId ? "Edit Project" : "Add New Project"}
            </h2>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Project Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(event) => {
                    const title = event.target.value;
                    setForm((previous) => ({
                      ...previous,
                      title,
                      slug: previous.slug
                        ? previous.slug
                        : createSlug(title),
                    }));
                  }}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#174F43]"
                  placeholder="Solar installation project"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  URL Slug *
                </label>
                <input
                  required
                  value={form.slug}
                  onChange={(event) =>
                    updateField("slug", createSlug(event.target.value))
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#174F43]"
                  placeholder="solar-installation-project"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Category
                </label>
                <input
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#174F43]"
                  placeholder="Commercial Solar"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Display Order
                </label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(event) =>
                    updateField("sort_order", Number(event.target.value))
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#174F43]"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Project Description
              </label>
              <textarea
                rows={5}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#174F43]"
                placeholder="Describe the project, its requirements and the work completed..."
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Main Project Image
              </label>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 p-6 text-sm text-gray-500 hover:border-[#174F43]">
                {uploading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Upload size={20} />
                )}
                Upload main image
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={handleMainImageUpload}
                />
              </label>

              {form.image_url && (
                <div className="mt-4 relative h-48 w-full max-w-md overflow-hidden rounded-xl">
                  <Image
                    src={form.image_url}
                    alt="Project preview"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Gallery Images
              </label>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 p-6 text-sm text-gray-500 hover:border-[#174F43]">
                <ImagePlus size={20} />
                Upload gallery images
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={handleGalleryUpload}
                />
              </label>

              {form.gallery_urls.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {form.gallery_urls.map((url, index) => (
                    <div
                      key={`${url}-${index}`}
                      className="relative h-28 overflow-hidden rounded-lg"
                    >
                      <Image
                        src={url}
                        alt={`Gallery image ${index + 1}`}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateField(
                            "gallery_urls",
                            form.gallery_urls.filter(
                              (_, itemIndex) => itemIndex !== index
                            )
                          )
                        }
                        className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white"
                        aria-label="Remove gallery image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(event) =>
                  updateField("is_published", event.target.checked)
                }
                className="h-4 w-4 accent-[#174F43]"
              />
              Publish this project on the website
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving || uploading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#174F43] px-6 py-3 font-semibold text-white hover:bg-[#102B46] disabled:opacity-60"
              >
                {saving && <Loader2 className="animate-spin" size={18} />}
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Project"
                    : "Save Project"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-gray-200 px-6 py-3 font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <article
            key={project.id}
            className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
          >
            <div className="relative h-52 bg-gray-100">
              {project.image_url ? (
                <Image
                  src={project.image_url}
                  alt={project.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-400">
                  <FolderKanban size={36} />
                </div>
              )}

              <span
                className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                  project.is_published
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {project.is_published ? "Published" : "Draft"}
              </span>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-[#174F43]">
                {project.category || "Uncategorised"}
              </p>

              <h3 className="mt-2 text-lg font-bold text-[#102B46]">
                {project.title}
              </h3>

              <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                {project.description || "No description added yet."}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                <button
                  onClick={() => togglePublish(project)}
                  className="text-sm font-medium text-[#174F43]"
                >
                  {project.is_published ? "Unpublish" : "Publish"}
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => editProject(project)}
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
                    aria-label="Edit project"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => deleteProject(project)}
                    className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50"
                    aria-label="Delete project"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <FolderKanban className="mx-auto text-gray-400" size={40} />
          <h3 className="mt-4 text-lg font-bold text-[#102B46]">
            No projects yet
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Add your first project to start building your portfolio.
          </p>
        </div>
      )}
    </div>
  );
}
