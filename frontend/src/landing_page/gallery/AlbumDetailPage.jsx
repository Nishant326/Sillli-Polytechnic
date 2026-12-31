import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "../../config/axiosClient";
import { motion } from "motion/react";
import { ArrowLeft, Calendar, Images } from "lucide-react";
import { API_BASE_URL, formatDate, resolveMediaUrl } from "../../lib/constants";
import {
  PageTransition,
  SkeletonCard,
  EmptyState,
} from "../../components/ui/MotionPrimitives";
import { ImageLightbox } from "../../components/ui/ImageLightbox";

function AlbumDetailPage() {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE_URL}/gallery/albums/${id}`)
      .then((res) => {
        setAlbum(res.data?.album || null);
        setPhotos(Array.isArray(res.data?.photos) ? res.data.photos : []);
      })
      .catch(() => setError("Album not found or could not be loaded."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SkeletonCard />
      </div>
    );
  }

  if (error || !album) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={Images}
          title="Album unavailable"
          description={error || "This album may have been removed."}
          action={
            <Link
              to="/gallery"
              className="rounded-full bg-neutral-950 px-5 py-2 text-sm font-medium text-white"
            >
              Back to Gallery
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <PageTransition className="min-h-[75vh] bg-white">
      <div className="border-b border-neutral-200 bg-[#fafafa] bg-grid-light">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Gallery
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-neutral-200 bg-white px-3 py-0.5 text-xs font-medium text-neutral-700">
              {album.category}
            </span>
            {album.event_date && (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-neutral-500">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(album.event_date)}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-neutral-950 sm:text-4xl">
            {album.title}
          </h1>
          {album.description && (
            <p className="mt-2 max-w-2xl text-sm text-neutral-600">
              {album.description}
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {photos.length === 0 ? (
          <EmptyState
            icon={Images}
            title="No photos in this album"
            description="Photos uploaded to this album will appear here."
          />
        ) : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 space-y-5">
            {photos.map((photo, idx) => (
              <motion.figure
                key={photo.id}
                whileHover={{ y: -3 }}
                onClick={() => setLightboxIndex(idx)}
                className="group cursor-pointer break-inside-avoid overflow-hidden rounded-2xl border border-neutral-200 bg-white hover:border-neutral-950 hover:shadow-lg"
              >
                <img
                  src={resolveMediaUrl(photo.file_path)}
                  alt={photo.caption || album.title}
                  loading="lazy"
                  className="w-full object-cover grayscale transition-transform duration-500 group-hover:scale-105"
                />
                {photo.caption && (
                  <figcaption className="p-3.5 text-sm font-medium text-neutral-900">
                    {photo.caption}
                  </figcaption>
                )}
              </motion.figure>
            ))}
          </div>
        )}
      </div>

      <ImageLightbox
        photos={photos}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
      />
    </PageTransition>
  );
}

export default AlbumDetailPage;
