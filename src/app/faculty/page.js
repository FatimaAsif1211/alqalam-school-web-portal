"use client";

import React, { useState, useEffect, useMemo } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import SafeImage from "@/components/common/SafeImage";
import { apiService } from "@/services/apiService";

export default function FacultyPage() {
  const [facultyList, setFacultyList] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiService
      .getPublicFaculty({ limit: 50 })
      .then((data) => {
        if (active) setFacultyList(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load faculty directory.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const subjects = useMemo(() => {
    const set = new Set(
      facultyList.map((f) => f.subject).filter(Boolean)
    );
    return ["All", ...Array.from(set)];
  }, [facultyList]);

  const filtered = facultyList.filter((f) => {
    const matchesSub = selectedSubject === "All" || f.subject === selectedSubject;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      f.name?.toLowerCase().includes(q) ||
      f.subject?.toLowerCase().includes(q) ||
      f.designation?.toLowerCase().includes(q) ||
      f.qualification?.toLowerCase().includes(q);
    return matchesSub && matchesSearch;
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
              <span>— Academic Mentors</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Faculty Directory
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Meet our qualified educators dedicated to academic excellence and student mentorship.
            </p>
          </div>
        </section>

        {/* Filter Bar & Faculty Grid */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "2.5rem",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                {subjects.map((sub) => (
                  <button
                    type="button"
                    key={sub}
                    onClick={() => setSelectedSubject(sub)}
                    style={{
                      padding: "0.5rem 1.15rem",
                      borderRadius: "var(--radius-full)",
                      border: "1.5px solid",
                      borderColor: selectedSubject === sub ? "var(--color-primary)" : "var(--color-border)",
                      backgroundColor: selectedSubject === sub ? "var(--color-primary)" : "var(--color-bg)",
                      color: selectedSubject === sub ? "#FFFFFF" : "var(--color-primary)",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {sub}
                  </button>
                ))}
              </div>

              <div style={{ position: "relative", minWidth: "240px" }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search faculty..."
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
              <p style={{ textAlign: "center", padding: "3rem 0" }}>Loading faculty directory...</p>
            ) : error ? (
              <p style={{ textAlign: "center", padding: "3rem 0", color: "var(--color-danger)" }}>{error}</p>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1.5rem", backgroundColor: "var(--color-bg)", borderRadius: "var(--radius-lg)" }}>
                <p>No faculty profiles match your filter.</p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                  gap: "2rem",
                }}
              >
                {filtered.map((teacher) => (
                  <article
                    key={teacher._id}
                    style={{
                      backgroundColor: "#FFFFFF",
                      borderRadius: "var(--radius-lg)",
                      overflow: "hidden",
                      boxShadow: "var(--shadow-sm)",
                      border: "1px solid var(--color-border)",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div
                      style={{
                        height: "140px",
                        background: "linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                      }}
                    >
                      <div
                        style={{
                          width: "88px",
                          height: "88px",
                          borderRadius: "50%",
                          backgroundColor: "#FFFFFF",
                          border: "3.5px solid var(--color-accent)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "var(--color-primary)",
                          boxShadow: "var(--shadow-md)",
                          position: "absolute",
                          bottom: "-28px",
                          overflow: "hidden",
                        }}
                      >
                        {teacher.photograph ? (
                          <SafeImage
                            src={teacher.photograph}
                            fallbackSrc="/images/gallery-faculty.jpg"
                            alt={teacher.name}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          <Icon name="user" size={42} />
                        )}
                      </div>
                    </div>

                    <div style={{ padding: "2.5rem 1.5rem 1.5rem", textAlign: "center", display: "flex", flexDirection: "column", flex: 1 }}>
                      <h3 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "0.25rem" }}>
                        {teacher.name}
                      </h3>
                      <span style={{ fontSize: "0.85rem", color: "var(--color-accent)", fontWeight: 700, marginBottom: "0.4rem" }}>
                        {teacher.designation}
                      </span>
                      <span style={{ fontSize: "0.825rem", color: "var(--color-secondary)", fontWeight: 600, marginBottom: "0.85rem" }}>
                        Subject / Area: {teacher.subject}
                      </span>

                      {(teacher.qualification || teacher.experience) && (
                        <div
                          style={{
                            backgroundColor: "var(--color-bg)",
                            padding: "0.6rem",
                            borderRadius: "var(--radius-sm)",
                            fontSize: "0.825rem",
                            color: "var(--color-text-muted)",
                            marginBottom: "1rem",
                          }}
                        >
                          {teacher.qualification && <div>🎓 {teacher.qualification}</div>}
                          {teacher.experience && <div>⏳ {teacher.experience}</div>}
                        </div>
                      )}

                      {teacher.biography && (
                        <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: "1rem" }}>
                          {teacher.biography}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
