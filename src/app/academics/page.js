"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AcademicsPage() {
  const [classes, setClasses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiService
      .getPublicClasses({ limit: 50 })
      .then((data) => {
        if (active) setClasses(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load classes.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = classes.filter((cls) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      cls.name?.toLowerCase().includes(q) ||
      cls.description?.toLowerCase().includes(q) ||
      cls.eligibility?.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <Header />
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
              <span>— Academic Programmes</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Classes & Academic Programmes Offered
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Explore our offered classes, programme descriptions, and eligibility guidelines.
            </p>
          </div>
        </section>

        {/* Classes List */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "1rem",
                marginBottom: "2.5rem",
              }}
            >
              <div>
                <div className="section-subtitle-pill">
                  <span>— Published Curriculum</span>
                </div>
                <h2 className="section-title">Classes & Eligibility</h2>
              </div>

              <div style={{ position: "relative", minWidth: "260px" }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search classes or eligibility..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: "2.5rem" }}
                />
                <span style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }}>
                  <Icon name="search" size={16} />
                </span>
              </div>
            </div>

            {loading ? (
              <p style={{ textAlign: "center", padding: "3rem 0" }}>Loading academic classes...</p>
            ) : error ? (
              <p style={{ textAlign: "center", padding: "3rem 0", color: "var(--color-danger)" }}>{error}</p>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1.5rem", backgroundColor: "var(--color-bg)", borderRadius: "var(--radius-lg)" }}>
                <p>No published classes match your search.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1.5rem" }}>
                {filtered.map((cls) => (
                  <article
                    key={cls._id}
                    style={{
                      backgroundColor: "var(--color-bg)",
                      borderRadius: "var(--radius-lg)",
                      padding: "1.75rem",
                      border: "1px solid var(--color-border)",
                      boxShadow: "var(--shadow-sm)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.75rem",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                      <h3 style={{ fontSize: "1.25rem", color: "var(--color-primary)" }}>{cls.name}</h3>
                      {cls.grades && (
                        <span
                          style={{
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            backgroundColor: "var(--color-accent-light)",
                            color: "var(--color-primary)",
                            padding: "0.2rem 0.6rem",
                            borderRadius: "var(--radius-full)",
                          }}
                        >
                          {cls.grades}
                        </span>
                      )}
                    </div>

                    <p style={{ fontSize: "0.925rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                      {cls.description}
                    </p>

                    {cls.eligibility && (
                      <div
                        style={{
                          backgroundColor: "#FFFFFF",
                          padding: "0.75rem 1rem",
                          borderRadius: "var(--radius-md)",
                          border: "1px solid var(--color-border)",
                          fontSize: "0.875rem",
                        }}
                      >
                        <strong style={{ color: "var(--color-primary)" }}>Eligibility:</strong>{" "}
                        <span style={{ color: "var(--color-text-muted)" }}>{cls.eligibility}</span>
                      </div>
                    )}

                    {cls.ageGroup && (
                      <div style={{ fontSize: "0.825rem", color: "var(--color-secondary)", fontWeight: 600 }}>
                        Age Group: {cls.ageGroup}
                      </div>
                    )}

                    {Array.isArray(cls.subjects) && cls.subjects.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.25rem" }}>
                        {cls.subjects.map((sub, i) => (
                          <span
                            key={i}
                            style={{
                              fontSize: "0.75rem",
                              backgroundColor: "#FFFFFF",
                              padding: "0.2rem 0.55rem",
                              borderRadius: "4px",
                              border: "1px solid var(--color-border)",
                            }}
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    )}

                    <div style={{ marginTop: "auto", paddingTop: "0.75rem" }}>
                      <Link href="/admissions" className="btn btn-outline-primary btn-sm">
                        <span>Admission Procedure</span>
                        <Icon name="arrow-right" size={14} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="container" style={{ margin: "1rem auto 4rem" }}>
          <div className="cta-banner-section">
            <div className="cta-banner-inner">
              <div className="cta-banner-left">
                <div className="cta-banner-icon">
                  <Icon name="book-open" size={32} />
                </div>
                <div>
                  <h2 className="cta-banner-title">Questions Regarding Class Placement?</h2>
                  <p className="cta-banner-sub">
                    Contact our campus office or review the physical admission guide.
                  </p>
                </div>
              </div>

              <div>
                <Link href="/contact" className="btn btn-accent btn-lg">
                  <span>Contact School</span>
                  <Icon name="arrow-right" size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
