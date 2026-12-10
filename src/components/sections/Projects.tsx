"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
} from "lucide-react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  title: string;
  category: string | null;
  description: string | null;
  image_url: string | null;
  is_published: boolean;
  sort_order: number;
};

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function loadProjects() {
      const supabase = createClient();

      const { data, error } = await supabase
        .from("projects")
        .select(
          "id, title, category, description, image_url, is_published, sort_order"
        )
        .eq("is_published", true)
        .order("sort_order", { ascending: true })
        .limit(3);

      if (!isActive) return;

      if (error) {
        console.error("Homepage projects loading error:", error);
        setLoadError(true);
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

  return (
    <section className="bg-white px-5 py-24 sm:py-28 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <span className="text-xs font-bold tracking-[0.2em] text-[#648C38]">
              OUR PROJECTS
            </span>

            <h2 className="mt-5 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-[#102B46] sm:text-5xl">
              Practical Solar Solutions.
              <span className="text-[#8FCF45]"> Real Impact.</span>
            </h2>

            <p className="mt-5 max-w-xl text-base leading-8 text-[#64748B]">
              Explore the types of solar energy solutions we provide
              for residential and commercial properties.
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#174F43] transition hover:text-[#8FCF45]"
          >
            Explore Our Projects
            <ArrowRight size={18} />
          </Link>
        </motion.div>

        {loading ? (
          <div className="rounded-3xl border border-[#E8EDE8] bg-[#F8FAF8] px-6 py-16 text-center text-sm text-[#64748B]">
            Loading projects...
          </div>
        ) : loadError ? (
          <div className="rounded-3xl border border-[#E8EDE8] bg-[#F8FAF8] px-6 py-16 text-center text-sm text-[#64748B]">
            Projects are temporarily unavailable.
            <p className="mt-2">
              Visit our projects page to try again.
            </p>
            <Link
              href="/projects"
              className="mt-5 inline-flex items-center gap-2 font-bold text-[#174F43] hover:text-[#8FCF45]"
            >
              View Projects
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : projects.length > 0 ? (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: index * 0.1 }}
                className="group overflow-hidden rounded-3xl border border-[#E8EDE8] bg-[#F8FAF8]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E7EEE8]">
                  {project.image_url ? (
                    <img
                      src={project.image_url}
                      alt={project.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#648C38]">
                      <BriefcaseBusiness size={34} />
                    </div>
                  )}
                </div>

                <div className="p-7">
                  {project.category && (
                    <span className="text-xs font-bold uppercase tracking-wider text-[#648C38]">
                      {project.category}
                    </span>
                  )}

                  <h3 className="mt-3 text-xl font-bold text-[#102B46]">
                    {project.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#64748B]">
                    {project.description || "Project details coming soon."}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl border border-dashed border-[#C9D8C9] bg-[#F8FAF8] px-6 py-16 text-center"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#B9E769]/25 text-[#174F43]">
              <BriefcaseBusiness size={29} />
            </div>

            <h3 className="mt-6 text-xl font-bold text-[#102B46]">
              Our project showcase is coming soon.
            </h3>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#64748B]">
              Our project gallery will feature real installations and
              solar solutions delivered for our customers.
            </p>

            <Link
              href="/booking"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#B9E769] px-6 py-3.5 text-sm font-bold text-[#102B46] transition hover:bg-[#A6D957]"
            >
              Discuss Your Project
              <ArrowUpRight size={17} />
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}