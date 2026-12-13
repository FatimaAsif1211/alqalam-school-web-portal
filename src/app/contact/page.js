"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { schoolProfile } from "@/data/schoolData";
import { apiService } from "@/services/apiService";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "General Inquiry",
    message: ""
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = "Full name is required";
    if (!formData.phone.trim()) errs.phone = "Phone number is required";
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errs.email = "Please enter a valid email address";
    }
    if (!formData.message.trim()) errs.message = "Message cannot be empty";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await apiService.submitContact({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
        type: "General Contact"
      });
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "General Inquiry",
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
              <span>— Get in Touch</span>
            </div>
            <h1 style={{ fontSize: "2.4rem", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Contact Al-Qalam Grammar School
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              We are here to answer your queries regarding admissions, academics, campus visits,
              and administrative procedures.
            </p>
          </div>
        </section>

        {/* Contact Info Cards & Form Grid */}
        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "3rem", alignItems: "start" }}>
              {/* Left Column: Form */}
              <div
                style={{
                  backgroundColor: "var(--color-bg)",
                  borderRadius: "var(--radius-lg)",
                  padding: "2.5rem",
                  border: "1px solid var(--color-border)",
                  boxShadow: "var(--shadow-sm)"
                }}
              >
                <div style={{ marginBottom: "1.75rem" }}>
                  <h3 style={{ fontSize: "1.4rem", color: "var(--color-primary)", marginBottom: "0.4rem" }}>
                    Send an Official Inquiry
                  </h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                    Our administrative team reviews messages daily and responds within 24 business hours.
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div className="form-group">
                      <label className="form-label">Your Name *</label>
                      <input
                        type="text"
                        className={`form-input ${errors.name ? "error" : ""}`}
                        placeholder="e.g. Tariq Mehmood"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                      {errors.name && <span className="form-error-msg">{errors.name}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Phone Number *</label>
                      <input
                        type="tel"
                        className={`form-input ${errors.phone ? "error" : ""}`}
                        placeholder="e.g. 0301-8459589"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                      {errors.phone && <span className="form-error-msg">{errors.phone}</span>}
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <div className="form-group">
                      <label className="form-label">Email Address (Optional)</label>
                      <input
                        type="email"
                        className={`form-input ${errors.email ? "error" : ""}`}
                        placeholder="e.g. tariq@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                      {errors.email && <span className="form-error-msg">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Subject / Purpose</label>
                      <select
                        className="form-select"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Admissions & Testing">Admissions & Testing</option>
                        <option value="Fee Details">Fee Structure & Scholarship</option>
                        <option value="Principal Meeting Request">Meeting with Principal</option>
                        <option value="Transport Route Inquiry">Transport Route Inquiry</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Your Message *</label>
                    <textarea
                      rows={5}
                      className={`form-textarea ${errors.message ? "error" : ""}`}
                      placeholder="Please write your query here in detail..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    />
                    {errors.message && <span className="form-error-msg">{errors.message}</span>}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-accent btn-lg"
                    style={{ width: "100%" }}
                  >
                    {isSubmitting ? (
                      <span>Sending Message...</span>
                    ) : (
                      <>
                        <span>Submit Message</span>
                        <Icon name="arrow-right" size={16} />
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Right Column: Contact Details */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
                {/* Campus Address Card */}
                <div
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "var(--radius-lg)",
                    padding: "1.75rem",
                    border: "1px solid var(--color-border)",
                    boxShadow: "var(--shadow-sm)",
                    display: "flex",
                    gap: "1.25rem",
                    alignItems: "flex-start"
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--color-bg)",
                      color: "var(--color-primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}
                  >
                    <Icon name="map-pin" size={24} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                      Campus Location
                    </h4>
                    <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                      {schoolProfile.address}
                    </p>
                  </div>
                </div>

                {/* Telephone Card */}
                <div
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "var(--radius-lg)",
                    padding: "1.75rem",
                    border: "1px solid var(--color-border)",
                    boxShadow: "var(--shadow-sm)",
                    display: "flex",
                    gap: "1.25rem",
                    alignItems: "flex-start"
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--color-bg)",
                      color: "var(--color-primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}
                  >
                    <Icon name="phone" size={24} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                      Official Phone Lines
                    </h4>
                    <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                      <strong>Direct:</strong> {schoolProfile.phone}<br />
                      <strong>Alternate:</strong> {schoolProfile.alternatePhone}
                    </p>
                  </div>
                </div>

                {/* Email Card */}
                <div
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "var(--radius-lg)",
                    padding: "1.75rem",
                    border: "1px solid var(--color-border)",
                    boxShadow: "var(--shadow-sm)",
                    display: "flex",
                    gap: "1.25rem",
                    alignItems: "flex-start"
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--color-bg)",
                      color: "var(--color-primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}
                  >
                    <Icon name="mail" size={24} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                      Email Inquiries
                    </h4>
                    <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                      General: {schoolProfile.email}<br />
                      Admissions: {schoolProfile.admissionsEmail}
                    </p>
                  </div>
                </div>

                {/* Timings Card */}
                <div
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: "var(--radius-lg)",
                    padding: "1.75rem",
                    border: "1px solid var(--color-border)",
                    boxShadow: "var(--shadow-sm)",
                    display: "flex",
                    gap: "1.25rem",
                    alignItems: "flex-start"
                  }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "var(--color-bg)",
                      color: "var(--color-primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0
                    }}
                  >
                    <Icon name="clock" size={24} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                      School & Office Hours
                    </h4>
                    <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                      <strong>Office:</strong> {schoolProfile.officeTimings}<br />
                      <strong>Summer:</strong> {schoolProfile.timingsSummer}<br />
                      <strong>Winter:</strong> {schoolProfile.timingsWinter}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Location / Campus Map Preview */}
        <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }}>
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Find Our Campus</span>
              </div>
              <h2 className="section-title">Campus Location in Arifwala</h2>
              <p style={{ maxWidth: "600px", margin: "0.5rem auto 0" }}>
                Conveniently located in Muhammadi Town, Arifwala with accessible bus and van routes.
              </p>
            </div>

            <div
              style={{
                borderRadius: "var(--radius-lg)",
                overflow: "hidden",
                border: "1px solid var(--color-border)",
                boxShadow: "var(--shadow-md)",
                backgroundColor: "#FFFFFF",
                height: "360px",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: "2rem"
              }}
            >
              <div
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  backgroundColor: "var(--color-accent-light)",
                  color: "var(--color-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "1rem"
                }}
              >
                <Icon name="map-pin" size={32} />
              </div>
              <h3 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                Al-Qalam Grammar School, Muhammadi Town, Arifwala
              </h3>
              <p style={{ maxWidth: "500px", fontSize: "0.95rem", color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
                District Pakpattan (Sahiwal Division), Punjab, Pakistan.
              </p>
              <a
                href="https://maps.google.com/?q=Arifwala+Pakistan"
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline-primary btn-sm"
              >
                <Icon name="external-link" size={14} />
                <span>Open in Google Maps</span>
              </a>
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
                  Message Sent Successfully!
                </h3>
                <p style={{ fontSize: "0.925rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: "1.5rem" }}>
                  Thank you for contacting Al-Qalam Grammar School. Our administration will review
                  your inquiry and reach back to you promptly.
                </p>
                <button onClick={() => setSubmitSuccess(false)} className="btn btn-primary">
                  Close Confirmation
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
