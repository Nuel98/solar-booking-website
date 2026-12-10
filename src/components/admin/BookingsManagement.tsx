
"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  CalendarDays,
  Clock3,
  Mail,
  MapPin,
  Phone,
  Search,
  User,
  MessageSquare,
  Save,
  Loader2,
  ClipboardList,
} from "lucide-react";

type Booking = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  service: string;
  property_type: string;
  location: string;
  booking_date: string;
  booking_time: string;
  message: string | null;
  status: string;
  admin_notes: string | null;
  created_at: string | null;
};

type BookingStatus = "new" | "confirmed" | "completed" | "cancelled";

const statusOptions: {
  value: BookingStatus;
  label: string;
}[] = [
  { value: "new", label: "New" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const statusStyles: Record<string, string> = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-gray-100 text-gray-700 border-gray-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

function formatDate(date: string) {
  if (!date) return "Not specified";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(date: string | null) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function BookingsManagement({
  initialBookings,
}: {
  initialBookings: Booking[];
}) {
  const supabase = createClient();

  const [bookings, setBookings] = useState(initialBookings);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notes, setNotes] = useState<Record<string, string>>(
    Object.fromEntries(
      initialBookings.map((booking) => [
        booking.id,
        booking.admin_notes ?? "",
      ])
    )
  );
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [savingNotesId, setSavingNotesId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredBookings = useMemo(() => {
    const searchTerm = search.toLowerCase().trim();

    return bookings.filter((booking) => {
      const matchesStatus =
        statusFilter === "all" || booking.status === statusFilter;

      const matchesSearch =
        !searchTerm ||
        [
          booking.full_name,
          booking.email,
          booking.phone,
          booking.service,
          booking.location,
        ].some((value) => value?.toLowerCase().includes(searchTerm));

      return matchesStatus && matchesSearch;
    });
  }, [bookings, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: bookings.length,
      new: bookings.filter((b) => b.status === "new").length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      completed: bookings.filter((b) => b.status === "completed").length,
    };
  }, [bookings]);

  async function updateStatus(
    bookingId: string,
    newStatus: BookingStatus
  ) {
    setLoadingId(bookingId);
    setFeedback(null);

    const { error } = await supabase
      .from("bookings")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookingId);

    if (error) {
      setFeedback({
        type: "error",
        text: `Could not update booking status: ${error.message}`,
      });
      setLoadingId(null);
      return;
    }

    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingId
          ? { ...booking, status: newStatus }
          : booking
      )
    );

    setFeedback({
      type: "success",
      text: "Booking status updated successfully.",
    });

    setLoadingId(null);
  }

  async function saveNotes(bookingId: string) {
    setSavingNotesId(bookingId);
    setFeedback(null);

    const { error } = await supabase
      .from("bookings")
      .update({
        admin_notes: notes[bookingId] ?? "",
        updated_at: new Date().toISOString(),
      })
      .eq("id", bookingId);

    if (error) {
      setFeedback({
        type: "error",
        text: `Could not save notes: ${error.message}`,
      });
      setSavingNotesId(null);
      return;
    }

    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingId
          ? { ...booking, admin_notes: notes[bookingId] ?? "" }
          : booking
      )
    );

    setFeedback({
      type: "success",
      text: "Admin notes saved successfully.",
    });

    setSavingNotesId(null);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-[#174F43]">
          <ClipboardList size={17} />
          <span className="font-medium">Booking Management</span>
        </div>

        <h1 className="text-2xl font-bold text-[#102B46] sm:text-3xl">
          Bookings
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          View and manage appointment requests submitted through your website.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total Bookings",
            value: counts.total,
          },
          {
            label: "New Requests",
            value: counts.new,
          },
          {
            label: "Confirmed",
            value: counts.confirmed,
          },
          {
            label: "Completed",
            value: counts.completed,
          },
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

      {/* Search and filters */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#174F43]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#174F43]"
        >
          <option value="all">All bookings</option>
          <option value="new">New</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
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

      {/* Booking list */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#102B46]">
            Booking Requests
          </h2>

          <span className="text-sm text-gray-500">
            {filteredBookings.length}{" "}
            {filteredBookings.length === 1 ? "request" : "requests"}
          </span>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <CalendarDays
              size={36}
              className="mx-auto mb-4 text-gray-300"
            />

            <h3 className="font-semibold text-[#102B46]">
              No bookings found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {bookings.length === 0
                ? "Booking requests submitted through your website will appear here."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              {/* Card header */}
              <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-lg font-semibold text-[#102B46]">
                      {booking.full_name}
                    </h3>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                        statusStyles[booking.status] ??
                        "border-gray-200 bg-gray-50 text-gray-600"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    Submitted {formatDateTime(booking.created_at)}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:items-end">
                  <label
                    htmlFor={`status-${booking.id}`}
                    className="text-xs font-medium text-gray-500"
                  >
                    Update status
                  </label>

                  <div className="flex items-center gap-2">
                    <select
                      id={`status-${booking.id}`}
                      value={booking.status}
                      disabled={loadingId === booking.id}
                      onChange={(e) =>
                        updateStatus(
                          booking.id,
                          e.target.value as BookingStatus
                        )
                      }
                      className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#174F43] disabled:opacity-50"
                    >
                      {statusOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>

                    {loadingId === booking.id && (
                      <Loader2
                        size={17}
                        className="animate-spin text-[#174F43]"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Booking details */}
              <div className="grid gap-6 p-5 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-[#102B46]">
                    Customer Information
                  </h4>

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <User size={17} className="shrink-0 text-gray-400" />
                    {booking.full_name}
                  </div>

                  <a
                    href={`mailto:${booking.email}`}
                    className="flex items-center gap-3 text-sm text-gray-600 transition hover:text-[#174F43]"
                  >
                    <Mail size={17} className="shrink-0 text-gray-400" />
                    {booking.email}
                  </a>

                  <a
                    href={`tel:${booking.phone}`}
                    className="flex items-center gap-3 text-sm text-gray-600 transition hover:text-[#174F43]"
                  >
                    <Phone size={17} className="shrink-0 text-gray-400" />
                    {booking.phone}
                  </a>

                  <div className="flex items-start gap-3 text-sm text-gray-600">
                    <MapPin
                      size={17}
                      className="mt-0.5 shrink-0 text-gray-400"
                    />
                    <span>{booking.location}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-[#102B46]">
                    Appointment Details
                  </h4>

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <CalendarDays
                      size={17}
                      className="shrink-0 text-gray-400"
                    />
                    {formatDate(booking.booking_date)}
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Clock3 size={17} className="shrink-0 text-gray-400" />
                    {booking.booking_time}
                  </div>

                  <div className="text-sm text-gray-600">
                    <span className="font-medium text-gray-700">
                      Service:
                    </span>{" "}
                    {booking.service}
                  </div>

                  <div className="text-sm text-gray-600">
                    <span className="font-medium text-gray-700">
                      Property type:
                    </span>{" "}
                    {booking.property_type}
                  </div>
                </div>
              </div>

              {/* Customer message */}
              {booking.message && (
                <div className="mx-5 mb-5 rounded-xl bg-gray-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#102B46]">
                    <MessageSquare size={16} />
                    Customer Message
                  </div>

                  <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
                    {booking.message}
                  </p>
                </div>
              )}

              {/* Admin notes */}
              <div className="border-t border-gray-100 bg-gray-50/70 p-5">
                <label
                  htmlFor={`notes-${booking.id}`}
                  className="mb-2 block text-sm font-semibold text-[#102B46]"
                >
                  Private Admin Notes
                </label>

                <textarea
                  id={`notes-${booking.id}`}
                  rows={3}
                  value={notes[booking.id] ?? ""}
                  onChange={(e) =>
                    setNotes((current) => ({
                      ...current,
                      [booking.id]: e.target.value,
                    }))
                  }
                  placeholder="Add internal notes about this booking..."
                  className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#174F43]"
                />

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => saveNotes(booking.id)}
                    disabled={savingNotesId === booking.id}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#174F43] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#123E35] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingNotesId === booking.id ? (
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
