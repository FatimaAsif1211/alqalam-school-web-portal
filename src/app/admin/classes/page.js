"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminClassesPage() {
  const [items, setItems] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    grades: "",
    ageGroup: "",
    description: "",
    subjects: ""
  });

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const data = await apiService.getClasses();
    setItems(data);
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this academic program?")) {
      await apiService.deleteClass(id);
      loadItems();
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return alert("Program name is required");

    const subjectsArr = formData.subjects
      ? formData.subjects.split(",").map((s) => s.trim())
      : [];

    await apiService.createClass({
      ...formData,
      subjects: subjectsArr,
      features: ["Qualified faculty", "Regular assessments", "Moral instruction"]
    });

    setModalOpen(false);
    loadItems();
  };

  return (
    <AdminLayout title="Manage Academic Programs & Wings">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
            Configure school wings, class grade brackets, subjects, and curriculum details.
          </p>
        </div>

        <button onClick={() => setModalOpen(true)} className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          <span>Add Academic Wing</span>
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {items.map((prog) => (
          <div
            key={prog.id}
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "var(--radius-lg)",
              padding: "1.75rem",
              border: "1px solid var(--color-border)",
              boxShadow: "var(--shadow-sm)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: "1.5rem"
            }}
          >
            <div style={{ flex: 1, minWidth: "300px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.4rem" }}>
                <h3 style={{ fontSize: "1.25rem", color: "var(--color-primary)" }}>{prog.name}</h3>
                <span style={{ fontSize: "0.78rem", backgroundColor: "var(--color-accent-light)", color: "var(--color-primary)", padding: "0.2rem 0.6rem", borderRadius: "var(--radius-full)", fontWeight: 700 }}>
                  {prog.grades}
                </span>
              </div>
              <p style={{ fontSize: "0.85rem", color: "var(--color-accent)", fontWeight: 600, marginBottom: "0.75rem" }}>
                Target Age Group: {prog.ageGroup}
              </p>
              <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: "1rem" }}>
                {prog.description}
              </p>

              <div>
                <strong style={{ fontSize: "0.85rem", color: "var(--color-primary)" }}>Key Subjects:</strong>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.4rem" }}>
                  {prog.subjects?.map((sub, i) => (
                    <span key={i} style={{ fontSize: "0.78rem", backgroundColor: "var(--color-bg)", padding: "0.2rem 0.5rem", borderRadius: "4px", border: "1px solid var(--color-border)" }}>
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <button
                onClick={() => handleDelete(prog.id)}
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

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.2rem" }}>Add Academic Wing</h3>
              <button onClick={() => setModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Wing / Section Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Higher Secondary Wing"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Grades Included</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Grade 11 & 12"
                      value={formData.grades}
                      onChange={(e) => setFormData({ ...formData, grades: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Age Group</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 16 - 18 Years"
                      value={formData.ageGroup}
                      onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description & Objectives</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Subjects (comma-separated)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="English, Urdu, Physics, Chemistry, Math"
                    value={formData.subjects}
                    onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Wing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
