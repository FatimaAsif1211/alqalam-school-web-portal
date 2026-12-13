import React from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";

export default function CallToAction() {
  return (
    <section className="container">
      <div className="cta-banner-section">
        <div className="cta-banner-inner">
          <div className="cta-banner-left">
            <div className="cta-banner-icon">
              <Icon name="graduation" size={32} />
            </div>
            <div>
              <h2 className="cta-banner-title">
                Be a Part of Al-Qalam Grammar School
              </h2>
              <p className="cta-banner-sub">
                Together for a brighter future • Admissions open for Session 2026-2027
              </p>
            </div>
          </div>

          <div>
            <Link href="/contact" className="btn btn-accent btn-lg" style={{ whiteSpace: "nowrap" }}>
              <span>Contact Us</span>
              <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
