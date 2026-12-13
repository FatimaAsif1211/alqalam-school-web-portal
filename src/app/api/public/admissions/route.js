import { connectToDatabase } from "@/lib/db";
import { AdmissionInformation } from "@/models";
import { successResponse, serverErrorResponse } from "@/lib/api-response";

/**
 * Returns admission information documents sorted by order for public visitors.
 */
export async function GET() {
  try {
    await connectToDatabase();

    const admissionSteps = await AdmissionInformation.find().sort({ order: 1, createdAt: 1 });

    const payload = {
      steps: admissionSteps,
      guidance: {
        isPhysicalOnly: true,
        summary:
          "All admissions must be completed in person at the Al-Qalam Grammar School office. Online applications, online fee payments, and online document submissions are not accepted.",
        instructions: [
          "1. Review available classes, eligibility criteria, and required documents listed above.",
          "2. Visit the Al-Qalam Grammar School administrative office during regular school hours.",
          "3. Collect and complete the official physical admission form.",
          "4. Submit required original and photocopy documentation directly to the admissions desk.",
          "5. Attend the scheduled student and parent interview as instructed by school administration.",
        ],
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
