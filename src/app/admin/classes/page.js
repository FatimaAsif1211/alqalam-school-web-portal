"use client";

import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminClassesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    eligibility: "",
    grades: "",
    ageGroup: "",
    subjectsText: "",
    status: "published",
  });

  const loadItems = useCallback(async () => {
    setErrorMsg("");
    try {
      const data = await apiService.getAdminClasses();
      setItems(data);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load academic classes.");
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
      name: "",
      description: "",
      eligibility: "",
      grades: "",
      ageGroup: "",
      subjectsText: "",
      status: "published",
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (cls) => {
    setEditingItem(cls);
    setFormError("");
    setFormData({
      name: cls.name || "",
      description: cls.description || "",
      eligibility: cls.eligibility || "",
      grades: cls.grades || "",
      ageGroup: cls.ageGroup || "",
      subjectsText: Array.isArray(cls.subjects) ? cls.subjects.join(", ") : "",
      status: cls.status === "draft" ? "draft" : "published",
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this class record permanently?")) return;
    setErrorMsg("");
    try {
      await apiService.deleteClass(id);
      loadItems();
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete class record.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!formData.name.trim() || !formData.description.trim()) {
      setFormError("Class name and description are required.");
      return;
    }

    const subjects = formData.subjectsText
      ? formData.subjectsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      eligibility: formData.eligibility.trim(),
      grades: formData.grades.trim(),
      ageGroup: formData.ageGroup.trim(),
      subjects,
      status: formData.status,
    };

    setSaving(true);
    try {
      if (editingItem) {
        await apiService.updateClass(editingItem._id, payload);
      } else {
        await apiService.createClass(payload);
      }
      setModalOpen(false);
      loadItems();
    } catch (err) {
      setFormError(err.message || "Failed to save class record.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Manage Academic Classes">
      {errorMsg && (
        <div role="alert" style={{ backgroundColor: "rgba(220,38,38,0.1)", border: "1px solid var(--color-danger)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.25rem", fontSize: "0.875rem" }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
          Add, update, publish, or remove classes and academic programmes.
        </p>

        <button type="button" onClick={handleOpenAdd} className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          <span>Add Class / Programme</span>
        </button>
      </div>

      {loading ? (
        <p>Loading classes...</p>
      ) : items.length === 0 ? (
        <p>No class records found.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {items.map((cls) => (
            <div
              key={cls._id}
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
                gap: "1.25rem",
              }}
            >
              <div style={{ flex: 1, minWidth: "240px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.4rem" }}>
                  <h3 style={{ fontSize: "1.2rem", color: "var(--color-primary)" }}>{cls.name}</h3>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.55rem",
                      borderRadius: "var(--radius-full)",
                      backgroundColor: cls.status === "published" ? "rgba(22,163,74,0.1)" : "rgba(100,116,139,0.12)",
                      color: cls.status === "published" ? "var(--color-success)" : "var(--color-text-muted)",
                      textTransform: "uppercase",
                    }}
                  >
                    {cls.status || "published"}
                  </span>
                </div>
                <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: "0.5rem" }}>
                  {cls.description}
                </p>
                {cls.eligibility && (
                  <p style={{ fontSize: "0.85rem", color: "var(--color-primary)" }}>
                    <strong>Eligibility:</strong> {cls.eligibility}
                  </p>
                )}
              </div>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(cls)}
                  className="btn btn-outline-primary btn-sm"
                >
                  <Icon name="edit" size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cls._id)}
                  className="btn btn-sm"
                  style={{ backgroundColor: "rgba(220, 38, 38, 0.1)", color: "var(--color-danger)" }}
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
                {editingItem ? "Edit Class / Programme" : "Add Class / Programme"}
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
                    <label className="form-label">Class / Programme Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Class 1"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Eligibility Information</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Age 5+ or Previous grade pass certificate"
                    value={formData.eligibility}
                    onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                  />
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Grades (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.grades}
                      onChange={(e) => setFormData({ ...formData, grades: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Age Group (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.ageGroup}
                      onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Subjects (comma-separated, optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="English, Urdu, Math, Science"
                    value={formData.subjectsText}
                    onChange={(e) => setFormData({ ...formData, subjectsText: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                  {saving ? "Saving..." : "Save Class"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
