"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Icon } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function ContactPage() {
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "General Inquiry",
    message: "",
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    apiService
      .getPublicProfile()
      .then((data) => {
        if (active) setProfile(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errs.name = "Full name is required (at least 2 characters)";
    }
    if (!formData.email.trim()) {
      errs.email = "A valid email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Please enter a valid email address";
    }
    if (
      formData.phone.trim() &&
      !/^[0-9+\-\s()]{7,20}$/.test(formData.phone.trim())
    ) {
      errs.phone = "Please enter a valid phone number";
    }
    if (!formData.subject.trim()) {
      errs.subject = "Subject is required";
    }
    if (!formData.message.trim() || formData.message.trim().length < 5) {
      errs.message = "Message must be at least 5 characters";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await apiService.submitContact({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });
      setSubmitSuccess(true);
      setErrors({});
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "General Inquiry",
        message: "",
      });
    } catch (err) {
      // Preserve all entered form values and show readable error
      if (Array.isArray(err.errors) && err.errors.length > 0) {
        const fieldErrs = {};
        for (const item of err.errors) {
          if (item.field) fieldErrs[item.field] = item.message;
        }
        setErrors(fieldErrs);
      }
      setSubmitError(
        err.message || "Unable to send your message right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const mapHref =
    profile?.mapUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(
      profile?.address || profile?.campus || "Al-Qalam Grammar School Arifwala"
    )}`;

  return (
    <>
      <Header school={profile} />
      <main>
        <section
          style={{
            background: "linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%)",
            color: "#FFFFFF",
            padding: "3.5rem 0",
            borderBottom: "3px solid var(--color-accent)",
          }}
        >
          <div className="container">
            <div className="section-subtitle-pill" style={{ color: "var(--color-accent)" }}>
              <span>— General Inquiry & Location</span>
            </div>
            <h1 style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", color: "#FFFFFF", marginBottom: "0.75rem" }}>
              Contact {profile?.name || "Al-Qalam Grammar School"}
            </h1>
            <p style={{ maxWidth: "680px", color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
              Reach our administrative office for general questions, timings, or campus visit directions.
            </p>
          </div>
        </section>

        <section className="section-padding" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="container">
            <div className="responsive-two-col" style={{ alignItems: "start" }}>
              {/* Left Column: General Contact Form (distinct from admission application per FR-12.4) */}
              <div
                style={{
                  backgroundColor: "var(--color-bg)",
                  borderRadius: "var(--radius-lg)",
                  padding: "2rem",
                  border: "1px solid var(--color-border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div style={{ marginBottom: "1.5rem" }}>
                  <h2 style={{ fontSize: "1.4rem", color: "var(--color-primary)", marginBottom: "0.4rem" }}>
                    General Contact Message
                  </h2>
                  <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                    Send a general enquiry to school administration.
                  </p>
                  <div
                    style={{
                      marginTop: "0.85rem",
                      padding: "0.7rem 0.9rem",
                      backgroundColor: "var(--color-accent-light)",
                      border: "1px solid var(--color-accent)",
                      borderRadius: "var(--radius-sm)",
                      fontSize: "0.82rem",
                      color: "var(--color-primary)",
                    }}
                  >
                    <strong>Important:</strong> This is a general contact form, not an admission application.
                    Admissions are completed strictly in person at the school office (
                    <Link href="/admissions" style={{ textDecoration: "underline", fontWeight: 700 }}>
                      view admission guide
                    </Link>
                    ).
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    style={{
                      backgroundColor: "rgba(220, 38, 38, 0.1)",
                      border: "1px solid var(--color-danger)",
                      color: "var(--color-danger)",
                      padding: "0.75rem 1rem",
                      borderRadius: "var(--radius-sm)",
                      fontSize: "0.875rem",
                      marginBottom: "1.25rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                  >
                    <Icon name="alert-circle" size={18} />
                    <span>{submitError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                  <div className="responsive-form-grid">
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-name">
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        className={`form-input ${errors.name ? "error" : ""}`}
                        placeholder="e.g. Tariq Mehmood"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                      {errors.name && <span className="form-error-msg">{errors.name}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-email">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        className={`form-input ${errors.email ? "error" : ""}`}
                        placeholder="e.g. tariq@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                      {errors.email && <span className="form-error-msg">{errors.email}</span>}
                    </div>
                  </div>

                  <div className="responsive-form-grid">
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-phone">
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        className={`form-input ${errors.phone ? "error" : ""}`}
                        placeholder="e.g. 0300-1234567"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                      {errors.phone && <span className="form-error-msg">{errors.phone}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-subject">
                        Subject *
                      </label>
                      <select
                        id="contact-subject"
                        className={`form-select ${errors.subject ? "error" : ""}`}
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Campus Visit Inquiry">Campus Visit Inquiry</option>
                        <option value="Academic Information">Academic Information</option>
                        <option value="Meeting with Principal">Meeting with Principal</option>
                        <option value="Other Inquiry">Other Inquiry</option>
                      </select>
                      {errors.subject && <span className="form-error-msg">{errors.subject}</span>}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="contact-message">
                      Your Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      className={`form-textarea ${errors.message ? "error" : ""}`}
                      placeholder="Please write your general message here..."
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
                        <span>Send General Message</span>
                        <Icon name="arrow-right" size={16} />
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Right Column: Dynamic Contact Details from MongoDB */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {profileLoading ? (
                  <p>Loading school contact details...</p>
                ) : (
                  <>
                    <div className="contact-info-card">
                      <div className="contact-info-icon">
                        <Icon name="map-pin" size={24} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                          Campus Physical Address
                        </h3>
                        <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                          {profile?.campus}
                          <br />
                          {profile?.address || "Muhammadi Town, Arifwala"}
                        </p>
                      </div>
                    </div>

                    <div className="contact-info-card">
                      <div className="contact-info-icon">
                        <Icon name="phone" size={24} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                          Official Phone Numbers
                        </h3>
                        <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                          <strong>Primary:</strong> {profile?.phone || "Not listed"}
                          {profile?.alternatePhone ? (
                            <>
                              <br />
                              <strong>Alternate:</strong> {profile.alternatePhone}
                            </>
                          ) : null}
                        </p>
                      </div>
                    </div>

                    <div className="contact-info-card">
                      <div className="contact-info-icon">
                        <Icon name="mail" size={24} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                          Email Address
                        </h3>
                        <p style={{ fontSize: "0.9rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                          <strong>Official:</strong> {profile?.email || profile?.contact || "Not listed"}
                          {profile?.admissionsEmail ? (
                            <>
                              <br />
                              <strong>Admissions Office:</strong> {profile.admissionsEmail}
                            </>
                          ) : null}
                        </p>
                      </div>
                    </div>

                    <div className="contact-info-card">
                      <div className="contact-info-icon">
                        <Icon name="clock" size={24} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: "1.1rem", color: "var(--color-primary)", marginBottom: "0.3rem" }}>
                          Operating Timings
                        </h3>
                        <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", lineHeight: 1.6 }}>
                          {profile?.timings || "Monday - Saturday"}
                          {profile?.officeTimings ? (
                            <>
                              <br />
                              <strong>Office:</strong> {profile.officeTimings}
                            </>
                          ) : null}
                          {profile?.timingsSummer ? (
                            <>
                              <br />
                              <strong>Summer:</strong> {profile.timingsSummer}
                            </>
                          ) : null}
                          {profile?.timingsWinter ? (
                            <>
                              <br />
                              <strong>Winter:</strong> {profile.timingsWinter}
                            </>
                          ) : null}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Location / Campus Map Section */}
        <section className="section-padding" style={{ backgroundColor: "var(--color-bg)" }}>
          <div className="container">
            <div style={{ textAlign: "center", marginBottom: "2rem" }}>
              <div className="section-subtitle-pill" style={{ justifyContent: "center" }}>
                <span>— Campus Location</span>
              </div>
              <h2 className="section-title">Visit Our Campus</h2>
            </div>

            {profile?.mapEmbedUrl ? (
              <div
                style={{
                  borderRadius: "var(--radius-lg)",
                  overflow: "hidden",
                  border: "1px solid var(--color-border)",
                  boxShadow: "var(--shadow-md)",
                  backgroundColor: "#FFFFFF",
                }}
              >
                <iframe
                  src={profile.mapEmbedUrl}
                  title="School Location Map"
                  width="100%"
                  height="360"
                  style={{ border: 0, display: "block" }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <div
                style={{
                  borderRadius: "var(--radius-lg)",
                  overflow: "hidden",
                  border: "1px solid var(--color-border)",
                  boxShadow: "var(--shadow-md)",
                  backgroundColor: "#FFFFFF",
                  minHeight: "280px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  padding: "2rem",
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
                    marginBottom: "1rem",
                  }}
                >
                  <Icon name="map-pin" size={32} />
                </div>
                <h3 style={{ fontSize: "1.25rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  {profile?.name || "Al-Qalam Grammar School"}, {profile?.campus || "Muhammadi Town, Arifwala"}
                </h3>
                <p style={{ maxWidth: "520px", fontSize: "0.95rem", color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
                  {profile?.address || "Muhammadi Town, Arifwala, Punjab, Pakistan"}
                </p>
                <a href={mapHref} target="_blank" rel="noreferrer" className="btn btn-outline-primary btn-sm">
                  <Icon name="external-link" size={14} />
                  <span>Open Location in Google Maps</span>
                </a>
              </div>
            )}
          </div>
        </section>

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
                    margin: "0 auto 1.25rem",
                  }}
                >
                  <Icon name="check-circle" size={36} />
                </div>
                <h3 style={{ fontSize: "1.4rem", color: "var(--color-primary)", marginBottom: "0.5rem" }}>
                  Message Sent Successfully!
                </h3>
                <p style={{ fontSize: "0.925rem", color: "var(--color-text-muted)", lineHeight: 1.6, marginBottom: "1.5rem" }}>
                  Thank you for contacting {profile?.name || "Al-Qalam Grammar School"}. Our administration will review
                  your inquiry and get back to you soon.
                </p>
                <button type="button" onClick={() => setSubmitSuccess(false)} className="btn btn-primary">
                  Close Confirmation
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer school={profile} />
    </>
  );
}
