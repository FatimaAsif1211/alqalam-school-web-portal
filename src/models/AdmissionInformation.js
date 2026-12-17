import mongoose from "mongoose";

const admissionInformationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "",
      trim: true,
    },
    procedure: {
      type: String,
      required: true,
      trim: true,
    },
    documents: {
      type: String,
      required: true,
      trim: true,
    },
    schedule: {
      type: String,
      required: true,
      trim: true,
    },
    classesAvailable: {
      type: String,
      default: "",
      trim: true,
    },
    eligibility: {
      type: String,
      default: "",
      trim: true,
    },
    instructions: {
      type: String,
      default: "",
      trim: true,
    },
    session: {
      type: String,
      default: "",
      trim: true,
    },
    statusNotice: {
      type: String,
      default: "",
      trim: true,
    },
    officeHours: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    collection: "admissioninformations",
    timestamps: true,
  }
);

admissionInformationSchema.index({ order: 1, createdAt: 1 });

export const AdmissionInformation =
  mongoose.models.AdmissionInformation ||
  mongoose.model("AdmissionInformation", admissionInformationSchema, "admissioninformations");
