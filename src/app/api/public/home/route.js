import { connectToDatabase } from "@/lib/db";
import {
  SchoolProfile,
  Announcement,
  EventModel,
  Gallery,
  AdmissionInformation,
} from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";

/**
 * Returns public home page summary.
 */
export async function GET() {
  try {
    await connectToDatabase();

    const [profile, announcements, events, galleryItems, admission] = await Promise.all([
      SchoolProfile.findOne().sort({ createdAt: -1 }),
      Announcement.find({ status: "published" })
        .sort({ publishDate: -1, createdAt: -1 })
        .limit(3)
        .select("title description image publishDate createdAt"),
      EventModel.find({ status: "published" })
        .sort({ date: 1 })
        .limit(3)
        .select("title description date location coverImage"),
      Gallery.find({ status: "published" })
        .sort({ createdAt: -1 })
        .limit(6)
        .select("title imageUrl category event"),
      AdmissionInformation.findOne().sort({ createdAt: -1 }),
    ]);

    return successResponse(
      {
        school: profile
          ? {
              name: profile.name,
              campus: profile.campus,
              introduction: profile.introduction,
              mission: profile.mission,
              vision: profile.vision,
              leadershipMessage: profile.leadershipMessage,
              timings: profile.timings,
              contact: profile.contact,
              phone: profile.phone,
              email: profile.email,
              address: profile.address,
              logo: profile.logo,
            }
          : null,
        featuredAnnouncements: announcements,
        upcomingEvents: events,
        galleryPreview: galleryItems,
        admissionOverview: admission
          ? {
              procedure: admission.procedure,
              schedule: admission.schedule,
              documents: admission.documents,
              notice:
                "Admissions are conducted strictly in person at the school campus office. Online submission is not required.",
            }
          : null,
      },
      "Home page summary retrieved successfully"
    );
  } catch (error) {
    return serverErrorResponse(error);
  }
}
