import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  uri: string | null;
}

declare global {
  // eslint-disable-next-line no-var
  var adminMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.adminMongooseCache ?? {
  conn: null,
  promise: null,
  uri: null,
};
global.adminMongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('MONGODB_URI is not set in .env.local. Paste your MongoDB connection string and restart the server.');
  }

  // Reconnect if MONGODB_URI changed between reloads
  if (cached.conn && cached.uri === uri && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (cached.uri !== uri || !cached.promise) {
    if (cached.conn && cached.uri !== uri) {
      await mongoose.disconnect().catch(() => {});
      cached.conn = null;
    }
    cached.uri = uri;
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    cached.conn = null;
    throw err;
  }

  return cached.conn;
}

export function getDatabaseName(): string {
  return mongoose.connection?.db?.databaseName || mongoose.connection?.name || 'unknown';
}
