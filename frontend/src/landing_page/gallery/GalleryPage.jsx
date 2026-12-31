import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "../../config/axiosClient";
import { motion } from "motion/react";
import { Images, FolderOpen, Search, Calendar, ArrowRight } from "lucide-react";
import {
  API_BASE_URL,
  GALLERY_CATEGORIES,
  formatDate,
  resolveMediaUrl,
} from "../../lib/constants";
import {
  PageTransition,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";
import { ImageLightbox } from "../../components/ui/ImageLightbox";

function GalleryPage() {
  const [view, setView] = useState("photos"); // "photos" | "albums"
  const [albums, setAlbums] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([
      axios.get(`${API_BASE_URL}/gallery/albums`),
      axios.get(`${API_BASE_URL}/gallery/photos`),
    ])
      .then(([albumsRes, photosRes]) => {
        setAlbums(Array.isArray(albumsRes.data) ? albumsRes.data : []);
        setPhotos(Array.isArray(photosRes.data) ? photosRes.data : []);
      })
      .catch(() => setError("Unable to load gallery media from the server."))
      .finally(() => setLoading(false));
  }, []);

  const filteredPhotos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return photos.filter((p) => {
      const matchCat = category === "All" || p.category === category;
      const matchQ =
        !q ||
        (p.caption || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q) ||
        (p.album_title || "").toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [photos, category, query]);

  const filteredAlbums = useMemo(() => {
    const q = query.trim().toLowerCase();
    return albums.filter((a) => {
      const matchCat = category === "All" || a.category === category;
      const matchQ =
        !q ||
        (a.title || "").toLowerCase().includes(q) ||
        (a.description || "").toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [albums, category, query]);

  return (
    <PageTransition className="min-h-[75vh] bg-white">
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.16em] text-neutral-500">
                <Images className="h-3.5 w-3.5" />
                Campus Memories
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
                Event Gallery
              </h1>
              <p className="mt-2 max-w-xl text-sm text-neutral-600">
                Browse curated event albums and campus photography across annual
                fests, technical events, cultural nights, sports, and celebrations.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-full border border-neutral-200 bg-white p-1">
                {[
                  { key: "photos", label: "All Photos", icon: Images },
                  { key: "albums", label: "Albums", icon: FolderOpen },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = view === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setView(tab.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "bg-neutral-950 text-white"
                          : "text-neutral-600 hover:text-neutral-950"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search captions or albums..."
                className="h-10 w-full rounded-full border border-neutral-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-neutral-950"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["All", ...GALLERY_CATEGORIES].map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-neutral-950 text-white"
                        : "border border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : error ? (
          <EmptyState icon={Images} title="Connection error" description={error} />
        ) : view === "albums" ? (
          filteredAlbums.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title="No albums found"
              description="Event albums uploaded by the administration will appear here."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAlbums.map((album) => (
                <motion.div key={album.id} whileHover={{ y: -4 }}>
                  <Link
                    to={`/gallery/album/${album.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-shadow hover:border-neutral-950 hover:shadow-lg"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                      {album.display_cover ? (
                        <img
                          src={resolveMediaUrl(album.display_cover)}
                          alt={album.title}
                          loading="lazy"
                          className="h-full w-full object-cover grayscale transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-neutral-900 text-neutral-400">
                          <FolderOpen className="h-8 w-8" strokeWidth={1.5} />
                        </div>
                      )}
                      <span className="absolute right-3 top-3 rounded-full bg-neutral-950/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                        {album.photo_count || 0} Photos
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-500">
                        {album.category}
                      </span>
                      <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-neutral-950">
                        {album.title}
                      </h2>
                      {album.event_date && (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-xs text-neutral-500">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(album.event_date)}
                        </p>
                      )}
                      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-medium text-neutral-950 group-hover:gap-2.5 transition-all">
                        Open Album <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )
        ) : filteredPhotos.length === 0 ? (
          <EmptyState
            icon={Images}
            title="No photographs yet"
            description={
              query || category !== "All"
                ? "No photos match your current filters."
                : "Photographs uploaded from the admin gallery manager will appear here."
            }
          />
        ) : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 space-y-5">
            {filteredPhotos.map((photo, idx) => (
              <motion.figure
                key={photo.id}
                whileHover={{ y: -3 }}
                onClick={() => setLightboxIndex(idx)}
                className="group cursor-pointer break-inside-avoid overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-shadow hover:border-neutral-950 hover:shadow-lg"
              >
                <div className="relative overflow-hidden bg-neutral-100">
                  <img
                    src={resolveMediaUrl(photo.file_path)}
                    alt={photo.caption || photo.category}
                    loading="lazy"
                    className="w-full object-cover grayscale transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <figcaption className="flex items-center justify-between gap-2 p-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-neutral-950">
                      {photo.caption || photo.album_title || photo.category}
                    </p>
                    <p className="truncate font-mono text-[11px] text-neutral-500">
                      {photo.category}
                      {photo.photo_date ? ` · ${formatDate(photo.photo_date)}` : ""}
                    </p>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        )}
      </div>

      <ImageLightbox
        photos={filteredPhotos}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
      />
    </PageTransition>
  );
}

export default GalleryPage;
