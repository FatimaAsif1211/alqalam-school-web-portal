import React from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />
      <main>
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
              <span>— Institutional Policies</span>
            </div>
            <h1 style={{ fontSize: "2.4rem", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Privacy & Student Data Policy
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Draft policy guidelines outlining how Al-Qalam Grammar School protects student and parent data.
            </p>
          </div>
        </section>

        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container" style={{ maxWidth: "860px" }}>
            <div
              style={{
                backgroundColor: "var(--color-accent-light)",
                border: "1px solid var(--color-accent)",
                padding: "1rem 1.5rem",
                borderRadius: "var(--radius-md)",
                marginBottom: "2rem",
                fontSize: "0.875rem",
                color: "var(--color-primary)"
              }}
            >
              <strong>Policy Status:</strong> Official School Draft Policy. Subject to periodic review by the School Managing Committee.
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "2rem", color: "var(--color-text)", lineHeight: 1.8 }}>
              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  1. Information We Collect
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  Al-Qalam Grammar School collects pertinent personal information solely for administrative,
                  academic, and security purposes. This includes:
                </p>
                <ul style={{ paddingLeft: "1.5rem", color: "var(--color-text-muted)", marginTop: "0.5rem" }}>
                  <li>Student names, NADRA B-Form numbers, birth dates, and academic records.</li>
                  <li>Parent/guardian CNIC numbers, residential addresses, emergency contacts, and occupations.</li>
                  <li>Attendance logs, examination marks, character assessments, and medical allergy records.</li>
                  <li>Inquiries submitted through our online admission and contact forms.</li>
                </ul>
              </div>

              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  2. Use of Information
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  Personal information is used exclusively to facilitate academic instruction, prepare Board examination
                  registrations (BISE Sahiwal), issue progress report cards, ensure student health and safety, and communicate
                  important notices with parents via SMS or official telephone.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  3. Photographic & Media Consent
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  Photographs of school assemblies, sports galas, speech competitions, and academic award ceremonies
                  may be published in the school prospectus, notice boards, or official social media to celebrate student
                  achievements. Parents who prefer their child not be photographed may submit a written notice to the administration.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  4. Confidentiality & Third Parties
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  We do not sell, trade, or distribute student or parent records to commercial marketing agencies.
                  Information is disclosed only to recognized educational boards or regulatory authorities when required by law.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  5. Contact for Policy Inquiries
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  For questions regarding student data protection or updating contact details, please contact our
                  Administrative Office at <strong>info@alqalam.edu.pk</strong> or visit the campus during office hours.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
