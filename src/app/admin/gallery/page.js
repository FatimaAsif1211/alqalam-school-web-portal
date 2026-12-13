"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminGalleryPage() {
  const [items, setItems] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    category: "Campus",
    image: "/images/gallery-building.jpg",
    caption: ""
  });

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const data = await apiService.getGallery();
    setItems(data);
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this photo from gallery?")) {
      await apiService.deleteGalleryItem(id);
      loadItems();
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return alert("Title is required");

    await apiService.createGalleryItem(formData);
    setModalOpen(false);
    loadItems();
  };

  return (
    <AdminLayout title="Manage Gallery Photos">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
            Upload and organize photographs for the public school gallery.
          </p>
        </div>

        <button onClick={() => setModalOpen(true)} className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          <span>Add New Photo</span>
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: "1.5rem"
        }}
      >
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "var(--radius-lg)",
              overflow: "hidden",
              border: "1px solid var(--color-border)",
              boxShadow: "var(--shadow-sm)",
              display: "flex",
              flexDirection: "column"
            }}
          >
            <div style={{ height: "160px", overflow: "hidden", position: "relative" }}>
              <img
                src={item.image}
                alt={item.title}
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
                  borderRadius: "4px"
                }}
              >
                {item.category}
              </span>
            </div>

            <div style={{ padding: "1rem", flex: 1, display: "flex", flexDirection: "column" }}>
              <h4 style={{ fontSize: "0.95rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                {item.title}
              </h4>
              <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.4, marginBottom: "1rem" }}>
                {item.caption || "No caption added."}
              </p>

              <div style={{ marginTop: "auto", borderTop: "1px solid var(--color-border)", paddingTop: "0.75rem", display: "flex", justifyContent: "flex-end" }}>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="btn btn-sm"
                  style={{ backgroundColor: "rgba(220, 38, 38, 0.1)", color: "var(--color-danger)", padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                >
                  <Icon name="trash" size={13} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.2rem" }}>Add Photo to Gallery</h3>
              <button onClick={() => setModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Photo Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Science Laboratory Session"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Campus">School Campus</option>
                    <option value="Faculty">Faculty & Mentors</option>
                    <option value="Events">Events & Celebrations</option>
                    <option value="Students">Student Council</option>
                    <option value="Activities">Classroom Activities</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Image Source</label>
                  <select
                    className="form-select"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  >
                    <option value="/images/hero-campus.jpg">Main Campus Building Facade</option>
                    <option value="/images/about-campus.jpg">Academic Block Elevation</option>
                    <option value="/images/event-assembly.jpg">Morning Assembly Courtyard</option>
                    <option value="/images/gallery-faculty.jpg">Faculty Gathering</option>
                    <option value="/images/gallery-ceremony.jpg">Shield Ceremony & Awards</option>
                    <option value="/images/gallery-students.jpg">Student Uniform Delegation</option>
                    <option value="/images/gallery-courtyard.jpg">Central Campus Grounds</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Caption / Description</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    placeholder="Add brief details about this photograph..."
                    value={formData.caption}
                    onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
