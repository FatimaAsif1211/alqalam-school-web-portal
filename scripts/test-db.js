import mongoose from "mongoose";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Error: MONGODB_URI is not defined.");
    process.exit(1);
  }

  console.log("Connecting to database...");
  await mongoose.connect(uri);
  console.log("Connected successfully to database:", mongoose.connection.name);

  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log("Available collections:");
  for (const c of collections) {
    const count = await mongoose.connection.db.collection(c.name).countDocuments();
    console.log(` - ${c.name}: ${count} documents`);
  }

  await mongoose.disconnect();
  console.log("Disconnected.");
}

main().catch((err) => {
  console.error("Connection failed:", err.message);
  process.exit(1);
});
