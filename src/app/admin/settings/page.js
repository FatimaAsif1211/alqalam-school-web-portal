"use client";

import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import ImageUploadField from "@/components/admin/ImageUploadField";
import PasswordInput from "@/components/common/PasswordInput";
import { apiService } from "@/services/apiService";

export default function AdminSettingsPage() {
  const [profile, setProfile] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAlert, setSavedAlert] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Password Change State
  const [pwdData, setPwdData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwdMsg, setPwdMsg] = useState({ type: "", text: "" });
  const [pwdSaving, setPwdSaving] = useState(false);

  const loadData = useCallback(async () => {
    setErrorMsg("");
    try {
      const [prof, logsRes] = await Promise.all([
        apiService.getAdminProfile(),
        apiService.getAuditLogs({ limit: 15 }).catch(() => ({ items: [] })),
      ]);
      setProfile(
        prof || {
          name: "Al-Qalam Grammar School",
          campus: "Muhammadi Town Arifwala Campus",
          introduction: "",
          mission: "",
          vision: "",
          leadershipMessage: "",
          timings: "",
          officeTimings: "",
          timingsSummer: "",
          timingsWinter: "",
          address: "",
          contact: "",
          phone: "",
          alternatePhone: "",
          email: "",
          admissionsEmail: "",
          tagline: "",
          motto: "",
          affiliation: "",
          mapUrl: "",
          mapEmbedUrl: "",
          logo: "",
        }
      );
      setAuditLogs(logsRes.items || []);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load school profile settings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profile) return;
    setErrorMsg("");
    setSavedAlert("");
    setSaving(true);

    try {
      const updated = await apiService.updateAdminProfile({
        name: profile.name || "",
        campus: profile.campus || "",
        introduction: profile.introduction || "",
        mission: profile.mission || "",
        vision: profile.vision || "",
        leadershipMessage: profile.leadershipMessage || "",
        timings: profile.timings || "",
        officeTimings: profile.officeTimings || "",
        timingsSummer: profile.timingsSummer || "",
        timingsWinter: profile.timingsWinter || "",
        address: profile.address || "",
        contact: profile.contact || "",
        phone: profile.phone || "",
        alternatePhone: profile.alternatePhone || "",
        email: profile.email || "",
        admissionsEmail: profile.admissionsEmail || "",
        tagline: profile.tagline || "",
        motto: profile.motto || "",
        affiliation: profile.affiliation || "",
        mapUrl: profile.mapUrl || "",
        mapEmbedUrl: profile.mapEmbedUrl || "",
        logo: profile.logo || "",
      });
      setProfile(updated);
      setSavedAlert("School profile and contact/location details saved to MongoDB.");
      loadData();
    } catch (err) {
      setErrorMsg(err.message || "Failed to save school profile.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdMsg({ type: "", text: "" });
    if (pwdData.newPassword.length < 12) {
      setPwdMsg({ type: "error", text: "New password must be at least 12 characters long." });
      return;
    }
    if (pwdData.newPassword !== pwdData.confirmPassword) {
      setPwdMsg({ type: "error", text: "New password and confirmation do not match." });
      return;
    }

    setPwdSaving(true);
    try {
      const res = await apiService.changePassword(
        pwdData.currentPassword,
        pwdData.newPassword,
        pwdData.confirmPassword
      );
      setPwdMsg({
        type: "success",
        text: res.message || "Password updated successfully. Please sign in again.",
      });
      setPwdData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setTimeout(() => {
        window.location.href = "/admin/login";
      }, 1500);
    } catch (err) {
      setPwdMsg({ type: "error", text: err.message || "Failed to change password." });
    } finally {
      setPwdSaving(false);
    }
  };

  return (
    <AdminLayout title="School Profile, Contact & Security">
      {loading ? (
        <p>Loading school profile settings...</p>
      ) : (
        <div style={{ maxWidth: "900px" }}>
          {errorMsg && (
            <div role="alert" style={{ backgroundColor: "rgba(220,38,38,0.1)", border: "1px solid var(--color-danger)", color: "var(--color-danger)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.5rem", fontSize: "0.875rem" }}>
              {errorMsg}
            </div>
          )}

          {savedAlert && (
            <div style={{ backgroundColor: "rgba(22, 163, 74, 0.15)", border: "1px solid var(--color-success)", color: "var(--color-success)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.5rem", fontSize: "0.875rem", fontWeight: 600 }}>
              ✓ {savedAlert}
            </div>
          )}

          {profile && (
            <form onSubmit={handleSaveProfile}>
              {/* Identity & Profile */}
              <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)", marginBottom: "2rem" }}>
                <h2 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "1.25rem" }}>
                  School Profile (FR-2.2)
                </h2>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">School Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profile.name || ""}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Campus Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profile.campus || ""}
                      onChange={(e) => setProfile({ ...profile, campus: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">School Introduction</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={profile.introduction || ""}
                    onChange={(e) => setProfile({ ...profile, introduction: e.target.value })}
                  />
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Mission</label>
                    <textarea
                      rows={3}
                      className="form-textarea"
                      value={profile.mission || ""}
                      onChange={(e) => setProfile({ ...profile, mission: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Vision</label>
                    <textarea
                      rows={3}
                      className="form-textarea"
                      value={profile.vision || ""}
                      onChange={(e) => setProfile({ ...profile, vision: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Leadership Message (Optional)</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    value={profile.leadershipMessage || ""}
                    onChange={(e) => setProfile({ ...profile, leadershipMessage: e.target.value })}
                  />
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Tagline</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profile.tagline || ""}
                      onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Board Affiliation</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profile.affiliation || ""}
                      onChange={(e) => setProfile({ ...profile, affiliation: e.target.value })}
                    />
                  </div>
                </div>

                <ImageUploadField
                  label="School Logo / Campus Photo (Optional)"
                  value={profile.logo || ""}
                  onChange={(url) => setProfile({ ...profile, logo: url })}
                />
              </div>

              {/* Contact & Location (FR-11.2) */}
              <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)", marginBottom: "2rem" }}>
                <h2 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "1.25rem" }}>
                  Contact Information, Timings & Map Location (FR-11.2)
                </h2>

                <div className="form-group">
                  <label className="form-label">Physical Address</label>
                  <input
                    type="text"
                    className="form-input"
                    value={profile.address || ""}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  />
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Primary Phone Number</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profile.phone || ""}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Alternate Phone Number</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profile.alternatePhone || ""}
                      onChange={(e) => setProfile({ ...profile, alternatePhone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Official Email</label>
                    <input
                      type="email"
                      className="form-input"
                      value={profile.email || ""}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Admissions Email (Optional)</label>
                    <input
                      type="email"
                      className="form-input"
                      value={profile.admissionsEmail || ""}
                      onChange={(e) => setProfile({ ...profile, admissionsEmail: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Operating Timings</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Monday - Saturday: 8:00 AM - 1:30 PM"
                    value={profile.timings || ""}
                    onChange={(e) => setProfile({ ...profile, timings: e.target.value })}
                  />
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Summer Timings (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profile.timingsSummer || ""}
                      onChange={(e) => setProfile({ ...profile, timingsSummer: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Winter Timings (Optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={profile.timingsWinter || ""}
                      onChange={(e) => setProfile({ ...profile, timingsWinter: e.target.value })}
                    />
                  </div>
                </div>

                <div className="responsive-form-grid">
                  <div className="form-group">
                    <label className="form-label">Navigation Map URL (Google Maps Link)</label>
                    <input
                      type="url"
                      className="form-input"
                      placeholder="https://maps.google.com/?q=..."
                      value={profile.mapUrl || ""}
                      onChange={(e) => setProfile({ ...profile, mapUrl: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Embedded Map Iframe URL (Optional)</label>
                    <input
                      type="url"
                      className="form-input"
                      placeholder="https://www.google.com/maps/embed?..."
                      value={profile.mapEmbedUrl || ""}
                      onChange={(e) => setProfile({ ...profile, mapEmbedUrl: e.target.value })}
                    />
                  </div>
                </div>

                <button type="submit" disabled={saving} className="btn btn-primary btn-lg">
                  {saving ? "Saving..." : "Save School Profile & Contact Info"}
                </button>
              </div>
            </form>
          )}

          {/* Change Password */}
          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)", marginBottom: "2rem" }}>
            <h2 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "1rem" }}>
              Change Administrator Password
            </h2>

            {pwdMsg.text && (
              <div
                style={{
                  padding: "0.75rem 1rem",
                  borderRadius: "var(--radius-sm)",
                  marginBottom: "1rem",
                  fontSize: "0.875rem",
                  backgroundColor: pwdMsg.type === "error" ? "rgba(220,38,38,0.1)" : "rgba(22,163,74,0.15)",
                  color: pwdMsg.type === "error" ? "var(--color-danger)" : "var(--color-success)",
                }}
              >
                {pwdMsg.text}
              </div>
            )}

            <form onSubmit={handlePasswordChange}>
              <div className="responsive-form-grid">
                <PasswordInput
                  id="settings-current-password"
                  label="Current Password *"
                  value={pwdData.currentPassword}
                  onChange={(e) => setPwdData({ ...pwdData, currentPassword: e.target.value })}
                  autoComplete="current-password"
                  required
                />
                <PasswordInput
                  id="settings-new-password"
                  label="New Password (min 12 chars) *"
                  value={pwdData.newPassword}
                  onChange={(e) => setPwdData({ ...pwdData, newPassword: e.target.value })}
                  autoComplete="new-password"
                  required
                />
              </div>
              <PasswordInput
                id="settings-confirm-password"
                label="Confirm New Password *"
                value={pwdData.confirmPassword}
                onChange={(e) => setPwdData({ ...pwdData, confirmPassword: e.target.value })}
                autoComplete="new-password"
                required
              />
              <button type="submit" disabled={pwdSaving} className="btn btn-outline-primary btn-sm">
                {pwdSaving ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>

          {/* Audit Trail (NFR-11) */}
          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
            <h2 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "1rem" }}>
              Recent Administrative Audit Trail
            </h2>
            {auditLogs.length === 0 ? (
              <p style={{ fontSize: "0.875rem" }}>No audit logs recorded yet.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Resource</th>
                      <th>Administrator</th>
                      <th>Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log._id}>
                        <td style={{ fontWeight: 700 }}>{log.action}</td>
                        <td>
                          {log.resourceType}
                          {log.resourceTitle ? `: ${log.resourceTitle}` : ""}
                        </td>
                        <td style={{ fontSize: "0.85rem" }}>
                          {log.adminEmail || log.adminId?.email || "Admin"}
                        </td>
                        <td style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
