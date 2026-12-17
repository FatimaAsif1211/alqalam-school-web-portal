"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import SafeImage from "@/components/common/SafeImage";
import { apiService } from "@/services/apiService";

export default function SchoolProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiService
      .getPublicProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load school profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const mapHref =
    profile?.mapUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(
      profile?.address || profile?.campus || "Al-Qalam Grammar School Arifwala"
    )}`;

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
              <span>— Official Institution Profile</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              {profile?.name || "Al-Qalam Grammar School"}
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              {profile?.campus || "Muhammadi Town, Arifwala Campus"}
            </p>
          </div>
        </section>

        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            {loading ? (
              <p style={{ textAlign: "center", padding: "3rem 0" }}>Loading school profile...</p>
            ) : error ? (
              <div style={{ textAlign: "center", padding: "3rem 0", color: "var(--color-danger)" }}>
                {error}
              </div>
            ) : !profile ? (
              <p style={{ textAlign: "center", padding: "3rem 0" }}>School profile information is not available yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
                {/* Introduction & Photo */}
                <div className="responsive-two-col">
                  <div>
                    <div className="section-subtitle-pill">
                      <span>— School Introduction</span>
                    </div>
                    <h2 className="section-title" style={{ marginBottom: "1rem" }}>
                      {profile.name}
                    </h2>
                    <p style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--color-secondary)", marginBottom: "0.75rem" }}>
                      {profile.campus}
                    </p>
                    <p style={{ fontSize: "1rem", lineHeight: 1.75, color: "var(--color-text-muted)", marginBottom: "1rem" }}>
                      {profile.introduction || "Official school introduction managed by school administration."}
                    </p>
                    {profile.affiliation && (
                      <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                        <strong>Affiliation:</strong> {profile.affiliation}
                      </p>
                    )}
                  </div>

                  <div className="about-photo-wrapper">
                    <div className="about-photo-accent" />
                    <SafeImage
                      src={profile.logo || "/images/hero-campus.jpg"}
                      fallbackSrc="/images/hero-campus.jpg"
                      alt={`${profile.name} ${profile.campus}`}
                      className="about-photo"
                      style={{ objectPosition: "center 32%" }}
                    />
                  </div>
                </div>

                {/* Mission & Vision */}
                <div className="responsive-two-col">
                  <div
                    style={{
                      backgroundColor: "var(--color-bg)",
                      borderRadius: "var(--radius-lg)",
                      padding: "2rem",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    <div className="vision-icon-circle" style={{ marginBottom: "1rem" }}>
                      <Icon name="shield-check" size={24} />
                    </div>
                    <h3 style={{ fontSize: "1.3rem", marginBottom: "0.75rem", color: "var(--color-primary)" }}>
                      Our Mission
                    </h3>
                    <p style={{ fontSize: "0.95rem", lineHeight: 1.65, color: "var(--color-text-muted)" }}>
                      {profile.mission || "To provide quality education with strong moral values."}
                    </p>
                  </div>

                  <div
                    style={{
                      backgroundColor: "var(--color-bg)",
                      borderRadius: "var(--radius-lg)",
                      padding: "2rem",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    <div className="vision-icon-circle" style={{ marginBottom: "1rem" }}>
                      <Icon name="eye" size={24} />
                    </div>
                    <h3 style={{ fontSize: "1.3rem", marginBottom: "0.75rem", color: "var(--color-primary)" }}>
                      Our Vision
                    </h3>
                    <p style={{ fontSize: "0.95rem", lineHeight: 1.65, color: "var(--color-text-muted)" }}>
                      {profile.vision || "To produce confident, responsible, and ethical future leaders."}
                    </p>
                  </div>
                </div>

                {/* Leadership Message */}
                {profile.leadershipMessage && (
                  <div
                    style={{
                      backgroundColor: "#FFFFFF",
                      borderRadius: "var(--radius-lg)",
                      padding: "2rem",
                      border: "1px solid var(--color-border)",
                      borderLeft: "5px solid var(--color-accent)",
                      boxShadow: "var(--shadow-sm)",
                    }}
                  >
                    <div className="section-subtitle-pill">
                      <span>— Message from School Leadership</span>
                    </div>
                    <p style={{ fontSize: "1rem", lineHeight: 1.75, color: "var(--color-text)", whiteSpace: "pre-line" }}>
                      {profile.leadershipMessage}
                    </p>
                  </div>
                )}

                {/* Quick Contact & Timings */}
                <div
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "#FFFFFF",
                    borderRadius: "var(--radius-lg)",
                    padding: "2rem",
                  }}
                >
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem" }}>
                    <div>
                      <div style={{ color: "var(--color-accent)", fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.35rem" }}>
                        ADDRESS
                      </div>
                      <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "0.92rem" }}>
                        {profile.address || profile.campus}
                      </p>
                    </div>
                    <div>
                      <div style={{ color: "var(--color-accent)", fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.35rem" }}>
                        TIMINGS
                      </div>
                      <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "0.92rem" }}>
                        {profile.timings || profile.officeTimings || "Monday - Saturday"}
                      </p>
                    </div>
                    <div>
                      <div style={{ color: "var(--color-accent)", fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.35rem" }}>
                        PHONE & EMAIL
                      </div>
                      <p style={{ color: "rgba(255,255,255,0.9)", fontSize: "0.92rem" }}>
                        {profile.phone || "N/A"}
                        <br />
                        {profile.email || profile.contact || "N/A"}
                      </p>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                      <a href={mapHref} target="_blank" rel="noreferrer" className="btn btn-accent btn-sm">
                        <Icon name="map-pin" size={14} />
                        <span>View Map</span>
                      </a>
                      <Link href="/contact" className="btn btn-outline-white btn-sm">
                        <span>Contact Us</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer school={profile} />
    </>
  );
}
