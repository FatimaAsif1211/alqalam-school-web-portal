"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Icon, SchoolLogo } from "@/components/common/Icons";
import PasswordInput from "@/components/common/PasswordInput";
import { apiService } from "@/services/apiService";

function VerifyPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const purpose = searchParams.get("purpose") || undefined;

  const [checking, setChecking] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [verifiedPurpose, setVerifiedPurpose] = useState(purpose || "password_reset");
  const [tokenError, setTokenError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [completedMsg, setCompletedMsg] = useState("");

  useEffect(() => {
    let active = true;
    if (!token) {
      setChecking(false);
      setTokenValid(false);
      setTokenError("Verification token is missing. Please use the link from your email.");
      return;
    }

    apiService
      .verifyResetToken(token, purpose)
      .then((data) => {
        if (!active) return;
        setTokenValid(true);
        if (data?.purpose) setVerifiedPurpose(data.purpose);
      })
      .catch((err) => {
        if (!active) return;
        setTokenValid(false);
        setTokenError(
          err.message || "This verification link is invalid or has expired. Please request a new one."
        );
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [token, purpose]);

  const validate = () => {
    const errs = {};
    if (newPassword.length < 12) {
      errs.newPassword = "Password must be at least 12 characters long.";
    }
    if (confirmPassword !== newPassword) {
      errs.confirmPassword = "Passwords do not match.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await apiService.completePasswordSetup({
        token,
        purpose: verifiedPurpose,
        newPassword,
        confirmPassword,
      });
      setCompletedMsg(
        res.message || "Your password has been updated. You can now sign in to the administrator portal."
      );
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setSubmitError(err.message || "Unable to update password. Please request a new verification link.");
    } finally {
      setSubmitting(false);
    }
  };

  const isSetup = verifiedPurpose === "initial_setup";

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
            {isSetup ? "Complete Initial Password Setup" : "Set New Administrator Password"}
          </h1>
          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "0.35rem" }}>
            {isSetup
              ? "Your email has been verified. Choose a strong permanent password (minimum 12 characters)."
              : "Choose a new administrator password (minimum 12 characters)."}
          </p>
        </div>

        {checking ? (
          <p style={{ textAlign: "center", padding: "1.5rem 0", color: "var(--color-primary)", fontWeight: 600 }}>
            Verifying your email link...
          </p>
        ) : completedMsg ? (
          <div style={{ textAlign: "center" }}>
            <div
              role="status"
              style={{
                backgroundColor: "rgba(22, 163, 74, 0.12)",
                border: "1px solid var(--color-success)",
                color: "var(--color-success)",
                padding: "1rem",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.9rem",
                marginBottom: "1.5rem",
                lineHeight: 1.5,
              }}
            >
              ✓ {completedMsg}
            </div>
            <Link href="/admin/login" className="btn btn-primary" style={{ width: "100%" }}>
              Sign In to Admin Portal
            </Link>
          </div>
        ) : !tokenValid ? (
          <div style={{ textAlign: "center" }}>
            <div
              role="alert"
              style={{
                backgroundColor: "rgba(220, 38, 38, 0.1)",
                border: "1px solid var(--color-danger)",
                color: "var(--color-danger)",
                padding: "0.9rem 1rem",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.875rem",
                marginBottom: "1.5rem",
                lineHeight: 1.5,
              }}
            >
              <Icon name="alert-circle" size={18} style={{ marginRight: "0.4rem" }} />
              {tokenError}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <Link href="/admin/forgot-password" className="btn btn-primary" style={{ width: "100%" }}>
                Request New Verification Email
              </Link>
              <Link href="/admin/login" className="btn btn-outline-primary" style={{ width: "100%" }}>
                Return to Admin Login
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            {submitError && (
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
                }}
              >
                {submitError}
              </div>
            )}

            <PasswordInput
              id="setup-new-password"
              label="New Password (min 12 characters)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 12 characters"
              autoComplete="new-password"
              error={fieldErrors.newPassword}
              required
            />

            <PasswordInput
              id="setup-confirm-password"
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              error={fieldErrors.confirmPassword}
              required
            />

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "0.25rem" }}
            >
              {submitting
                ? <span>Updating Password...</span>
                : <span>{isSetup ? "Save Password & Complete Setup" : "Reset Password"}</span>}
            </button>
          </form>
        )}

        <div style={{ textAlign: "center", marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid var(--color-border)" }}>
          <Link href="/admin/login" style={{ fontSize: "0.85rem", color: "var(--color-secondary)", fontWeight: 600 }}>
            ← Back to Admin Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminVerifyPasswordPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <p>Loading verification...</p>
        </div>
      }
    >
      <VerifyPasswordContent />
    </Suspense>
  );
}
