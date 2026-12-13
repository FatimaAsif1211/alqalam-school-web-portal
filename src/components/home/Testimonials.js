import React from "react";
import { Icon } from "@/components/common/Icons";
import { testimonials } from "@/data/schoolData";

export default function Testimonials() {
  return (
    <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }}>
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
            <span>— Voices of Our Community</span>
          </div>
          <h2 className="section-title">What Parents & Alumni Say</h2>
          <p style={{ maxWidth: "600px", margin: "0.5rem auto 0", fontSize: "0.95rem" }}>
            Real experiences and perspectives from families who trust Al-Qalam Grammar School.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "1.75rem"
          }}
        >
          {testimonials.map((t) => (
            <div
              key={t.id}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: "var(--radius-lg)",
                padding: "2rem",
                boxShadow: "var(--shadow-sm)",
                border: "1px solid var(--color-border)",
                display: "flex",
                flexDirection: "column",
                position: "relative"
              }}
            >
              <div style={{ display: "flex", gap: "0.25rem", color: "var(--color-accent)", marginBottom: "1rem" }}>
                {[...Array(t.rating)].map((_, i) => (
                  <Icon key={i} name="star" size={16} />
                ))}
              </div>

              <p style={{ fontSize: "0.95rem", lineHeight: 1.6, color: "var(--color-text)", fontStyle: "italic", marginBottom: "1.5rem" }}>
                &ldquo;{t.quote}&rdquo;
              </p>

              <div style={{ marginTop: "auto", borderTop: "1px solid var(--color-border)", paddingTop: "1rem" }}>
                <h4 style={{ fontSize: "1rem", color: "var(--color-primary)", marginBottom: "0.15rem" }}>
                  {t.author}
                </h4>
                <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                  {t.relation}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
