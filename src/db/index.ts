import mongoose from "mongoose";

const configuredUrl = process.env.MONGODB_URI;
if (!configuredUrl) throw new Error("MONGODB_URI is required. Set it to your MongoDB Atlas connection string.");
const databaseUrl: string = configuredUrl;

type CachedConnection = { connection: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const globalForMongo = globalThis as typeof globalThis & { __tipicosMongo?: CachedConnection };
const cached = globalForMongo.__tipicosMongo ??= { connection: null, promise: null };

export async function connectDb() {
  if (cached.connection?.connection.readyState === 1) return cached.connection;
  cached.promise ??= mongoose.connect(databaseUrl, { bufferCommands: false });
  try {
    cached.connection = await cached.promise;
    return cached.connection;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
}

export async function disconnectDb() {
  await mongoose.disconnect();
  cached.connection = null;
  cached.promise = null;
}
