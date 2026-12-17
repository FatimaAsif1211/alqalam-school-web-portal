"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

function formatDisplayDate(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMessage, setSelectedMessage] = useState(null);

  const loadDashboardData = useCallback(async () => {
    setError("");
    try {
      const data = await apiService.getDashboardSummary();
      setDashboard(data);
    } catch (err) {
      setError(err.message || "Unable to load dashboard summary.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleToggleRead = async (msg) => {
    try {
      const updated = await apiService.markMessageStatus(msg._id, !msg.isRead);
      setSelectedMessage(updated);
      loadDashboardData();
    } catch (err) {
      setError(err.message || "Failed to update message status.");
    }
  };

  const handleDeleteMessage = async (id) => {
    if (!confirm("Delete this contact message permanently?")) return;
    try {
      await apiService.deleteMessage(id);
      setSelectedMessage(null);
      loadDashboardData();
    } catch (err) {
      setError(err.message || "Failed to delete message.");
    }
  };

  const summary = dashboard?.summary;
  const recentMessages = dashboard?.recentMessages || [];
  const recentAnnouncements = dashboard?.recentAnnouncements || [];

  const statCards = summary
    ? [
        {
          label: "Faculty Members",
          value: summary.faculty.total,
          sub: "Manage profiles",
          href: "/admin/faculty",
          icon: "users",
          bg: "rgba(18, 50, 74, 0.1)",
          color: "var(--color-primary)",
        },
        {
          label: "Academic Classes",
          value: summary.classes.total,
          sub: `${summary.classes.published} published • ${summary.classes.draft} draft`,
          href: "/admin/classes",
          icon: "graduation",
          bg: "rgba(31, 78, 121, 0.1)",
          color: "var(--color-secondary)",
        },
        {
          label: "Announcements",
          value: summary.announcements.total,
          sub: `${summary.announcements.published} published • ${summary.announcements.draft} draft`,
          href: "/admin/announcements",
          icon: "megaphone",
          bg: "rgba(215, 181, 109, 0.2)",
          color: "#9A7422",
        },
        {
          label: "School Events",
          value: summary.events.total,
          sub: `${summary.events.published} published • ${summary.events.draft} draft`,
          href: "/admin/events",
          icon: "calendar",
          bg: "rgba(31, 92, 90, 0.12)",
          color: "var(--color-teal)",
        },
        {
          label: "Gallery Photos",
          value: summary.gallery.total,
          sub: `${summary.gallery.published} published • ${summary.gallery.draft} draft`,
          href: "/admin/gallery",
          icon: "image",
          bg: "rgba(31, 78, 121, 0.1)",
          color: "var(--color-secondary)",
        },
        {
          label: "Contact Messages",
          value: summary.messages.total,
          sub: `${summary.messages.unread} unread • ${summary.messages.read} read`,
          href: "/admin/messages",
          icon: "mail",
          bg: "rgba(220, 38, 38, 0.1)",
          color: "var(--color-danger)",
        },
      ]
    : [];

  return (
    <AdminLayout title="Dashboard Overview">
      {error && (
        <div
          role="alert"
          style={{
            backgroundColor: "rgba(220, 38, 38, 0.1)",
            border: "1px solid var(--color-danger)",
            color: "var(--color-danger)",
            padding: "0.75rem 1rem",
            borderRadius: "var(--radius-sm)",
            marginBottom: "1.5rem",
            fontSize: "0.875rem",
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ padding: "2rem 0" }}>Loading live database statistics...</p>
      ) : (
        <>
          {/* 6 Summary Cards matching SRS FR-14.1 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: "1.25rem",
              marginBottom: "2rem",
            }}
          >
            {statCards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="stat-widget"
                style={{ textDecoration: "none", color: "inherit" }}
              >
                <div className="stat-icon-box" style={{ backgroundColor: card.bg, color: card.color }}>
                  <Icon name={card.icon} size={24} />
                </div>
                <div>
                  <div className="stat-val">{card.value}</div>
                  <div className="stat-lbl">{card.label}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-light)", marginTop: "0.2rem" }}>
                    {card.sub}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Direct Links to All Content Management Modules */}
          <div
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: "var(--radius-lg)",
              padding: "1.5rem",
              marginBottom: "2rem",
              border: "1px solid var(--color-border)",
              boxShadow: "var(--shadow-sm)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            <div>
              <h2 style={{ fontSize: "1.1rem", color: "var(--color-primary)" }}>Quick Management Access</h2>
              <p style={{ fontSize: "0.825rem", color: "var(--color-text-muted)" }}>
                Jump directly to any portal management module
              </p>
            </div>

            <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
              <Link href="/admin/settings" className="btn btn-outline-primary btn-sm">
                <span>School Profile</span>
              </Link>
              <Link href="/admin/about" className="btn btn-outline-primary btn-sm">
                <span>About School</span>
              </Link>
              <Link href="/admin/admissions" className="btn btn-outline-primary btn-sm">
                <span>Admissions Info</span>
              </Link>
              <Link href="/admin/announcements" className="btn btn-primary btn-sm">
                <Icon name="plus" size={14} />
                <span>Announcements</span>
              </Link>
              <Link href="/admin/events" className="btn btn-outline-primary btn-sm">
                <Icon name="plus" size={14} />
                <span>Events</span>
              </Link>
              <Link href="/admin/gallery" className="btn btn-accent btn-sm">
                <Icon name="plus" size={14} />
                <span>Gallery</span>
              </Link>
            </div>
          </div>

          {/* Recent Messages & Recent Announcements */}
          <div className="responsive-two-col" style={{ alignItems: "start" }}>
            <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "1.5rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <h2 style={{ fontSize: "1.1rem", color: "var(--color-primary)" }}>Recent Contact Messages</h2>
                <Link href="/admin/messages" style={{ fontSize: "0.825rem", fontWeight: 700, color: "var(--color-secondary)" }}>
                  View All ({summary?.messages?.unread || 0} unread) →
                </Link>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Sender</th>
                      <th>Subject</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentMessages.length === 0 ? (
                      <tr>
                        <td colSpan={4} style={{ textAlign: "center", color: "var(--color-text-muted)" }}>
                          No contact messages yet.
                        </td>
                      </tr>
                    ) : (
                      recentMessages.map((msg) => (
                        <tr key={msg._id}>
                          <td>
                            <div style={{ fontWeight: 600, color: "var(--color-primary)" }}>{msg.name}</div>
                            <div style={{ fontSize: "0.75rem", color: "var(--color-text-light)" }}>{msg.email}</div>
                          </td>
                          <td style={{ fontSize: "0.825rem" }}>{msg.subject || "General Inquiry"}</td>
                          <td>
                            <span
                              style={{
                                fontSize: "0.72rem",
                                fontWeight: 700,
                                padding: "0.2rem 0.5rem",
                                borderRadius: "var(--radius-full)",
                                backgroundColor: !msg.isRead ? "rgba(220, 38, 38, 0.1)" : "rgba(22, 163, 74, 0.1)",
                                color: !msg.isRead ? "var(--color-danger)" : "var(--color-success)",
                              }}
                            >
                              {msg.isRead ? "read" : "unread"}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => setSelectedMessage(msg)}
                              className="btn btn-outline-primary btn-sm"
                              style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "1.5rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <h2 style={{ fontSize: "1.1rem", color: "var(--color-primary)" }}>Recent Announcements</h2>
                <Link href="/admin/announcements" style={{ fontSize: "0.825rem", fontWeight: 700, color: "var(--color-secondary)" }}>
                  Manage →
                </Link>
              </div>

              {recentAnnouncements.length === 0 ? (
                <p style={{ fontSize: "0.9rem" }}>No announcements created yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {recentAnnouncements.map((ann) => (
                    <div
                      key={ann._id}
                      style={{
                        padding: "0.85rem",
                        borderRadius: "var(--radius-md)",
                        backgroundColor: "var(--color-bg)",
                        border: "1px solid var(--color-border)",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--color-text-light)", marginBottom: "0.25rem" }}>
                        <span style={{ textTransform: "uppercase", fontWeight: 700 }}>
                          {ann.status || "draft"}
                        </span>
                        <span>{formatDisplayDate(ann.publishDate || ann.createdAt)}</span>
                      </div>
                      <h3 style={{ fontSize: "0.95rem", color: "var(--color-primary)", marginBottom: "0.25rem" }}>
                        {ann.title}
                      </h3>
                      <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {ann.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {selectedMessage && (
        <div className="modal-backdrop" onClick={() => setSelectedMessage(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.15rem" }}>Message from {selectedMessage.name}</h3>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
              >
                <Icon name="x" size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem", fontSize: "0.85rem" }}>
                <div><strong>Email:</strong> {selectedMessage.email}</div>
                <div><strong>Phone:</strong> {selectedMessage.phone || "Not provided"}</div>
                <div><strong>Subject:</strong> {selectedMessage.subject || "General Inquiry"}</div>
                <div><strong>Received:</strong> {formatDisplayDate(selectedMessage.createdAt)}</div>
              </div>

              <div style={{ backgroundColor: "var(--color-bg)", padding: "1rem", borderRadius: "var(--radius-md)", fontSize: "0.9rem", lineHeight: 1.6 }}>
                <strong>Message:</strong>
                <p style={{ marginTop: "0.5rem", whiteSpace: "pre-line" }}>{selectedMessage.message}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => handleToggleRead(selectedMessage)}
                className="btn btn-outline-primary btn-sm"
              >
                Mark as {selectedMessage.isRead ? "Unread" : "Read"}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteMessage(selectedMessage._id)}
                className="btn btn-sm"
                style={{ backgroundColor: "rgba(220,38,38,0.1)", color: "var(--color-danger)" }}
              >
                Delete
              </button>
              <button type="button" onClick={() => setSelectedMessage(null)} className="btn btn-primary btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
