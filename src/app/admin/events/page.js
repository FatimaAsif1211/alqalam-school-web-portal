"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminEventsPage() {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    date: "",
    time: "",
    venue: "",
    summary: "",
    description: "",
    type: "upcoming",
    status: "published"
  });

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const data = await apiService.getEvents();
    setItems(data);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      title: "",
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      time: "09:00 AM - 01:00 PM",
      venue: "Main Campus Auditorium",
      summary: "",
      description: "",
      type: "upcoming",
      status: "published"
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      date: item.date,
      time: item.time || "",
      venue: item.venue || "",
      summary: item.summary || "",
      description: item.description || item.summary || "",
      type: item.type || "upcoming",
      status: item.status || "published"
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this event record?")) {
      await apiService.deleteEvent(id);
      loadItems();
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return alert("Event title is required");

    if (editingItem) {
      await apiService.updateEvent(editingItem.id, formData);
    } else {
      await apiService.createEvent(formData);
    }
    setModalOpen(false);
    loadItems();
  };

  const filtered = items.filter((evt) =>
    evt.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Manage News & Events">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ position: "relative", minWidth: "280px" }}>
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

        <button onClick={handleOpenAdd} className="btn btn-primary btn-sm">
          <Icon name="plus" size={16} />
          <span>Add New Event</span>
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Event Title</th>
              <th>Date & Time</th>
              <th>Venue</th>
              <th>Timeline</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((evt) => (
              <tr key={evt.id}>
                <td>
                  <div style={{ fontWeight: 700, color: "var(--color-primary)" }}>{evt.title}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", maxWidth: "380px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {evt.summary}
                  </div>
                </td>
                <td style={{ fontSize: "0.85rem" }}>
                  <div>📅 {evt.date}</div>
                  {evt.time && <div style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>⏰ {evt.time}</div>}
                </td>
                <td style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>{evt.venue || "Campus"}</td>
                <td>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.5rem",
                      borderRadius: "var(--radius-full)",
                      backgroundColor: evt.type === "upcoming" ? "rgba(31, 78, 121, 0.1)" : "rgba(100, 116, 139, 0.1)",
                      color: evt.type === "upcoming" ? "var(--color-secondary)" : "var(--color-text-muted)",
                      textTransform: "uppercase"
                    }}
                  >
                    {evt.type}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button onClick={() => handleOpenEdit(evt)} className="btn btn-outline-primary btn-sm" style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(evt.id)} className="btn btn-sm" style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem", backgroundColor: "rgba(220,38,38,0.1)", color: "var(--color-danger)" }}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.2rem" }}>
                {editingItem ? "Edit Event" : "Create New Event"}
              </h3>
              <button onClick={() => setModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Event Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Date (e.g. Nov 15, 2026)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Time (e.g. 10:00 AM)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Venue / Hall</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.venue}
                      onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Timeline Status</label>
                    <select
                      className="form-select"
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                      <option value="upcoming">Upcoming Event</option>
                      <option value="past">Past / Completed Event</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Short Summary</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Full Description</label>
                  <textarea
                    rows={4}
                    className="form-textarea"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
