import React from "react";
import { UploadCloud, FileText, X, Image as ImageIcon } from "lucide-react";

export function FileUploadZone({
  id,
  accept,
  file,
  onFileSelect,
  onClear,
  label = "Upload file",
  hint = "PDF up to 20MB",
  previewType = "pdf",
  error = "",
}) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [previewUrl, setPreviewUrl] = React.useState("");

  React.useEffect(() => {
    if (file && previewType === "image") {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl("");
  }, [file, previewType]);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      onFileSelect(droppedFile);
    }
  };

  const handleInputChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      onFileSelect(selected);
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-[0.08em] text-neutral-500"
      >
        {label}
      </label>

      {!file ? (
        <label
          htmlFor={id}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition-all duration-200 ${
            isDragging
              ? "border-neutral-950 bg-neutral-100 scale-[0.99]"
              : error
              ? "border-neutral-900 bg-neutral-50"
              : "border-neutral-300 bg-neutral-50/70 hover:border-neutral-500 hover:bg-neutral-50"
          }`}
        >
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-xs">
            <UploadCloud className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <p className="text-sm font-medium text-neutral-900">
            Click to upload{" "}
            <span className="font-normal text-neutral-500">or drag and drop</span>
          </p>
          <p className="mt-1 text-xs text-neutral-500">{hint}</p>
          <input
            id={id}
            type="file"
            accept={accept}
            onChange={handleInputChange}
            className="sr-only"
          />
        </label>
      ) : (
        <div className="flex items-center gap-3.5 rounded-2xl border border-neutral-200 bg-white p-3.5">
          {previewType === "image" && previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview"
              className="h-12 w-12 rounded-xl border border-neutral-200 object-cover grayscale"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white">
              {previewType === "image" ? (
                <ImageIcon className="h-5 w-5" strokeWidth={1.75} />
              ) : (
                <FileText className="h-5 w-5" strokeWidth={1.75} />
              )}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-neutral-950">
              {file.name}
            </p>
            <p className="text-xs text-neutral-500 font-mono">
              {formatSize(file.size)} · Ready to upload
            </p>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200 text-neutral-500 transition-colors hover:border-neutral-950 hover:bg-neutral-950 hover:text-white"
            aria-label="Remove file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-neutral-900">{error}</p>
      )}
    </div>
  );
}

export function UploadProgressBar({ progress, label = "Uploading file..." }) {
  if (progress === null || progress === undefined) return null;
  return (
    <div className="space-y-1.5 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-neutral-700">{label}</span>
        <span className="font-mono font-semibold text-neutral-950">
          {progress}%
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
        <div
          className="h-full rounded-full bg-neutral-950 transition-all duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
