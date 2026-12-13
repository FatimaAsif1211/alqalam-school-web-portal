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
  },
  {
    collection: "schoolprofiles",
    timestamps: true,
  }
);

export const SchoolProfile =
  mongoose.models.SchoolProfile ||
  mongoose.model("SchoolProfile", schoolProfileSchema, "schoolprofiles");
