import { AuditLog } from "@/models";

/**
 * Records an administrative action for auditability (NFR-11).
 * @param {{
 *   admin: { userId: string, email?: string },
 *   action: "CREATE" | "UPDATE" | "DELETE" | "PUBLISH" | "UNPUBLISH",
 *   resourceType: string,
 *   resourceId: string,
 *   resourceTitle?: string,
 *   details?: string
 * }} params
 */
export async function recordAuditLog({
  admin,
  action,
  resourceType,
  resourceId,
  resourceTitle = "",
  details = "",
}) {
  if (!admin?.userId) return;
  try {
    await AuditLog.create({
      action,
      resourceType,
      resourceId: String(resourceId),
      resourceTitle: String(resourceTitle || "").slice(0, 200),
      adminId: admin.userId,
      adminEmail: admin.email || "",
      details: String(details || "").slice(0, 500),
    });
  } catch (err) {
    console.error("[AuditLog Error]:", err?.message || err);
  }
}
