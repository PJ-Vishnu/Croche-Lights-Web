import { MongoClient, type Db } from 'mongodb';

declare global {
  var mongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoClientPromise() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not configured');
  }

  if (!global.mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });
    global.mongoClientPromise = client.connect().catch((error) => {
      global.mongoClientPromise = undefined;
      throw error;
    });
  }
  return global.mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClientPromise();
  return client.db(process.env.MONGODB_DB || 'croche_lights');
}

export async function closeMongoClient() {
  if (!global.mongoClientPromise) return;
  const clientPromise = global.mongoClientPromise;
  global.mongoClientPromise = undefined;
  try {
    const client = await clientPromise;
    await client.close();
  } catch {
    // The connection error is reported by the caller that initiated it.
  }
}
