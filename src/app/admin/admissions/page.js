"use client";

import React, { useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { admissionInfo } from "@/data/schoolData";

export default function AdminAdmissionsPage() {
  const [sessionText, setSessionText] = useState(admissionInfo.session);
  const [statusText, setStatusText] = useState(admissionInfo.statusText);
  const [officeHours, setOfficeHours] = useState(admissionInfo.officeHours);
  const [savedAlert, setSavedAlert] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSavedAlert(true);
    setTimeout(() => setSavedAlert(false), 3000);
  };

  return (
    <AdminLayout title="Manage Admissions Information">
      <div style={{ maxWidth: "800px" }}>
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
            ✓ Admission settings and session updates saved successfully!
          </div>
        )}

        <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)" }}>
          <h3 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "1.25rem" }}>
            Current Academic Session & Guidelines
          </h3>

          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Active Admission Session</label>
              <input
                type="text"
                className="form-input"
                value={sessionText}
                onChange={(e) => setSessionText(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Admissions Status Notice</label>
              <input
                type="text"
                className="form-input"
                value={statusText}
                onChange={(e) => setStatusText(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Admissions Office Timings</label>
              <input
                type="text"
                className="form-input"
                value={officeHours}
                onChange={(e) => setOfficeHours(e.target.value)}
              />
            </div>

            <div style={{ marginTop: "1.5rem" }}>
              <button type="submit" className="btn btn-primary">
                Save Admission Settings
              </button>
            </div>
          </form>
        </div>

        {/* Steps overview */}
        <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-lg)", padding: "2rem", border: "1px solid var(--color-border)", boxShadow: "var(--shadow-sm)", marginTop: "2rem" }}>
          <h3 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "1rem" }}>
            Admission Procedure Workflow
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {admissionInfo.steps.map((st) => (
              <div key={st.step} style={{ padding: "0.75rem", backgroundColor: "var(--color-bg)", borderRadius: "var(--radius-sm)" }}>
                <strong>Step {st.step}: {st.title}</strong>
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
                  {st.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
