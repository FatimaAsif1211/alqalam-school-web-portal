"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { facultyMembers } from "@/data/schoolData";

export default function FacultyPage() {
  const [selectedDept, setSelectedDept] = useState("All");

  const departments = [
    "All",
    "Administration & Leadership",
    "Science Department",
    "Mathematics",
    "English",
    "Primary Section",
    "Computer Studies",
    "Islamiyat & Quran"
  ];

  const filtered =
    selectedDept === "All"
      ? facultyMembers
      : facultyMembers.filter((f) => f.department === selectedDept);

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
              <span>— Our Academic Mentors</span>
            </div>
            <h1 style={{ fontSize: "2.4rem", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Dedicated Faculty & Experienced Educators
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Meet the passionate subject specialists committed to nurturing your child&apos;s
              academic excellence, moral integrity, and intellectual curiosity.
            </p>
          </div>
        </section>

        {/* Filter Bar & Faculty Grid */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            {/* Department Filter Pills */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.6rem",
                justifyContent: "center",
                marginBottom: "3rem"
              }}
            >
              {departments.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  style={{
                    padding: "0.55rem 1.25rem",
                    borderRadius: "var(--radius-full)",
                    border: "1.5px solid",
                    borderColor: selectedDept === dept ? "var(--color-primary)" : "var(--color-border)",
                    backgroundColor: selectedDept === dept ? "var(--color-primary)" : "var(--color-bg)",
                    color: selectedDept === dept ? "#FFFFFF" : "var(--color-primary)",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "var(--transition)"
                  }}
                >
                  {dept}
                </button>
              ))}
            </div>

            {/* Faculty Cards Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "2rem"
              }}
            >
              {filtered.map((teacher) => (
                <div
                  key={teacher.id}
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "var(--radius-lg)",
                    overflow: "hidden",
                    boxShadow: "var(--shadow-sm)",
                    border: "1px solid var(--color-border)",
                    display: "flex",
                    flexDirection: "column",
                    transition: "var(--transition)"
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "var(--shadow-md)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                  }}
                >
                  {/* Photo / Avatar Header */}
                  <div
                    style={{
                      height: "140px",
                      background: "linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative"
                    }}
                  >
                    <div
                      style={{
                        width: "84px",
                        height: "84px",
                        borderRadius: "50%",
                        backgroundColor: "#FFFFFF",
                        border: "3.5px solid var(--color-accent)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--color-primary)",
                        boxShadow: "var(--shadow-md)",
                        position: "absolute",
                        bottom: "-25px"
                      }}
                    >
                      <Icon name="user" size={44} />
                    </div>
                  </div>

                  {/* Body Info */}
                  <div style={{ padding: "2.25rem 1.5rem 1.5rem", textAlign: "center", display: "flex", flexDirection: "column", flex: 1 }}>
                    <h3 style={{ fontSize: "1.2rem", color: "var(--color-primary)", marginBottom: "0.25rem" }}>
                      {teacher.name}
                    </h3>
                    <span style={{ fontSize: "0.85rem", color: "var(--color-accent)", fontWeight: 700, marginBottom: "0.5rem" }}>
                      {teacher.designation}
                    </span>
                    <span style={{ fontSize: "0.8rem", color: "var(--color-secondary)", fontWeight: 600, marginBottom: "0.85rem" }}>
                      {teacher.department}
                    </span>

                    <div
                      style={{
                        backgroundColor: "var(--color-bg)",
                        padding: "0.6rem",
                        borderRadius: "var(--radius-sm)",
                        fontSize: "0.8rem",
                        color: "var(--color-text-muted)",
                        marginBottom: "1rem"
                      }}
                    >
                      <div>🎓 {teacher.qualification}</div>
                      <div>⏳ {teacher.experience}</div>
                    </div>

                    <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: "1rem" }}>
                      {teacher.bio}
                    </p>

                    <div style={{ marginTop: "auto", borderTop: "1px solid var(--color-border)", paddingTop: "0.85rem" }}>
                      <span style={{ fontSize: "0.8rem", color: "var(--color-text-light)" }}>
                        📧 {teacher.email}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Faculty Values Section */}
        <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }}>
          <div className="container">
            <div
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: "var(--radius-lg)",
                padding: "2.5rem",
                boxShadow: "var(--shadow-sm)",
                border: "1px solid var(--color-border)",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "2.5rem",
                alignItems: "center"
              }}
            >
              <div>
                <div className="section-subtitle-pill">
                  <span>— Quality Teaching Standards</span>
                </div>
                <h3 style={{ fontSize: "1.6rem", color: "var(--color-primary)", marginBottom: "1rem" }}>
                  Rigorous Teacher Training & Development
                </h3>
                <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "var(--color-text-muted)", marginBottom: "1rem" }}>
                  Every educator at Al-Qalam Grammar School undergoes systematic professional
                  development workshops, pedagogy reviews, and classroom evaluation sessions.
                </p>
                <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "var(--color-text-muted)" }}>
                  Our staff maintains close communication with parents through term progress cards,
                  phone updates, and regular Parent-Teacher Meetings to ensure that every student
                  receives constructive encouragement.
                </p>
              </div>

              <div>
                <img
                  src="/images/gallery-faculty.jpg"
                  alt="Al-Qalam Faculty Gathering"
                  style={{
                    borderRadius: "var(--radius-md)",
                    width: "100%",
                    height: "260px",
                    objectFit: "cover",
                    boxShadow: "var(--shadow-sm)"
                  }}
                />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
