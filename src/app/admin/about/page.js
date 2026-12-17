"use client";

import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminAboutPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    background: "",
    objectives: "",
    mission: "",
    vision: "",
    order: 0,
  });

  const loadItems = useCallback(async () => {
    setErrorMsg("");
    try {
      const data = await apiService.getAdminAbout();
      setItems(data);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load About sections.");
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
      background: "",
      objectives: "",
      mission: "",
      vision: "",
      order: items.length + 1,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormError("");
    setFormData({
      title: item.title || "",
      background: item.background || "",
      objectives: item.objectives || "",
      mission: item.mission || "",
      vision: item.vision || "",
      order: item.order ?? 0,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this About section permanently?")) return;
    setErrorMsg("");
    try {
      await apiService.deleteAbout(id);
      loadItems();
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete About section.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!formData.background.trim() || !formData.objectives.trim()) {
      setFormError("Institutional background and educational objectives are required.");
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        await apiService.updateAbout(editingItem._id, formData);
      } else {
        await apiService.createAbout(formData);
      }
      setModalOpen(false);
      loadItems();
    } catch (err) {
      setFormError(err.message || "Failed to save About section.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Manage About School">
      {errorMsg && (
        <div role="alert" style={{ backgroundColor: "rgba(220,38,38,0.1)", border: "1px solid var(--color-danger)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.25rem", fontSize: "0.875rem" }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
          Manage institutional background and educational objectives independently of the School Profile.
        </p>

        <button type="button" onClick={handleOpenAdd} className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          <span>Add About Section</span>
        </button>
      </div>

      {loading ? (
        <p>Loading About sections...</p>
      ) : items.length === 0 ? (
        <p>No About sections created yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {items.map((sec, idx) => (
            <div
              key={sec._id}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: "var(--radius-lg)",
                padding: "1.5rem",
                border: "1px solid var(--color-border)",
                boxShadow: "var(--shadow-sm)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <div style={{ flex: 1, minWidth: "240px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.5rem" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, backgroundColor: "var(--color-bg)", padding: "0.2rem 0.5rem", borderRadius: "4px" }}>
                    Order: {sec.order ?? idx}
                  </span>
                  <h3 style={{ fontSize: "1.15rem", color: "var(--color-primary)" }}>
                    {sec.title || `About Section ${idx + 1}`}
                  </h3>
                </div>
                <p style={{ fontSize: "0.9rem", color: "var(--color-text)", marginBottom: "0.4rem" }}>
                  <strong>Background:</strong> {sec.background}
                </p>
                <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)" }}>
                  <strong>Objectives:</strong> {sec.objectives}
                </p>
              </div>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="button" onClick={() => handleOpenEdit(sec)} className="btn btn-outline-primary btn-sm">
                  <Icon name="edit" size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(sec._id)}
                  className="btn btn-sm"
                  style={{ backgroundColor: "rgba(220,38,38,0.1)", color: "var(--color-danger)" }}
                >
                  <Icon name="trash" size={14} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.2rem" }}>
                {editingItem ? "Edit About Section" : "Add About Section"}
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

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Section Title (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Our Institutional Heritage"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Display Order</label>
                    <input
                      type="number"
                      className="form-input"
                      value={formData.order}
                      onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Institutional Background *</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={formData.background}
                    onChange={(e) => setFormData({ ...formData, background: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Educational Objectives *</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={formData.objectives}
                    onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Mission Highlight (Optional)</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={formData.mission}
                    onChange={(e) => setFormData({ ...formData, mission: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Vision Highlight (Optional)</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={formData.vision}
                    onChange={(e) => setFormData({ ...formData, vision: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                  {saving ? "Saving..." : "Save Section"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
