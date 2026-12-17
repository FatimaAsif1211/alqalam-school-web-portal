"use client";

import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

function formatDisplayDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  return Number.isNaN(d.getTime())
    ? String(val)
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [errorMsg, setErrorMsg] = useState("");

  const loadMessages = useCallback(async () => {
    setErrorMsg("");
    try {
      const params = filterStatus === "all" ? {} : { status: filterStatus };
      const res = await apiService.getAdminMessages(params);
      setMessages(res.messages);
      setUnreadCount(res.unreadCount);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load contact messages.");
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleToggleRead = async (msg) => {
    setErrorMsg("");
    try {
      const updated = await apiService.markMessageStatus(msg._id, !msg.isRead);
      if (selectedMessage && selectedMessage._id === msg._id) {
        setSelectedMessage(updated);
      }
      loadMessages();
    } catch (err) {
      setErrorMsg(err.message || "Failed to update message status.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this contact message permanently?")) return;
    setErrorMsg("");
    try {
      await apiService.deleteMessage(id);
      setSelectedMessage(null);
      loadMessages();
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete message.");
    }
  };

  return (
    <AdminLayout title="Contact Inquiries & Messages">
      {errorMsg && (
        <div role="alert" style={{ backgroundColor: "rgba(220,38,38,0.1)", border: "1px solid var(--color-danger)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.25rem", fontSize: "0.875rem" }}>
          {errorMsg}
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {[
            { id: "all", label: "All Messages" },
            { id: "unread", label: `Unread (${unreadCount})` },
            { id: "read", label: "Read" },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              style={{
                padding: "0.5rem 1.25rem",
                borderRadius: "var(--radius-full)",
                border: "none",
                backgroundColor: filterStatus === tab.id ? "var(--color-primary)" : "#FFFFFF",
                color: filterStatus === tab.id ? "#FFFFFF" : "var(--color-primary)",
                fontWeight: 600,
                fontSize: "0.85rem",
                cursor: "pointer",
                boxShadow: filterStatus === tab.id ? "var(--shadow-sm)" : "none",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
          Showing {messages.length} message(s)
        </span>
      </div>

      {loading ? (
        <p>Loading contact messages...</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Sender</th>
                <th>Email & Phone</th>
                <th>Subject</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {messages.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--color-text-muted)" }}>
                    No messages match this filter.
                  </td>
                </tr>
              ) : (
                messages.map((msg) => (
                  <tr key={msg._id}>
                    <td style={{ fontWeight: 700, color: "var(--color-primary)" }}>{msg.name}</td>
                    <td style={{ fontSize: "0.85rem" }}>
                      <div>✉️ {msg.email}</div>
                      {msg.phone && <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>📞 {msg.phone}</div>}
                    </td>
                    <td>
                      <span style={{ fontSize: "0.8rem", backgroundColor: "var(--color-bg)", padding: "0.2rem 0.5rem", borderRadius: "4px" }}>
                        {msg.subject || "General Inquiry"}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                      {formatDisplayDate(msg.createdAt)}
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          padding: "0.2rem 0.5rem",
                          borderRadius: "var(--radius-full)",
                          backgroundColor: !msg.isRead ? "rgba(220, 38, 38, 0.1)" : "rgba(22, 163, 74, 0.1)",
                          color: !msg.isRead ? "var(--color-danger)" : "var(--color-success)",
                          textTransform: "uppercase",
                        }}
                      >
                        {msg.isRead ? "read" : "unread"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          onClick={async () => {
                            setSelectedMessage(msg);
                            if (!msg.isRead) {
                              await handleToggleRead(msg);
                            }
                          }}
                          className="btn btn-outline-primary btn-sm"
                          style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleRead(msg)}
                          className="btn btn-outline-primary btn-sm"
                          style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                        >
                          Mark {msg.isRead ? "Unread" : "Read"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(msg._id)}
                          className="btn btn-sm"
                          style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem", backgroundColor: "rgba(220, 38, 38, 0.1)", color: "var(--color-danger)" }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedMessage && (
        <div className="modal-backdrop" onClick={() => setSelectedMessage(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--color-accent)", fontWeight: 700 }}>
                  {selectedMessage.subject || "General Inquiry"}
                </span>
                <h3 style={{ fontSize: "1.2rem", marginTop: "0.2rem" }}>
                  Message from {selectedMessage.name}
                </h3>
              </div>
              <button type="button" onClick={() => setSelectedMessage(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "1.25rem", fontSize: "0.85rem" }}>
                <div><strong>Sender:</strong> {selectedMessage.name}</div>
                <div><strong>Email:</strong> {selectedMessage.email}</div>
                <div><strong>Phone:</strong> {selectedMessage.phone || "Not provided"}</div>
                <div><strong>Received:</strong> {formatDisplayDate(selectedMessage.createdAt)}</div>
              </div>

              <div style={{ backgroundColor: "var(--color-bg)", padding: "1.25rem", borderRadius: "var(--radius-md)", fontSize: "0.925rem", lineHeight: 1.7 }}>
                <strong>Message:</strong>
                <p style={{ marginTop: "0.5rem", color: "var(--color-text)", whiteSpace: "pre-line" }}>
                  {selectedMessage.message}
                </p>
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
                onClick={() => handleDelete(selectedMessage._id)}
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
