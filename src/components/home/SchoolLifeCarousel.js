"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";
import { schoolLifeCards } from "@/data/schoolData";

export default function SchoolLifeCarousel() {
  const [startIndex, setStartIndex] = useState(0);
  const containerRef = useRef(null);

  const total = schoolLifeCards.length;

  const next = () => {
    setStartIndex((prev) => (prev + 1) % total);
  };

  const prev = () => {
    setStartIndex((prev) => (prev - 1 + total) % total);
  };

  return (
    <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-subtitle-pill">
              <span>— Experience Al-Qalam</span>
            </div>
            <h2 className="section-title">Vibrant Campus & Student Life</h2>
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              onClick={prev}
              className="btn btn-outline-primary btn-sm"
              style={{ width: "40px", height: "40px", padding: 0, borderRadius: "50%" }}
              aria-label="Previous Life Item"
            >
              <Icon name="chevron-left" size={18} />
            </button>
            <button
              onClick={next}
              className="btn btn-outline-primary btn-sm"
              style={{ width: "40px", height: "40px", padding: 0, borderRadius: "50%" }}
              aria-label="Next Life Item"
            >
              <Icon name="chevron-right" size={18} />
            </button>
          </div>
        </div>

        <div
          ref={containerRef}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "1.5rem",
            transition: "transform 0.4s ease"
          }}
        >
          {schoolLifeCards.map((item, idx) => (
            <div
              key={item.id}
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
              <div style={{ position: "relative", height: "180px", overflow: "hidden" }}>
                <img
                  src={item.image}
                  alt={item.title}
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
                    backdropFilter: "blur(4px)"
                  }}
                >
                  {item.category}
                </span>
              </div>

              <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", flex: 1 }}>
                <h3 style={{ fontSize: "1.1rem", marginBottom: "0.5rem", color: "var(--color-primary)" }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.5, marginBottom: "1rem" }}>
                  {item.description}
                </p>
                <div style={{ marginTop: "auto" }}>
                  <Link
                    href="/gallery"
                    style={{
                      fontSize: "0.825rem",
                      fontWeight: 700,
                      color: "var(--color-secondary)",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem"
                    }}
                  >
                    <span>View in Gallery</span>
                    <Icon name="arrow-right" size={13} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
