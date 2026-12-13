"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { academicPrograms } from "@/data/schoolData";

export default function AcademicsPage() {
  const [activeTab, setActiveTab] = useState(academicPrograms[0].id);

  const activeProgram = academicPrograms.find((p) => p.id === activeTab) || academicPrograms[0];

  const coCurricular = [
    { title: "Science & Robotics Exhibition", desc: "Annual hands-on project displays fostering inventive thinking and scientific logic." },
    { title: "English & Urdu Speech Contests", desc: "Debating, declamation, and public speaking competitions that cultivate self-assurance." },
    { title: "Qirat & Naat Competitions", desc: "Tajweed-based Quran recitation contests honoring sacred traditions and vocal discipline." },
    { title: "Annual Sports Gala", desc: "Track athletics, cricket, football, and badminton promoting fitness and teamwork." },
    { title: "Art & Calligraphy Workshops", desc: "Creative sketching, painting, and Urdu Nastaliq handwriting appreciation." },
    { title: "Quiz & General Knowledge Bowls", desc: "Inter-house intellectual tournaments testing science, history, and Pakistan studies." }
  ];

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
            borderBottom: "3px solid var(--color-accent)"
          }}
        >
          <div className="container">
            <div className="section-subtitle-pill" style={{ color: "var(--color-accent)" }}>
              <span>— Academic Excellence</span>
            </div>
            <h1 style={{ fontSize: "2.4rem", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Comprehensive Academic Programs & Curriculum
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Empowering students with strong conceptual foundations, critical thinking,
              and exemplary board examination achievements.
            </p>
          </div>
        </section>

        {/* 1. Academic Structure & Programs (Interactive Tabs) */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Structured Progression</span>
              </div>
              <h2 className="section-title">Academic Wings & Sections</h2>
              <p style={{ maxWidth: "600px", margin: "0.5rem auto 0" }}>
                Explore curriculum highlights, subjects, and age requirements for each educational stage.
              </p>
            </div>

            {/* Program Selection Tabs */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: "0.75rem",
                marginBottom: "2.5rem"
              }}
            >
              {academicPrograms.map((prog) => (
                <button
                  key={prog.id}
                  onClick={() => setActiveTab(prog.id)}
                  style={{
                    padding: "0.75rem 1.5rem",
                    borderRadius: "var(--radius-full)",
                    border: "1.5px solid",
                    borderColor: activeTab === prog.id ? "var(--color-primary)" : "var(--color-border)",
                    backgroundColor: activeTab === prog.id ? "var(--color-primary)" : "#FFFFFF",
                    color: activeTab === prog.id ? "#FFFFFF" : "var(--color-primary)",
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    cursor: "pointer",
                    transition: "var(--transition)"
                  }}
                >
                  {prog.name}
                </button>
              ))}
            </div>

            {/* Active Tab Content Card */}
            <div
              style={{
                backgroundColor: "var(--color-bg)",
                borderRadius: "var(--radius-lg)",
                padding: "2.5rem",
                border: "1px solid var(--color-border)",
                boxShadow: "var(--shadow-sm)"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
                <div>
                  <h3 style={{ fontSize: "1.6rem", color: "var(--color-primary)", marginBottom: "0.25rem" }}>
                    {activeProgram.name}
                  </h3>
                  <p style={{ fontSize: "0.95rem", color: "var(--color-accent)", fontWeight: 700 }}>
                    {activeProgram.grades} • (Target Age: {activeProgram.ageGroup})
                  </p>
                </div>
                <Link href="/admissions" className="btn btn-accent btn-sm">
                  <span>Apply for this Wing</span>
                  <Icon name="arrow-right" size={14} />
                </Link>
              </div>

              <p style={{ fontSize: "1rem", lineHeight: 1.7, color: "var(--color-text-muted)", marginBottom: "2rem" }}>
                {activeProgram.description}
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
                {/* Subjects Column */}
                <div style={{ backgroundColor: "#FFFFFF", padding: "1.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}>
                  <h4 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Icon name="book" size={18} color="var(--color-secondary)" />
                    Key Subjects & Syllabus
                  </h4>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {activeProgram.subjects.map((sub, i) => (
                      <li key={i} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem", color: "var(--color-text)" }}>
                        <Icon name="check-circle" size={15} color="var(--color-secondary)" />
                        <span>{sub}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Pedagogical Features Column */}
                <div style={{ backgroundColor: "#FFFFFF", padding: "1.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }}>
                  <h4 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Icon name="award" size={18} color="var(--color-accent)" />
                    Distinctive Features
                  </h4>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {activeProgram.features.map((feat, i) => (
                      <li key={i} style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem", color: "var(--color-text)" }}>
                        <Icon name="check" size={15} color="var(--color-accent)" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Teaching Methodology & Assessment */}
        <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }}>
          <div className="container">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5rem" }}>
              <div
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "var(--radius-lg)",
                  padding: "2rem",
                  boxShadow: "var(--shadow-sm)",
                  border: "1px solid var(--color-border)"
                }}
              >
                <div className="section-subtitle-pill">
                  <span>— Pedagogical Approach</span>
                </div>
                <h3 style={{ fontSize: "1.4rem", color: "var(--color-primary)", marginBottom: "1rem" }}>
                  Interactive & Conceptual Learning
                </h3>
                <p style={{ fontSize: "0.925rem", lineHeight: 1.7, color: "var(--color-text-muted)", marginBottom: "1rem" }}>
                  Our teaching methodology shifts focus away from mindless rote memorization.
                  Instructors utilize visual demonstrations, daily board exercises, laboratory
                  practicals, and interactive group discussions.
                </p>
                <p style={{ fontSize: "0.925rem", lineHeight: 1.7, color: "var(--color-text-muted)" }}>
                  Spoken English fluency, Urdu articulation, mental mathematics drills, and moral
                  discussions are integrated naturally into daily classroom schedules.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "var(--radius-lg)",
                  padding: "2rem",
                  boxShadow: "var(--shadow-sm)",
                  border: "1px solid var(--color-border)"
                }}
              >
                <div className="section-subtitle-pill">
                  <span>— Evaluation Policy</span>
                </div>
                <h3 style={{ fontSize: "1.4rem", color: "var(--color-primary)", marginBottom: "1rem" }}>
                  Rigorous Continuous Assessment
                </h3>
                <p style={{ fontSize: "0.925rem", lineHeight: 1.7, color: "var(--color-text-muted)", marginBottom: "1rem" }}>
                  Student progress is tracked through a structured evaluation system:
                </p>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.9rem" }}>
                  <li style={{ display: "flex", gap: "0.6rem" }}>
                    <span style={{ color: "var(--color-accent)", fontWeight: 700 }}>•</span>
                    <span><strong>Weekly Review Tests:</strong> Gauge immediate retention and resolve doubts promptly.</span>
                  </li>
                  <li style={{ display: "flex", gap: "0.6rem" }}>
                    <span style={{ color: "var(--color-accent)", fontWeight: 700 }}>•</span>
                    <span><strong>Terminal Examinations:</strong> Comprehensive Midterm and Final examinations.</span>
                  </li>
                  <li style={{ display: "flex", gap: "0.6rem" }}>
                    <span style={{ color: "var(--color-accent)", fontWeight: 700 }}>•</span>
                    <span><strong>Matric Board Pre-Examinations:</strong> Multi-phase model papers aligned with BISE Sahiwal pattern.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Co-Curricular Activities */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Holistic Development</span>
              </div>
              <h2 className="section-title">Co-Curricular & Sports Pursuits</h2>
              <p style={{ maxWidth: "600px", margin: "0.5rem auto 0" }}>
                Cultivating leadership, athletic stamina, and creative expression through diverse activities.
              </p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "1.5rem" }}>
              {coCurricular.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: "var(--color-bg)",
                    borderRadius: "var(--radius-md)",
                    padding: "1.5rem",
                    border: "1px solid var(--color-border)"
                  }}
                >
                  <h4 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.4rem" }}>
                    {item.title}
                  </h4>
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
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
                  <h2 className="cta-banner-title">
                    Questions Regarding Class Placement or Syllabus?
                  </h2>
                  <p className="cta-banner-sub">
                    Speak with our academic counselors or visit the school office during working hours.
                  </p>
                </div>
              </div>

              <div>
                <Link href="/contact" className="btn btn-accent btn-lg">
                  <span>Speak with Us</span>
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
