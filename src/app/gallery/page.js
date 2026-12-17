"use client";

import React, { useState, useEffect, useMemo } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import SafeImage from "@/components/common/SafeImage";
import { apiService } from "@/services/apiService";

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [apiCategories, setApiCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiService
      .getPublicGallery({ limit: 50 })
      .then(({ items: list, categories }) => {
        if (!active) return;
        setItems(list);
        setApiCategories(categories);
      })
      .catch((err) => {
        if (active) setError(err.message || "Unable to load gallery.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const merged = new Set(apiCategories.filter(Boolean));
    return ["All", ...Array.from(merged)];
  }, [apiCategories]);

  const filtered =
    selectedCategory === "All"
      ? items
      : items.filter((item) => item.category?.toLowerCase() === selectedCategory.toLowerCase());

  const openLightbox = (index) => setLightboxIndex(index);
  const closeLightbox = () => setLightboxIndex(null);

  const nextPhoto = () => {
    if (lightboxIndex !== null && filtered.length > 0) {
      setLightboxIndex((lightboxIndex + 1) % filtered.length);
    }
  };

  const prevPhoto = () => {
    if (lightboxIndex !== null && filtered.length > 0) {
      setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length);
    }
  };

  return (
    <>
      <Header />
      <main>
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
              <span>— Visual Journey</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Campus Life & Events Photo Gallery
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Published photographs organized by category and associated school events.
            </p>
          </div>
        </section>

        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "0.6rem",
                justifyContent: "center",
                marginBottom: "2.5rem",
              }}
            >
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setLightboxIndex(null);
                  }}
                  style={{
                    padding: "0.55rem 1.35rem",
                    borderRadius: "var(--radius-full)",
                    border: "1.5px solid",
                    borderColor: selectedCategory === cat ? "var(--color-primary)" : "var(--color-border)",
                    backgroundColor: selectedCategory === cat ? "var(--color-primary)" : "var(--color-bg)",
                    color: selectedCategory === cat ? "#FFFFFF" : "var(--color-primary)",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    textTransform: "capitalize",
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
              <p style={{ textAlign: "center", padding: "3rem 0" }}>Loading gallery photographs...</p>
            ) : error ? (
              <p style={{ textAlign: "center", padding: "3rem 0", color: "var(--color-danger)" }}>{error}</p>
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "3rem 1.5rem", backgroundColor: "var(--color-bg)", borderRadius: "var(--radius-lg)" }}>
                <p>No published gallery photographs in this category.</p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                  gap: "1.5rem",
                }}
              >
                {filtered.map((item, idx) => (
                  <div
                    key={item._id || idx}
                    onClick={() => openLightbox(idx)}
                    style={{
                      backgroundColor: "#FFFFFF",
                      borderRadius: "var(--radius-lg)",
                      overflow: "hidden",
                      boxShadow: "var(--shadow-sm)",
                      border: "1px solid var(--color-border)",
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div style={{ position: "relative", height: "200px", overflow: "hidden", backgroundColor: "#0F172A" }}>
                      <SafeImage
                        src={item.imageUrl}
                        alt={item.title || item.category}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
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
                          textTransform: "capitalize",
                        }}
                      >
                        {item.category}
                      </span>
                    </div>

                    <div style={{ padding: "1.25rem" }}>
                      <h3 style={{ fontSize: "1.05rem", color: "var(--color-primary)", marginBottom: "0.35rem" }}>
                        {item.title || `${item.category} Photograph`}
                      </h3>
                      {item.event && (
                        <div style={{ fontSize: "0.8rem", color: "var(--color-secondary)", fontWeight: 600, marginBottom: "0.25rem" }}>
                          Event: {item.event}
                        </div>
                      )}
                      {item.caption && (
                        <p style={{ fontSize: "0.825rem", color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                          {item.caption}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {lightboxIndex !== null && filtered[lightboxIndex] && (
          <div className="lightbox-modal" onClick={closeLightbox}>
            <button type="button" onClick={closeLightbox} className="lightbox-close-btn" aria-label="Close Lightbox">
              <Icon name="x" size={24} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prevPhoto();
              }}
              className="hero-nav-arrow hero-arrow-prev"
              aria-label="Previous Image"
            >
              <Icon name="chevron-left" size={24} />
            </button>

            <div onClick={(e) => e.stopPropagation()} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <SafeImage
                src={filtered[lightboxIndex].imageUrl}
                alt={filtered[lightboxIndex].title || filtered[lightboxIndex].category}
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
                    marginBottom: "0.5rem",
                    textTransform: "capitalize",
                  }}
                >
                  {filtered[lightboxIndex].category}
                </span>
                <h4 style={{ color: "#FFFFFF", fontSize: "1.2rem", marginBottom: "0.35rem" }}>
                  {filtered[lightboxIndex].title || filtered[lightboxIndex].category}
                </h4>
                {filtered[lightboxIndex].event && (
                  <p style={{ color: "var(--color-accent)", fontSize: "0.85rem", marginBottom: "0.25rem" }}>
                    Event: {filtered[lightboxIndex].event}
                  </p>
                )}
                {filtered[lightboxIndex].caption && (
                  <p style={{ color: "rgba(255, 255, 255, 0.8)", fontSize: "0.9rem" }}>
                    {filtered[lightboxIndex].caption}
                  </p>
                )}
                <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", marginTop: "0.5rem", display: "inline-block" }}>
                  Photo {lightboxIndex + 1} of {filtered.length}
                </span>
              </div>
            </div>

            <button
              type="button"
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
