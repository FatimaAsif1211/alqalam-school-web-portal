import React from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";
import SafeImage from "@/components/common/SafeImage";

export default function AboutSection({ school = null }) {
  const name = school?.name || "Al-Qalam Grammar School";
  const campus = school?.campus || "Muhammadi Town, Arifwala Campus";
  const introduction =
    school?.introduction ||
    "Al-Qalam Grammar School is committed to providing quality education in a supportive and inspiring environment. We focus on academic achievement, moral values and holistic development of every child entrusted to our care.";
  const vision =
    school?.vision ||
    "To build a knowledgeable, confident and responsible community equipped with faith, intellect, and global competencies.";
  const mission =
    school?.mission ||
    "To provide quality education, nurture future leaders, cultivate moral integrity, and inspire students to achieve their highest academic potential.";

  return (
    <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
      <div className="container">
        <div className="about-grid">
          {/* Left: Academic Study Environment Photograph */}
          <div className="about-photo-wrapper">
            <div className="about-photo-accent" />
            <SafeImage
              src="/images/about-campus.jpg"
              alt={`Students studying in the modern library and study hall at ${name}`}
              className="about-photo"
            />
          </div>

          {/* Center: Introduction & Narrative */}
          <div className="about-content">
            <div>
              <div className="section-subtitle-pill">
                <span>— {campus}</span>
              </div>
              <h2 className="section-title" style={{ marginBottom: "1rem" }}>
                {name}
              </h2>
              <p className="about-text">{introduction}</p>
            </div>

            {school?.leadershipMessage && (
              <p className="about-text" style={{ fontSize: "0.9rem", fontStyle: "italic" }}>
                &ldquo;{school.leadershipMessage}&rdquo;
              </p>
            )}

            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link href="/school-profile" className="btn btn-accent">
                <span>School Profile</span>
                <Icon name="arrow-right" size={16} />
              </Link>
              <Link href="/about" className="btn btn-outline-primary">
                <span>About Us</span>
              </Link>
            </div>
          </div>

          {/* Right: Vision & Mission Feature Cards */}
          <div className="about-cards-col">
            <div className="vision-mission-card">
              <div className="vision-icon-circle">
                <Icon name="eye" size={22} />
              </div>
              <div>
                <h3 className="vision-card-title">Our Vision</h3>
                <p className="vision-card-desc">{vision}</p>
              </div>
            </div>

            <div className="vision-mission-card">
              <div className="vision-icon-circle">
                <Icon name="shield-check" size={22} />
              </div>
              <div>
                <h3 className="vision-card-title">Our Mission</h3>
                <p className="vision-card-desc">{mission}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
