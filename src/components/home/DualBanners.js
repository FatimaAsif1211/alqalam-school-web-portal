import React from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";

export default function DualBanners() {
  return (
    <section className="container" style={{ marginTop: "1rem" }}>
      <div className="dual-banners-grid">
        {/* Academics Banner */}
        <div
          className="dual-banner-card"
          style={{
            background: "linear-gradient(135deg, #12324A 0%, #1F4E79 100%)"
          }}
        >
          <div className="dual-banner-content">
            <h3 className="dual-banner-title">Our Academics</h3>
            <p className="dual-banner-desc">
              Comprehensive academic programs to help every student excel from early
              Montessori to Matriculation.
            </p>
            <Link
              href="/academics"
              className="btn btn-outline-white btn-sm"
              style={{ backgroundColor: "#FFFFFF", color: "var(--color-primary)", fontWeight: 700 }}
            >
              <span>Explore Programs</span>
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>

          <img
            src="/images/banner-academics.jpg"
            alt="Al-Qalam Academics Degree & Graduation Cap"
            className="dual-banner-img"
          />
        </div>

        {/* Admissions Banner */}
        <div
          className="dual-banner-card"
          style={{
            background: "linear-gradient(135deg, #1A4465 0%, #1F5C5A 100%)"
          }}
        >
          <div className="dual-banner-content">
            <h3 className="dual-banner-title">Admissions</h3>
            <p className="dual-banner-desc">
              Join our school and be part of a thriving, supportive learning community in Arifwala.
            </p>
            <Link
              href="/admissions"
              className="btn btn-outline-white btn-sm"
              style={{ backgroundColor: "#FFFFFF", color: "var(--color-primary)", fontWeight: 700 }}
            >
              <span>Admission Info</span>
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>

          <img
            src="/images/banner-admissions.jpg"
            alt="Al-Qalam Admissions Books & Knowledge"
            className="dual-banner-img"
          />
        </div>
      </div>
    </section>
  );
}
