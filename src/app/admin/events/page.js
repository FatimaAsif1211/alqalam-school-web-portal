"use client";

import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import ImageUploadField from "@/components/admin/ImageUploadField";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

function formatDateInput(val) {
  if (!val) return new Date().toISOString().slice(0, 10);
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
}

function formatDisplayDate(val) {
  if (!val) return "";
  const d = new Date(val);
  return Number.isNaN(d.getTime())
    ? String(val)
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminEventsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    date: new Date().toISOString().slice(0, 10),
    location: "",
    description: "",
    coverImage: "",
    status: "draft",
  });

  const loadItems = useCallback(async () => {
    setErrorMsg("");
    try {
      const data = await apiService.getAdminEvents();
      setItems(data);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load events.");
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
      date: new Date().toISOString().slice(0, 10),
      location: "",
      description: "",
      coverImage: "",
      status: "draft",
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormError("");
    setFormData({
      title: item.title || "",
      date: formatDateInput(item.date),
      location: item.location || "",
      description: item.description || "",
      coverImage: item.coverImage || "",
      status: item.status === "published" ? "published" : "draft",
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this event record permanently?")) return;
    setErrorMsg("");
    try {
      await apiService.deleteEvent(id);
      loadItems();
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete event.");
    }
  };

  const handleTogglePublish = async (item) => {
    setErrorMsg("");
    try {
      if (item.status === "published") {
        await apiService.unpublishEvent(item._id);
      } else {
        await apiService.publishEvent(item._id);
      }
      loadItems();
    } catch (err) {
      setErrorMsg(err.message || "Failed to update event status.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!formData.title.trim() || !formData.date) {
      setFormError("Event title and date are required.");
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        await apiService.updateEvent(editingItem._id, formData);
      } else {
        await apiService.createEvent(formData);
      }
      setModalOpen(false);
      loadItems();
    } catch (err) {
      setFormError(err.message || "Failed to save event.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter((evt) => {
    const itemStatus = evt.status === "published" ? "published" : "draft";
    const matchesStatus = statusFilter === "all" || itemStatus === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      evt.title?.toLowerCase().includes(q) ||
      evt.location?.toLowerCase().includes(q) ||
      evt.description?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <AdminLayout title="Manage Events">
      {errorMsg && (
        <div role="alert" style={{ backgroundColor: "rgba(220,38,38,0.1)", border: "1px solid var(--color-danger)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.25rem", fontSize: "0.875rem" }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", minWidth: "240px" }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: "2.5rem" }}
            />
            <span style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }}>
              <Icon name="search" size={16} />
            </span>
          </div>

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
        </div>

        <button type="button" onClick={handleOpenAdd} className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          <span>Add New Event</span>
        </button>
      </div>

      {loading ? (
        <p>Loading events...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Event Title</th>
                <th>Date & Location</th>
                <th>Attribution</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "2rem" }}>
                    No events found.
                  </td>
                </tr>
              ) : (
                filtered.map((evt) => {
                  const isPublished = evt.status === "published";
                  return (
                    <tr key={evt._id}>
                      <td>
                        <div style={{ fontWeight: 700, color: "var(--color-primary)" }}>{evt.title}</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", maxWidth: "340px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {evt.description || "No description"}
                        </div>
                      </td>
                      <td style={{ fontSize: "0.85rem" }}>
                        <div>📅 {formatDisplayDate(evt.date)}</div>
                        {evt.location && (
                          <div style={{ fontSize: "0.78rem", color: "var(--color-text-muted)" }}>
                            📍 {evt.location}
                          </div>
                        )}
                      </td>
                      <td style={{ fontSize: "0.78rem", color: "var(--color-text-muted)" }}>
                        <div>Created: {evt.createdBy?.email || evt.createdBy?.name || "Admin"}</div>
                        {evt.updatedBy?.email && <div>Updated: {evt.updatedBy.email}</div>}
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            padding: "0.2rem 0.55rem",
                            borderRadius: "var(--radius-full)",
                            backgroundColor: isPublished ? "rgba(22, 163, 74, 0.1)" : "rgba(100, 116, 139, 0.12)",
                            color: isPublished ? "var(--color-success)" : "var(--color-text-muted)",
                            textTransform: "uppercase",
                          }}
                        >
                          {isPublished ? "published" : "draft"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(evt)}
                            className="btn btn-sm"
                            style={{
                              padding: "0.25rem 0.6rem",
                              fontSize: "0.75rem",
                              backgroundColor: isPublished ? "rgba(217,119,6,0.12)" : "rgba(22,163,74,0.12)",
                              color: isPublished ? "var(--color-warning)" : "var(--color-success)",
                            }}
                          >
                            {isPublished ? "Unpublish" : "Publish"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(evt)}
                            className="btn btn-outline-primary btn-sm"
                            style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(evt._id)}
                            className="btn btn-sm"
                            style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem", backgroundColor: "rgba(220,38,38,0.1)", color: "var(--color-danger)" }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.2rem" }}>
                {editingItem ? "Edit Event" : "Create Event"}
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

                <div className="form-group">
                  <label className="form-label">Event Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Event Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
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
                  <label className="form-label">Location (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Main Campus Hall"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    rows={4}
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <ImageUploadField
                  label="Event Cover Image"
                  value={formData.coverImage}
                  onChange={(url) => setFormData({ ...formData, coverImage: url })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                  {saving ? "Saving..." : "Save Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
