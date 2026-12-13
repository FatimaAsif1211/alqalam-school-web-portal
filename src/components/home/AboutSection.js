import React from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";

export default function AboutSection() {
  return (
    <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
      <div className="container">
        <div className="about-grid">
          {/* Left: School Building Photograph */}
          <div className="about-photo-wrapper">
            <div className="about-photo-accent" />
            <img
              src="/images/about-campus.jpg"
              alt="Al-Qalam Grammar School Arifwala Campus Front Elevation"
              className="about-photo"
            />
          </div>

          {/* Center: Introduction & Narrative */}
          <div className="about-content">
            <div>
              <div className="section-subtitle-pill">
                <span>— About Our School</span>
              </div>
              <h2 className="section-title" style={{ marginBottom: "1rem" }}>
                A Legacy of Excellence
              </h2>
              <p className="about-text">
                Al-Qalam Grammar School is committed to providing quality education in a
                supportive and inspiring environment. We focus on academic achievement,
                moral values and holistic development of every child entrusted to our care.
              </p>
            </div>

            <p className="about-text" style={{ fontSize: "0.9rem" }}>
              Situated in Muhammadi Town, Arifwala, our campus integrates a balanced curriculum,
              experienced subject teachers, state-of-the-art facilities, and strong character
              building to equip students for Board examinations and lifelong success.
            </p>

            <div>
              <Link href="/about" className="btn btn-accent">
                <span>Know More</span>
                <Icon name="arrow-right" size={16} />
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
                <p className="vision-card-desc">
                  To build a knowledgeable, confident and responsible community equipped with
                  faith, intellect, and global competencies.
                </p>
              </div>
            </div>

            <div className="vision-mission-card">
              <div className="vision-icon-circle">
                <Icon name="shield-check" size={22} />
              </div>
              <div>
                <h3 className="vision-card-title">Our Mission</h3>
                <p className="vision-card-desc">
                  To provide quality education, nurture future leaders, cultivate moral
                  integrity, and inspire students to achieve their highest academic potential.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
