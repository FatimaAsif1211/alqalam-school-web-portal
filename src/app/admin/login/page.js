"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon, SchoolLogo } from "@/components/common/Icons";
import PasswordInput from "@/components/common/PasswordInput";
import { apiService } from "@/services/apiService";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [setupNotice, setSetupNotice] = useState("");

  useEffect(() => {
    const existing = apiService.getAdminSession();
    if (existing?.token) {
      apiService.verifyAdminSession().then((res) => {
        if (res.valid) router.replace("/admin");
      });
    }
  }, [router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSetupNotice("");

    if (!email.trim() || !password) {
      setErrorMsg("Please enter both administrator email and password.");
      return;
    }

    setLoading(true);
    const res = await apiService.loginAdmin(email.trim(), password);
    setLoading(false);

    if (res.success && res.requiresPasswordSetup) {
      setSetupNotice(
        res.message ||
          "Initial password setup required. Please check your email inbox and click the verification link to set your permanent password."
      );
      setPassword("");
      return;
    }

    if (res.success) {
      router.push("/admin");
    } else {
      setErrorMsg(res.message || "Invalid email or password.");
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
          maxWidth: "440px",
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
            Administrator Portal
          </h1>
          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
            Authorized school staff sign-in (2-hour session)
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

        {setupNotice && (
          <div
            role="status"
            style={{
              backgroundColor: "var(--color-accent-light)",
              border: "1px solid var(--color-accent)",
              color: "var(--color-primary)",
              padding: "0.9rem 1rem",
              borderRadius: "var(--radius-sm)",
              fontSize: "0.85rem",
              marginBottom: "1.25rem",
              lineHeight: 1.5,
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: "0.25rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <Icon name="mail" size={16} />
              <span>Email Verification Required</span>
            </div>
            <p style={{ color: "var(--color-text)", margin: 0 }}>{setupNotice}</p>
          </div>
        )}

        <form onSubmit={handleLogin} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-email">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter administrator email"
              autoComplete="email"
              required
            />
          </div>

          <PasswordInput
            id="admin-password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            autoComplete="current-password"
            required
          />

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "-0.5rem", marginBottom: "1.25rem" }}>
            <Link
              href="/admin/forgot-password"
              style={{ fontSize: "0.84rem", color: "var(--color-secondary)", fontWeight: 600 }}
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: "100%" }}
          >
            {loading ? <span>Authenticating...</span> : <span>Sign In to Dashboard</span>}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1.75rem", paddingTop: "1.25rem", borderTop: "1px solid var(--color-border)" }}>
          <Link href="/" style={{ fontSize: "0.85rem", color: "var(--color-secondary)", fontWeight: 600 }}>
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
