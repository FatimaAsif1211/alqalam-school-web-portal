"use client";

import React, { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { apiService } from "@/services/apiService";

export default function AdminSettingsPage() {
  const [profile, setProfile] = useState(null);
  const [savedAlert, setSavedAlert] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    const data = await apiService.getProfile();
    setProfile(data);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!profile) return;

    await apiService.updateProfile(profile);
    setSavedAlert(true);
    setTimeout(() => setSavedAlert(false), 3000);
  };

  if (!profile) {
    return (
      <AdminLayout title="School Settings">
        <p>Loading school settings...</p>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="School Profile & Website Settings">
      <div style={{ maxWidth: "860px" }}>
        {savedAlert && (
          <div
            style={{
              backgroundColor: "rgba(22, 163, 74, 0.15)",
              border: "1px solid var(--color-success)",
              color: "var(--color-success)",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-sm)",
              marginBottom: "1.5rem",
              fontSize: "0.875rem",
              fontWeight: 600
            }}
          >
            ✓ Institutional profile and contact information updated successfully!
          </div>
        )}

        <form onSubmit={handleSave}>
          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)", marginBottom: "2rem" }}>
            <h3 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "1.25rem" }}>
              General Institutional Identity
            </h3>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">School Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Campus Name & Location</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.campus}
                  onChange={(e) => setProfile({ ...profile, campus: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">School Tagline</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.tagline}
                  onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Official Motto</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.motto}
                  onChange={(e) => setProfile({ ...profile, motto: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Board Affiliation & Registration</label>
              <input
                type="text"
                className="form-input"
                value={profile.affiliation}
                onChange={(e) => setProfile({ ...profile, affiliation: e.target.value })}
              />
            </div>
          </div>

          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)", marginBottom: "2rem" }}>
            <h3 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "1.25rem" }}>
              Contact Details & Campus Timings
            </h3>

            <div className="form-group">
              <label className="form-label">Campus Physical Address</label>
              <input
                type="text"
                className="form-input"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Primary Phone (PTCL / Mobile)</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Alternate Phone</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.alternatePhone}
                  onChange={(e) => setProfile({ ...profile, alternatePhone: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">General Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Admissions Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={profile.admissionsEmail}
                  onChange={(e) => setProfile({ ...profile, admissionsEmail: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div className="form-group">
                <label className="form-label">Summer School Timings</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.timingsSummer}
                  onChange={(e) => setProfile({ ...profile, timingsSummer: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Winter School Timings</label>
                <input
                  type="text"
                  className="form-input"
                  value={profile.timingsWinter}
                  onChange={(e) => setProfile({ ...profile, timingsWinter: e.target.value })}
                />
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg">
            Save All Settings
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
