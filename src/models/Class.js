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
    grades: {
      type: String,
      default: "",
      trim: true,
    },
    ageGroup: {
      type: String,
      default: "",
      trim: true,
    },
    subjects: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    collection: "classes",
    timestamps: true,
  }
);

classSchema.index({ status: 1, name: 1 });

export const ClassModel =
  mongoose.models.ClassModel || mongoose.model("ClassModel", classSchema, "classes");
