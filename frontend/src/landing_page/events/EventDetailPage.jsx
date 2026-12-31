import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "../../config/axiosClient";
import {
  ArrowLeft,
  Calendar,
  Clock,
  ExternalLink,
  Images,
  MapPin,
} from "lucide-react";
import { API_BASE_URL, formatDate, resolveMediaUrl } from "../../lib/constants";
import {
  PageTransition,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";

function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE_URL}/events/${id}`)
      .then((res) => setEvent(res.data))
      .catch(() => setError("Event not found or could not be loaded."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <SkeletonCard />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={Calendar}
          title="Event unavailable"
          description={error || "This event may have been removed."}
          action={
            <Link
              to="/events"
              className="rounded-full bg-neutral-950 px-5 py-2 text-sm font-medium text-white"
            >
              Back to Events
            </Link>
          }
        />
      </div>
    );
  }

  const bannerUrl = event.banner_path
    ? resolveMediaUrl(event.banner_path)
    : event.poster_path
    ? resolveMediaUrl(event.poster_path)
    : "";

  return (
    <PageTransition className="min-h-[75vh] bg-[#fafafa] pb-20">
      <div className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition-colors hover:text-neutral-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Events
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-0.5 text-xs font-medium text-neutral-800">
              {event.category}
            </span>
            <span className="rounded-full bg-neutral-950 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
              {event.status}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-5xl">
            {event.title}
          </h1>

          <div className="mt-6 flex flex-wrap gap-5 text-sm text-neutral-600">
            <span className="inline-flex items-center gap-2 font-mono">
              <Calendar className="h-4 w-4 text-neutral-950" />
              {formatDate(event.event_date)}
            </span>
            {event.event_time && (
              <span className="inline-flex items-center gap-2 font-mono">
                <Clock className="h-4 w-4 text-neutral-950" />
                {event.event_time}
              </span>
            )}
            {event.venue && (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-neutral-950" />
                {event.venue}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8 space-y-8">
        {bannerUrl && (
          <div className="overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-950">
            <img
              src={bannerUrl}
              alt={event.title}
              className="max-h-[460px] w-full object-cover grayscale"
            />
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 rounded-3xl border border-neutral-200 bg-white p-7 sm:p-9">
            <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
              About This Event
            </h2>
            <p className="mt-4 whitespace-pre-line text-sm sm:text-base leading-relaxed text-neutral-600">
              {event.description || "Event details will be updated soon."}
            </p>
          </div>

          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-3xl border border-neutral-200 bg-white p-6">
              <h3 className="text-sm font-semibold text-neutral-950">
                Event Actions
              </h3>
              <div className="mt-4 space-y-2.5">
                {event.registration_url && event.status !== "Completed" ? (
                  <a
                    href={event.registration_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800"
                  >
                    Register Now
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <div className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-center text-xs text-neutral-500">
                    {event.status === "Completed"
                      ? "This event has concluded."
                      : "Registration link not provided."}
                  </div>
                )}

                <Link
                  to="/gallery"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-900 hover:border-neutral-950"
                >
                  <Images className="h-4 w-4" />
                  Browse Event Gallery
                </Link>
              </div>
            </div>

            {Array.isArray(event.albums) && event.albums.length > 0 && (
              <div className="rounded-3xl border border-neutral-200 bg-white p-6">
                <h3 className="text-sm font-semibold text-neutral-950">
                  Linked Photo Albums
                </h3>
                <div className="mt-3 space-y-2">
                  {event.albums.map((album) => (
                    <Link
                      key={album.id}
                      to={`/gallery/album/${album.id}`}
                      className="flex items-center justify-between rounded-xl border border-neutral-100 bg-neutral-50 px-3.5 py-2.5 text-xs font-medium text-neutral-900 hover:border-neutral-950"
                    >
                      <span>{album.title}</span>
                      <Images className="h-3.5 w-3.5" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </PageTransition>
  );
}

export default EventDetailPage;
