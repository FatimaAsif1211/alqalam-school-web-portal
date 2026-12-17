import mongoose from "mongoose";

const schoolProfileSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
    },
    introduction: {
      type: String,
      default: "",
    },
    mission: {
      type: String,
      default: "",
    },
    vision: {
      type: String,
      default: "",
    },
    leadershipMessage: {
      type: String,
      default: "",
    },
    timings: {
      type: String,
      default: "",
    },
    address: {
      type: String,
      default: "",
    },
    contact: {
      type: String,
      default: "",
    },
    phone: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      default: "",
    },
    logo: {
      type: String,
      default: "",
    },
    alternatePhone: {
      type: String,
      default: "",
      trim: true,
    },
    admissionsEmail: {
      type: String,
      default: "",
      trim: true,
    },
    tagline: {
      type: String,
      default: "",
      trim: true,
    },
    motto: {
      type: String,
      default: "",
      trim: true,
    },
    affiliation: {
      type: String,
      default: "",
      trim: true,
    },
    officeTimings: {
      type: String,
      default: "",
      trim: true,
    },
    timingsSummer: {
      type: String,
      default: "",
      trim: true,
    },
    timingsWinter: {
      type: String,
      default: "",
      trim: true,
    },
    mapUrl: {
      type: String,
      default: "",
      trim: true,
    },
    mapEmbedUrl: {
      type: String,
      default: "",
      trim: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    collection: "schoolprofiles",
    timestamps: true,
  }
);

export const SchoolProfile =
  mongoose.models.SchoolProfile ||
  mongoose.model("SchoolProfile", schoolProfileSchema, "schoolprofiles");
