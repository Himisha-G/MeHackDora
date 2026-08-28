import { MongoClient, type Db } from "mongodb";

let client: MongoClient | undefined;
let db: Db | undefined;

export async function getDb(): Promise<Db> {
  if (db) {
    return db;
  }

  const uri = process.env["MONGODB_URI"];
  if (!uri) {
    throw new Error("MONGODB_URI is not set in environment variables");
  }

  const dbName = process.env["MONGODB_DB"] || "mehackdora";

  client = new MongoClient(uri);
  await client.connect();

  db = client.db(dbName);

  console.log(`Connected to MongoDB database: ${dbName}`);

  return db;
}