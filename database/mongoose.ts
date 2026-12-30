import mongoose from "mongoose";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

declare global {
  var mongooseCache: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

let cached = global.mongooseCache;

if (!cached) {
  cached = global.mongooseCache = { conn: null, promise: null };
}

export const connectToDatabase = async () => {
  const mongoUri = env.MONGODB_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI must be set within .env");
  }

  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(mongoUri, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    logger.error("Failed to connect to MongoDB", { error: err });
    throw err;
  }

  logger.info("Connected to MongoDB", {
    nodeEnv: process.env.NODE_ENV,
  });

  return cached.conn;
};
