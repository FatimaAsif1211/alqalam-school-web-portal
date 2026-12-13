import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    image: {
      type: String,
      default: "",
    },
    publishDate: {
      type: Date,
      default: Date.now,
    },
    publishedAt: {
      type: Date,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    collection: "announcements",
    timestamps: true,
  }
);

export const Announcement =
  mongoose.models.Announcement ||
  mongoose.model("Announcement", announcementSchema, "announcements");
