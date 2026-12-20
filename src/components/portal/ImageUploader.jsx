import { useId, useState } from "react";
import { Image as ImageIcon, Loader2, Upload, X } from "lucide-react";

async function compressImageToDataUrl(file) {
  if (file.type === "image/svg+xml" || file.size <= 180 * 1024) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read image."));
      reader.readAsDataURL(file);
    });
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL("image/webp", 0.85);
      resolve(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      reject(new Error("Could not decode selected image."));
    };
    img.src = objUrl;
  });
}

export default function ImageUploader({
  label = "Image / Photo",
  value = "",
  onChange,
  placeholder = "https://... or upload from device",
  onNotify,
}) {
  const inputId = useId();
  const fileId = useId();
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      onNotify?.(false, "Please choose an image file (JPG, PNG, WebP, or GIF).");
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      const res = await fetch("/api/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          kind: "upload",
          filename: file.name,
          dataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Image upload failed.");
      onChange(data.url);
      onNotify?.(true, `Uploaded ${file.name} (${data.storage === "vercel-blob" ? "Cloud Storage" : "Inline"}).`);
    } catch (err) {
      onNotify?.(false, err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const canPreview =
    value &&
    (value.startsWith("data:image/") ||
      /^https?:\/\/.+/i.test(value) ||
      (value.startsWith("/") && /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(value)));

  return (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <label htmlFor={inputId} className="muted" style={{ fontSize: "0.78rem" }}>{label}</label>
      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "0.75rem",
            border: "1px solid var(--border)",
            background: "var(--surface-2)",
            overflow: "hidden",
            display: "grid",
            placeItems: "center",
            flexShrink: 0,
          }}
        >
          {canPreview ? (
            <img
              src={value}
              alt="Preview"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          ) : (
            <ImageIcon size={22} color="var(--text-dim)" />
          )}
        </div>

        <div style={{ flex: "1 1 220px", display: "grid", gap: "0.45rem", minWidth: 0 }}>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
            <label htmlFor={fileId} className="btn btn--primary btn--sm" style={{ cursor: uploading ? "wait" : "pointer" }}>
              {uploading ? <Loader2 size={14} /> : <Upload size={14} />}
              {uploading ? "Uploading..." : "Upload Photo"}
            </label>
            <input
              id={fileId}
              type="file"
              accept="image/*"
              onChange={handleFile}
              disabled={uploading}
              style={{ display: "none" }}
            />
            {value && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => onChange("")}
                title="Clear image"
              >
                <X size={14} /> Clear
              </button>
            )}
          </div>

          <input
            id={inputId}
            className="input"
            style={{ fontSize: "0.8rem", padding: "0.45rem 0.7rem" }}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
          />
        </div>
      </div>
    </div>
  );
}
