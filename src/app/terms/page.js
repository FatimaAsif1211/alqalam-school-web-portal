import React from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";

export default function TermsPage() {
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
              <span>— Institutional Regulations</span>
            </div>
            <h1 style={{ fontSize: "2.4rem", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Terms of Enrollment & School Code of Conduct
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Rules, discipline standards, and operational guidelines governing students and parents of Al-Qalam Grammar School.
            </p>
          </div>
        </section>

        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container" style={{ maxWidth: "860px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "2rem", color: "var(--color-text)", lineHeight: 1.8 }}>
              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  1. Punctuality & Attendance
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  Regular attendance and punctuality are mandatory for all enrolled students. Morning assembly begins
                  daily at 8:00 AM sharp (summer: 7:30 AM). Students arriving late without valid reason or prior application
                  may face administrative disciplinary measures. A minimum of 80% attendance is required to appear in final board exams.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  2. School Uniform & Grooming
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  Students must wear the prescribed school uniform in clean, neat condition with polished shoes and
                  proper ID card. Hair must be neatly trimmed and groomed according to institutional dress code standards.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  3. Fee Payment Policy
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  Monthly tuition fees must be deposited at the school accounts desk by the 10th of each calendar month.
                  In case of late submission, a nominal fine may apply as per school financial regulations.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  4. Discipline & Property Care
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  Students are expected to respect teachers, staff, and classmates at all times. Damage to school property,
                  laboratory apparatus, or library materials will be charged to the student&apos;s guardian. Cell phones and
                  unauthorized electronics are strictly prohibited on campus.
                </p>
              </div>

              <div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  5. Withdrawal & School Leaving Certificate (SLC)
                </h3>
                <p style={{ color: "var(--color-text-muted)" }}>
                  Parents intending to withdraw a student must provide one month&apos;s written notice. School Leaving Certificates
                  (SLC) will be issued upon clearance of all outstanding tuition dues and library books.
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
