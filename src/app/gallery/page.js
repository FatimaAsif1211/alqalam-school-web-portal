"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { galleryItems } from "@/data/schoolData";

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const categories = ["All", "Campus", "Faculty", "Events", "Students", "Activities"];

  // Expand gallery with multiple categorized images using genuine photos
  const fullGallery = [
    ...galleryItems,
    {
      id: "gal-7",
      title: "Main Campus Entrance & Signboard",
      category: "Campus",
      image: "/images/hero-campus.jpg",
      caption: "Blue entrance facade and administrative blocks at Muhammadi Town campus."
    },
    {
      id: "gal-8",
      title: "Classroom Block Elevation",
      category: "Campus",
      image: "/images/about-campus.jpg",
      caption: "Well-ventilated academic building providing comfortable student learning spaces."
    },
    {
      id: "gal-9",
      title: "Morning Assembly in Central Courtyard",
      category: "Activities",
      image: "/images/event-assembly.jpg",
      caption: "Daily student discipline assembly fostering patriotism and moral virtues."
    },
    {
      id: "gal-10",
      title: "Shield Presentation & Academic Awards",
      category: "Events",
      image: "/images/gallery-ceremony.jpg",
      caption: "Honoring top-ranking board exam position holders and teachers."
    },
    {
      id: "gal-11",
      title: "Faculty & Staff Group Photograph",
      category: "Faculty",
      image: "/images/gallery-faculty.jpg",
      caption: "Our experienced, committed faculty members serving Arifwala."
    },
    {
      id: "gal-12",
      title: "Senior Student Representatives",
      category: "Students",
      image: "/images/gallery-students.jpg",
      caption: "Senior student body council exemplifying uniform neatness and discipline."
    }
  ];

  const filtered =
    selectedCategory === "All"
      ? fullGallery
      : fullGallery.filter((item) => item.category === selectedCategory);

  const openLightbox = (index) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const nextPhoto = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex + 1) % filtered.length);
    }
  };

  const prevPhoto = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length);
    }
  };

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
              <span>— Visual Journey</span>
            </div>
            <h1 style={{ fontSize: "2.4rem", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Campus Life & Events Photo Gallery
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              A photographic window into daily life, celebrations, ceremonies, and academic
              milestones at Al-Qalam Grammar School Arifwala.
            </p>
          </div>
        </section>

        {/* Gallery Content */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            {/* Category Filter Pills */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.6rem",
                justifyContent: "center",
                marginBottom: "3rem"
              }}
            >
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: "0.55rem 1.4rem",
                    borderRadius: "var(--radius-full)",
                    border: "1.5px solid",
                    borderColor: selectedCategory === cat ? "var(--color-primary)" : "var(--color-border)",
                    backgroundColor: selectedCategory === cat ? "var(--color-primary)" : "var(--color-bg)",
                    color: selectedCategory === cat ? "#FFFFFF" : "var(--color-primary)",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "var(--transition)"
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Photo Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "1.5rem"
              }}
            >
              {filtered.map((item, idx) => (
                <div
                  key={item.id + "-" + idx}
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "var(--radius-lg)",
                    overflow: "hidden",
                    boxShadow: "var(--shadow-sm)",
                    border: "1px solid var(--color-border)",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    transition: "var(--transition)"
                  }}
                  onClick={() => openLightbox(idx)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "var(--shadow-md)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                  }}
                >
                  <div style={{ position: "relative", height: "200px", overflow: "hidden", backgroundColor: "#000" }}>
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s ease" }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                    />
                    <span
                      style={{
                        position: "absolute",
                        top: "0.75rem",
                        left: "0.75rem",
                        backgroundColor: "rgba(18, 50, 74, 0.85)",
                        color: "#FFFFFF",
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        padding: "0.25rem 0.6rem",
                        borderRadius: "4px",
                        backdropFilter: "blur(4px)"
                      }}
                    >
                      {item.category}
                    </span>
                  </div>

                  <div style={{ padding: "1.25rem" }}>
                    <h3 style={{ fontSize: "1.05rem", color: "var(--color-primary)", marginBottom: "0.35rem" }}>
                      {item.title}
                    </h3>
                    <p style={{ fontSize: "0.825rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                      {item.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Lightbox Modal */}
        {lightboxIndex !== null && filtered[lightboxIndex] && (
          <div className="lightbox-modal" onClick={closeLightbox}>
            <button
              onClick={closeLightbox}
              className="lightbox-close-btn"
              aria-label="Close Lightbox"
            >
              <Icon name="x" size={24} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                prevPhoto();
              }}
              className="hero-nav-arrow hero-arrow-prev"
              aria-label="Previous Image"
            >
              <Icon name="chevron-left" size={24} />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
            >
              <img
                src={filtered[lightboxIndex].image}
                alt={filtered[lightboxIndex].title}
                className="lightbox-img"
              />
              <div className="lightbox-caption">
                <span
                  style={{
                    backgroundColor: "var(--color-accent)",
                    color: "var(--color-primary)",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    padding: "0.2rem 0.6rem",
                    borderRadius: "var(--radius-sm)",
                    display: "inline-block",
                    marginBottom: "0.5rem"
                  }}
                >
                  {filtered[lightboxIndex].category}
                </span>
                <h4 style={{ color: "#FFFFFF", fontSize: "1.2rem", marginBottom: "0.35rem" }}>
                  {filtered[lightboxIndex].title}
                </h4>
                <p style={{ color: "rgba(255, 255, 255, 0.8)", fontSize: "0.9rem" }}>
                  {filtered[lightboxIndex].caption}
                </p>
                <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", marginTop: "0.5rem", display: "inline-block" }}>
                  Photo {lightboxIndex + 1} of {filtered.length}
                </span>
              </div>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                nextPhoto();
              }}
              className="hero-nav-arrow hero-arrow-next"
              aria-label="Next Image"
            >
              <Icon name="chevron-right" size={24} />
            </button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
