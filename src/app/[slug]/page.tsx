
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { createClient } from "@/lib/supabase/server";
import SiteLayout from "@/components/layout/SiteLayout";

type PageProps = {
  params: Promise<{ slug: string }>;
};

type SitePage = {
  title: string;
  slug: string;
  excerpt: string | null;
  content: {
    body?: string;
  } | null;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
};

async function getPage(slug: string): Promise<SitePage | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_pages")
    .select(
      "title, slug, excerpt, content, seo_title, seo_description, is_published"
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("Unable to load website page:", error);
    return null;
  }

  return data as SitePage | null;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  await connection();

  const { slug } = await params;
  const page = await getPage(slug);

  if (!page) {
    return {
      title: "Page Not Found",
    };
  }

  return {
    title: page.seo_title?.trim() || page.title,
    description:
      page.seo_description?.trim() ||
      page.excerpt ||
      `${page.title} - Learn more about our solar energy solutions.`,
  };
}

async function DynamicPageContent({ params }: PageProps) {
  await connection();

  const { slug } = await params;
  const page = await getPage(slug);

  if (!page) {
    notFound();
  }

  const body = page.content?.body?.trim();

  return (
    <SiteLayout>
      <main className="min-h-screen bg-[#F5F7F5]">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#102B46] px-6 pb-24 pt-36 md:pb-32 md:pt-44">
          <div className="absolute -right-20 top-10 h-80 w-80 rounded-full bg-[#174F43] opacity-40 blur-3xl" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#B9E769] opacity-10 blur-3xl" />

          <div className="relative mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.2em] text-[#B9E769]">
                Discover More
              </p>

              <h1 className="text-4xl font-bold leading-tight text-white md:text-6xl">
                {page.title}
              </h1>

              {page.excerpt && (
                <p className="mt-7 max-w-2xl text-base leading-8 text-white/70 md:text-lg">
                  {page.excerpt}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Page Content */}
        <section className="px-6 py-20 md:py-28">
          <article className="mx-auto max-w-4xl rounded-3xl border border-gray-100 bg-white p-7 shadow-sm md:p-12">
            {body ? (
              <div className="whitespace-pre-wrap break-words text-base leading-8 text-gray-600">
                {body}
              </div>
            ) : (
              <p className="text-gray-500">
                Content for this page will be available soon.
              </p>
            )}
          </article>
        </section>

        {/* Call to Action */}
        <section className="px-6 pb-20 md:pb-28">
          <div className="mx-auto max-w-7xl rounded-[2rem] bg-[#102B46] px-8 py-14 text-center md:px-16 md:py-20">
            <h2 className="mx-auto mb-6 max-w-2xl text-3xl font-bold text-white md:text-4xl">
              Need a Reliable Solar Energy Solution?
            </h2>

            <p className="mx-auto mb-9 max-w-xl leading-8 text-white/70">
              Tell us about your energy requirements and let's discuss how we
              can help.
            </p>

            <a
              href="/booking"
              className="inline-flex items-center rounded-full bg-[#B9E769] px-8 py-4 font-semibold text-[#102B46] transition hover:bg-white"
            >
              Book a Consultation
            </a>
          </div>
        </section>
      </main>
    </SiteLayout>
  );
}

export default function DynamicPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F7F5]">
          <p className="text-sm font-medium text-[#174F43]">
            Loading page...
          </p>
        </div>
      }
    >
      <DynamicPageContent params={params} />
    </Suspense>
  );
}
