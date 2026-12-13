"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    students: "850+",
    facultyCount: 0,
    announcementsCount: 0,
    unreadMessages: 0
  });

  const [recentMessages, setRecentMessages] = useState([]);
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const [annList, facList, msgList] = await Promise.all([
      apiService.getAnnouncements(),
      apiService.getFaculty(),
      apiService.getMessages()
    ]);

    setRecentAnnouncements(annList.slice(0, 4));
    setRecentMessages(msgList.slice(0, 5));

    const unread = msgList.filter((m) => m.status === "unread").length;
    setStats({
      students: "850+",
      facultyCount: facList.length,
      announcementsCount: annList.length,
      unreadMessages: unread
    });
  };

  const handleMarkRead = async (id) => {
    await apiService.markMessageRead(id);
    loadDashboardData();
    if (selectedMessage) {
      setSelectedMessage((prev) => ({ ...prev, status: "read" }));
    }
  };

  const handleDeleteMessage = async (id) => {
    if (confirm("Delete this inquiry record?")) {
      await apiService.deleteMessage(id);
      setSelectedMessage(null);
      loadDashboardData();
    }
  };

  return (
    <AdminLayout title="Dashboard Overview">
      {/* 4 Stats Cards */}
      <div className="admin-stats-grid">
        <div className="stat-widget">
          <div className="stat-icon-box" style={{ backgroundColor: "rgba(18, 50, 74, 0.1)", color: "var(--color-primary)" }}>
            <Icon name="users" size={26} />
          </div>
          <div>
            <div className="stat-val">{stats.students}</div>
            <div className="stat-lbl">Enrolled Students</div>
          </div>
        </div>

        <div className="stat-widget">
          <div className="stat-icon-box" style={{ backgroundColor: "rgba(31, 78, 121, 0.1)", color: "var(--color-secondary)" }}>
            <Icon name="graduation" size={26} />
          </div>
          <div>
            <div className="stat-val">{stats.facultyCount}</div>
            <div className="stat-lbl">Academic Faculty</div>
          </div>
        </div>

        <div className="stat-widget">
          <div className="stat-icon-box" style={{ backgroundColor: "rgba(215, 181, 109, 0.15)", color: "var(--color-accent)" }}>
            <Icon name="megaphone" size={26} />
          </div>
          <div>
            <div className="stat-val">{stats.announcementsCount}</div>
            <div className="stat-lbl">Published Notices</div>
          </div>
        </div>

        <div className="stat-widget">
          <div className="stat-icon-box" style={{ backgroundColor: "rgba(220, 38, 38, 0.1)", color: "var(--color-danger)" }}>
            <Icon name="mail" size={26} />
          </div>
          <div>
            <div className="stat-val">{stats.unreadMessages}</div>
            <div className="stat-lbl">Inquiries / Unread</div>
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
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
          gap: "1rem"
        }}
      >
        <div>
          <h3 style={{ fontSize: "1.1rem", color: "var(--color-primary)" }}>Quick Actions</h3>
          <p style={{ fontSize: "0.825rem", color: "var(--color-text-muted)" }}>
            Frequently used administrative tasks
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/admin/announcements?new=1" className="btn btn-primary btn-sm">
            <Icon name="plus" size={14} />
            <span>New Announcement</span>
          </Link>
          <Link href="/admin/events?new=1" className="btn btn-outline-primary btn-sm">
            <Icon name="plus" size={14} />
            <span>Add Event</span>
          </Link>
          <Link href="/admin/gallery?new=1" className="btn btn-outline-primary btn-sm">
            <Icon name="plus" size={14} />
            <span>Add Photo</span>
          </Link>
          <Link href="/admin/faculty?new=1" className="btn btn-accent btn-sm">
            <Icon name="plus" size={14} />
            <span>Add Faculty</span>
          </Link>
        </div>
      </div>

      {/* Grid: Recent Inquiries & Recent Announcements */}
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "2rem" }}>
        {/* Left: Recent Inquiries Table */}
        <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "1.5rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h3 style={{ fontSize: "1.15rem", color: "var(--color-primary)" }}>Recent Visitor Inquiries</h3>
            <Link href="/admin/messages" style={{ fontSize: "0.825rem", fontWeight: 700, color: "var(--color-secondary)" }}>
              View All ({stats.unreadMessages} unread) →
            </Link>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Sender</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentMessages.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", color: "var(--color-text-muted)" }}>
                      No inquiries yet.
                    </td>
                  </tr>
                ) : (
                  recentMessages.map((msg) => (
                    <tr key={msg.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: "var(--color-primary)" }}>{msg.name}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--color-text-light)" }}>{msg.phone}</div>
                      </td>
                      <td>
                        <span style={{ fontSize: "0.78rem", backgroundColor: "var(--color-bg)", padding: "0.2rem 0.5rem", borderRadius: "4px" }}>
                          {msg.type || "Contact"}
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: "0.72rem",
                            fontWeight: 700,
                            padding: "0.2rem 0.5rem",
                            borderRadius: "var(--radius-full)",
                            backgroundColor: msg.status === "unread" ? "rgba(220, 38, 38, 0.1)" : "rgba(22, 163, 74, 0.1)",
                            color: msg.status === "unread" ? "var(--color-danger)" : "var(--color-success)"
                          }}
                        >
                          {msg.status}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => {
                            setSelectedMessage(msg);
                            if (msg.status === "unread") handleMarkRead(msg.id);
                          }}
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

        {/* Right: Recent Announcements */}
        <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "1.5rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h3 style={{ fontSize: "1.15rem", color: "var(--color-primary)" }}>Recent Announcements</h3>
            <Link href="/admin/announcements" style={{ fontSize: "0.825rem", fontWeight: 700, color: "var(--color-secondary)" }}>
              Manage →
            </Link>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {recentAnnouncements.map((ann) => (
              <div
                key={ann.id}
                style={{
                  padding: "0.75rem",
                  borderRadius: "var(--radius-md)",
                  backgroundColor: "var(--color-bg)",
                  border: "1px solid var(--color-border)"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "var(--color-text-light)", marginBottom: "0.25rem" }}>
                  <span>{ann.category}</span>
                  <span>{ann.date}</span>
                </div>
                <h4 style={{ fontSize: "0.95rem", color: "var(--color-primary)", marginBottom: "0.25rem" }}>
                  {ann.title}
                </h4>
                <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: 1.4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {ann.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Message View Modal */}
      {selectedMessage && (
        <div className="modal-backdrop" onClick={() => setSelectedMessage(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.15rem" }}>Inquiry from {selectedMessage.name}</h3>
              <button
                onClick={() => setSelectedMessage(null)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
              >
                <Icon name="x" size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem", fontSize: "0.85rem" }}>
                <div><strong>Phone:</strong> {selectedMessage.phone}</div>
                <div><strong>Email:</strong> {selectedMessage.email || "Not provided"}</div>
                {selectedMessage.studentName && <div><strong>Student Name:</strong> {selectedMessage.studentName}</div>}
                {selectedMessage.applyingClass && <div><strong>Applying Class:</strong> {selectedMessage.applyingClass}</div>}
              </div>

              <div style={{ backgroundColor: "var(--color-bg)", padding: "1rem", borderRadius: "var(--radius-md)", fontSize: "0.9rem", lineHeight: 1.6 }}>
                <strong>Message Content:</strong>
                <p style={{ marginTop: "0.5rem" }}>{selectedMessage.message || "No additional text provided."}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => handleDeleteMessage(selectedMessage.id)}
                className="btn btn-sm"
                style={{ backgroundColor: "rgba(220,38,38,0.1)", color: "var(--color-danger)" }}
              >
                Delete
              </button>
              <button onClick={() => setSelectedMessage(null)} className="btn btn-primary btn-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
