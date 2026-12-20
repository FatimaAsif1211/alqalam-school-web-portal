import mongoose from "mongoose";

/**
 * Extracts the database name from a MongoDB connection string (supports mongodb://,
 * multi-host replica set URIs, and mongodb+srv://).
 */
function extractDbName(uri) {
  const match = uri.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]*)/i);
  return match ? match[1].trim() : "";
}

/**
 * Derives an isolated test database URI so production data in alqalam_school is never touched.
 * Prefers MONGODB_TEST_URI if explicitly configured; otherwise rewrites the database name
 * in MONGODB_URI to "alqalam_school_test".
 */
export function getTestMongoUri() {
  const explicit = (process.env.MONGODB_TEST_URI || "").trim();
  if (explicit) {
    return explicit;
  }

  const base = (process.env.MONGODB_URI || "").trim();
  if (!base) {
    throw new Error("MONGODB_TEST_URI or MONGODB_URI must be set to run database integration tests.");
  }

  const match = base.match(/^(mongodb(?:\+srv)?:\/\/[^/]+\/)([^?]*)(\?.*)?$/i);
  if (!match) {
    throw new Error("MONGODB_URI does not match expected mongodb:// or mongodb+srv:// format.");
  }

  const currentDb = match[2].trim();
  const testDbName = currentDb && currentDb.includes("test") ? currentDb : "alqalam_school_test";
  return `${match[1]}${testDbName}${match[3] || ""}`;
}

export async function connectTestDb() {
  const uri = getTestMongoUri();
  const dbName = extractDbName(uri);
  if (!dbName.toLowerCase().includes("test")) {
    throw new Error(`Refusing to run destructive test operations on non-test database: ${dbName || "(empty)"}`);
  }

  process.env.MONGODB_URI = uri;
  if (global.mongooseCache) {
    global.mongooseCache.conn = null;
    global.mongooseCache.promise = null;
  }

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  const conn = await mongoose.connect(uri);
  global.mongooseCache = { conn, promise: Promise.resolve(conn) };
  return mongoose.connection.db;
}

export async function disconnectTestDb() {
  if (global.mongooseCache) {
    global.mongooseCache.conn = null;
    global.mongooseCache.promise = null;
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
