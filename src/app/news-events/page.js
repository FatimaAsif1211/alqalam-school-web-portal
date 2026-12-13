"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { announcements, upcomingEvents } from "@/data/schoolData";

function NewsEventsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("search") || "";

  const [activeTab, setActiveTab] = useState("all"); // 'all', 'announcements', 'events'
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [activeItemModal, setActiveItemModal] = useState(null);

  useEffect(() => {
    if (initialQuery) {
      setSearchTerm(initialQuery);
    }
  }, [initialQuery]);

  const categories = ["All", "Academic", "Examinations", "Holidays", "Admissions"];

  // Filter announcements
  const filteredAnnouncements = announcements.filter((a) => {
    const matchesCat = selectedCategory === "All" || a.category === selectedCategory;
    const matchesSearch =
      !searchTerm ||
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.summary.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Filter events
  const filteredEvents = upcomingEvents.filter((e) => {
    const matchesSearch =
      !searchTerm ||
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.venue?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <main>
      {/* Banner */}
      <section
        style={{
          background: "linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%)",
          color: "#FFFFFF",
          padding: "3.5rem 0",
          borderBottom: "3px solid var(--color-accent)"
        }}
      >
        <div className="container">
          <div className="section-subtitle-pill" style={{ color: "var(--color-accent)" }}>
            <span>— Campus Bulletin</span>
          </div>
          <h1 style={{ fontSize: "2.4rem", color: "#FFFFFF", marginBottom: "0.75rem" }}>
            News, Announcements & School Events
          </h1>
          <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
            Stay informed with the latest notifications, examination dates, holiday schedules,
            and upcoming school activities.
          </p>
        </div>
      </section>

      {/* Filter and Search Bar */}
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
              border: "1px solid var(--color-border)"
            }}
          >
            {/* View Tabs */}
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {[
                { id: "all", label: "All Updates" },
                { id: "announcements", label: "Announcements" },
                { id: "events", label: "Upcoming Events" }
              ].map((tab) => (
                <button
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
                    boxShadow: activeTab === tab.id ? "var(--shadow-sm)" : "none"
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div style={{ minWidth: "260px", position: "relative" }}>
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
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
                >
                  <Icon name="x" size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Announcements Section */}
          {(activeTab === "all" || activeTab === "announcements") && (
            <div style={{ marginBottom: "3.5rem" }}>
              <div className="section-header">
                <div>
                  <div className="section-subtitle-pill">
                    <span>— Official Notices</span>
                  </div>
                  <h2 className="section-title" style={{ fontSize: "1.75rem" }}>
                    Latest Announcements
                  </h2>
                </div>

                {/* Categories */}
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                  {categories.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedCategory(c)}
                      style={{
                        padding: "0.35rem 0.9rem",
                        borderRadius: "var(--radius-full)",
                        border: "1px solid var(--color-border)",
                        backgroundColor: selectedCategory === c ? "var(--color-accent)" : "#FFFFFF",
                        color: selectedCategory === c ? "var(--color-primary)" : "var(--color-text-muted)",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        cursor: "pointer"
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                  gap: "1.5rem"
                }}
              >
                {filteredAnnouncements.map((ann) => (
                  <div
                    key={ann.id}
                    style={{
                      backgroundColor: "#FFFFFF",
                      borderRadius: "var(--radius-lg)",
                      padding: "1.75rem",
                      border: "1px solid var(--color-border)",
                      boxShadow: "var(--shadow-sm)",
                      display: "flex",
                      flexDirection: "column",
                      cursor: "pointer",
                      transition: "var(--transition)"
                    }}
                    onClick={() => setActiveItemModal({ type: "Announcement", ...ann })}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-3px)";
                      e.currentTarget.style.boxShadow = "var(--shadow-md)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                      <span
                        style={{
                          backgroundColor: "var(--color-accent-light)",
                          color: "var(--color-primary)",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          padding: "0.25rem 0.6rem",
                          borderRadius: "var(--radius-full)"
                        }}
                      >
                        {ann.category}
                      </span>
                      <span style={{ fontSize: "0.8rem", color: "var(--color-text-light)", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                        <Icon name="calendar" size={13} />
                        {ann.date}
                      </span>
                    </div>

                    <h3 style={{ fontSize: "1.15rem", color: "var(--color-primary)", marginBottom: "0.5rem", lineHeight: 1.35 }}>
                      {ann.title}
                    </h3>
                    <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: "1.25rem" }}>
                      {ann.summary}
                    </p>

                    <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.85rem", fontWeight: 700, color: "var(--color-secondary)" }}>
                      <span>Read Full Notice</span>
                      <Icon name="arrow-right" size={13} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Events Section */}
          {(activeTab === "all" || activeTab === "events") && (
            <div>
              <div className="section-header">
                <div>
                  <div className="section-subtitle-pill">
                    <span>— Calendar & Gatherings</span>
                  </div>
                  <h2 className="section-title" style={{ fontSize: "1.75rem" }}>
                    Upcoming & Past Events
                  </h2>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
                  gap: "1.5rem"
                }}
              >
                {filteredEvents.map((evt) => (
                  <div
                    key={evt.id}
                    style={{
                      backgroundColor: "var(--color-bg)",
                      borderRadius: "var(--radius-lg)",
                      padding: "1.75rem",
                      border: "1px solid var(--color-border)",
                      display: "flex",
                      flexDirection: "column",
                      cursor: "pointer",
                      transition: "var(--transition)"
                    }}
                    onClick={() => setActiveItemModal({ type: "Event", ...evt })}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-3px)";
                      e.currentTarget.style.backgroundColor = "#FFFFFF";
                      e.currentTarget.style.boxShadow = "var(--shadow-md)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.backgroundColor = "var(--color-bg)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                      <span
                        style={{
                          backgroundColor: evt.type === "upcoming" ? "var(--color-primary)" : "var(--color-border)",
                          color: evt.type === "upcoming" ? "#FFFFFF" : "var(--color-text-muted)",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          padding: "0.25rem 0.6rem",
                          borderRadius: "var(--radius-full)",
                          textTransform: "uppercase"
                        }}
                      >
                        {evt.type}
                      </span>
                      <span style={{ fontSize: "0.8rem", color: "var(--color-text-light)", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                        <Icon name="calendar" size={13} />
                        {evt.date}
                      </span>
                    </div>

                    <h3 style={{ fontSize: "1.15rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                      {evt.title}
                    </h3>
                    <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: "1rem" }}>
                      {evt.summary}
                    </p>

                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "0.3rem", fontSize: "0.8rem", color: "var(--color-text-light)" }}>
                      {evt.time && <div>⏰ {evt.time}</div>}
                      {evt.venue && <div>📍 {evt.venue}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Modal View */}
      {activeItemModal && (
        <div className="modal-backdrop" onClick={() => setActiveItemModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-accent)", textTransform: "uppercase" }}>
                  {activeItemModal.type} Details
                </span>
                <h3 style={{ fontSize: "1.25rem", color: "var(--color-primary)", marginTop: "0.2rem" }}>
                  {activeItemModal.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveItemModal(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
              >
                <Icon name="x" size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", marginBottom: "1.25rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                <span>📅 {activeItemModal.date}</span>
                {activeItemModal.time && <span>⏰ {activeItemModal.time}</span>}
                {activeItemModal.venue && <span>📍 {activeItemModal.venue}</span>}
                {activeItemModal.category && <span>🏷️ {activeItemModal.category}</span>}
              </div>

              <div style={{ lineHeight: 1.8, color: "var(--color-text)", fontSize: "0.95rem" }}>
                <p style={{ marginBottom: "1rem" }}>
                  {activeItemModal.content || activeItemModal.description}
                </p>
                {activeItemModal.summary && (
                  <div
                    style={{
                      backgroundColor: "var(--color-bg)",
                      padding: "1rem",
                      borderRadius: "var(--radius-md)",
                      borderLeft: "4px solid var(--color-accent)",
                      fontStyle: "italic",
                      fontSize: "0.9rem"
                    }}
                  >
                    {activeItemModal.summary}
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button onClick={() => setActiveItemModal(null)} className="btn btn-primary btn-sm">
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
