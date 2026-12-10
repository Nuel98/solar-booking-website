
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ArrowDown, ArrowUp, Save } from "lucide-react";

type HomepageSection = {
  id: string;
  section_key: string;
  title: string | null;
  content: Record<string, unknown> | null;
  is_enabled: boolean | null;
  sort_order: number | null;
};

type Props = {
  initialSections: HomepageSection[];
};

const descriptions: Record<string, string> = {
  hero: "The main banner visitors see when they open your homepage.",
  services: "The heading and introduction above your service cards.",
  why_choose_us: "Your business benefits and reasons customers should choose you.",
  process: "The steps explaining how your solar service works.",
  projects: "The heading and introduction above your project gallery.",
  testimonials: "The heading and introduction above customer reviews.",
  booking_cta: "The final call-to-action encouraging visitors to contact or book you.",
};

export default function HomepageManagement({ initialSections }: Props) {
  const supabase = createClient();

  const [sections, setSections] = useState<HomepageSection[]>(
    [...initialSections].sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
    )
  );
  const [jsonDrafts, setJsonDrafts] = useState<Record<string, string>>(
    Object.fromEntries(
      initialSections.map((section) => [
        section.id,
        JSON.stringify(section.content ?? {}, null, 2),
      ])
    )
  );
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<Record<string, string>>({});

  function updateSection(
    id: string,
    updates: Partial<HomepageSection>
  ) {
    setSections((current) =>
      current.map((section) =>
        section.id === id ? { ...section, ...updates } : section
      )
    );
  }

  async function saveSection(section: HomepageSection) {
    setSaving(section.id);
    setMessage((current) => ({ ...current, [section.id]: "" }));

    let parsedContent: Record<string, unknown>;

    try {
      const parsed = JSON.parse(jsonDrafts[section.id] || "{}");

      if (
        parsed === null ||
        Array.isArray(parsed) ||
        typeof parsed !== "object"
      ) {
        throw new Error("Content must be a JSON object.");
      }

      parsedContent = parsed as Record<string, unknown>;
    } catch (error) {
      setMessage((current) => ({
        ...current,
        [section.id]:
          error instanceof Error ? error.message : "Invalid JSON content.",
      }));
      setSaving(null);
      return;
    }

    const { error } = await supabase
      .from("homepage_sections")
      .update({
        title: section.title,
        content: parsedContent,
        is_enabled: section.is_enabled,
        sort_order: section.sort_order,
        updated_at: new Date().toISOString(),
      })
      .eq("id", section.id);

    if (error) {
      setMessage((current) => ({
        ...current,
        [section.id]: error.message,
      }));
    } else {
      updateSection(section.id, { content: parsedContent });
      setJsonDrafts((current) => ({
        ...current,
        [section.id]: JSON.stringify(parsedContent, null, 2),
      }));
      setMessage((current) => ({
        ...current,
        [section.id]: "Changes saved successfully.",
      }));
    }

    setSaving(null);
  }

  async function moveSection(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const reordered = [...sections];
    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index],
    ];

    const updated = reordered.map((section, position) => ({
      ...section,
      sort_order: position + 1,
    }));

    setSections(updated);

    const updates = updated.map((section) =>
      supabase
        .from("homepage_sections")
        .update({
          sort_order: section.sort_order,
          updated_at: new Date().toISOString(),
        })
        .eq("id", section.id)
    );

    const results = await Promise.all(updates);
    const failed = results.some((result) => result.error);

    if (failed) {
      setMessage((current) => ({
        ...current,
        [updated[index].id]: "Unable to save the new section order.",
      }));
    } else {
      setMessage((current) => ({
        ...current,
        [updated[index].id]: "Section order updated.",
      }));
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
        <h2 className="font-semibold text-[#102B46]">
          Managing your homepage
        </h2>
        <p className="mt-1 text-sm leading-6 text-gray-600">
          Edit each section's heading and content, control whether it appears
          on your website, and change its position. The content editor uses
          JSON, so keep the existing field names and valid JSON formatting.
        </p>
      </div>

      {sections.map((section, index) => (
        <section
          key={section.id}
          className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-[#102B46]">
                  {section.title || section.section_key}
                </h3>
                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                  {section.section_key}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    section.is_enabled
                      ? "bg-green-50 text-green-700"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {section.is_enabled ? "Enabled" : "Disabled"}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                {descriptions[section.section_key] || "Homepage section settings."}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => moveSection(index, -1)}
                disabled={index === 0}
                aria-label="Move section up"
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowUp size={17} />
              </button>
              <button
                type="button"
                onClick={() => moveSection(index, 1)}
                disabled={index === sections.length - 1}
                aria-label="Move section down"
                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowDown size={17} />
              </button>
            </div>
          </div>

          <div className="space-y-4 p-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Section name
              </label>
              <input
                value={section.title ?? ""}
                onChange={(event) =>
                  updateSection(section.id, { title: event.target.value })
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#174F43]"
                placeholder="Section name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Section content (JSON)
              </label>
              <textarea
                value={jsonDrafts[section.id] ?? "{}"}
                onChange={(event) =>
                  setJsonDrafts((current) => ({
                    ...current,
                    [section.id]: event.target.value,
                  }))
                }
                rows={10}
                spellCheck={false}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 font-mono text-xs leading-6 text-gray-800 outline-none focus:border-[#174F43]"
              />
              <p className="mt-2 text-xs text-gray-500">
                Keep the JSON valid. Do not remove required fields unless you
                also update the corresponding homepage component.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={section.is_enabled ?? false}
                onChange={(event) =>
                  updateSection(section.id, {
                    is_enabled: event.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#174F43]"
              />
              <span className="text-sm font-medium text-gray-700">
                Show this section on the homepage
              </span>
            </label>

            {message[section.id] && (
              <p
                className={`text-sm ${
                  message[section.id].toLowerCase().includes("success") ||
                  message[section.id].toLowerCase().includes("updated")
                    ? "text-green-700"
                    : "text-red-600"
                }`}
              >
                {message[section.id]}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => saveSection(section)}
                disabled={saving === section.id}
                className="inline-flex items-center gap-2 rounded-xl bg-[#102B46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#174F43] disabled:opacity-60"
              >
                <Save size={16} />
                {saving === section.id ? "Saving..." : "Save Section"}
              </button>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
