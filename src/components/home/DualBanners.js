import React from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";
import SafeImage from "@/components/common/SafeImage";

export default function DualBanners({ admissionOverview = null }) {
  const admissionNotice =
    admissionOverview?.notice ||
    "Admissions are conducted in person at the school campus office. Review procedures, eligibility, and required documents.";

  return (
    <section className="container" style={{ marginTop: "1rem" }}>
      <div className="dual-banners-grid">
        {/* Academics Banner */}
        <div
          className="dual-banner-card"
          style={{
            background: "linear-gradient(135deg, #12324A 0%, #1F4E79 100%)",
          }}
        >
          <div className="dual-banner-content">
            <h3 className="dual-banner-title">Our Academics</h3>
            <p className="dual-banner-desc">
              Explore classes and academic programmes offered along with eligibility information.
            </p>
            <Link
              href="/academics"
              className="btn btn-outline-white btn-sm"
              style={{ backgroundColor: "#FFFFFF", color: "var(--color-primary)", fontWeight: 700 }}
            >
              <span>Explore Classes</span>
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>

          <SafeImage
            src="/images/banner-academics.jpg"
            alt="Organized academic library bookshelves at Al-Qalam Grammar School"
            className="dual-banner-img"
            loading="lazy"
          />
        </div>

        {/* Admissions Banner */}
        <div
          className="dual-banner-card"
          style={{
            background: "linear-gradient(135deg, #1A4465 0%, #1F5C5A 100%)",
          }}
        >
          <div className="dual-banner-content">
            <h3 className="dual-banner-title">Admissions</h3>
            <p className="dual-banner-desc">{admissionNotice}</p>
            <Link
              href="/admissions"
              className="btn btn-outline-white btn-sm"
              style={{ backgroundColor: "#FFFFFF", color: "var(--color-primary)", fontWeight: 700 }}
            >
              <span>Admission Guide</span>
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>

          <SafeImage
            src="/images/banner-admissions.jpg"
            alt="Admission desk notebook and academic planning resources"
            className="dual-banner-img"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
