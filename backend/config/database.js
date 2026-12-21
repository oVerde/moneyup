import { MongoClient } from 'mongodb';

const DATABASE_URL = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DATABASE_NAME = process.env.MONGODB_DB_NAME || 'moneyup';

const mongoClient = new MongoClient(DATABASE_URL);
let database = null;

export async function connectToDatabase() {
  if (database) {
    return database;
  }

  await mongoClient.connect();
  database = mongoClient.db(DATABASE_NAME);

  await Promise.all([
    database.collection('users').createIndex({ email: 1 }, { unique: true }),
    database.collection('transactions').createIndex({ userId: 1, date: -1 }),
    database.collection('sessions').createIndex({ token: 1 }, { unique: true }),
  ]);

  console.log(`Connected to MongoDB (${DATABASE_NAME})`);
  return database;
}

export function getUsersCollection() {
  return database.collection('users');
}

export function getTransactionsCollection() {
  return database.collection('transactions');
}

export function getSessionsCollection() {
  return database.collection('sessions');
}

export async function closeDatabaseConnection() {
  await mongoClient.close();
  database = null;
}
