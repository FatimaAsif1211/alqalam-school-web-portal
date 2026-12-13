"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon, SchoolLogo } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin1@alqalam.edu");
  const [password, setPassword] = useState("admin123456");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e) => {
    e?.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please enter both email and password");
      return;
    }
    setLoading(true);
    setErrorMsg("");

    const res = await apiService.loginAdmin(email, password);
    setLoading(false);

    if (res.success) {
      router.push("/admin");
    } else {
      setErrorMsg(res.message || "Invalid credentials. Please verify.");
    }
  };

  const handleQuickDemo = () => {
    setEmail("admin1@alqalam.edu");
    setPassword("admin123456");
    apiService.loginAdmin("admin1@alqalam.edu", "admin123456").then((res) => {
      if (res.success) router.push("/admin");
    });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--color-bg)",
        padding: "1.5rem"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          backgroundColor: "#FFFFFF",
          borderRadius: "var(--radius-lg)",
          padding: "2.5rem",
          boxShadow: "var(--shadow-lg)",
          border: "1px solid var(--color-border)"
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ display: "inline-block", marginBottom: "0.75rem" }}>
            <SchoolLogo size="default" variant="light" showText={true} />
          </div>
          <h2 style={{ fontSize: "1.3rem", color: "var(--color-primary)", marginTop: "0.5rem" }}>
            Administrator Portal
          </h2>
          <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
            Sign in to manage announcements, events, faculty & gallery
          </p>
        </div>

        {errorMsg && (
          <div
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
              gap: "0.5rem"
            }}
          >
            <Icon name="alert-circle" size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Admin Email</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@alqalam.edu"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "0.5rem" }}
          >
            {loading ? <span>Verifying...</span> : <span>Sign In to Dashboard</span>}
          </button>
        </form>

        <div style={{ marginTop: "1.5rem", borderTop: "1px solid var(--color-border)", paddingTop: "1.25rem" }}>
          <button
            onClick={handleQuickDemo}
            className="btn btn-accent btn-sm"
            style={{ width: "100%", fontWeight: 700 }}
          >
            <Icon name="check" size={16} />
            <span>Quick Demo 1-Click Login</span>
          </button>
          <p style={{ fontSize: "0.75rem", color: "var(--color-text-light)", textAlign: "center", marginTop: "0.75rem" }}>
            (Prototype mode: credentials preloaded for administrative preview)
          </p>
        </div>

        <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
          <Link href="/" style={{ fontSize: "0.85rem", color: "var(--color-secondary)", fontWeight: 600 }}>
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
