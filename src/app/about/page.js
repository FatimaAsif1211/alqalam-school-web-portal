"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import SafeImage from "@/components/common/SafeImage";
import { apiService } from "@/services/apiService";

export default function AboutPage() {
  const [sections, setSections] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      apiService.getPublicAbout().catch(() => []),
      apiService.getPublicProfile().catch(() => null),
    ])
      .then(([aboutData, profileData]) => {
        if (!active) return;
        setSections(aboutData);
        setProfile(profileData);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load About information.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Header school={profile} />
      <main>
        {/* Page Banner */}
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
              <span>— About {profile?.name || "Al-Qalam Grammar School"}</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Institutional Background & Educational Objectives
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              {profile?.campus || "Muhammadi Town, Arifwala Campus"} — Building academic excellence and moral character.
            </p>
          </div>
        </section>

        {/* Dynamic About Sections from MongoDB */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            {loading ? (
              <p style={{ textAlign: "center", padding: "3rem 0" }}>Loading About information...</p>
            ) : error ? (
              <p style={{ textAlign: "center", padding: "3rem 0", color: "var(--color-danger)" }}>{error}</p>
            ) : (
              <>
                <div className="responsive-two-col" style={{ marginBottom: "3rem" }}>
                  <div>
                    <div className="section-subtitle-pill">
                      <span>— Institutional Overview</span>
                    </div>
                    <h2 className="section-title" style={{ marginBottom: "1rem" }}>
                      {profile?.name || "Al-Qalam Grammar School"}
                    </h2>
                    <p className="about-text" style={{ marginBottom: "1.25rem" }}>
                      {profile?.introduction ||
                        "Dedicated to providing quality education and character building in a supportive campus environment."}
                    </p>
                    <Link href="/school-profile" className="btn btn-outline-primary btn-sm">
                      <span>View Full School Profile</span>
                      <Icon name="arrow-right" size={14} />
                    </Link>
                  </div>

                  <div className="about-photo-wrapper">
                    <div className="about-photo-accent" />
                    <SafeImage
                      src="/images/about-campus.jpg"
                      alt="Students engaged in focused study at Al-Qalam Grammar School"
                      className="about-photo"
                    />
                  </div>
                </div>

                {sections.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "2rem", backgroundColor: "var(--color-bg)", borderRadius: "var(--radius-lg)" }}>
                    <p>No institutional background sections published yet.</p>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem" }}>
                    {sections.map((sec, idx) => (
                      <article
                        key={sec._id || idx}
                        style={{
                          backgroundColor: "var(--color-bg)",
                          borderRadius: "var(--radius-lg)",
                          padding: "1.75rem",
                          border: "1px solid var(--color-border)",
                          boxShadow: "var(--shadow-sm)",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.85rem",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                          <span style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--color-accent)" }}>
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <h3 style={{ fontSize: "1.15rem", color: "var(--color-primary)" }}>
                            {sec.title || `Institutional Pillar ${idx + 1}`}
                          </h3>
                        </div>

                        <div>
                          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--color-secondary)", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                            Background
                          </div>
                          <p style={{ fontSize: "0.925rem", color: "var(--color-text)", lineHeight: 1.6 }}>
                            {sec.background}
                          </p>
                        </div>

                        <div>
                          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--color-secondary)", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                            Educational Objectives
                          </div>
                          <p style={{ fontSize: "0.925rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                            {sec.objectives}
                          </p>
                        </div>

                        {sec.mission && (
                          <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                            <strong>Mission:</strong> {sec.mission}
                          </div>
                        )}
                        {sec.vision && (
                          <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                            <strong>Vision:</strong> {sec.vision}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* CTA to Admissions */}
        <section className="container" style={{ margin: "1rem auto 4rem" }}>
          <div className="cta-banner-section">
            <div className="cta-banner-inner">
              <div className="cta-banner-left">
                <div className="cta-banner-icon">
                  <Icon name="graduation" size={32} />
                </div>
                <div>
                  <h2 className="cta-banner-title">Interested in Enrolling Your Child?</h2>
                  <p className="cta-banner-sub">
                    Review our in-person admission guide, eligible classes, and required documents.
                  </p>
                </div>
              </div>

              <div>
                <Link href="/admissions" className="btn btn-accent btn-lg">
                  <span>Admission Guide</span>
                  <Icon name="arrow-right" size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer school={profile} />
    </>
  );
}
