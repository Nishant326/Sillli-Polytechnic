import React, { useEffect, useState } from "react";
import axios from "../../config/axiosClient";
import {
  Images,
  FolderPlus,
  Upload,
  Trash2,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { API_BASE_URL, GALLERY_CATEGORIES, resolveMediaUrl } from "../../lib/constants";
import { UploadProgressBar } from "../ui/FileUploadZone";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import {
  PageTransition,
  StatusBanner,
  EmptyState,
} from "../ui/MotionPrimitives";

function ManageGallery() {
  const [albums, setAlbums] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(null);
  const [progress, setProgress] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [albumForm, setAlbumForm] = useState({
    title: "",
    category: GALLERY_CATEGORIES[0],
    event_date: "",
    description: "",
  });
  const [creatingAlbum, setCreatingAlbum] = useState(false);

  const [photoForm, setPhotoForm] = useState({
    album_id: "",
    category: GALLERY_CATEGORIES[0],
    caption: "",
    photo_date: "",
    files: [],
  });
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [aRes, pRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/gallery/albums`),
        axios.get(`${API_BASE_URL}/gallery/photos`),
      ]);
      setAlbums(Array.isArray(aRes.data) ? aRes.data : []);
      setPhotos(Array.isArray(pRes.data) ? pRes.data : []);
    } catch {
      setAlbums([]);
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleCreateAlbum = async (e) => {
    e.preventDefault();
    setCreatingAlbum(true);
    setStatus(null);
    try {
      await axios.post(`${API_BASE_URL}/gallery/albums`, albumForm);
      setStatus({ type: "success", message: "Gallery album created." });
      setAlbumForm({
        title: "",
        category: GALLERY_CATEGORIES[0],
        event_date: "",
        description: "",
      });
      fetchAll();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Failed to create album.",
      });
    } finally {
      setCreatingAlbum(false);
    }
  };

  const handleUploadPhotos = async (e) => {
    e.preventDefault();
    if (!photoForm.files.length) {
      setStatus({ type: "error", message: "Select at least one image file." });
      return;
    }

    setUploadingPhotos(true);
    setStatus(null);
    setProgress(0);

    const fd = new FormData();
    fd.append("album_id", photoForm.album_id);
    fd.append("category", photoForm.category);
    fd.append("caption", photoForm.caption);
    if (photoForm.photo_date) fd.append("photo_date", photoForm.photo_date);
    photoForm.files.forEach((f) => fd.append("photos", f));

    try {
      await axios.post(`${API_BASE_URL}/gallery/photos`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (evt) => {
          if (evt.total) setProgress(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setStatus({
        type: "success",
        message: `Uploaded ${photoForm.files.length} photo(s) to gallery.`,
      });
      setPhotoForm({
        album_id: photoForm.album_id,
        category: photoForm.category,
        caption: "",
        photo_date: "",
        files: [],
      });
      const input = document.getElementById("galleryPhotosInput");
      if (input) input.value = "";
      fetchAll();
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.error || "Failed to upload photos.",
      });
    } finally {
      setUploadingPhotos(false);
      setTimeout(() => setProgress(null), 500);
    }
  };

  const handleDeletePhoto = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`${API_BASE_URL}/gallery/photos/${deleteTarget.id}`);
      setStatus({ type: "success", message: "Photo deleted." });
      setDeleteTarget(null);
      fetchAll();
    } catch {
      setStatus({ type: "error", message: "Could not delete photo." });
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] text-neutral-950">
            Event Gallery Manager
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Create event albums and upload categorized campus photographs.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchAll}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 text-xs font-medium hover:border-neutral-950"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Create Album */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-neutral-100 pb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <FolderPlus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Create Album
              </h3>
              <p className="text-xs text-neutral-500">Group photos by event</p>
            </div>
          </div>

          <form onSubmit={handleCreateAlbum} className="space-y-3.5">
            <input
              type="text"
              required
              placeholder="Album Title (e.g. TechFest 2026)"
              value={albumForm.title}
              onChange={(e) =>
                setAlbumForm({ ...albumForm, title: e.target.value })
              }
              className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none focus:border-neutral-950 focus:bg-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={albumForm.category}
                onChange={(e) =>
                  setAlbumForm({ ...albumForm, category: e.target.value })
                }
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={albumForm.event_date}
                onChange={(e) =>
                  setAlbumForm({ ...albumForm, event_date: e.target.value })
                }
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Short album description..."
              value={albumForm.description}
              onChange={(e) =>
                setAlbumForm({ ...albumForm, description: e.target.value })
              }
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm outline-none resize-none"
            />
            <button
              type="submit"
              disabled={creatingAlbum}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {creatingAlbum && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Album
            </button>
          </form>
        </section>

        {/* Upload Photos */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-neutral-100 pb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-neutral-950">
                Upload Photos
              </h3>
              <p className="text-xs text-neutral-500">Up to 12 images per batch</p>
            </div>
          </div>

          <form onSubmit={handleUploadPhotos} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <select
                value={photoForm.album_id}
                onChange={(e) =>
                  setPhotoForm({ ...photoForm, album_id: e.target.value })
                }
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              >
                <option value="">No specific album</option>
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>

              <select
                value={photoForm.category}
                onChange={(e) =>
                  setPhotoForm({ ...photoForm, category: e.target.value })
                }
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Caption (optional)"
                value={photoForm.caption}
                onChange={(e) =>
                  setPhotoForm({ ...photoForm, caption: e.target.value })
                }
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm outline-none"
              />
              <input
                type="date"
                value={photoForm.photo_date}
                onChange={(e) =>
                  setPhotoForm({ ...photoForm, photo_date: e.target.value })
                }
                className="h-10 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-sm outline-none"
              />
            </div>

            <input
              id="galleryPhotosInput"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) =>
                setPhotoForm({
                  ...photoForm,
                  files: Array.from(e.target.files || []),
                })
              }
              className="w-full rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-3 text-xs text-neutral-600 cursor-pointer"
            />
            {photoForm.files.length > 0 && (
              <p className="font-mono text-xs text-neutral-600">
                {photoForm.files.length} image(s) selected
              </p>
            )}

            <UploadProgressBar progress={progress} label="Uploading gallery photos..." />

            <button
              type="submit"
              disabled={uploadingPhotos}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-60"
            >
              {uploadingPhotos && <Loader2 className="h-4 w-4 animate-spin" />}
              Upload Photos
            </button>
          </form>
        </section>
      </div>

      {/* Uploaded Photos Grid */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-6">
        <h3 className="mb-4 text-sm font-semibold text-neutral-950">
          Uploaded Media ({photos.length})
        </h3>
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-square rounded-xl skeleton-shimmer" />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <EmptyState
            icon={Images}
            title="No photos uploaded yet"
            description="Upload event photos above to populate the public gallery."
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="group relative overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100"
              >
                <img
                  src={resolveMediaUrl(photo.file_path)}
                  alt={photo.caption || photo.category}
                  className="aspect-square w-full object-cover grayscale"
                />
                <button
                  type="button"
                  onClick={() => setDeleteTarget(photo)}
                  aria-label="Delete photo"
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-950/90 text-white opacity-90 hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <div className="bg-white p-2">
                  <p className="truncate text-[11px] font-medium text-neutral-900">
                    {photo.caption || photo.category}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete photo?"
        description="This image will be removed from the gallery."
        confirmLabel="Delete Photo"
        onConfirm={handleDeletePhoto}
        onCancel={() => setDeleteTarget(null)}
      />
    </PageTransition>
  );
}

export default ManageGallery;
