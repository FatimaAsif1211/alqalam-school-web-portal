"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    const list = await apiService.getMessages();
    setMessages(list);
  };

  const handleToggleRead = async (msg) => {
    await apiService.markMessageRead(msg.id);
    loadMessages();
    if (selectedMessage && selectedMessage.id === msg.id) {
      setSelectedMessage({ ...selectedMessage, status: "read" });
    }
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this inquiry record permanently?")) {
      await apiService.deleteMessage(id);
      setSelectedMessage(null);
      loadMessages();
    }
  };

  const filtered = messages.filter((m) => {
    if (filterType === "unread") return m.status === "unread";
    if (filterType === "admissions") return m.type === "Admission Enquiry" || m.applyingClass;
    return true;
  });

  return (
    <AdminLayout title="Contact Inquiries & Admission Applications">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {[
            { id: "all", label: "All Inquiries" },
            { id: "unread", label: "Unread Only" },
            { id: "admissions", label: "Admission Enquiries" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              style={{
                padding: "0.5rem 1.25rem",
                borderRadius: "var(--radius-full)",
                border: "none",
                backgroundColor: filterType === tab.id ? "var(--color-primary)" : "#FFFFFF",
                color: filterType === tab.id ? "#FFFFFF" : "var(--color-primary)",
                fontWeight: 600,
                fontSize: "0.85rem",
                cursor: "pointer",
                boxShadow: filterType === tab.id ? "var(--shadow-sm)" : "none"
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
          Total Inquiries: {filtered.length}
        </span>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Sender Name</th>
              <th>Contact Phone & Email</th>
              <th>Inquiry Type</th>
              <th>Date Received</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "var(--color-text-muted)" }}>
                  No inquiries match this filter.
                </td>
              </tr>
            ) : (
              filtered.map((msg) => (
                <tr key={msg.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: "var(--color-primary)" }}>{msg.name}</div>
                    {msg.studentName && (
                      <div style={{ fontSize: "0.78rem", color: "var(--color-accent)" }}>
                        Student: {msg.studentName} ({msg.applyingClass})
                      </div>
                    )}
                  </td>
                  <td style={{ fontSize: "0.85rem" }}>
                    <div>📞 {msg.phone}</div>
                    {msg.email && <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>✉️ {msg.email}</div>}
                  </td>
                  <td>
                    <span style={{ fontSize: "0.75rem", backgroundColor: "var(--color-bg)", padding: "0.2rem 0.5rem", borderRadius: "4px" }}>
                      {msg.type || (msg.applyingClass ? "Admission Enquiry" : "General")}
                    </span>
                  </td>
                  <td style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                    {new Date(msg.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td>
                    <span
                      style={{
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        padding: "0.2rem 0.5rem",
                        borderRadius: "var(--radius-full)",
                        backgroundColor: msg.status === "unread" ? "rgba(220, 38, 38, 0.1)" : "rgba(22, 163, 74, 0.1)",
                        color: msg.status === "unread" ? "var(--color-danger)" : "var(--color-success)",
                        textTransform: "uppercase"
                      }}
                    >
                      {msg.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        onClick={() => {
                          setSelectedMessage(msg);
                          if (msg.status === "unread") handleToggleRead(msg);
                        }}
                        className="btn btn-outline-primary btn-sm"
                        style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDelete(msg.id)}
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

      {selectedMessage && (
        <div className="modal-backdrop" onClick={() => setSelectedMessage(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--color-accent)", fontWeight: 700 }}>
                  {selectedMessage.type || "Inquiry"}
                </span>
                <h3 style={{ fontSize: "1.2rem", marginTop: "0.2rem" }}>
                  Message from {selectedMessage.name}
                </h3>
              </div>
              <button onClick={() => setSelectedMessage(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.25rem", fontSize: "0.85rem" }}>
                <div><strong>Parent / Contact:</strong> {selectedMessage.name}</div>
                <div><strong>Phone Number:</strong> {selectedMessage.phone}</div>
                <div><strong>Email:</strong> {selectedMessage.email || "Not provided"}</div>
                {selectedMessage.studentName && <div><strong>Student:</strong> {selectedMessage.studentName}</div>}
                {selectedMessage.applyingClass && <div><strong>Applying Class:</strong> {selectedMessage.applyingClass}</div>}
                {selectedMessage.previousSchool && <div><strong>Previous School:</strong> {selectedMessage.previousSchool}</div>}
              </div>

              <div style={{ backgroundColor: "var(--color-bg)", padding: "1.25rem", borderRadius: "var(--radius-md)", fontSize: "0.925rem", lineHeight: 1.7 }}>
                <strong>Message:</strong>
                <p style={{ marginTop: "0.5rem", color: "var(--color-text)" }}>
                  {selectedMessage.message || "No additional text provided."}
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <a
                href={`tel:${selectedMessage.phone}`}
                className="btn btn-accent btn-sm"
                style={{ textDecoration: "none" }}
              >
                <Icon name="phone" size={14} />
                <span>Call Applicant</span>
              </a>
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
