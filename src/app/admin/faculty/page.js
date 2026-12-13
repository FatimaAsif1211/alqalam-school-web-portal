"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminFacultyPage() {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    designation: "",
    department: "Science Department",
    qualification: "",
    experience: "",
    bio: "",
    email: ""
  });

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    const data = await apiService.getFaculty();
    setItems(data);
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      name: "",
      designation: "",
      department: "Science Department",
      qualification: "",
      experience: "5+ Years Experience",
      bio: "",
      email: ""
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      designation: item.designation,
      department: item.department,
      qualification: item.qualification,
      experience: item.experience,
      bio: item.bio,
      email: item.email || ""
    });
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (confirm("Delete this faculty record?")) {
      await apiService.deleteFaculty(id);
      loadItems();
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.designation.trim()) {
      return alert("Teacher name and designation are required");
    }

    if (editingItem) {
      await apiService.updateFaculty(editingItem.id, formData);
    } else {
      await apiService.createFaculty(formData);
    }
    setModalOpen(false);
    loadItems();
  };

  const filtered = items.filter(
    (f) =>
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.designation.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout title="Manage Faculty Directory">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ position: "relative", minWidth: "280px" }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search teachers by name or department..."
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
          <span>Add Faculty Member</span>
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Teacher Name</th>
              <th>Designation</th>
              <th>Department</th>
              <th>Qualifications & Experience</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((teacher) => (
              <tr key={teacher.id}>
                <td>
                  <div style={{ fontWeight: 700, color: "var(--color-primary)" }}>{teacher.name}</div>
                  <div style={{ fontSize: "0.75rem", color: "var(--color-text-light)" }}>{teacher.email || "No email"}</div>
                </td>
                <td style={{ fontSize: "0.85rem", fontWeight: 600 }}>{teacher.designation}</td>
                <td>
                  <span style={{ fontSize: "0.78rem", backgroundColor: "var(--color-bg)", padding: "0.2rem 0.6rem", borderRadius: "4px" }}>
                    {teacher.department}
                  </span>
                </td>
                <td style={{ fontSize: "0.825rem", color: "var(--color-text-muted)" }}>
                  <div>🎓 {teacher.qualification}</div>
                  <div>⏳ {teacher.experience}</div>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      onClick={() => handleOpenEdit(teacher)}
                      className="btn btn-outline-primary btn-sm"
                      style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem" }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(teacher.id)}
                      className="btn btn-sm"
                      style={{ padding: "0.25rem 0.6rem", fontSize: "0.75rem", backgroundColor: "rgba(220,38,38,0.1)", color: "var(--color-danger)" }}
                    >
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
                {editingItem ? "Edit Faculty Profile" : "Add Faculty Member"}
              </h3>
              <button onClick={() => setModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="x" size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Designation / Role *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Senior Science Teacher"
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Department</label>
                    <select
                      className="form-select"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    >
                      <option value="Administration & Leadership">Administration & Leadership</option>
                      <option value="Science Department">Science Department</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="English">English</option>
                      <option value="Primary Section">Primary Section</option>
                      <option value="Computer Studies">Computer Studies</option>
                      <option value="Islamiyat & Quran">Islamiyat & Quran</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Official Email</label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="teacher@alqalam.edu.pk"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Qualifications</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. M.Sc Physics, B.Ed"
                      value={formData.qualification}
                      onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Experience</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 8+ Years"
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Brief Biography & Teaching Philosophy</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    placeholder="Short teacher introduction..."
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline-primary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Faculty Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
