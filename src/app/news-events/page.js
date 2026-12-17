"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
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

function NewsEventsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("search") || "";

  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeItemModal, setActiveItemModal] = useState(null);

  useEffect(() => {
    if (initialQuery) setSearchTerm(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiService.getPublicAnnouncements({ limit: 50 }).catch(() => ({ items: [] })),
      apiService.getPublicEvents({ limit: 50 }).catch(() => ({ items: [] })),
    ])
      .then(([annRes, evtRes]) => {
        if (!active) return;
        setAnnouncements(annRes.items || []);
        setEvents(evtRes.items || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredAnnouncements = announcements.filter((a) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return a.title?.toLowerCase().includes(q) || a.description?.toLowerCase().includes(q);
  });

  const filteredEvents = events.filter((e) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      e.title?.toLowerCase().includes(q) ||
      e.description?.toLowerCase().includes(q) ||
      e.location?.toLowerCase().includes(q)
    );
  });

  return (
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
            <span>— Campus Bulletin</span>
          </div>
          <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
            News, Announcements & School Events
          </h1>
          <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
            Published notices, holiday updates, and upcoming school activities.
          </p>
        </div>
      </section>

      <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1.25rem",
              marginBottom: "2.5rem",
              backgroundColor: "var(--color-bg)",
              padding: "1.25rem 1.75rem",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--color-border)",
            }}
          >
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {[
                { id: "all", label: "All Updates" },
                { id: "announcements", label: "Announcements" },
                { id: "events", label: "Events" },
              ].map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: "0.5rem 1.25rem",
                    borderRadius: "var(--radius-full)",
                    border: "none",
                    backgroundColor: activeTab === tab.id ? "var(--color-primary)" : "#FFFFFF",
                    color: activeTab === tab.id ? "#FFFFFF" : "var(--color-primary)",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    cursor: "pointer",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ minWidth: "240px", position: "relative" }}>
              <input
                type="text"
                placeholder="Search updates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                style={{ paddingLeft: "2.5rem", fontSize: "0.875rem" }}
              />
              <span style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }}>
                <Icon name="search" size={16} />
              </span>
            </div>
          </div>

          {loading ? (
            <p style={{ textAlign: "center", padding: "3rem 0" }}>Loading updates...</p>
          ) : (
            <>
              {(activeTab === "all" || activeTab === "announcements") && (
                <div style={{ marginBottom: "3.5rem" }}>
                  <h2 className="section-title" style={{ fontSize: "1.65rem", marginBottom: "1.5rem" }}>
                    Published Announcements
                  </h2>
                  {filteredAnnouncements.length === 0 ? (
                    <p>No published announcements match your search.</p>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
                      {filteredAnnouncements.map((ann) => (
                        <div
                          key={ann._id}
                          onClick={() => setActiveItemModal({ itemType: "Announcement", ...ann })}
                          style={{
                            backgroundColor: "#FFFFFF",
                            borderRadius: "var(--radius-lg)",
                            padding: "1.5rem",
                            border: "1px solid var(--color-border)",
                            boxShadow: "var(--shadow-sm)",
                            cursor: "pointer",
                          }}
                        >
                          <div style={{ fontSize: "0.8rem", color: "var(--color-text-light)", marginBottom: "0.5rem" }}>
                            📅 {formatDisplayDate(ann.publishDate || ann.createdAt)}
                          </div>
                          <h3 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                            {ann.title}
                          </h3>
                          <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                            {ann.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(activeTab === "all" || activeTab === "events") && (
                <div>
                  <h2 className="section-title" style={{ fontSize: "1.65rem", marginBottom: "1.5rem" }}>
                    Published Events
                  </h2>
                  {filteredEvents.length === 0 ? (
                    <p>No published events match your search.</p>
                  ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
                      {filteredEvents.map((evt) => (
                        <div
                          key={evt._id}
                          onClick={() => setActiveItemModal({ itemType: "Event", ...evt })}
                          style={{
                            backgroundColor: "var(--color-bg)",
                            borderRadius: "var(--radius-lg)",
                            padding: "1.5rem",
                            border: "1px solid var(--color-border)",
                            cursor: "pointer",
                          }}
                        >
                          <div style={{ fontSize: "0.8rem", color: "var(--color-text-light)", marginBottom: "0.5rem" }}>
                            📅 {formatDisplayDate(evt.date)}
                          </div>
                          <h3 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                            {evt.title}
                          </h3>
                          {evt.description && (
                            <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: "0.75rem" }}>
                              {evt.description}
                            </p>
                          )}
                          {evt.location && (
                            <div style={{ fontSize: "0.825rem", color: "var(--color-secondary)" }}>
                              📍 {evt.location}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {activeItemModal && (
        <div className="modal-backdrop" onClick={() => setActiveItemModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-accent)", textTransform: "uppercase" }}>
                  {activeItemModal.itemType} Details
                </span>
                <h3 style={{ fontSize: "1.25rem", color: "var(--color-primary)", marginTop: "0.2rem" }}>
                  {activeItemModal.title}
                </h3>
              </div>
              <button type="button" onClick={() => setActiveItemModal(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>
            <div className="modal-body">
              {(activeItemModal.image || activeItemModal.coverImage) && (
                <div style={{ marginBottom: "1rem", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
                  <SafeImage
                    src={activeItemModal.image || activeItemModal.coverImage}
                    alt={activeItemModal.title}
                    style={{ width: "100%", maxHeight: "240px", objectFit: "cover" }}
                  />
                </div>
              )}
              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                <span>📅 {formatDisplayDate(activeItemModal.date || activeItemModal.publishDate || activeItemModal.createdAt)}</span>
                {activeItemModal.location && <span>📍 {activeItemModal.location}</span>}
              </div>
              <p style={{ lineHeight: 1.75, color: "var(--color-text)", whiteSpace: "pre-line" }}>
                {activeItemModal.description}
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" onClick={() => setActiveItemModal(null)} className="btn btn-primary btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function NewsEventsPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>Loading Bulletin...</div>}>
        <NewsEventsContent />
      </Suspense>
      <Footer />
    </>
  );
}
