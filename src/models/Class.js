import mongoose from "mongoose";

const classSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    eligibility: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
    },
  },
  {
    collection: "classes",
    timestamps: true,
  }
);

export const ClassModel =
  mongoose.models.ClassModel || mongoose.model("ClassModel", classSchema, "classes");
