"use client";

import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminAdmissionsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    procedure: "",
    classesAvailable: "",
    eligibility: "",
    documents: "",
    schedule: "",
    instructions: "",
    session: "",
    statusNotice: "",
    officeHours: "",
    order: 0,
  });

  const loadItems = useCallback(async () => {
    setErrorMsg("");
    try {
      const data = await apiService.getAdminAdmissions();
      setItems(data);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load admission information.");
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
      procedure: "",
      classesAvailable: "",
      eligibility: "",
      documents: "",
      schedule: "",
      instructions: "",
      session: "",
      statusNotice: "",
      officeHours: "",
      order: items.length + 1,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormError("");
    setFormData({
      title: item.title || "",
      procedure: item.procedure || "",
      classesAvailable: item.classesAvailable || "",
      eligibility: item.eligibility || "",
      documents: item.documents || "",
      schedule: item.schedule || "",
      instructions: item.instructions || "",
      session: item.session || "",
      statusNotice: item.statusNotice || "",
      officeHours: item.officeHours || "",
      order: item.order ?? 0,
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this admission information entry permanently?")) return;
    setErrorMsg("");
    try {
      await apiService.deleteAdmission(id);
      loadItems();
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete admission record.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!formData.procedure.trim() || !formData.documents.trim() || !formData.schedule.trim()) {
      setFormError("Procedure, required documents, and schedule are required.");
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        await apiService.updateAdmission(editingItem._id, formData);
      } else {
        await apiService.createAdmission(formData);
      }
      setModalOpen(false);
      loadItems();
    } catch (err) {
      setFormError(err.message || "Failed to save admission information.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Manage Admissions Information">
      {errorMsg && (
        <div role="alert" style={{ backgroundColor: "rgba(220,38,38,0.1)", border: "1px solid var(--color-danger)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.25rem", fontSize: "0.875rem" }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
          Manage admission procedure, eligible classes, required documents, schedule, and in-person campus office instructions.
        </p>

        <button type="button" onClick={handleOpenAdd} className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          <span>Add Admission Stage / Info</span>
        </button>
      </div>

      {loading ? (
        <p>Loading admission records...</p>
      ) : items.length === 0 ? (
        <p>No admission information entries found.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {items.map((item, idx) => (
            <div
              key={item._id}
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
              <div style={{ flex: 1, minWidth: "240px", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, backgroundColor: "var(--color-bg)", padding: "0.2rem 0.5rem", borderRadius: "4px" }}>
                    Order: {item.order ?? idx}
                  </span>
                  <h3 style={{ fontSize: "1.1rem", color: "var(--color-primary)" }}>
                    {item.title || `Admission Entry ${idx + 1}`}
                  </h3>
                </div>
                <p style={{ fontSize: "0.875rem", color: "var(--color-text)" }}>
                  <strong>Procedure:</strong> {item.procedure}
                </p>
                {item.classesAvailable && (
                  <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                    <strong>Classes Available:</strong> {item.classesAvailable}
                  </p>
                )}
                {item.eligibility && (
                  <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                    <strong>Eligibility:</strong> {item.eligibility}
                  </p>
                )}
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                  <strong>Documents:</strong> {item.documents}
                </p>
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                  <strong>Schedule:</strong> {item.schedule}
                </p>
                {item.instructions && (
                  <p style={{ fontSize: "0.85rem", color: "var(--color-secondary)", whiteSpace: "pre-line" }}>
                    <strong>Physical Office Instructions:</strong> {item.instructions}
                  </p>
                )}
              </div>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="button" onClick={() => handleOpenEdit(item)} className="btn btn-outline-primary btn-sm">
                  <Icon name="edit" size={14} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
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
                {editingItem ? "Edit Admission Info" : "Add Admission Info"}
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
                    <label className="form-label">Title / Stage Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Admission Form & Assessment"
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
                  <label className="form-label">Admission Procedure *</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={formData.procedure}
                    onChange={(e) => setFormData({ ...formData, procedure: e.target.value })}
                    required
                  />
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Eligible Classes Available</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Playgroup to Grade 10"
                      value={formData.classesAvailable}
                      onChange={(e) => setFormData({ ...formData, classesAvailable: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Admission Schedule *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. January to March"
                      value={formData.schedule}
                      onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Eligibility Criteria</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.eligibility}
                    onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Required Documents *</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={formData.documents}
                    onChange={(e) => setFormData({ ...formData, documents: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Physical Office Step-by-Step Instructions (one step per line)</label>
                  <textarea
                    rows={4}
                    className="form-textarea"
                    placeholder="1. Review eligibility and required documents.&#10;2. Visit the school office during working hours..."
                    value={formData.instructions}
                    onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  />
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Session (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Session 2026-2027"
                      value={formData.session}
                      onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Office Hours (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Mon-Sat 8:00 AM - 2:00 PM"
                      value={formData.officeHours}
                      onChange={(e) => setFormData({ ...formData, officeHours: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                  {saving ? "Saving..." : "Save Admission Info"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
