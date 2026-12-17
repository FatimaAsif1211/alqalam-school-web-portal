"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdmissionsPage() {
  const [data, setData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiService.getPublicAdmissions(),
      apiService.getPublicProfile().catch(() => null),
    ])
      .then(([admData, profData]) => {
        if (!active) return;
        setData(admData);
        setProfile(profData);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load admission information.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const steps = data?.steps || [];
  const guidance = data?.guidance || null;

  return (
    <>
      <Header school={profile} />
      <main>
        {/* Banner */}
        <section
          style={{
            background: "linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%)",
            color: "#FFFFFF",
            padding: "3.5rem 0",
            borderBottom: "3px solid var(--color-accent)",
          }}
        >
          <div className="container">
            <div className="section-subtitle-pill" style={{ color: "var(--color-accent)" }}>
              <span>— Physical Admission Information</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Admissions Procedure & Guidelines
            </h1>
            <p style={{ maxWidth: "700px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              {guidance?.session ? `${guidance.session} • ` : ""}
              {guidance?.statusNotice ||
                "Official admission procedure, eligible classes, required documents, and campus office instructions."}
            </p>
          </div>
        </section>

        {/* Physical-Only Notice Banner (FR-7.1 & FR-7.2) */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            {loading ? (
              <p style={{ textAlign: "center", padding: "3rem 0" }}>Loading admission information...</p>
            ) : error ? (
              <p style={{ textAlign: "center", padding: "3rem 0", color: "var(--color-danger)" }}>{error}</p>
            ) : (
              <>
                <div
                  style={{
                    backgroundColor: "var(--color-accent-light)",
                    border: "2px solid var(--color-accent)",
                    borderRadius: "var(--radius-lg)",
                    padding: "2rem",
                    marginBottom: "3rem",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "50%",
                        backgroundColor: "var(--color-primary)",
                        color: "var(--color-accent)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon name="shield-check" size={24} />
                    </div>
                    <div style={{ flex: 1, minWidth: "240px" }}>
                      <h2 style={{ fontSize: "1.35rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                        Physical / In-Person Admission Process Only
                      </h2>
                      <p style={{ fontSize: "0.95rem", color: "var(--color-text)", lineHeight: 1.6, marginBottom: "1rem" }}>
                        {guidance?.summary ||
                          "All admissions at Al-Qalam Grammar School are completed physically at the school administrative office. Online admission applications are not accepted."}
                      </p>
                      {Array.isArray(guidance?.instructions) && guidance.instructions.length > 0 && (
                        <div style={{ backgroundColor: "#FFFFFF", borderRadius: "var(--radius-md)", padding: "1.25rem", border: "1px solid var(--color-border)" }}>
                          <h3 style={{ fontSize: "1rem", color: "var(--color-primary)", marginBottom: "0.75rem" }}>
                            Step-by-Step Campus Visit Instructions
                          </h3>
                          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                            {guidance.instructions.map((line, i) => (
                              <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem", fontSize: "0.925rem", color: "var(--color-text)" }}>
                                <span style={{ color: "var(--color-success)", marginTop: "2px" }}>
                                  <Icon name="check-circle" size={16} />
                                </span>
                                <span>{line}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Admin-Managed Admission Cycles / Steps (FR-6.1, FR-6.2) */}
                <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
                  <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                    <span>— Admission Stages & Requirements</span>
                  </div>
                  <h2 className="section-title">Procedure, Documents & Schedule</h2>
                </div>

                {steps.length === 0 ? (
                  <p style={{ textAlign: "center", padding: "2rem 0" }}>
                    No admission schedule entries published yet. Please visit the school office.
                  </p>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
                    {steps.map((step, idx) => (
                      <article
                        key={step._id || idx}
                        style={{
                          backgroundColor: "var(--color-bg)",
                          borderRadius: "var(--radius-lg)",
                          padding: "1.75rem",
                          border: "1px solid var(--color-border)",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.75rem",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                          <span
                            style={{
                              width: "38px",
                              height: "38px",
                              borderRadius: "50%",
                              backgroundColor: "var(--color-primary)",
                              color: "var(--color-accent)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: 800,
                              flexShrink: 0,
                            }}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <h3 style={{ fontSize: "1.1rem", color: "var(--color-primary)" }}>
                            {step.title || `Stage ${idx + 1}`}
                          </h3>
                        </div>

                        <div>
                          <strong style={{ fontSize: "0.82rem", color: "var(--color-secondary)", textTransform: "uppercase" }}>
                            Procedure:
                          </strong>
                          <p style={{ fontSize: "0.92rem", color: "var(--color-text)", marginTop: "0.2rem" }}>
                            {step.procedure}
                          </p>
                        </div>

                        {step.classesAvailable && (
                          <div>
                            <strong style={{ fontSize: "0.82rem", color: "var(--color-secondary)", textTransform: "uppercase" }}>
                              Eligible Classes:
                            </strong>
                            <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
                              {step.classesAvailable}
                            </p>
                          </div>
                        )}

                        {step.eligibility && (
                          <div>
                            <strong style={{ fontSize: "0.82rem", color: "var(--color-secondary)", textTransform: "uppercase" }}>
                              Eligibility Criteria:
                            </strong>
                            <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
                              {step.eligibility}
                            </p>
                          </div>
                        )}

                        <div>
                          <strong style={{ fontSize: "0.82rem", color: "var(--color-secondary)", textTransform: "uppercase" }}>
                            Required Documents:
                          </strong>
                          <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
                            {step.documents}
                          </p>
                        </div>

                        <div>
                          <strong style={{ fontSize: "0.82rem", color: "var(--color-secondary)", textTransform: "uppercase" }}>
                            Admission Schedule:
                          </strong>
                          <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
                            {step.schedule}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {/* Visit Campus Office Card */}
                <div
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "#FFFFFF",
                    borderRadius: "var(--radius-lg)",
                    padding: "2.25rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "1.5rem",
                  }}
                >
                  <div style={{ maxWidth: "640px" }}>
                    <span style={{ color: "var(--color-accent)", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase" }}>
                      — Campus Admissions Office
                    </span>
                    <h3 style={{ fontSize: "1.45rem", color: "#FFFFFF", margin: "0.4rem 0 0.75rem" }}>
                      Visit {profile?.name || "Al-Qalam Grammar School"} to Apply
                    </h3>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", fontSize: "0.9rem", color: "rgba(255,255,255,0.88)" }}>
                      <div>📍 {profile?.address || profile?.campus || "Muhammadi Town, Arifwala Campus"}</div>
                      <div>⏰ {guidance?.officeHours || profile?.timings || profile?.officeTimings || "Monday - Saturday during school hours"}</div>
                      {profile?.phone && <div>📞 {profile.phone}</div>}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                    <Link href="/academics" className="btn btn-outline-white btn-sm">
                      <span>View Classes</span>
                    </Link>
                    <Link href="/contact" className="btn btn-accent btn-sm">
                      <span>General Inquiry</span>
                      <Icon name="arrow-right" size={14} />
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <Footer school={profile} />
    </>
  );
}
