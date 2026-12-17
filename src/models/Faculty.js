import mongoose from "mongoose";

const facultySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    designation: {
      type: String,
      required: true,
      default: "Teacher",
      trim: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    qualification: {
      type: String,
      default: "",
      trim: true,
    },
    biography: {
      type: String,
      default: "",
    },
    photograph: {
      type: String,
      default: "",
    },
    department: {
      type: String,
      default: "",
      trim: true,
    },
    experience: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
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
    collection: "faculties",
    timestamps: true,
  }
);

facultySchema.index({ subject: 1, name: 1 });

export const Faculty =
  mongoose.models.Faculty || mongoose.model("Faculty", facultySchema, "faculties");
