import newman from "newman";
import bcrypt from "bcryptjs";
import { connectTestDb, disconnectTestDb } from "./testDb.js";

async function main() {
  const baseUrl = process.env.PLAYWRIGHT_BASE_URL || process.env.API_BASE_URL || "http://127.0.0.1:3100";
  const db = await connectTestDb();
  const adminEmail = `newman_admin_${Date.now()}@alqalam.test`;
  const adminPassword = "NewmanAdminPass123!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const ins = await db.collection("users").insertOne({
    name: "Newman Test Admin",
    email: adminEmail,
    passwordHash,
    role: "admin",
    mustChangePassword: false,
    tokenVersion: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  try {
    await new Promise((resolve, reject) => {
      newman.run(
        {
          collection: "docs/postman/alqalam-school-portal.postman_collection.json",
          reporters: "cli",
          envVar: [
            { key: "baseUrl", value: baseUrl },
            { key: "adminEmail", value: adminEmail },
            { key: "adminPassword", value: adminPassword },
          ],
        },
        (err, summary) => {
          if (err) return reject(err);
          if (summary.run.failures && summary.run.failures.length > 0) {
            return reject(new Error(`Newman had ${summary.run.failures.length} failure(s)`));
          }
          resolve(summary);
        }
      );
    });
  } finally {
    await db.collection("users").deleteOne({ _id: ins.insertedId });
    await db.collection("contactmessages").deleteMany({ email: "postman.parent@example.com" });
    await db.collection("events").deleteMany({ title: "[NEWMAN_TEST] Science Fair" });
    await db.collection("auditlogs").deleteMany({ adminId: ins.insertedId });
    await disconnectTestDb();
  }
}

main().catch((err) => {
  console.error("NEWMAN RUN FAILED:", err.message || err);
  process.exit(1);
});
