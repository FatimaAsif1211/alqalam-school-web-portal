"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "@/components/admin/AdminLayout";
import PasswordInput from "@/components/common/PasswordInput";
import { apiService } from "@/services/apiService";

export default function AdminChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  const validate = () => {
    const errs = {};
    if (!currentPassword) {
      errs.currentPassword = "Current password is required.";
    }
    if (newPassword.length < 12) {
      errs.newPassword = "New password must be at least 12 characters long.";
    }
    if (confirmPassword !== newPassword) {
      errs.confirmPassword = "New password and confirmation do not match.";
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: "", text: "" });
    if (!validate()) return;

    setSaving(true);
    try {
      const res = await apiService.changePassword(
        currentPassword,
        newPassword,
        confirmPassword
      );
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFieldErrors({});
      setStatusMsg({
        type: "success",
        text:
          res.message ||
          "Password changed successfully. Existing sessions have been invalidated; redirecting to login...",
      });
      setTimeout(() => {
        router.replace("/admin/login");
      }, 1800);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to update password.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Change Administrator Password">
      <div style={{ maxWidth: "560px" }}>
        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: "var(--radius-lg)",
            padding: "2rem",
            border: "1px solid var(--color-border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <h2 style={{ fontSize: "1.25rem", color: "var(--color-primary)", marginBottom: "0.4rem" }}>
            Update Account Password
          </h2>
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)", marginBottom: "1.5rem" }}>
            Changing your password invalidates all existing active sessions. You will sign in again with your new password.
          </p>

          {statusMsg.text && (
            <div
              role={statusMsg.type === "error" ? "alert" : "status"}
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "var(--radius-sm)",
                marginBottom: "1.25rem",
                fontSize: "0.875rem",
                backgroundColor:
                  statusMsg.type === "error"
                    ? "rgba(220, 38, 38, 0.1)"
                    : "rgba(22, 163, 74, 0.12)",
                border:
                  statusMsg.type === "error"
                    ? "1px solid var(--color-danger)"
                    : "1px solid var(--color-success)",
                color:
                  statusMsg.type === "error"
                    ? "var(--color-danger)"
                    : "var(--color-success)",
              }}
            >
              {statusMsg.type === "success" ? "✓ " : ""}
              {statusMsg.text}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <PasswordInput
              id="chg-current-password"
              label="Current Password *"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              autoComplete="current-password"
              error={fieldErrors.currentPassword}
              required
            />

            <PasswordInput
              id="chg-new-password"
              label="New Password (min 12 characters) *"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
              autoComplete="new-password"
              error={fieldErrors.newPassword}
              required
            />

            <PasswordInput
              id="chg-confirm-password"
              label="Confirm New Password *"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              error={fieldErrors.confirmPassword}
              required
            />

            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "0.25rem" }}
            >
              {saving ? <span>Updating Password...</span> : <span>Update Password</span>}
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
