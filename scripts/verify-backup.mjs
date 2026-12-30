import "dotenv/config";
import mongoose from "mongoose";

async function verifyBackupReadiness() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is required to run backup verification.");
    process.exit(1);
  }

  console.log("Connecting to MongoDB to verify collections and indexes...");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

  const db = mongoose.connection.db;
  if (!db) {
    console.error("Database handle unavailable.");
    process.exit(1);
  }

  const collections = await db.listCollections().toArray();
  console.log(`Found ${collections.length} collections:`);

  for (const col of collections) {
    const count = await db.collection(col.name).estimatedDocumentCount();
    const indexes = await db.collection(col.name).indexes();
    console.log(`  - ${col.name}: ~${count} docs, ${indexes.length} indexes`);
  }

  console.log("\nManual Atlas Backup Restore Checklist:");
  console.log("  1. Open MongoDB Atlas -> Project -> Backup -> Snapshots.");
  console.log("  2. Confirm latest snapshot is < 24 hours old.");
  console.log("  3. Restore snapshot to a staging cluster periodically (quarterly).");
  console.log("  4. Run `node scripts/verify-backup.mjs` against the staging URI.");

  await mongoose.disconnect();
}

verifyBackupReadiness().catch((err) => {
  console.error("Backup verification failed:", err.message);
  process.exit(1);
});
