"use client";

import React from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { schoolProfile } from "@/data/schoolData";

export default function AboutPage() {
  const coreValues = [
    { title: "Academic Rigour", desc: "Setting high standards for conceptual understanding, analytical thinking, and board exam merit." },
    { title: "Moral Character", desc: "Instilling honesty, humility, respect, and Islamic ethical values in everyday behavior." },
    { title: "Disciplined Leadership", desc: "Developing self-confidence, teamwork, punctuality, and civic responsibility." },
    { title: "Individual Mentorship", desc: "Recognizing each student's unique potential with personalized teacher care and guidance." }
  ];

  const facilities = [
    { title: "Airy Classrooms", desc: "Spacious, well-lit, and well-ventilated rooms with ergonomic student furniture." },
    { title: "Science & Computer Labs", desc: "Hands-on physics, chemistry, biology, and computer learning equipment." },
    { title: "Montessori Activity Hall", desc: "Purpose-built sensory learning environment for early childhood development." },
    { title: "Central Assembly Courtyard", desc: "Expansive courtyard for daily morning assemblies, speeches, and gatherings." },
    { title: "Library & Reading Corner", desc: "Enriching collection of reference books, encyclopedias, and moral storybooks." },
    { title: "Safe & Monitored Campus", desc: "Secure boundary walls, surveillance cameras, and vigilant security personnel." }
  ];

  return (
    <>
      <Header />
      <main>
        {/* Page Banner */}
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
              <span>— About Al-Qalam Grammar School</span>
            </div>
            <h1 style={{ fontSize: "2.4rem", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              A Beacon of Learning & Character in Arifwala
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Nurturing young minds through balanced modern academics, Islamic moral values,
              and dedicated mentorship since 2010.
            </p>
          </div>
        </section>

        {/* 1. School Introduction & History */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div className="about-grid" style={{ gridTemplateColumns: "1.2fr 1fr", alignItems: "center" }}>
              <div>
                <div className="section-subtitle-pill">
                  <span>— Institutional Background</span>
                </div>
                <h2 className="section-title" style={{ marginBottom: "1.25rem" }}>
                  Committed to Educational Excellence
                </h2>
                <p className="about-text" style={{ marginBottom: "1rem" }}>
                  Al-Qalam Grammar School, situated in Muhammadi Town, Arifwala, was established
                  with the fundamental objective of providing quality, accessible education
                  comparable to high-tier metropolitan institutions to the families of Arifwala and
                  surrounding regions.
                </p>
                <p className="about-text" style={{ marginBottom: "1rem" }}>
                  Affiliated with the Board of Intermediate and Secondary Education (BISE) Sahiwal,
                  the school has earned an enviable reputation for academic consistency, high student
                  discipline, and strong moral grounding. We believe education extends far beyond
                  rote memorization: it is the comprehensive cultivation of intellect, character, and vision.
                </p>
                <div style={{ display: "flex", gap: "2rem", marginTop: "1.5rem" }}>
                  <div>
                    <span style={{ fontSize: "2rem", fontWeight: 800, color: "var(--color-primary)" }}>15+</span>
                    <p style={{ fontSize: "0.85rem", fontWeight: 600 }}>Years of Service</p>
                  </div>
                  <div>
                    <span style={{ fontSize: "2rem", fontWeight: 800, color: "var(--color-primary)" }}>100%</span>
                    <p style={{ fontSize: "0.85rem", fontWeight: 600 }}>Matric Board Results</p>
                  </div>
                  <div>
                    <span style={{ fontSize: "2rem", fontWeight: 800, color: "var(--color-primary)" }}>800+</span>
                    <p style={{ fontSize: "0.85rem", fontWeight: 600 }}>Active Students</p>
                  </div>
                </div>
              </div>

              <div className="about-photo-wrapper">
                <div className="about-photo-accent" />
                <img
                  src="/images/about-campus.jpg"
                  alt="Al-Qalam Campus Building Front"
                  className="about-photo"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Vision, Mission & Educational Philosophy */}
        <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }}>
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Purpose & Guiding Principles</span>
              </div>
              <h2 className="section-title">Vision, Mission & Philosophy</h2>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
              <div
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "var(--radius-lg)",
                  padding: "2.25rem",
                  boxShadow: "var(--shadow-sm)",
                  border: "1px solid var(--color-border)"
                }}
              >
                <div className="vision-icon-circle" style={{ marginBottom: "1rem" }}>
                  <Icon name="eye" size={24} />
                </div>
                <h3 style={{ fontSize: "1.3rem", marginBottom: "0.75rem", color: "var(--color-primary)" }}>
                  Our Vision
                </h3>
                <p style={{ fontSize: "0.95rem", lineHeight: 1.6, color: "var(--color-text-muted)" }}>
                  To be recognized as a premier educational institution in Sahiwal Division that produces
                  intellectually enlightened, ethically grounded, and socially responsible citizens capable
                  of contributing meaningfully to the prosperity of Pakistan and humanity.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "var(--radius-lg)",
                  padding: "2.25rem",
                  boxShadow: "var(--shadow-sm)",
                  border: "1px solid var(--color-border)"
                }}
              >
                <div className="vision-icon-circle" style={{ marginBottom: "1rem" }}>
                  <Icon name="shield-check" size={24} />
                </div>
                <h3 style={{ fontSize: "1.3rem", marginBottom: "0.75rem", color: "var(--color-primary)" }}>
                  Our Mission
                </h3>
                <p style={{ fontSize: "0.95rem", lineHeight: 1.6, color: "var(--color-text-muted)" }}>
                  To foster an inspiring and inclusive learning community where every student receives quality
                  academic instruction, personalized mentorship, Islamic moral teachings, and co-curricular
                  opportunities that unlock their highest potential.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "var(--radius-lg)",
                  padding: "2.25rem",
                  boxShadow: "var(--shadow-sm)",
                  border: "1px solid var(--color-border)"
                }}
              >
                <div className="vision-icon-circle" style={{ marginBottom: "1rem" }}>
                  <Icon name="book-open" size={24} />
                </div>
                <h3 style={{ fontSize: "1.3rem", marginBottom: "0.75rem", color: "var(--color-primary)" }}>
                  Educational Philosophy
                </h3>
                <p style={{ fontSize: "0.95rem", lineHeight: 1.6, color: "var(--color-text-muted)" }}>
                  We believe in conceptual clarity over rote learning. By combining contemporary scientific
                  curricula with timeless moral virtues, we teach our students how to think critically, speak
                  confidently, and act with compassion.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Core Values */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Pillars of Excellence</span>
              </div>
              <h2 className="section-title">Our Core Values</h2>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem" }}>
              {coreValues.map((v, i) => (
                <div
                  key={i}
                  style={{
                    padding: "1.75rem",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: "var(--color-bg)",
                    border: "1px solid var(--color-border)"
                  }}
                >
                  <span style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--color-accent)" }}>
                    0{i + 1}
                  </span>
                  <h4 style={{ fontSize: "1.1rem", margin: "0.5rem 0", color: "var(--color-primary)" }}>
                    {v.title}
                  </h4>
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                    {v.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Leadership & Principal's Message */}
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
                gridTemplateColumns: "1fr 2fr",
                gap: "2.5rem",
                alignItems: "center"
              }}
            >
              <div style={{ textAlign: "center" }}>
                <img
                  src="/images/gallery-faculty.jpg"
                  alt="Al-Qalam Grammar School Leadership"
                  style={{ borderRadius: "var(--radius-md)", width: "100%", height: "220px", objectFit: "cover" }}
                />
                <h3 style={{ fontSize: "1.15rem", marginTop: "1rem", color: "var(--color-primary)" }}>
                  Muhammad Asif
                </h3>
                <span style={{ fontSize: "0.85rem", color: "var(--color-accent)", fontWeight: 700 }}>
                  Principal & Academic Director
                </span>
              </div>

              <div>
                <div className="section-subtitle-pill">
                  <span>— Leadership Message</span>
                </div>
                <h3 style={{ fontSize: "1.6rem", color: "var(--color-primary)", marginBottom: "1rem" }}>
                  Empowering Every Child with Knowledge & Character
                </h3>
                <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "var(--color-text-muted)", marginBottom: "1rem" }}>
                  &ldquo;Welcome to Al-Qalam Grammar School, Arifwala. As educators, our primary duty is to
                  create a safe, intellectually stimulating, and morally uplifting environment where young minds
                  can blossom into thoughtful, productive members of society.
                </p>
                <p style={{ fontSize: "0.95rem", lineHeight: 1.7, color: "var(--color-text-muted)" }}>
                  We work closely with parents as partners in this sacred journey. We invite you to visit our
                  campus, meet our dedicated teachers, and experience the warmth and academic vitality of Al-Qalam.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Campus Facilities */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Modern Infrastructure</span>
              </div>
              <h2 className="section-title">Campus Facilities & Environment</h2>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
              {facilities.map((f, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: "var(--color-bg)",
                    borderRadius: "var(--radius-md)",
                    padding: "1.5rem",
                    border: "1px solid var(--color-border)",
                    display: "flex",
                    gap: "1rem"
                  }}
                >
                  <div style={{ color: "var(--color-secondary)" }}>
                    <Icon name="check-circle" size={20} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: "1.05rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                      {f.title}
                    </h4>
                    <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                      {f.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA to Admissions */}
        <section className="container" style={{ margin: "2rem auto 4rem" }}>
          <div className="cta-banner-section">
            <div className="cta-banner-inner">
              <div className="cta-banner-left">
                <div className="cta-banner-icon">
                  <Icon name="graduation" size={32} />
                </div>
                <div>
                  <h2 className="cta-banner-title">
                    Ready to Enroll Your Child at Al-Qalam?
                  </h2>
                  <p className="cta-banner-sub">
                    Explore our admission procedure, fee details, and submit an online enquiry today.
                  </p>
                </div>
              </div>

              <div>
                <Link href="/admissions" className="btn btn-accent btn-lg">
                  <span>Admissions Details</span>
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
