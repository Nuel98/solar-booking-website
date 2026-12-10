
"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Search,
  Mail,
  Phone,
  User,
  MessageSquare,
  Clock,
  Save,
  Loader2,
  Inbox,
  CalendarDays,
} from "lucide-react";

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  admin_notes: string | null;
  created_at: string | null;
};

type MessageStatus = "new" | "read" | "replied" | "archived";

const statusOptions: {
  value: MessageStatus;
  label: string;
}[] = [
  { value: "new", label: "New" },
  { value: "read", label: "Read" },
  { value: "replied", label: "Replied" },
  { value: "archived", label: "Archived" },
];

const statusStyles: Record<string, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  read: "bg-amber-50 text-amber-700 border-amber-200",
  replied: "bg-emerald-50 text-emerald-700 border-emerald-200",
  archived: "bg-gray-100 text-gray-600 border-gray-200",
};

function formatDate(date: string | null) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function MessagesManagement({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const supabase = createClient();

  const [messages, setMessages] = useState(initialMessages);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [notes, setNotes] = useState<Record<string, string>>(
    Object.fromEntries(
      initialMessages.map((message) => [
        message.id,
        message.admin_notes ?? "",
      ])
    )
  );

  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [savingNotesId, setSavingNotesId] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredMessages = useMemo(() => {
    const term = search.toLowerCase().trim();

    return messages.filter((message) => {
      const matchesStatus =
        statusFilter === "all" || message.status === statusFilter;

      const matchesSearch =
        !term ||
        [
          message.name,
          message.email,
          message.phone ?? "",
          message.subject,
          message.message,
        ].some((value) => value.toLowerCase().includes(term));

      return matchesStatus && matchesSearch;
    });
  }, [messages, search, statusFilter]);

  const counts = useMemo(
    () => ({
      total: messages.length,
      new: messages.filter((m) => m.status === "new").length,
      read: messages.filter((m) => m.status === "read").length,
      replied: messages.filter((m) => m.status === "replied").length,
    }),
    [messages]
  );

  async function updateStatus(
    messageId: string,
    newStatus: MessageStatus
  ) {
    setLoadingId(messageId);
    setFeedback(null);

    const { error } = await supabase
      .from("contact_messages")
      .update({ status: newStatus })
      .eq("id", messageId);

    if (error) {
      setFeedback({
        type: "error",
        text: `Could not update message: ${error.message}`,
      });
      setLoadingId(null);
      return;
    }

    setMessages((current) =>
      current.map((message) =>
        message.id === messageId
          ? { ...message, status: newStatus }
          : message
      )
    );

    setFeedback({
      type: "success",
      text: "Message status updated successfully.",
    });

    setLoadingId(null);
  }

  async function saveNotes(messageId: string) {
    setSavingNotesId(messageId);
    setFeedback(null);

    const { error } = await supabase
      .from("contact_messages")
      .update({ admin_notes: notes[messageId] ?? "" })
      .eq("id", messageId);

    if (error) {
      setFeedback({
        type: "error",
        text: `Could not save notes: ${error.message}`,
      });
      setSavingNotesId(null);
      return;
    }

    setMessages((current) =>
      current.map((message) =>
        message.id === messageId
          ? { ...message, admin_notes: notes[messageId] ?? "" }
          : message
      )
    );

    setFeedback({
      type: "success",
      text: "Private notes saved successfully.",
    });

    setSavingNotesId(null);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#174F43]">
          <Inbox size={17} />
          Contact Management
        </div>

        <h1 className="text-2xl font-bold text-[#102B46] sm:text-3xl">
          Contact Messages
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          View and manage enquiries submitted through your website.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Messages", value: counts.total },
          { label: "New Messages", value: counts.new },
          { label: "Read", value: counts.read },
          { label: "Replied", value: counts.replied },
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

      {/* Search and filter */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, subject..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#174F43]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#174F43]"
        >
          <option value="all">All messages</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Feedback */}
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

      {/* Messages */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#102B46]">
            Received Messages
          </h2>

          <span className="text-sm text-gray-500">
            {filteredMessages.length}{" "}
            {filteredMessages.length === 1 ? "message" : "messages"}
          </span>
        </div>

        {filteredMessages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <Inbox size={36} className="mx-auto mb-4 text-gray-300" />

            <h3 className="font-semibold text-[#102B46]">
              No messages found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {messages.length === 0
                ? "Messages submitted through your contact form will appear here."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          filteredMessages.map((message) => (
            <div
              key={message.id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              {/* Message header */}
              <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold text-[#102B46]">
                      {message.subject}
                    </h3>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                        statusStyles[message.status] ??
                        "border-gray-200 bg-gray-50 text-gray-600"
                      }`}
                    >
                      {message.status}
                    </span>
                  </div>

                  <p className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                    <CalendarDays size={14} />
                    Received {formatDate(message.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`status-${message.id}`}
                    className="text-xs font-medium text-gray-500"
                  >
                    Status
                  </label>

                  <select
                    id={`status-${message.id}`}
                    value={message.status}
                    disabled={loadingId === message.id}
                    onChange={(e) =>
                      updateStatus(
                        message.id,
                        e.target.value as MessageStatus
                      )
                    }
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#174F43] disabled:opacity-50"
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  {loadingId === message.id && (
                    <Loader2
                      size={16}
                      className="animate-spin text-[#174F43]"
                    />
                  )}
                </div>
              </div>

              {/* Sender details */}
              <div className="grid gap-4 border-b border-gray-100 p-5 sm:grid-cols-2">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <User size={17} className="shrink-0 text-gray-400" />
                  {message.name}
                </div>

                <a
                  href={`mailto:${message.email}`}
                  className="flex items-center gap-3 text-sm text-gray-600 hover:text-[#174F43]"
                >
                  <Mail size={17} className="shrink-0 text-gray-400" />
                  {message.email}
                </a>

                {message.phone && (
                  <a
                    href={`tel:${message.phone}`}
                    className="flex items-center gap-3 text-sm text-gray-600 hover:text-[#174F43]"
                  >
                    <Phone size={17} className="shrink-0 text-gray-400" />
                    {message.phone}
                  </a>
                )}
              </div>

              {/* Message body */}
              <div className="p-5">
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#102B46]">
                  <MessageSquare size={17} />
                  Message
                </div>

                <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
                  {message.message}
                </p>
              </div>

              {/* Admin notes */}
              <div className="border-t border-gray-100 bg-gray-50/70 p-5">
                <label
                  htmlFor={`notes-${message.id}`}
                  className="mb-2 block text-sm font-semibold text-[#102B46]"
                >
                  Private Admin Notes
                </label>

                <textarea
                  id={`notes-${message.id}`}
                  rows={3}
                  value={notes[message.id] ?? ""}
                  onChange={(e) =>
                    setNotes((current) => ({
                      ...current,
                      [message.id]: e.target.value,
                    }))
                  }
                  placeholder="Add internal notes about this enquiry..."
                  className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#174F43]"
                />

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => saveNotes(message.id)}
                    disabled={savingNotesId === message.id}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#174F43] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#123E35] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingNotesId === message.id ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={16} />
                        Save Notes
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
