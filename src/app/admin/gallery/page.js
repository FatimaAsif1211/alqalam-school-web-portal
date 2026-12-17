"use client";

import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import ImageUploadField from "@/components/admin/ImageUploadField";
import SafeImage from "@/components/common/SafeImage";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

const PRESET_CATEGORIES = [
  "Events",
  "Annual Functions",
  "Prize Distributions",
  "Sports",
  "Educational Activities",
  "Campus",
  "Faculty",
];

export default function AdminGalleryPage() {
  const [items, setItems] = useState([]);
  const [eventsList, setEventsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    category: "Events",
    imageUrl: "",
    caption: "",
    event: "",
    status: "draft",
    publicId: "",
    format: "",
    width: undefined,
    height: undefined,
    bytes: undefined,
  });

  const loadItems = useCallback(async () => {
    setErrorMsg("");
    try {
      const [{ items: galleryItems }, evts] = await Promise.all([
        apiService.getAdminGallery(),
        apiService.getAdminEvents().catch(() => []),
      ]);
      setItems(galleryItems);
      setEventsList(evts);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load gallery items.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormError("");
    setFormData({
      title: "",
      category: "Events",
      imageUrl: "",
      caption: "",
      event: "",
      status: "draft",
      publicId: "",
      format: "",
      width: undefined,
      height: undefined,
      bytes: undefined,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormError("");
    setFormData({
      title: item.title || "",
      category: item.category || "Events",
      imageUrl: item.imageUrl || "",
      caption: item.caption || "",
      event: item.event || "",
      status: item.status === "published" ? "published" : "draft",
      publicId: item.publicId || "",
      format: item.format || "",
      width: item.width,
      height: item.height,
      bytes: item.bytes,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this gallery item permanently?")) return;
    setErrorMsg("");
    try {
      await apiService.deleteGalleryItem(id);
      loadItems();
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete gallery item.");
    }
  };

  const handleTogglePublish = async (item) => {
    setErrorMsg("");
    try {
      if (item.status === "published") {
        await apiService.unpublishGalleryItem(item._id);
      } else {
        await apiService.publishGalleryItem(item._id);
      }
      loadItems();
    } catch (err) {
      setErrorMsg(err.message || "Failed to update gallery publication status.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!formData.imageUrl.trim() || !formData.category.trim()) {
      setFormError("Image URL and category are required.");
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        await apiService.updateGalleryItem(editingItem._id, formData);
      } else {
        await apiService.createGalleryItem(formData);
      }
      setModalOpen(false);
      loadItems();
    } catch (err) {
      setFormError(err.message || "Failed to save gallery item.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter((item) => {
    const itemStatus = item.status === "published" ? "published" : "draft";
    return statusFilter === "all" || itemStatus === statusFilter;
  });

  return (
    <AdminLayout title="Manage Gallery Photos">
      {errorMsg && (
        <div role="alert" style={{ backgroundColor: "rgba(220,38,38,0.1)", border: "1px solid var(--color-danger)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.25rem", fontSize: "0.875rem" }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem" }}>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>
          <select
            className="form-select"
            style={{ width: "auto" }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <span style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
            {filtered.length} photograph(s)
          </span>
        </div>

        <button type="button" onClick={handleOpenAdd} className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          <span>Upload / Add Photo</span>
        </button>
      </div>

      {loading ? (
        <p>Loading gallery items...</p>
      ) : filtered.length === 0 ? (
        <p>No gallery items found.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {filtered.map((item) => {
            const isPublished = item.status === "published";
            return (
              <div
                key={item._id}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "var(--radius-lg)",
                  overflow: "hidden",
                  border: "1px solid var(--color-border)",
                  boxShadow: "var(--shadow-sm)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ height: "160px", overflow: "hidden", position: "relative" }}>
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title || item.category}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      top: "0.5rem",
                      left: "0.5rem",
                      backgroundColor: "rgba(18,50,74,0.85)",
                      color: "#FFFFFF",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.5rem",
                      borderRadius: "4px",
                      textTransform: "capitalize",
                    }}
                  >
                    {item.category}
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      top: "0.5rem",
                      right: "0.5rem",
                      backgroundColor: isPublished ? "var(--color-success)" : "#64748B",
                      color: "#FFFFFF",
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.5rem",
                      borderRadius: "4px",
                      textTransform: "uppercase",
                    }}
                  >
                    {isPublished ? "published" : "draft"}
                  </span>
                </div>

                <div style={{ padding: "1rem", flex: 1, display: "flex", flexDirection: "column" }}>
                  <h4 style={{ fontSize: "0.95rem", color: "var(--color-primary)", marginBottom: "0.25rem" }}>
                    {item.title || `${item.category} Photo`}
                  </h4>
                  {item.event && (
                    <div style={{ fontSize: "0.78rem", color: "var(--color-secondary)", fontWeight: 600, marginBottom: "0.25rem" }}>
                      Event: {item.event}
                    </div>
                  )}
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.4, marginBottom: "0.75rem" }}>
                    {item.caption || "No caption added."}
                  </p>
                  <div style={{ fontSize: "0.72rem", color: "var(--color-text-light)", marginBottom: "0.75rem" }}>
                    By: {item.createdBy?.email || "Admin"}
                  </div>

                  <div style={{ marginTop: "auto", borderTop: "1px solid var(--color-border)", paddingTop: "0.75rem", display: "flex", justifyContent: "space-between", gap: "0.4rem", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(item)}
                      className="btn btn-sm"
                      style={{
                        padding: "0.25rem 0.55rem",
                        fontSize: "0.72rem",
                        backgroundColor: isPublished ? "rgba(217,119,6,0.12)" : "rgba(22,163,74,0.12)",
                        color: isPublished ? "var(--color-warning)" : "var(--color-success)",
                      }}
                    >
                      {isPublished ? "Unpublish" : "Publish"}
                    </button>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="btn btn-outline-primary btn-sm"
                        style={{ padding: "0.25rem 0.55rem", fontSize: "0.72rem" }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item._id)}
                        className="btn btn-sm"
                        style={{ backgroundColor: "rgba(220, 38, 38, 0.1)", color: "var(--color-danger)", padding: "0.25rem 0.55rem", fontSize: "0.72rem" }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.2rem" }}>
                {editingItem ? "Edit Gallery Photo" : "Add Photo to Gallery"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                {formError && (
                  <div style={{ backgroundColor: "rgba(220,38,38,0.1)", color: "var(--color-danger)", padding: "0.65rem 0.85rem", borderRadius: "var(--radius-sm)", marginBottom: "1rem", fontSize: "0.85rem" }}>
                    {formError}
                  </div>
                )}

                <ImageUploadField
                  label="Gallery Image (Cloudinary Upload or URL)"
                  value={formData.imageUrl}
                  required
                  onChange={(url) => setFormData((prev) => ({ ...prev, imageUrl: url }))}
                  onUploaded={(meta) =>
                    setFormData((prev) => ({
                      ...prev,
                      publicId: meta?.publicId || "",
                      format: meta?.format || "",
                      width: meta?.width,
                      height: meta?.height,
                      bytes: meta?.bytes,
                    }))
                  }
                />

                <div className="form-group">
                  <label className="form-label">Photo Title</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Annual Prize Distribution"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <input
                      list="gallery-categories"
                      className="form-input"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    />
                    <datalist id="gallery-categories">
                      {PRESET_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Publication Status</label>
                    <select
                      className="form-select"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="draft">Draft (Admin Only)</option>
                      <option value="published">Published (Public)</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Associate with Event (Optional)</label>
                  <input
                    list="gallery-events-list"
                    className="form-input"
                    placeholder="Select or enter event name"
                    value={formData.event}
                    onChange={(e) => setFormData({ ...formData, event: e.target.value })}
                  />
                  <datalist id="gallery-events-list">
                    {eventsList.map((evt) => (
                      <option key={evt._id} value={evt.title} />
                    ))}
                  </datalist>
                </div>

                <div className="form-group">
                  <label className="form-label">Caption / Description</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    placeholder="Brief details about this photograph..."
                    value={formData.caption}
                    onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                  {saving ? "Saving..." : "Save Photo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
