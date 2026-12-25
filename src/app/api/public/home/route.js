import { connectToDatabase } from "@/lib/db";
import {
  SchoolProfile,
  Announcement,
  EventModel,
  Gallery,
  AdmissionInformation,
} from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";
import { withCache } from "@/lib/cache";

/**
 * Returns public home page summary.
 */
async function getHandler() {
  try {
    await connectToDatabase();

    const [profile, announcements, events, galleryItems, admission] = await Promise.all([
      SchoolProfile.findOne().sort({ updatedAt: -1, createdAt: -1 }).lean(),
      Announcement.find({ status: "published" })
        .sort({ publishDate: -1, createdAt: -1 })
        .limit(3)
        .select("title description category image publishDate createdAt")
        .lean(),
      EventModel.find({ status: "published" })
        .sort({ date: 1 })
        .limit(3)
        .select("title description date location coverImage")
        .lean(),
      Gallery.find({ status: "published" })
        .sort({ createdAt: -1 })
        .limit(6)
        .select("title caption imageUrl category event")
        .lean(),
      AdmissionInformation.findOne().sort({ order: 1, createdAt: 1 }).lean(),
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
              timingsSummer: profile.timingsSummer || "",
              timingsWinter: profile.timingsWinter || "",
              officeTimings: profile.officeTimings || "",
              contact: profile.contact,
              phone: profile.phone,
              alternatePhone: profile.alternatePhone || "",
              email: profile.email,
              admissionsEmail: profile.admissionsEmail || "",
              address: profile.address,
              logo: profile.logo,
              tagline: profile.tagline || "",
              motto: profile.motto || "",
              affiliation: profile.affiliation || "",
              mapUrl: profile.mapUrl || "",
              mapEmbedUrl: profile.mapEmbedUrl || "",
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

getHandler.cacheName = "/api/public/home";
export const GET = withCache(getHandler);
