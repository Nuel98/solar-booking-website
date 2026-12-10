"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  FolderOpen,
  Sun,
  Zap,
  BatteryCharging,
} from "lucide-react";

import SiteLayout from "@/components/layout/SiteLayout";
import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  description: string | null;
  image_url: string | null;
  is_published: boolean;
  sort_order: number;
};

const defaultCategories = [
  "Residential",
  "Commercial",
  "Maintenance",
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeCategory, setActiveCategory] = useState("All Projects");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadProjects() {
      setLoading(true);
      setLoadError("");

      const supabase = createClient();

      const { data, error } = await supabase
        .from("projects")
        .select("id, title, slug, category, description, image_url, is_published, sort_order")
        .eq("is_published", true)
        .order("sort_order", { ascending: true });

      if (!isActive) return;

      if (error) {
        console.error("Projects loading error:", error);
        setLoadError("We couldn't load the project gallery. Please try again.");
        setProjects([]);
      } else {
        setProjects(data ?? []);
      }

      setLoading(false);
    }

    loadProjects();

    return () => {
      isActive = false;
    };
  }, []);

  const categories = useMemo(() => {
    const savedCategories = projects
      .map((project) => project.category?.trim())
      .filter((category): category is string => Boolean(category));

    return [
      "All Projects",
      ...new Set([...defaultCategories, ...savedCategories]),
    ];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All Projects") return projects;

    return projects.filter(
      (project) => project.category?.trim() === activeCategory
    );
  }, [projects, activeCategory]);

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
                Our Work
              </p>

              <h1 className="mb-7 text-4xl font-bold leading-tight text-white md:text-6xl">
                Practical Solar Solutions. Real Energy Needs.
              </h1>

              <p className="max-w-2xl text-base leading-8 text-white/70 md:text-lg">
                Explore our solar project portfolio as we showcase
                installations, maintenance work and energy solutions.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Portfolio */}
        <section className="px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl">
            <div className="mb-12 flex flex-col justify-between gap-7 md:flex-row md:items-end">
              <div>
                <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                  Project Portfolio
                </p>

                <h2 className="text-3xl font-bold text-[#102B46] md:text-4xl">
                  Explore Our Projects
                </h2>

                <p className="mt-4 max-w-xl leading-7 text-gray-600">
                  Browse projects by category to explore the different
                  types of solar services we provide.
                </p>
              </div>

              <Link
                href="/booking"
                className="inline-flex w-fit items-center gap-3 rounded-full bg-[#102B46] px-7 py-4 font-semibold text-white transition hover:bg-[#174F43]"
              >
                Start Your Project
                <ArrowUpRight size={19} />
              </Link>
            </div>

            {/* Category filters */}
            {!loading && !loadError && projects.length > 0 && (
              <div className="mb-12 flex flex-wrap gap-3">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-full px-6 py-3 text-sm font-semibold transition ${
                      activeCategory === category
                        ? "bg-[#174F43] text-white"
                        : "border border-gray-200 bg-white text-gray-600 hover:border-[#174F43] hover:text-[#174F43]"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

            {/* Loading state */}
            {loading ? (
              <div className="rounded-[2rem] bg-white px-6 py-20 text-center">
                <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#174F43]" />
                <p className="text-gray-600">Loading projects...</p>
              </div>
            ) : loadError ? (
              /* Error state */
              <div className="rounded-[2rem] border border-red-100 bg-white px-6 py-20 text-center">
                <h3 className="mb-3 text-xl font-bold text-[#102B46]">
                  Unable to Load Projects
                </h3>
                <p className="mx-auto max-w-lg leading-7 text-gray-600">
                  {loadError}
                </p>
              </div>
            ) : filteredProjects.length > 0 ? (
              /* Project cards */
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project, index) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.slug}`}
                    className="block"
                  >
                    <motion.article
                      initial={{ opacity: 0, y: 25 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="h-full overflow-hidden rounded-3xl bg-white shadow-sm transition-shadow hover:shadow-lg"
                    >
                      <div className="h-64 overflow-hidden bg-gray-100">
                        {project.image_url ? (
                          <img
                            src={project.image_url}
                            alt={project.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-500 hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-gray-400">
                            <FolderOpen size={38} />
                          </div>
                        )}
                      </div>

                      <div className="p-7">
                        {project.category && (
                          <span className="text-xs font-bold uppercase tracking-wider text-[#174F43]">
                            {project.category}
                          </span>
                        )}

                        <h3 className="mb-3 mt-3 text-xl font-bold text-[#102B46]">
                          {project.title}
                        </h3>

                        <p className="text-sm leading-7 text-gray-600">
                          {project.description || "Project details coming soon."}
                        </p>
                      </div>
                    </motion.article>
                  </Link>
                ))}
              </div>
            ) : (
              /* Empty state */
              <div className="rounded-[2rem] border border-dashed border-gray-300 bg-white px-6 py-20 text-center">
                <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#B9E769]/30 text-[#174F43]">
                  <FolderOpen size={38} />
                </div>

                <h3 className="mb-4 text-2xl font-bold text-[#102B46]">
                  {activeCategory === "All Projects"
                    ? "Our Project Gallery Is Coming Soon"
                    : `No ${activeCategory} Projects Yet`}
                </h3>

                <p className="mx-auto mb-8 max-w-lg leading-7 text-gray-600">
                  We're preparing our project portfolio. Please check
                  back soon to explore our work.
                </p>

                <Link
                  href="/booking"
                  className="inline-flex items-center gap-3 rounded-full bg-[#102B46] px-7 py-4 font-semibold text-white transition hover:bg-[#174F43]"
                >
                  Discuss Your Project
                  <ArrowUpRight size={19} />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Project categories */}
        <section className="bg-white px-6 py-20 md:py-24">
          <div className="mx-auto max-w-7xl">
            <div className="mb-14 text-center">
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-[#174F43]">
                What We Work On
              </p>

              <h2 className="text-3xl font-bold text-[#102B46] md:text-4xl">
                Solutions for Different Energy Needs
              </h2>
            </div>

            <div className="grid gap-7 md:grid-cols-3">
              {[
                {
                  icon: Sun,
                  title: "Residential Systems",
                  text: "Solar energy solutions for homes and households.",
                },
                {
                  icon: Zap,
                  title: "Commercial Systems",
                  text: "Solar solutions for businesses and commercial spaces.",
                },
                {
                  icon: BatteryCharging,
                  title: "System Maintenance",
                  text: "Maintenance support for existing solar installations.",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-gray-200 p-8"
                  >
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B9E769]/30 text-[#174F43]">
                      <Icon size={28} />
                    </div>

                    <h3 className="mb-4 text-xl font-bold text-[#102B46]">
                      {item.title}
                    </h3>

                    <p className="leading-7 text-gray-600">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-6 py-20 md:py-28">
          <div className="mx-auto max-w-7xl rounded-[2rem] bg-[#102B46] px-8 py-16 text-center md:px-16 md:py-20">
            <h2 className="mx-auto mb-6 max-w-2xl text-3xl font-bold text-white md:text-4xl">
              Have a Solar Project in Mind?
            </h2>

            <p className="mx-auto mb-9 max-w-xl leading-8 text-white/70">
              Let's discuss your requirements and explore the right
              energy solution for your property.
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