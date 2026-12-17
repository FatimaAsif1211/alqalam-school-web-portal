"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";
import SafeImage from "@/components/common/SafeImage";

function formatDisplayDate(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function AnnouncementsEvents({
  announcements = [],
  events = [],
  loading = false,
}) {
  const [selectedItem, setSelectedItem] = useState(null);

  return (
    <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }}>
      <div className="container">
        <div className="announcements-events-grid">
          {/* Column 1: Latest Published Announcements */}
          <div className="list-panel">
            <div className="panel-header">
              <div className="section-subtitle-pill" style={{ margin: 0 }}>
                <span>— Featured Announcements</span>
              </div>
              <Link href="/announcements" className="section-link-more">
                <span>View All</span>
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>

            {loading ? (
              <p style={{ padding: "1.5rem 0", fontSize: "0.9rem" }}>Loading announcements...</p>
            ) : announcements.length === 0 ? (
              <p style={{ padding: "1.5rem 0", fontSize: "0.9rem" }}>
                No published announcements at the moment.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {announcements.slice(0, 3).map((ann) => (
                  <div
                    key={ann._id}
                    className="announcement-item"
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelectedItem({ itemType: "Announcement", ...ann })}
                  >
                    <div className="announcement-icon-badge">
                      <Icon name="megaphone" size={18} />
                    </div>
                    <div className="announcement-text-col">
                      <span className="announcement-title-link">{ann.title}</span>
                      <span className="announcement-date">
                        <Icon name="calendar" size={12} />
                        {formatDisplayDate(ann.publishDate || ann.createdAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Highlighted Published Events */}
          <div className="list-panel">
            <div className="panel-header">
              <div className="section-subtitle-pill" style={{ margin: 0 }}>
                <span>— Highlighted Events</span>
              </div>
              <Link href="/events" className="section-link-more">
                <span>View All</span>
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>

            <div className="events-panel-content">
              <div style={{ display: "flex", flexDirection: "column" }}>
                {loading ? (
                  <p style={{ padding: "1.5rem 0", fontSize: "0.9rem" }}>Loading events...</p>
                ) : events.length === 0 ? (
                  <p style={{ padding: "1.5rem 0", fontSize: "0.9rem" }}>
                    No published events scheduled right now.
                  </p>
                ) : (
                  events.slice(0, 3).map((evt) => (
                    <div
                      key={evt._id}
                      className="event-item"
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedItem({ itemType: "Event", ...evt })}
                    >
                      <div className="event-icon-badge">
                        <Icon name="calendar" size={18} />
                      </div>
                      <div>
                        <span className="event-title-link">{evt.title}</span>
                        <div className="announcement-date" style={{ marginTop: "0.2rem" }}>
                          <Icon name="calendar" size={12} />
                          {formatDisplayDate(evt.date)}
                          {evt.location ? ` • ${evt.location}` : ""}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="event-photo-container">
                <SafeImage
                  src="/images/event-assembly.jpg"
                  alt="Al-Qalam Grammar School Campus Activities"
                  className="event-assembly-img"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Item Detail Modal */}
      {selectedItem && (
        <div className="modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    color: "var(--color-accent)",
                    textTransform: "uppercase",
                  }}
                >
                  {selectedItem.itemType}
                </span>
                <h3 style={{ fontSize: "1.2rem", marginTop: "0.2rem" }}>{selectedItem.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                aria-label="Close modal"
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
              >
                <Icon name="x" size={20} />
              </button>
            </div>

            <div className="modal-body">
              {(selectedItem.image || selectedItem.coverImage) && (
                <div style={{ marginBottom: "1rem", borderRadius: "var(--radius-md)", overflow: "hidden", maxHeight: "240px" }}>
                  <SafeImage
                    src={selectedItem.image || selectedItem.coverImage}
                    alt={selectedItem.title}
                    style={{ width: "100%", height: "220px", objectFit: "cover" }}
                  />
                </div>
              )}

              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                <span>📅 {formatDisplayDate(selectedItem.date || selectedItem.publishDate || selectedItem.createdAt)}</span>
                {selectedItem.location && <span>📍 {selectedItem.location}</span>}
                {selectedItem.category && <span>🏷️ {selectedItem.category}</span>}
              </div>

              <p style={{ lineHeight: "1.7", color: "var(--color-text)", whiteSpace: "pre-line" }}>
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
    </section>
  );
}
