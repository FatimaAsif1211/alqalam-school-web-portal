import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const COLLECTION_NAME = "users";

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Error: MONGODB_URI is not defined.");
    process.exit(1);
  }

  const seedPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!seedPassword || seedPassword.length < 12) {
    console.error(
      "Error: ADMIN_SEED_PASSWORD environment variable is required and must be at least 12 characters long."
    );
    process.exit(1);
  }

  console.log("Connecting to database...");
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (!db) {
    console.error("Error: Failed to obtain database reference.");
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(seedPassword, 12);
  const usersCollection = db.collection(COLLECTION_NAME);

  // Synchronize passwordHash for all existing administrators
  const updateResult = await usersCollection.updateMany(
    { role: "admin" },
    { $set: { passwordHash, updatedAt: new Date() } }
  );
  console.log(`Synchronized password for ${updateResult.matchedCount} existing administrator account(s).`);

  // Ensure admin1@alqalam.edu also exists so either email works
  const admin1 = await usersCollection.findOne({ email: "admin1@alqalam.edu" });
  if (!admin1) {
    console.log("Creating admin1@alqalam.edu...");
    await usersCollection.insertOne({
      name: "Admin 1",
      email: "admin1@alqalam.edu",
      passwordHash,
      role: "admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log("admin1@alqalam.edu created successfully.");
  }

  const allAdmins = await usersCollection.find({ role: "admin" }).toArray();
  console.log("\n--- SEED COMPLETED ---");
  console.log("The following administrator account(s) are now ready to log in:");
  for (const admin of allAdmins) {
    console.log(` - Email: ${admin.email}`);
  }
  console.log(`Password: (set from ADMIN_SEED_PASSWORD in .env.local)\n`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
