"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import SafeImage from "@/components/common/SafeImage";
import { apiService } from "@/services/apiService";

function formatDisplayDate(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function AnnouncementsPage() {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    let active = true;
    apiService
      .getPublicAnnouncements({ limit: 50 })
      .then(({ items: list }) => {
        if (active) setItems(list);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load announcements.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = items.filter((a) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      a.title?.toLowerCase().includes(q) ||
      a.description?.toLowerCase().includes(q) ||
      a.category?.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <Header />
      <main>
        <section
          style={{
            background: "linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%)",
            color: "#FFFFFF",
            padding: "3.5rem 0",
            borderBottom: "3px solid var(--color-accent)",
          }}
        >
          <div className="container">
            <div className="section-subtitle-pill" style={{ color: "var(--color-accent)" }}>
              <span>— Official Notices</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              School Announcements
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Official published notices, schedules, holiday announcements, and important updates.
            </p>
          </div>
        </section>

        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "2.5rem" }}>
              <h2 className="section-title" style={{ fontSize: "1.65rem" }}>
                Published Announcements ({filtered.length})
              </h2>

              <div style={{ position: "relative", minWidth: "260px" }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search announcements..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: "2.5rem" }}
                />
                <span style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }}>
                  <Icon name="search" size={16} />
                </span>
              </div>
            </div>

            {loading ? (
              <p style={{ textAlign: "center", padding: "3rem 0" }}>Loading announcements...</p>
            ) : error ? (
              <p style={{ textAlign: "center", padding: "3rem 0", color: "var(--color-danger)" }}>{error}</p>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1.5rem", backgroundColor: "var(--color-bg)", borderRadius: "var(--radius-lg)" }}>
                <p>No published announcements found.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
                {filtered.map((ann) => (
                  <article
                    key={ann._id}
                    onClick={() => setSelectedItem(ann)}
                    style={{
                      backgroundColor: "var(--color-bg)",
                      borderRadius: "var(--radius-lg)",
                      overflow: "hidden",
                      border: "1px solid var(--color-border)",
                      boxShadow: "var(--shadow-sm)",
                      display: "flex",
                      flexDirection: "column",
                      cursor: "pointer",
                    }}
                  >
                    {ann.image && (
                      <div style={{ height: "170px", overflow: "hidden" }}>
                        <SafeImage
                          src={ann.image}
                          alt={ann.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </div>
                    )}

                    <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", gap: "0.5rem" }}>
                        <span
                          style={{
                            backgroundColor: "var(--color-accent-light)",
                            color: "var(--color-primary)",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            padding: "0.2rem 0.6rem",
                            borderRadius: "var(--radius-full)",
                          }}
                        >
                          {ann.category || "Notice"}
                        </span>
                        <span style={{ fontSize: "0.8rem", color: "var(--color-text-light)", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                          <Icon name="calendar" size={13} />
                          {formatDisplayDate(ann.publishDate || ann.createdAt)}
                        </span>
                      </div>

                      <h3 style={{ fontSize: "1.15rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                        {ann.title}
                      </h3>
                      <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: "1rem" }}>
                        {ann.description}
                      </p>

                      <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.85rem", fontWeight: 700, color: "var(--color-secondary)" }}>
                        <span>Read Notice</span>
                        <Icon name="arrow-right" size={13} />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {selectedItem && (
          <div className="modal-backdrop" onClick={() => setSelectedItem(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-accent)", textTransform: "uppercase" }}>
                    {selectedItem.category || "Announcement"}
                  </span>
                  <h3 style={{ fontSize: "1.25rem", color: "var(--color-primary)", marginTop: "0.2rem" }}>
                    {selectedItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close notice"
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
                >
                  <Icon name="x" size={20} />
                </button>
              </div>
              <div className="modal-body">
                {selectedItem.image && (
                  <div style={{ marginBottom: "1rem", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
                    <SafeImage
                      src={selectedItem.image}
                      alt={selectedItem.title}
                      style={{ width: "100%", maxHeight: "260px", objectFit: "cover" }}
                    />
                  </div>
                )}
                <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: "1rem" }}>
                  📅 Published: {formatDisplayDate(selectedItem.publishDate || selectedItem.createdAt)}
                </div>
                <p style={{ lineHeight: 1.75, color: "var(--color-text)", whiteSpace: "pre-line" }}>
                  {selectedItem.description}
                </p>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setSelectedItem(null)} className="btn btn-primary btn-sm">
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
