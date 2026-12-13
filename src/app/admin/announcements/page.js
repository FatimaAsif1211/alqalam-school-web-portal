"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    category: "Academic",
    summary: "",
    content: "",
    status: "published",
    urgent: false
  });

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const data = await apiService.getAnnouncements();
    setItems(data);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      title: "",
      category: "Academic",
      summary: "",
      content: "",
      status: "published",
      urgent: false
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      category: item.category,
      summary: item.summary,
      content: item.content || item.summary,
      status: item.status || "published",
      urgent: item.urgent || false
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this announcement?")) {
      await apiService.deleteAnnouncement(id);
      loadItems();
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return alert("Title is required");

    if (editingItem) {
      await apiService.updateAnnouncement(editingItem.id, formData);
    } else {
      await apiService.createAnnouncement(formData);
    }
    setModalOpen(false);
    loadItems();
  };

  const filtered = items.filter(
    (a) =>
      a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Manage Announcements">
      {/* Action Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "2rem"
        }}
      >
        <div style={{ position: "relative", minWidth: "280px" }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search announcements..."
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
          <span>New Announcement</span>
        </button>
      </div>

      {/* Announcements Table */}
      <div style={{ overflowX: "auto" }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td>
                  <div style={{ fontWeight: 700, color: "var(--color-primary)" }}>{item.title}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", maxWidth: "450px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.summary}
                  </div>
                </td>
                <td>
                  <span style={{ fontSize: "0.8rem", backgroundColor: "var(--color-bg)", padding: "0.2rem 0.6rem", borderRadius: "4px" }}>
                    {item.category}
                  </span>
                </td>
                <td style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>{item.date}</td>
                <td>
                  <span
                    style={{
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      padding: "0.2rem 0.5rem",
                      borderRadius: "var(--radius-full)",
                      backgroundColor: item.status === "published" ? "rgba(22, 163, 74, 0.1)" : "rgba(100, 116, 139, 0.1)",
                      color: item.status === "published" ? "var(--color-success)" : "var(--color-text-muted)"
                    }}
                  >
                    {item.status || "published"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="btn btn-outline-primary btn-sm"
                      style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                    >
                      <Icon name="edit" size={13} />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="btn btn-sm"
                      style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem", backgroundColor: "rgba(220, 38, 38, 0.1)", color: "var(--color-danger)" }}
                    >
                      <Icon name="trash" size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "1.2rem" }}>
                {editingItem ? "Edit Announcement" : "Create New Announcement"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}
              >
                <Icon name="x" size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Announcement Title *</label>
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
                    <label className="form-label">Category</label>
                    <select
                      className="form-select"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    >
                      <option value="Academic">Academic</option>
                      <option value="Examinations">Examinations</option>
                      <option value="Holidays">Holidays</option>
                      <option value="Admissions">Admissions</option>
                      <option value="General">General</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Summary / Short Teaser *</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Full Content / Body</label>
                  <textarea
                    rows={5}
                    className="form-textarea"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-outline-primary btn-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
