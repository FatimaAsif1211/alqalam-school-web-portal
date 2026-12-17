"use client";

import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import ImageUploadField from "@/components/admin/ImageUploadField";
import SafeImage from "@/components/common/SafeImage";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminFacultyPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    designation: "Teacher",
    subject: "",
    department: "",
    qualification: "",
    experience: "",
    biography: "",
    photograph: "",
    email: "",
  });

  const loadItems = useCallback(async () => {
    setErrorMsg("");
    try {
      const data = await apiService.getAdminFaculty();
      setItems(data);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load faculty records.");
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
      designation: "Teacher",
      subject: "",
      department: "",
      qualification: "",
      experience: "",
      biography: "",
      photograph: "",
      email: "",
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormError("");
    setFormData({
      name: item.name || "",
      designation: item.designation || "Teacher",
      subject: item.subject || "",
      department: item.department || "",
      qualification: item.qualification || "",
      experience: item.experience || "",
      biography: item.biography || "",
      photograph: item.photograph || "",
      email: item.email || "",
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this faculty record permanently?")) return;
    setErrorMsg("");
    try {
      await apiService.deleteFaculty(id);
      loadItems();
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete faculty record.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!formData.name.trim() || !formData.designation.trim() || !formData.subject.trim()) {
      setFormError("Name, designation, and subject are required.");
      return;
    }

    setSaving(true);
    try {
      if (editingItem) {
        await apiService.updateFaculty(editingItem._id, formData);
      } else {
        await apiService.createFaculty(formData);
      }
      setModalOpen(false);
      loadItems();
    } catch (err) {
      setFormError(err.message || "Failed to save faculty profile.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = items.filter((f) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      f.name?.toLowerCase().includes(q) ||
      f.subject?.toLowerCase().includes(q) ||
      f.designation?.toLowerCase().includes(q) ||
      f.qualification?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout title="Manage Faculty Directory">
      {errorMsg && (
        <div role="alert" style={{ backgroundColor: "rgba(220,38,38,0.1)", border: "1px solid var(--color-danger)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.25rem", fontSize: "0.875rem" }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ position: "relative", minWidth: "260px" }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search faculty by name or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: "2.5rem" }}
          />
          <span style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }}>
            <Icon name="search" size={16} />
          </span>
        </div>

        <button type="button" onClick={handleOpenAdd} className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          <span>Add Faculty Member</span>
        </button>
      </div>

      {loading ? (
        <p>Loading faculty directory...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Faculty Member</th>
                <th>Designation</th>
                <th>Subject / Area</th>
                <th>Qualification</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "2rem" }}>
                    No faculty records found.
                  </td>
                </tr>
              ) : (
                filtered.map((teacher) => (
                  <tr key={teacher._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                        <div style={{ width: "38px", height: "38px", borderRadius: "50%", overflow: "hidden", backgroundColor: "var(--color-bg)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          {teacher.photograph ? (
                            <SafeImage
                              src={teacher.photograph}
                              fallbackSrc="/images/gallery-faculty.jpg"
                              alt={teacher.name}
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                          ) : (
                            <Icon name="user" size={18} />
                          )}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: "var(--color-primary)" }}>{teacher.name}</div>
                          {teacher.email && <div style={{ fontSize: "0.75rem", color: "var(--color-text-light)" }}>{teacher.email}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: "0.85rem", fontWeight: 600 }}>{teacher.designation}</td>
                    <td>
                      <span style={{ fontSize: "0.78rem", backgroundColor: "var(--color-bg)", padding: "0.2rem 0.6rem", borderRadius: "4px" }}>
                        {teacher.subject}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.825rem", color: "var(--color-text-muted)" }}>
                      {teacher.qualification || "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(teacher)}
                          className="btn btn-outline-primary btn-sm"
                          style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(teacher._id)}
                          className="btn btn-sm"
                          style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem", backgroundColor: "rgba(220,38,38,0.1)", color: "var(--color-danger)" }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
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
                {editingItem ? "Edit Faculty Profile" : "Add Faculty Member"}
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
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Designation *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Senior Teacher"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Subject / Area *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Mathematics"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Qualification</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. M.Sc, B.Ed"
                      value={formData.qualification}
                      onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    />
                  </div>
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Experience (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 8+ Years"
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email (Optional)</label>
                    <input
                      type="email"
                      className="form-input"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                <ImageUploadField
                  label="Faculty Photograph (Optional)"
                  value={formData.photograph}
                  onChange={(url) => setFormData({ ...formData, photograph: url })}
                />

                <div className="form-group">
                  <label className="form-label">Short Biography (Optional)</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    placeholder="Short teacher biography..."
                    value={formData.biography}
                    onChange={(e) => setFormData({ ...formData, biography: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary btn-sm">
                  {saving ? "Saving..." : "Save Faculty Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
