"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { admissionInfo, schoolProfile } from "@/data/schoolData";
import { apiService } from "@/services/apiService";

export default function AdmissionsPage() {
  // Form State
  const [formData, setFormData] = useState({
    parentName: "",
    studentName: "",
    contactNumber: "",
    email: "",
    applyingClass: "Playgroup",
    previousSchool: "",
    message: ""
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const validate = () => {
    const errs = {};
    if (!formData.parentName.trim()) {
      errs.parentName = "Parent/Guardian name is required";
    }
    if (!formData.studentName.trim()) {
      errs.studentName = "Student name is required";
    }
    if (!formData.contactNumber.trim()) {
      errs.contactNumber = "A valid contact phone number is required";
    } else if (formData.contactNumber.replace(/[^0-9]/g, "").length < 10) {
      errs.contactNumber = "Phone number must have at least 10 digits";
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = "Please enter a valid email address";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await apiService.submitContact({
        name: formData.parentName,
        studentName: formData.studentName,
        phone: formData.contactNumber,
        email: formData.email,
        applyingClass: formData.applyingClass,
        previousSchool: formData.previousSchool,
        message: formData.message,
        type: "Admission Enquiry"
      });
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFormData({
        parentName: "",
        studentName: "",
        contactNumber: "",
        email: "",
        applyingClass: "Playgroup",
        previousSchool: "",
        message: ""
      });
    } catch {
      setIsSubmitting(false);
      alert("Submission encountered a network problem. Please call 0301-8459589 directly.");
    }
  };

  return (
    <>
      <Header />
      <main>
        {/* Banner */}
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
              <span>— Join Our School</span>
            </div>
            <h1 style={{ fontSize: "2.4rem", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Admissions Guide & Application Procedure
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Session 2026 - 2027 • Welcoming students from Playgroup, Nursery, Prep, Primary,
              Middle, to Secondary/Matriculation.
            </p>
          </div>
        </section>

        {/* 1. Step-by-Step Procedure */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "3rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Easy 4-Step Process</span>
              </div>
              <h2 className="section-title">How to Apply for Admission</h2>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "1.5rem"
              }}
            >
              {admissionInfo.steps.map((st) => (
                <div
                  key={st.step}
                  style={{
                    backgroundColor: "var(--color-bg)",
                    borderRadius: "var(--radius-lg)",
                    padding: "2rem",
                    border: "1px solid var(--color-border)",
                    position: "relative"
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      backgroundColor: "var(--color-primary)",
                      color: "var(--color-accent)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "1.25rem",
                      fontWeight: 800,
                      marginBottom: "1.25rem"
                    }}
                  >
                    0{st.step}
                  </div>
                  <h3 style={{ fontSize: "1.15rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                    {st.title}
                  </h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                    {st.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Eligibility & Age Criteria Table */}
        <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }}>
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Age Criteria & Guidelines</span>
              </div>
              <h2 className="section-title">Class Eligibility Criteria</h2>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Class / Grade</th>
                    <th>Minimum Age</th>
                    <th>Maximum Age</th>
                    <th>Placement Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {admissionInfo.eligibilityCriteria.map((row, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 700, color: "var(--color-primary)" }}>{row.level}</td>
                      <td>{row.minAge}</td>
                      <td>{row.maxAge}</td>
                      <td style={{ color: "var(--color-text-muted)" }}>{row.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 3. Required Documents & Schedule Checklist */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5rem" }}>
              {/* Documents Card */}
              <div
                style={{
                  backgroundColor: "var(--color-bg)",
                  borderRadius: "var(--radius-lg)",
                  padding: "2rem",
                  border: "1px solid var(--color-border)"
                }}
              >
                <div className="section-subtitle-pill">
                  <span>— Checklist</span>
                </div>
                <h3 style={{ fontSize: "1.35rem", color: "var(--color-primary)", marginBottom: "1rem" }}>
                  Required Documents
                </h3>
                <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {admissionInfo.requiredDocuments.map((doc, idx) => (
                    <li key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem", fontSize: "0.9rem" }}>
                      <span style={{ color: "var(--color-success)", marginTop: "2px" }}>
                        <Icon name="check-circle" size={16} />
                      </span>
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Admission Desk & In-Person Instructions */}
              <div
                style={{
                  backgroundColor: "var(--color-primary)",
                  color: "#FFFFFF",
                  borderRadius: "var(--radius-lg)",
                  padding: "2rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between"
                }}
              >
                <div>
                  <span style={{ color: "var(--color-accent)", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase" }}>
                    — In-Person Admissions Desk
                  </span>
                  <h3 style={{ fontSize: "1.4rem", color: "#FFFFFF", margin: "0.5rem 0 1rem" }}>
                    Visit Our Campus Office
                  </h3>
                  <p style={{ fontSize: "0.925rem", lineHeight: 1.6, color: "rgba(255,255,255,0.85)", marginBottom: "1.25rem" }}>
                    Parents are warmly encouraged to visit the campus along with their child.
                    Our admission counselors will provide the school prospectus, show you the
                    classrooms and science labs, and assist with immediate placement.
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", fontSize: "0.875rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <Icon name="map-pin" size={18} color="var(--color-accent)" />
                      <span>Muhammadi Town, Arifwala Campus</span>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <Icon name="clock" size={18} color="var(--color-accent)" />
                      <span>{admissionInfo.officeHours}</span>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <Icon name="phone" size={18} color="var(--color-accent)" />
                      <span>{schoolProfile.phone} / {schoolProfile.alternatePhone}</span>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: "1.5rem" }}>
                  <a
                    href={`tel:${schoolProfile.phone}`}
                    className="btn btn-accent btn-sm"
                    style={{ textDecoration: "none" }}
                  >
                    <Icon name="phone" size={16} />
                    <span>Call Admission Desk</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Interactive Admission Enquiry Form */}
        <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }} id="enquiry-form">
          <div className="container" style={{ maxWidth: "800px" }}>
            <div
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: "var(--radius-lg)",
                padding: "2.5rem",
                boxShadow: "var(--shadow-md)",
                border: "1px solid var(--color-border)"
              }}
            >
              <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                  <span>— Online Submission</span>
                </div>
                <h2 className="section-title">Online Admission Enquiry</h2>
                <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", marginTop: "0.4rem" }}>
                  Please fill out the details below. Our admission team will contact you to schedule
                  an assessment test and document review.
                </p>
                <div
                  style={{
                    backgroundColor: "var(--color-accent-light)",
                    border: "1px solid var(--color-accent)",
                    color: "var(--color-primary)",
                    padding: "0.6rem 1rem",
                    borderRadius: "var(--radius-sm)",
                    fontSize: "0.8rem",
                    marginTop: "1rem"
                  }}
                >
                  <strong>Note:</strong> This enquiry form registers your interest and starts the admission evaluation.
                  Official admission is confirmed upon assessment and verification of required documents.
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Parent / Guardian Name *</label>
                    <input
                      type="text"
                      className={`form-input ${errors.parentName ? "error" : ""}`}
                      placeholder="e.g. Muhammad Aslam"
                      value={formData.parentName}
                      onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                    />
                    {errors.parentName && <span className="form-error-msg">{errors.parentName}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Student Full Name *</label>
                    <input
                      type="text"
                      className={`form-input ${errors.studentName ? "error" : ""}`}
                      placeholder="e.g. Ali Aslam"
                      value={formData.studentName}
                      onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                    />
                    {errors.studentName && <span className="form-error-msg">{errors.studentName}</span>}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Contact Phone Number *</label>
                    <input
                      type="tel"
                      className={`form-input ${errors.contactNumber ? "error" : ""}`}
                      placeholder="e.g. 0300-1234567"
                      value={formData.contactNumber}
                      onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                    />
                    {errors.contactNumber && <span className="form-error-msg">{errors.contactNumber}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Email Address (Optional)</label>
                    <input
                      type="email"
                      className={`form-input ${errors.email ? "error" : ""}`}
                      placeholder="e.g. parent@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                    {errors.email && <span className="form-error-msg">{errors.email}</span>}
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">Applying for Class / Grade *</label>
                    <select
                      className="form-select"
                      value={formData.applyingClass}
                      onChange={(e) => setFormData({ ...formData, applyingClass: e.target.value })}
                    >
                      <option value="Playgroup">Playgroup (Age 3 - 3.5)</option>
                      <option value="Nursery">Nursery (Age 3.5 - 4.5)</option>
                      <option value="Prep (KG)">Prep / Kindergarten (Age 4.5 - 5.5)</option>
                      <option value="Grade 1">Grade 1</option>
                      <option value="Grade 2">Grade 2</option>
                      <option value="Grade 3">Grade 3</option>
                      <option value="Grade 4">Grade 4</option>
                      <option value="Grade 5">Grade 5</option>
                      <option value="Grade 6">Grade 6</option>
                      <option value="Grade 7">Grade 7</option>
                      <option value="Grade 8">Grade 8</option>
                      <option value="Grade 9 (Matric)">Grade 9 (Science / Arts)</option>
                      <option value="Grade 10 (Matric)">Grade 10 (Matric Transfer)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Previous School Attended (If any)</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Previous school name"
                      value={formData.previousSchool}
                      onChange={(e) => setFormData({ ...formData, previousSchool: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Message / Additional Queries</label>
                  <textarea
                    rows={4}
                    className="form-textarea"
                    placeholder="Enter any questions regarding fees, bus transport, or admission schedule..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-accent btn-lg"
                  style={{ width: "100%", marginTop: "0.5rem" }}
                >
                  {isSubmitting ? (
                    <span>Submitting Enquiry...</span>
                  ) : (
                    <>
                      <span>Submit Admission Enquiry</span>
                      <Icon name="arrow-right" size={16} />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* 5. Frequently Asked Questions (Accordion) */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }} id="faqs">
          <div className="container" style={{ maxWidth: "800px" }}>
            <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Common Queries</span>
              </div>
              <h2 className="section-title">Frequently Asked Questions</h2>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {admissionInfo.faqs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={index}
                    style={{
                      border: "1.5px solid",
                      borderColor: isOpen ? "var(--color-primary)" : "var(--color-border)",
                      borderRadius: "var(--radius-md)",
                      overflow: "hidden",
                      transition: "var(--transition)"
                    }}
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      style={{
                        width: "100%",
                        padding: "1.25rem",
                        backgroundColor: isOpen ? "var(--color-bg)" : "#FFFFFF",
                        border: "none",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontSize: "1rem",
                        fontWeight: 700,
                        color: "var(--color-primary)",
                        cursor: "pointer",
                        textAlign: "left"
                      }}
                    >
                      <span>{faq.question}</span>
                      <Icon name={isOpen ? "chevron-down" : "chevron-right"} size={18} color="var(--color-accent)" />
                    </button>
                    {isOpen && (
                      <div style={{ padding: "1.25rem", backgroundColor: "#FFFFFF", borderTop: "1px solid var(--color-border)" }}>
                        <p style={{ fontSize: "0.925rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Success Modal */}
        {submitSuccess && (
          <div className="modal-backdrop" onClick={() => setSubmitSuccess(false)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ textAlign: "center" }}>
              <div className="modal-body" style={{ padding: "2.5rem 2rem" }}>
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    borderRadius: "50%",
                    backgroundColor: "rgba(22, 163, 74, 0.15)",
                    color: "var(--color-success)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 1.25rem"
                  }}
                >
                  <Icon name="check-circle" size={36} />
                </div>
                <h3 style={{ fontSize: "1.4rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  Enquiry Submitted Successfully!
                </h3>
                <p style={{ fontSize: "0.925rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: "1.5rem" }}>
                  Thank you for your interest in Al-Qalam Grammar School. Our admission counselor
                  will review your details and call you shortly regarding test scheduling and document submission.
                </p>
                <button onClick={() => setSubmitSuccess(false)} className="btn btn-primary">
                  Understood & Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
