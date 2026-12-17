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

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = { limit: 50 };
    if (filterType === "upcoming" || filterType === "past") {
      params.type = filterType;
    }
    apiService
      .getPublicEvents(params)
      .then(({ items }) => {
        if (active) setEvents(items);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load school events.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filterType]);

  const filtered = events.filter((evt) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      evt.title?.toLowerCase().includes(q) ||
      evt.description?.toLowerCase().includes(q) ||
      evt.location?.toLowerCase().includes(q)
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
              <span>— School Calendar & Functions</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              School Events
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Explore upcoming and past campus functions, competitions, meetings, and celebrations.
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
                gap: "1rem",
                marginBottom: "2.5rem",
              }}
            >
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {[
                  { id: "all", label: "All Events" },
                  { id: "upcoming", label: "Upcoming" },
                  { id: "past", label: "Past Events" },
                ].map((tab) => (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => setFilterType(tab.id)}
                    style={{
                      padding: "0.5rem 1.25rem",
                      borderRadius: "var(--radius-full)",
                      border: "1.5px solid",
                      borderColor: filterType === tab.id ? "var(--color-primary)" : "var(--color-border)",
                      backgroundColor: filterType === tab.id ? "var(--color-primary)" : "var(--color-bg)",
                      color: filterType === tab.id ? "#FFFFFF" : "var(--color-primary)",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: "pointer",
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div style={{ position: "relative", minWidth: "240px" }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search events..."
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
              <p style={{ textAlign: "center", padding: "3rem 0" }}>Loading events...</p>
            ) : error ? (
              <p style={{ textAlign: "center", padding: "3rem 0", color: "var(--color-danger)" }}>{error}</p>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1.5rem", backgroundColor: "var(--color-bg)", borderRadius: "var(--radius-lg)" }}>
                <p>No published events found.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
                {filtered.map((evt) => {
                  const isUpcoming = new Date(evt.date) >= new Date();
                  return (
                    <article
                      key={evt._id}
                      onClick={() => setSelectedEvent(evt)}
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
                      <div style={{ height: "180px", overflow: "hidden", position: "relative" }}>
                        <SafeImage
                          src={evt.coverImage || "/images/event-assembly.jpg"}
                          fallbackSrc="/images/event-assembly.jpg"
                          alt={evt.title}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                        <span
                          style={{
                            position: "absolute",
                            top: "0.75rem",
                            left: "0.75rem",
                            backgroundColor: isUpcoming ? "var(--color-primary)" : "rgba(100,116,139,0.9)",
                            color: "#FFFFFF",
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            padding: "0.25rem 0.65rem",
                            borderRadius: "var(--radius-full)",
                            textTransform: "uppercase",
                          }}
                        >
                          {isUpcoming ? "Upcoming" : "Past"}
                        </span>
                      </div>

                      <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", flex: 1 }}>
                        <div style={{ fontSize: "0.825rem", color: "var(--color-text-light)", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                          <Icon name="calendar" size={14} />
                          <span>{formatDisplayDate(evt.date)}</span>
                        </div>

                        <h3 style={{ fontSize: "1.15rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                          {evt.title}
                        </h3>

                        {evt.description && (
                          <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: "1rem" }}>
                            {evt.description}
                          </p>
                        )}

                        {evt.location && (
                          <div style={{ marginTop: "auto", fontSize: "0.825rem", color: "var(--color-secondary)", fontWeight: 600 }}>
                            📍 {evt.location}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {selectedEvent && (
          <div className="modal-backdrop" onClick={() => setSelectedEvent(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--color-accent)", textTransform: "uppercase" }}>
                    Event Details
                  </span>
                  <h3 style={{ fontSize: "1.25rem", color: "var(--color-primary)", marginTop: "0.2rem" }}>
                    {selectedEvent.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  aria-label="Close event details"
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
                >
                  <Icon name="x" size={20} />
                </button>
              </div>
              <div className="modal-body">
                {selectedEvent.coverImage && (
                  <div style={{ marginBottom: "1rem", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
                    <SafeImage
                      src={selectedEvent.coverImage}
                      fallbackSrc="/images/event-assembly.jpg"
                      alt={selectedEvent.title}
                      style={{ width: "100%", maxHeight: "260px", objectFit: "cover" }}
                    />
                  </div>
                )}
                <div style={{ display: "flex", gap: "1.25rem", flexWrap: "wrap", marginBottom: "1rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                  <span>📅 {formatDisplayDate(selectedEvent.date)}</span>
                  {selectedEvent.location && <span>📍 {selectedEvent.location}</span>}
                </div>
                <p style={{ lineHeight: 1.75, color: "var(--color-text)", whiteSpace: "pre-line" }}>
                  {selectedEvent.description || "Details available at the school office."}
                </p>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setSelectedEvent(null)} className="btn btn-primary btn-sm">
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
