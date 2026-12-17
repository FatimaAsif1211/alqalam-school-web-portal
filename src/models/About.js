import mongoose from "mongoose";

const aboutSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "",
      trim: true,
    },
    background: {
      type: String,
      required: true,
      trim: true,
    },
    objectives: {
      type: String,
      required: true,
      trim: true,
    },
    mission: {
      type: String,
      default: "",
    },
    vision: {
      type: String,
      default: "",
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    collection: "about",
    timestamps: true,
  }
);

aboutSchema.index({ order: 1, createdAt: 1 });

export const About = mongoose.models.About || mongoose.model("About", aboutSchema, "about");
