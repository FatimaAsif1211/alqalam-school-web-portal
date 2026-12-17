"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Icon, SchoolLogo } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg("Please enter a valid administrator email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await apiService.forgotPassword(trimmed);
      setSuccessMsg(
        res.message ||
          "If an administrator account matches that email, a verification link has been sent. Please check your inbox."
      );
      setEmail("");
    } catch (err) {
      setErrorMsg(
        err.message || "Unable to send verification email. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--color-bg)",
        padding: "1.5rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "460px",
          backgroundColor: "#FFFFFF",
          borderRadius: "var(--radius-lg)",
          padding: "2.25rem",
          boxShadow: "var(--shadow-lg)",
          border: "1px solid var(--color-border)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
          <div style={{ display: "inline-block", marginBottom: "0.75rem" }}>
            <SchoolLogo size="default" variant="light" showText={true} />
          </div>
          <h1 style={{ fontSize: "1.35rem", color: "var(--color-primary)", marginTop: "0.5rem" }}>
            Forgot Administrator Password
          </h1>
          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "0.35rem" }}>
            Enter your registered administrator email address to receive a single-use verification link.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            style={{
              backgroundColor: "rgba(220, 38, 38, 0.1)",
              border: "1px solid var(--color-danger)",
              color: "var(--color-danger)",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-sm)",
              fontSize: "0.85rem",
              marginBottom: "1.25rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <Icon name="alert-circle" size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            style={{
              backgroundColor: "rgba(22, 163, 74, 0.12)",
              border: "1px solid var(--color-success)",
              color: "var(--color-success)",
              padding: "0.85rem 1rem",
              borderRadius: "var(--radius-sm)",
              fontSize: "0.85rem",
              marginBottom: "1.25rem",
              lineHeight: 1.5,
            }}
          >
            ✓ {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="forgot-email">
              Registered Administrator Email
            </label>
            <input
              id="forgot-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@alqalam.edu"
              autoComplete="email"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: "100%" }}
          >
            {loading ? <span>Sending Verification Email...</span> : <span>Send Verification Email</span>}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1.75rem", paddingTop: "1.25rem", borderTop: "1px solid var(--color-border)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
          <Link href="/admin/login" style={{ fontSize: "0.85rem", color: "var(--color-secondary)", fontWeight: 600 }}>
            ← Back to Admin Login
          </Link>
          <Link href="/" style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", fontWeight: 600 }}>
            Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
