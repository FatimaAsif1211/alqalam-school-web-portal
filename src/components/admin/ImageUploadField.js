"use client";

import React, { useState, useRef } from "react";
import { apiService } from "@/services/apiService";
import SafeImage from "@/components/common/SafeImage";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function ImageUploadField({
  label = "Image",
  value = "",
  onChange,
  onUploaded,
  required = false,
  placeholder = "https://... or upload an image file below",
}) {
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setUploadSuccess("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setErrorMsg("Invalid file type. Only JPEG, PNG, and WebP images are allowed.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrorMsg("File size exceeds the 5 MB limit.");
      return;
    }

    setUploading(true);
    try {
      const result = await apiService.uploadImage(file);
      onChange?.(result.url);
      onUploaded?.(result);
      setUploadSuccess(`Uploaded to cloud storage (${result.format?.toUpperCase() || "image"})`);
    } catch (err) {
      setErrorMsg(
        err.message ||
          "Image upload failed. Check Cloudinary configuration or provide an image URL."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="form-group">
      <label className="form-label">
        {label} {required ? "*" : ""}
      </label>

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center", marginBottom: "0.5rem" }}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          style={{ fontSize: "0.85rem", maxWidth: "100%" }}
        />
        {uploading && (
          <span style={{ fontSize: "0.8rem", color: "var(--color-secondary)", fontWeight: 600 }}>
            Uploading to cloud storage...
          </span>
        )}
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange?.("");
              onUploaded?.(null);
            }}
            className="btn btn-sm"
            style={{
              padding: "0.25rem 0.65rem",
              fontSize: "0.75rem",
              backgroundColor: "rgba(220,38,38,0.1)",
              color: "var(--color-danger)",
            }}
          >
            Remove Image
          </button>
        )}
      </div>

      <input
        type="text"
        className="form-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        required={required}
      />

      {errorMsg && (
        <span className="form-error-msg" style={{ marginTop: "0.35rem" }}>
          {errorMsg}
        </span>
      )}

      {uploadSuccess && !errorMsg && (
        <span style={{ display: "block", fontSize: "0.78rem", color: "var(--color-success)", fontWeight: 600, marginTop: "0.35rem" }}>
          ✓ {uploadSuccess}
        </span>
      )}

      {value && (
        <div
          style={{
            marginTop: "0.5rem",
            width: "140px",
            height: "90px",
            borderRadius: "var(--radius-sm)",
            overflow: "hidden",
            border: "1px solid var(--color-border)",
          }}
        >
          <SafeImage
            src={value}
            alt="Selected preview"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      )}
    </div>
  );
}
