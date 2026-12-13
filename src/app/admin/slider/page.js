"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminSliderPage() {
  const [slides, setSlides] = useState([]);
  const [editingSlide, setEditingSlide] = useState(null);
  const [savedAlert, setSavedAlert] = useState(false);

  useEffect(() => {
    loadSlides();
  }, []);

  const loadSlides = async () => {
    const data = await apiService.getHeroSlides();
    setSlides(data);
  };

  const handleOpenEdit = (slide) => {
    setEditingSlide({ ...slide });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editingSlide) return;

    await apiService.updateHeroSlide(editingSlide.id, editingSlide);
    setEditingSlide(null);
    setSavedAlert(true);
    setTimeout(() => setSavedAlert(false), 3000);
    loadSlides();
  };

  return (
    <AdminLayout title="Manage Homepage Hero Slider">
      <div style={{ maxWidth: "860px" }}>
        {savedAlert && (
          <div
            style={{
              backgroundColor: "rgba(22, 163, 74, 0.15)",
              border: "1px solid var(--color-success)",
              color: "var(--color-success)",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-sm)",
              marginBottom: "1.5rem",
              fontSize: "0.875rem",
              fontWeight: 600
            }}
          >
            ✓ Hero slider updated successfully!
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: "var(--radius-lg)",
                padding: "1.75rem",
                border: "1px solid var(--color-border)",
                boxShadow: "var(--shadow-sm)",
                display: "grid",
                gridTemplateColumns: "180px 1fr auto",
                gap: "1.5rem",
                alignItems: "center"
              }}
            >
              <div style={{ height: "110px", borderRadius: "var(--radius-md)", overflow: "hidden", position: "relative" }}>
                <img
                  src={slide.image}
                  alt={slide.titlePart1}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: "0.4rem",
                    left: "0.4rem",
                    backgroundColor: "var(--color-primary)",
                    color: "var(--color-accent)",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    padding: "0.15rem 0.4rem",
                    borderRadius: "3px"
                  }}
                >
                  Slide 0{idx + 1}
                </span>
              </div>

              <div>
                <div style={{ fontSize: "0.78rem", color: "var(--color-accent)", fontWeight: 700, textTransform: "uppercase" }}>
                  {slide.badge}
                </div>
                <h4 style={{ fontSize: "1.15rem", color: "var(--color-primary)", margin: "0.2rem 0" }}>
                  {slide.titlePart1} <span style={{ color: "var(--color-accent)" }}>{slide.titlePart2}</span>
                </h4>
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.4 }}>
                  {slide.description}
                </p>
                <div style={{ fontSize: "0.78rem", color: "var(--color-secondary)", marginTop: "0.4rem" }}>
                  Primary CTA: &ldquo;{slide.primaryCtaText}&rdquo; → {slide.primaryCtaLink}
                </div>
              </div>

              <div>
                <button
                  onClick={() => handleOpenEdit(slide)}
                  className="btn btn-outline-primary btn-sm"
                >
                  <Icon name="edit" size={14} />
                  <span>Edit Slide</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {editingSlide && (
        <div className="modal-backdrop" onClick={() => setEditingSlide(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.2rem" }}>Edit Hero Slide</h3>
              <button onClick={() => setEditingSlide(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Top Badge / Notification</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingSlide.badge}
                    onChange={(e) => setEditingSlide({ ...editingSlide, badge: e.target.value })}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Title First Part (White text)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingSlide.titlePart1}
                      onChange={(e) => setEditingSlide({ ...editingSlide, titlePart1: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Title Second Part (Gold text)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingSlide.titlePart2}
                      onChange={(e) => setEditingSlide({ ...editingSlide, titlePart2: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description / Subtitle</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={editingSlide.description}
                    onChange={(e) => setEditingSlide({ ...editingSlide, description: e.target.value })}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Primary Button Text</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingSlide.primaryCtaText}
                      onChange={(e) => setEditingSlide({ ...editingSlide, primaryCtaText: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Primary Button Target Link</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingSlide.primaryCtaLink}
                      onChange={(e) => setEditingSlide({ ...editingSlide, primaryCtaLink: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Background Photograph</label>
                  <select
                    className="form-select"
                    value={editingSlide.image}
                    onChange={(e) => setEditingSlide({ ...editingSlide, image: e.target.value })}
                  >
                    <option value="/images/hero-campus.jpg">Campus Front Elevation & Signboard</option>
                    <option value="/images/about-campus.jpg">Academic Block</option>
                    <option value="/images/event-assembly.jpg">Courtyard Morning Assembly</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setEditingSlide(null)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
