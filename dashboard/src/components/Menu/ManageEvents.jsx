import React, { useEffect, useState } from "react";
import axios from "../../config/axiosClient";
import {
  Calendar,
  Send,
  Trash2,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  API_BASE_URL,
  EVENT_CATEGORIES,
  EVENT_STATUSES,
  formatDate,
} from "../../lib/constants";
import { FileUploadZone, UploadProgressBar } from "../ui/FileUploadZone";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import {
  PageTransition,
  StatusBanner,
  EmptyState,
} from "../ui/MotionPrimitives";

function ManageEvents() {
  const [form, setForm] = useState({
    title: "",
    category: "Technical",
    description: "",
    event_date: "",
    event_time: "",
    venue: "",
    status: "Upcoming",
    registration_url: "",
    is_featured: false,
    poster: null,
    banner: null,
  });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(null);
  const [status, setStatus] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/events`);
      setEvents(Array.isArray(res.data) ? res.data : []);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    setProgress(0);

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== "") fd.append(k, v);
    });

    try {
      await axios.post(`${API_BASE_URL}/events`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setStatus({ type: "success", message: "Event created successfully." });
      setForm({
        title: "",
        category: "Technical",
        description: "",
        event_date: "",
        event_time: "",
        venue: "",
        status: "Upcoming",
        registration_url: "",
        is_featured: false,
        poster: null,
        banner: null,
      });
      fetchEvents();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Failed to create event.",
      });
    } finally {
      setSubmitting(false);
      setTimeout(() => setProgress(null), 500);
    }
  };

  const handleMarkCompleted = async (id) => {
    try {
      await axios.patch(`${API_BASE_URL}/events/${id}/status`, {
        status: "Completed",
      });
      setStatus({ type: "success", message: "Event marked as Completed." });
      fetchEvents();
    } catch {
      setStatus({ type: "error", message: "Could not update event status." });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`${API_BASE_URL}/events/${deleteTarget.id}`);
      setStatus({ type: "success", message: "Event deleted." });
      setDeleteTarget(null);
      fetchEvents();
    } catch {
      setStatus({ type: "error", message: "Failed to delete event." });
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
          Events & Festivals
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          Create, schedule, mark completed, and manage college event posters & banners.
        </p>
      </div>

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-2.5 border-b border-neutral-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Create Event
              </h3>
              <p className="text-xs text-neutral-500">Publish to student portal</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <input
              type="text"
              required
              placeholder="Event Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              >
                {EVENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              />
              <input
                type="text"
                placeholder="Time (e.g. 10:00 AM)"
                value={form.event_time}
                onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              />
            </div>

            <input
              type="text"
              placeholder="Venue (e.g. Main Auditorium)"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
            />

            <input
              type="url"
              placeholder="Registration URL (optional)"
              value={form.registration_url}
              onChange={(e) =>
                setForm({ ...form, registration_url: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
            />

            <textarea
              rows={3}
              placeholder="Event description..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm outline-none resize-none"
            />

            <FileUploadZone
              id="eventPosterInput"
              accept="image/*"
              file={form.poster}
              onFileSelect={(file) => setForm({ ...form, poster: file })}
              onClear={() => setForm({ ...form, poster: null })}
              label="Event Poster (optional)"
              hint="JPEG, PNG, or WEBP"
              previewType="image"
            />

            <FileUploadZone
              id="eventBannerInput"
              accept="image/*"
              file={form.banner}
              onFileSelect={(file) => setForm({ ...form, banner: file })}
              onClear={() => setForm({ ...form, banner: null })}
              label="Event Banner (optional)"
              hint="Wide landscape image"
              previewType="image"
            />

            <label className="flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm({ ...form, is_featured: e.target.checked })
                }
                className="rounded border-neutral-300"
              />
              Feature this event on top
            </label>

            <UploadProgressBar progress={progress} label="Uploading event media..." />

            <button
              type="submit"
              disabled={submitting}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Publish Event
            </button>
          </form>
        </section>

        <section className="lg:col-span-7 flex flex-col rounded-2xl border border-neutral-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-neutral-200 p-5">
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                All Events ({events.length})
              </h3>
              <p className="text-xs text-neutral-500">Manage status or delete</p>
            </div>
            <button
              type="button"
              onClick={fetchEvents}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 hover:border-neutral-950"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="flex-1 overflow-x-auto">
            {loading ? (
              <div className="space-y-3 p-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 rounded-xl skeleton-shimmer" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Calendar}
                  title="No events created yet"
                  description="Use the form on the left to publish your first event."
                />
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-500">
                    <th className="px-5 py-3 font-medium">Event</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {events.map((ev) => (
                    <tr key={ev.id} className="hover:bg-neutral-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-neutral-950">{ev.title}</p>
                        <p className="text-xs text-neutral-500">
                          {ev.category}
                          {ev.venue ? ` · ${ev.venue}` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-neutral-500 whitespace-nowrap">
                        {formatDate(ev.event_date)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase">
                          {ev.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {ev.status !== "Completed" && (
                            <button
                              type="button"
                              onClick={() => handleMarkCompleted(ev.id)}
                              title="Mark Completed"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-700 hover:border-neutral-950"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ev)}
                            title="Delete Event"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 hover:bg-neutral-950 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete event?"
        description={`"${deleteTarget?.title}" will be permanently removed.`}
        confirmLabel="Delete Event"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageTransition>
  );
}

export default ManageEvents;
