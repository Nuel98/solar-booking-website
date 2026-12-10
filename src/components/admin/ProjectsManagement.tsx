
"use client";

import { useState, type FormEvent } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Loader2,
  FolderOpen,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string | null;
  image_url: string | null;
  gallery_urls: string[] | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
};

type ProjectForm = {
  title: string;
  slug: string;
  category: string;
  description: string;
  image_url: string;
  is_published: boolean;
  sort_order: number;
};

const emptyForm: ProjectForm = {
  title: "",
  slug: "",
  category: "",
  description: "",
  image_url: "",
  is_published: false,
  sort_order: 0,
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ProjectsManagement({
  initialProjects,
}: {
  initialProjects: Project[];
}) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [mainImage, setMainImage] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [existingGallery, setExistingGallery] = useState<string[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const supabase = createClient();

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setMainImage(null);
    setGalleryFiles([]);
    setExistingGallery([]);
    setShowForm(false);
    setMessage("");
    setError("");
  }

  function openNewForm() {
    resetForm();
    setShowForm(true);
  }

  function openEditForm(project: Project) {
    setEditingId(project.id);

    setForm({
      title: project.title,
      slug: project.slug,
      category: project.category,
      description: project.description ?? "",
      image_url: project.image_url ?? "",
      is_published: project.is_published,
      sort_order: project.sort_order,
    });

    setExistingGallery(project.gallery_urls ?? []);
    setMainImage(null);
    setGalleryFiles([]);
    setMessage("");
    setError("");
    setShowForm(true);
  }

  async function uploadImage(file: File, folder: string) {
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
    const filePath = `${folder}/${crypto.randomUUID()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("website-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage
      .from("website-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (!form.title.trim() || !form.slug.trim() || !form.category.trim()) {
        throw new Error("Please complete the title, slug and category.");
      }

      let imageUrl = form.image_url;

      if (mainImage) {
        imageUrl = await uploadImage(mainImage, "projects");
      }

      const galleryUrls = [...existingGallery];

      for (const file of galleryFiles) {
        const url = await uploadImage(file, "projects/gallery");
        galleryUrls.push(url);
      }

      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        image_url: imageUrl || null,
        gallery_urls: galleryUrls,
        is_published: form.is_published,
        sort_order: Number(form.sort_order) || 0,
      };

      if (editingId) {
        const { data, error: updateError } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();

        if (updateError) throw updateError;

        setProjects((current) =>
          current.map((project) =>
            project.id === editingId ? (data as Project) : project
          )
        );

        setMessage("Project updated successfully.");
      } else {
        const { data, error: insertError } = await supabase
          .from("projects")
          .insert(payload)
          .select()
          .single();

        if (insertError) throw insertError;

        setProjects((current) =>
          [...current, data as Project].sort(
            (a, b) => a.sort_order - b.sort_order
          )
        );

        setMessage("Project created successfully.");
      }

      resetForm();
    } catch (err) {
      console.error("Project save error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving the project."
      );
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(project: Project) {
    setError("");
    setMessage("");

    const { data, error: updateError } = await supabase
      .from("projects")
      .update({ is_published: !project.is_published })
      .eq("id", project.id)
      .select()
      .single();

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setProjects((current) =>
      current.map((item) =>
        item.id === project.id ? (data as Project) : item
      )
    );

    setMessage(
      project.is_published
        ? "Project unpublished successfully."
        : "Project published successfully."
    );
  }

  async function deleteProject(project: Project) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(project.id);
    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("projects")
      .delete()
      .eq("id", project.id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setProjects((current) =>
        current.filter((item) => item.id !== project.id)
      );
      setMessage("Project deleted successfully.");
    }

    setDeletingId(null);
  }

  function updateField<K extends keyof ProjectForm>(
    field: K,
    value: ProjectForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#102B46]">
            Projects Management
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your solar installation projects and portfolio.
          </p>
        </div>

        <button
          onClick={openNewForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174F43] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#102B46]"
        >
          <Plus size={18} />
          Add New Project
        </button>
      </div>

      {/* NOTIFICATIONS */}
      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* PROJECT FORM */}
      {showForm && (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
          <div className="mb-7 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#102B46]">
                {editingId ? "Edit Project" : "Add New Project"}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Enter the project information below.
              </p>
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              aria-label="Close form"
            >
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              {/* TITLE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Project Title *
                </label>

                <input
                  required
                  value={form.title}
                  onChange={(event) => {
                    const title = event.target.value;
                    setForm((current) => ({
                      ...current,
                      title,
                      slug: editingId
                        ? current.slug
                        : createSlug(title),
                    }));
                  }}
                  placeholder="e.g. Residential Solar Installation"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#174F43]"
                />
              </div>

              {/* SLUG */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  URL Slug *
                </label>

                <input
                  required
                  value={form.slug}
                  onChange={(event) =>
                    updateField("slug", createSlug(event.target.value))
                  }
                  placeholder="residential-solar-installation"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#174F43]"
                />
              </div>

              {/* CATEGORY */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Category *
                </label>

                <input
                  required
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  placeholder="e.g. Residential, Commercial, Industrial"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#174F43]"
                />
              </div>

              {/* SORT ORDER */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Display Order
                </label>

                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(event) =>
                    updateField("sort_order", Number(event.target.value))
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#174F43]"
                />
              </div>
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Project Description
              </label>

              <textarea
                rows={5}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe the project, the client's requirements and the solution delivered..."
                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#174F43]"
              />
            </div>

            {/* MAIN IMAGE */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Main Project Image
              </label>

              {form.image_url && !mainImage && (
                <div className="mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.image_url}
                    alt="Current project"
                    className="h-44 w-full rounded-xl object-cover sm:w-72"
                  />
                </div>
              )}

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-5 py-8 text-center transition hover:border-[#174F43]">
                <Upload className="mb-3 text-[#174F43]" size={28} />

                <span className="text-sm font-semibold text-gray-700">
                  {mainImage ? mainImage.name : "Choose main project image"}
                </span>

                <span className="mt-2 text-xs text-gray-500">
                  JPG, PNG, WebP or AVIF. Maximum 10MB.
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(event) =>
                    setMainImage(event.target.files?.[0] ?? null)
                  }
                />
              </label>
            </div>

            {/* GALLERY */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Project Gallery
              </label>

              {existingGallery.length > 0 && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {existingGallery.map((url, index) => (
                    <div key={`${url}-${index}`} className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Gallery image ${index + 1}`}
                        className="h-28 w-full rounded-xl object-cover"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setExistingGallery((current) =>
                            current.filter((_, i) => i !== index)
                          )
                        }
                        className="absolute right-2 top-2 rounded-full bg-red-600 p-1.5 text-white"
                        aria-label="Remove gallery image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-5 py-7 text-center transition hover:border-[#174F43]">
                <ImageIcon className="mb-3 text-[#174F43]" size={26} />

                <span className="text-sm font-semibold text-gray-700">
                  Select gallery images
                </span>

                <span className="mt-2 text-xs text-gray-500">
                  You can select multiple images.
                </span>

                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={(event) =>
                    setGalleryFiles((current) => [
                      ...current,
                      ...Array.from(event.target.files ?? []),
                    ])
                  }
                />
              </label>

              {galleryFiles.length > 0 && (
                <div className="mt-3 space-y-2">
                  {galleryFiles.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm"
                    >
                      <span className="truncate text-gray-600">
                        {file.name}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setGalleryFiles((current) =>
                            current.filter((_, i) => i !== index)
                          )
                        }
                        className="ml-3 text-red-500"
                        aria-label={`Remove ${file.name}`}
                      >
                        <X size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* PUBLISH */}
            <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-gray-50 p-4">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(event) =>
                  updateField("is_published", event.target.checked)
                }
                className="h-5 w-5 accent-[#174F43]"
              />

              <div>
                <span className="block text-sm font-semibold text-gray-800">
                  Publish Project
                </span>
                <span className="mt-1 block text-xs text-gray-500">
                  Published projects will appear on the public website once
                  the Projects page is connected.
                </span>
              </div>
            </label>

            {/* FORM ERROR */}
            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* ACTIONS */}
            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#174F43] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#102B46] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 size={17} className="animate-spin" />}
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Project"
                    : "Create Project"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PROJECT COUNTS */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <p className="text-sm text-gray-500">Total Projects</p>
          <p className="mt-2 text-3xl font-bold text-[#102B46]">
            {projects.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <p className="text-sm text-gray-500">Published</p>
          <p className="mt-2 text-3xl font-bold text-green-700">
            {projects.filter((project) => project.is_published).length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <p className="text-sm text-gray-500">Drafts</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {projects.filter((project) => !project.is_published).length}
          </p>
        </div>
      </div>

      {/* PROJECT LIST */}
      <div>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#102B46]">
            All Projects
          </h2>

          <span className="text-sm text-gray-500">
            {projects.length} project(s)
          </span>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <FolderOpen
              size={42}
              className="mx-auto text-gray-400"
            />

            <h3 className="mt-5 text-lg font-bold text-[#102B46]">
              No Projects Yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Add your first project to start building your portfolio.
            </p>

            <button
              onClick={openNewForm}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#174F43] px-5 py-3 text-sm font-semibold text-white"
            >
              <Plus size={17} />
              Add Your First Project
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="relative h-52 bg-gray-100">
                  {project.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.image_url}
                      alt={project.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <ImageIcon size={42} />
                    </div>
                  )}

                  <span
                    className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold ${
                      project.is_published
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {project.is_published ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#648C38]">
                    {project.category}
                  </p>

                  <h3 className="mt-2 text-lg font-bold text-[#102B46]">
                    {project.title}
                  </h3>

                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                    {project.description || "No description added."}
                  </p>

                  {project.gallery_urls &&
                    project.gallery_urls.length > 0 && (
                      <p className="mt-3 text-xs text-gray-500">
                        {project.gallery_urls.length} gallery image(s)
                      </p>
                    )}

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
                    <button
                      onClick={() => openEditForm(project)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      onClick={() => togglePublish(project)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200"
                    >
                      {project.is_published ? (
                        <EyeOff size={14} />
                      ) : (
                        <Eye size={14} />
                      )}
                      {project.is_published ? "Unpublish" : "Publish"}
                    </button>

                    <button
                      onClick={() => deleteProject(project)}
                      disabled={deletingId === project.id}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      {deletingId === project.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
