"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";
import { galleryItems } from "@/data/schoolData";

export default function GalleryPreview() {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const previewPhotos = galleryItems.slice(0, 5);

  const openLightbox = (index) => {
    setLightboxIndex(index);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
  };

  const nextPhoto = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex + 1) % previewPhotos.length);
    }
  };

  const prevPhoto = () => {
    if (lightboxIndex !== null) {
      setLightboxIndex((lightboxIndex - 1 + previewPhotos.length) % previewPhotos.length);
    }
  };

  return (
    <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
      <div className="container">
        <div className="section-header">
          <div className="section-subtitle-pill" style={{ margin: 0 }}>
            <span>— Our Gallery —</span>
          </div>
          <Link href="/gallery" className="section-link-more">
            <span>Browse All</span>
            <Icon name="arrow-right" size={14} />
          </Link>
        </div>

        <div className="gallery-grid">
          {previewPhotos.map((item, idx) => (
            <div
              key={item.id}
              className="gallery-card"
              onClick={() => openLightbox(idx)}
              title={item.title}
            >
              <img
                src={item.image}
                alt={item.title}
                className="gallery-img"
              />
              <span className="gallery-overlay-badge">{item.category}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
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
              src={previewPhotos[lightboxIndex].image}
              alt={previewPhotos[lightboxIndex].title}
              className="lightbox-img"
            />
            <div className="lightbox-caption">
              <h4 style={{ color: "var(--color-accent)", fontSize: "1.1rem", marginBottom: "0.25rem" }}>
                {previewPhotos[lightboxIndex].title}
              </h4>
              <p style={{ color: "rgba(255, 255, 255, 0.8)", fontSize: "0.9rem" }}>
                {previewPhotos[lightboxIndex].caption}
              </p>
              <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)", marginTop: "0.5rem", display: "inline-block" }}>
                Image {lightboxIndex + 1} of {previewPhotos.length}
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
    </section>
  );
}
