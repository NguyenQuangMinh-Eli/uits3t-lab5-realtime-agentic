import mongoose from 'mongoose';

export async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error(
      'MONGODB_URI is not set. Configure .env (see .env.example) with a MongoDB Atlas or local Replica Set URI.'
    );
  }

  // Mongoose 8 native async connection (modern MongoDB driver defaults only)
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000
  });

  return mongoose.connection;
}

export async function checkReplicaSetSupport() {
  try {
    const adminDb = mongoose.connection.db?.admin();
    if (!adminDb) return { supported: false, setName: null };
    const hello = await adminDb.command({ hello: 1 });
    return {
      supported: Boolean(hello.setName),
      setName: hello.setName || null
    };
  } catch {
    return { supported: false, setName: null };
  }
}
