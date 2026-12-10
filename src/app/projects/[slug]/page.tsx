"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Image as ImageIcon } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import SiteLayout from "@/components/layout/SiteLayout";

type Project = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  image_url: string | null;
  gallery_urls: string[] | null;
};

function ProjectDetailsContent() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProject() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("projects")
        .select(
          "id, title, slug, category, description, image_url, gallery_urls"
        )
        .eq("slug", slug)
        .eq("is_published", true)
        .maybeSingle();

      if (error) {
        setError("We couldn't load this project. Please try again.");
      } else {
        setProject(data);
      }

      setLoading(false);
    }

    if (slug) {
      fetchProject();
    }
  }, [slug]);

  const gallery = [
    ...(project?.image_url ? [project.image_url] : []),
    ...(project?.gallery_urls ?? []),
  ].filter((url, index, images) => images.indexOf(url) === index);

  return (
    <SiteLayout>
      <main className="min-h-screen bg-[#F5F7F5] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/projects"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-[#174F43] hover:underline"
          >
            <ArrowLeft size={18} />
            Back to projects
          </Link>

          {loading ? (
            <p className="py-20 text-center text-gray-500">
              Loading project...
            </p>
          ) : error ? (
            <p className="py-20 text-center text-red-600">{error}</p>
          ) : !project ? (
            <div className="py-20 text-center">
              <h1 className="text-2xl font-bold text-[#102B46]">
                Project not found
              </h1>
              <p className="mt-3 text-gray-600">
                This project may be unpublished or no longer available.
              </p>
            </div>
          ) : (
            <>
              <header className="mb-10">
                <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#174F43]">
                  {project.category}
                </p>
                <h1 className="max-w-4xl text-3xl font-bold text-[#102B46] sm:text-5xl">
                  {project.title}
                </h1>
                {project.description && (
                  <p className="mt-5 max-w-3xl whitespace-pre-line leading-8 text-gray-600">
                    {project.description}
                  </p>
                )}
              </header>

              {gallery.length > 0 ? (
                <section>
                  <h2 className="mb-5 text-xl font-semibold text-[#102B46]">
                    Project Gallery
                  </h2>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {gallery.map((url, index) => (
                      <a
                        key={`${url}-${index}`}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="group overflow-hidden rounded-2xl bg-white"
                        aria-label={`Open project image ${index + 1}`}
                      >
                        <img
                          src={url}
                          alt={`${project.title} — project image ${index + 1}`}
                          className="h-64 w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </a>
                    ))}
                  </div>
                  <p className="mt-3 text-sm text-gray-500">
                    Select an image to view it at full size.
                  </p>
                </section>
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
                  <ImageIcon className="mx-auto mb-3 text-gray-400" size={32} />
                  <p className="text-gray-600">
                    No additional project images have been added yet.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </SiteLayout>
  );
}

export default function ProjectDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7F5] px-4 py-20 text-center text-gray-500">
          Loading project...
        </div>
      }
    >
      <ProjectDetailsContent />
    </Suspense>
  );
}