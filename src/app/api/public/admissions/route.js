import { connectToDatabase } from "@/lib/db";
import { AdmissionInformation } from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";
import { withCache } from "@/lib/cache";

const DEFAULT_PHYSICAL_INSTRUCTIONS = [
  "1. Review available classes, eligibility criteria, and required documents listed on this page.",
  "2. Visit the Al-Qalam Grammar School administrative office during regular school hours.",
  "3. Collect and complete the official physical admission form at the school office.",
  "4. Submit required original and photocopy documentation directly to the admissions desk.",
  "5. Attend the scheduled student assessment and parent interview as instructed by school administration.",
];

/**
 * Returns admission information documents sorted by order for public visitors.
 * Physical admission instructions are derived from administrator-managed records.
 */
async function getHandler() {
  try {
    await connectToDatabase();

    const admissionSteps = await AdmissionInformation.find().sort({ order: 1, createdAt: 1 });

    // Extract admin-managed instructions, session, statusNotice, and officeHours from DB records
    const customInstructions = admissionSteps
      .map((s) => (s.instructions || "").trim())
      .filter(Boolean)
      .flatMap((text) =>
        text
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
      );

    const metaSource = admissionSteps.find(
      (s) => s.session || s.statusNotice || s.officeHours
    );

    const payload = {
      steps: admissionSteps,
      guidance: {
        isPhysicalOnly: true,
        session: metaSource?.session || "",
        statusNotice: metaSource?.statusNotice || "",
        officeHours: metaSource?.officeHours || "",
        summary:
          "All admissions are conducted strictly in person at the Al-Qalam Grammar School office. Online admission applications and online fee payments are not accepted.",
        instructions:
          customInstructions.length > 0
            ? customInstructions
            : DEFAULT_PHYSICAL_INSTRUCTIONS,
      },
    };

    return successResponse(
      payload,
      "Admission information retrieved successfully",
      200,
      { total: admissionSteps.length }
    );
  } catch (error) {
    return serverErrorResponse(error);
  }
}

getHandler.cacheName = "/api/public/admissions";
export const GET = withCache(getHandler);
