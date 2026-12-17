import { connectToDatabase } from "@/lib/db";
import {
  Faculty,
  ClassModel,
  Announcement,
  EventModel,
  Gallery,
  ContactMessage,
} from "@/models";
import { requireActiveAdmin, AuthError } from "@/lib/auth";
import {
  successResponse,
  errorResponse,
  serverErrorResponse,
} from "@/lib/api-response";

/**
 * Returns admin dashboard summary.
 * @param {Request} request
 */
export async function GET(request) {
  try {
    await requireActiveAdmin(request);

    await connectToDatabase();

    const [
      totalFaculty,
      totalClasses,
      publishedClasses,
      draftClasses,
      totalAnnouncements,
      publishedAnnouncements,
      draftAnnouncements,
      totalEvents,
      publishedEvents,
      draftEvents,
      totalGalleryItems,
      publishedGalleryItems,
      draftGalleryItems,
      totalMessages,
      unreadMessages,
      recentMessages,
      recentAnnouncements,
    ] = await Promise.all([
      Faculty.countDocuments(),
      ClassModel.countDocuments(),
      ClassModel.countDocuments({ status: "published" }),
      ClassModel.countDocuments({ status: "draft" }),
      Announcement.countDocuments(),
      Announcement.countDocuments({ status: "published" }),
      Announcement.countDocuments({ status: "draft" }),
      EventModel.countDocuments(),
      EventModel.countDocuments({ status: "published" }),
      EventModel.countDocuments({ status: "draft" }),
      Gallery.countDocuments(),
      Gallery.countDocuments({ status: "published" }),
      Gallery.countDocuments({ status: "draft" }),
      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ isRead: false }),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5).select("-__v"),
      Announcement.find().sort({ createdAt: -1 }).limit(5).select("-__v"),
    ]);

    return successResponse(
      {
        summary: {
          faculty: { total: totalFaculty },
          classes: {
            total: totalClasses,
            published: publishedClasses,
            draft: draftClasses,
          },
          announcements: {
            total: totalAnnouncements,
            published: publishedAnnouncements,
            draft: draftAnnouncements,
          },
          events: {
            total: totalEvents,
            published: publishedEvents,
            draft: draftEvents,
          },
          gallery: {
            total: totalGalleryItems,
            published: publishedGalleryItems,
            draft: draftGalleryItems,
          },
          messages: {
            total: totalMessages,
            unread: unreadMessages,
            read: totalMessages - unreadMessages,
          },
        },
        recentMessages,
        recentAnnouncements,
      },
      "Admin dashboard summary retrieved successfully"
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.statusCode);
    }
    return serverErrorResponse(error);
  }
}
