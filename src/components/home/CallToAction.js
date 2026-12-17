import React from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";

export default function CallToAction({ school = null }) {
  const schoolName = school?.name || "Al-Qalam Grammar School";
  const campus = school?.campus || "Muhammadi Town, Arifwala Campus";
  const phone = school?.phone || "";

  return (
    <section className="container">
      <div className="cta-banner-section">
        <div className="cta-banner-inner">
          <div className="cta-banner-left">
            <div className="cta-banner-icon">
              <Icon name="graduation" size={32} />
            </div>
            <div>
              <h2 className="cta-banner-title">Be a Part of {schoolName}</h2>
              <p className="cta-banner-sub">
                {campus}
                {phone ? ` • Office Phone: ${phone}` : ""}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <Link href="/admissions" className="btn btn-outline-white btn-lg" style={{ whiteSpace: "nowrap" }}>
              <span>Admission Info</span>
            </Link>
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
