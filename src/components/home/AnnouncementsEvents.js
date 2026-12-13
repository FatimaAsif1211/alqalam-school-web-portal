"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";
import { announcements, upcomingEvents } from "@/data/schoolData";

export default function AnnouncementsEvents() {
  const [selectedItem, setSelectedItem] = useState(null);

  return (
    <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }}>
      <div className="container">
        <div className="announcements-events-grid">
          {/* Column 1: Latest Announcements */}
          <div className="list-panel">
            <div className="panel-header">
              <div className="section-subtitle-pill" style={{ margin: 0 }}>
                <span>— Latest Announcements</span>
              </div>
              <Link href="/news-events" className="section-link-more">
                <span>View All</span>
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              {announcements.slice(0, 3).map((ann) => (
                <div
                  key={ann.id}
                  className="announcement-item"
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedItem({ type: "Announcement", ...ann })}
                >
                  <div className="announcement-icon-badge">
                    <Icon name="megaphone" size={18} />
                  </div>
                  <div className="announcement-text-col">
                    <span className="announcement-title-link">
                      {ann.title}
                    </span>
                    <span className="announcement-date">
                      <Icon name="calendar" size={12} />
                      {ann.date}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: Upcoming Events */}
          <div className="list-panel">
            <div className="panel-header">
              <div className="section-subtitle-pill" style={{ margin: 0 }}>
                <span>— Upcoming Events</span>
              </div>
              <Link href="/news-events" className="section-link-more">
                <span>View All</span>
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>

            <div className="events-panel-content">
              {/* Event list */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                {upcomingEvents.slice(0, 3).map((evt) => (
                  <div
                    key={evt.id}
                    className="event-item"
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelectedItem({ type: "Event", ...evt })}
                  >
                    <div className="event-icon-badge">
                      <Icon name="calendar" size={18} />
                    </div>
                    <div>
                      <span className="event-title-link">
                        {evt.title}
                      </span>
                      <div className="announcement-date" style={{ marginTop: "0.2rem" }}>
                        <Icon name="calendar" size={12} />
                        {evt.date}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Campus Assembly Photo */}
              <div className="event-photo-container">
                <img
                  src="/images/event-assembly.jpg"
                  alt="Al-Qalam Grammar School Morning Assembly and Courtyard"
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
                    textTransform: "uppercase"
                  }}
                >
                  {selectedItem.type}
                </span>
                <h3 style={{ fontSize: "1.2rem", marginTop: "0.2rem" }}>
                  {selectedItem.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedItem(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
              >
                <Icon name="x" size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                <span>📅 {selectedItem.date}</span>
                {selectedItem.time && <span>⏰ {selectedItem.time}</span>}
                {selectedItem.venue && <span>📍 {selectedItem.venue}</span>}
              </div>

              <p style={{ lineHeight: "1.7", color: "var(--color-text)" }}>
                {selectedItem.content || selectedItem.description || selectedItem.summary}
              </p>
            </div>

            <div className="modal-footer">
              <button onClick={() => setSelectedItem(null)} className="btn btn-primary btn-sm">
                Close Notice
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
