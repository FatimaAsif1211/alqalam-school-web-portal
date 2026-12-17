import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ["CREATE", "UPDATE", "DELETE", "PUBLISH", "UNPUBLISH"],
      required: true,
    },
    resourceType: {
      type: String,
      enum: [
        "User",
        "Announcement",
        "Event",
        "Gallery",
        "Class",
        "Faculty",
        "SchoolProfile",
        "About",
        "AdmissionInformation",
        "ContactMessage",
      ],
      required: true,
    },
    resourceId: {
      type: String,
      required: true,
    },
    resourceTitle: {
      type: String,
      default: "",
      trim: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    adminEmail: {
      type: String,
      default: "",
      trim: true,
    },
    details: {
      type: String,
      default: "",
    },
  },
  {
    collection: "auditlogs",
    timestamps: true,
  }
);

auditLogSchema.index({ resourceType: 1, createdAt: -1 });
auditLogSchema.index({ adminId: 1, createdAt: -1 });

export const AuditLog =
  mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema, "auditlogs");
