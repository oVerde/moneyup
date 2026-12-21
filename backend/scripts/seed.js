import '../config/environment.js';
import { hashPassword } from '../helpers/authentication-helpers.js';
import { DEFAULT_CATEGORIES } from '../config/constants.js';
import {
  closeDatabaseConnection,
  connectToDatabase,
  getSessionsCollection,
  getTransactionsCollection,
  getUsersCollection,
} from '../config/database.js';

const DEMONSTRATION_USER_EMAIL = 'joao@moneyup.pt';
const DEMONSTRATION_USER_PASSWORD = 'password123';

const DEMONSTRATION_TRANSACTIONS = [
  {
    title: 'Pingo Doce Coimbra',
    category: 'food',
    description: 'Weekly groceries and fresh produce',
    value: 190.63,
    date: '2026-10-24T18:10:00.000Z',
  },
  {
    title: 'SMTUC Monthly Pass',
    category: 'transport',
    description: 'Public transit pass',
    value: 30.37,
    date: '2026-10-22T09:15:00.000Z',
  },
  {
    title: 'Alma Shopping',
    category: 'leisure',
    description: 'Cinema tickets and snacks',
    value: 16.83,
    date: '2026-10-24T15:30:00.000Z',
  },
  {
    title: 'Refund — Ticket Swap',
    category: 'leisure',
    description: 'Money received from friend',
    value: -16.83,
    date: '2026-10-21T20:00:00.000Z',
  },
  {
    title: 'Electricity Share',
    category: 'home',
    description: 'Monthly apartment utility bill',
    value: 38.13,
    date: '2026-10-19T11:45:00.000Z',
  },
  {
    title: 'Pharmacy',
    category: 'health',
    description: 'Vitamins and cold medicine',
    value: 18.53,
    date: '2026-10-17T14:20:00.000Z',
  },
  {
    title: 'Bookstore & Coffee',
    category: 'leisure',
    description: 'Design reference book',
    value: 18.53,
    date: '2026-10-14T16:40:00.000Z',
  },
];

async function seedDemonstrationDatabase() {
  await connectToDatabase();

  const usersCollection = getUsersCollection();
  const transactionsCollection = getTransactionsCollection();
  const sessionsCollection = getSessionsCollection();

  const existingDemonstrationUser = await usersCollection.findOne({ email: DEMONSTRATION_USER_EMAIL });
  if (existingDemonstrationUser) {
    await transactionsCollection.deleteMany({ userId: existingDemonstrationUser._id });
    await sessionsCollection.deleteMany({ userId: existingDemonstrationUser._id });
    await usersCollection.deleteOne({ _id: existingDemonstrationUser._id });
  }

  const insertResult = await usersCollection.insertOne({
    name: 'João',
    email: DEMONSTRATION_USER_EMAIL,
    passwordHash: hashPassword(DEMONSTRATION_USER_PASSWORD),
    monthlyIncome: 950,
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    createdAt: new Date().toISOString(),
  });

  const transactionsToInsert = DEMONSTRATION_TRANSACTIONS.map((transaction) => ({
    ...transaction,
    userId: insertResult.insertedId,
  }));
  await transactionsCollection.insertMany(transactionsToInsert);

  console.log(
    `Seed complete! Demonstration account: ${DEMONSTRATION_USER_EMAIL} / ${DEMONSTRATION_USER_PASSWORD}`
  );
}

seedDemonstrationDatabase()
  .catch((error) => {
    console.error('Failed to seed database:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabaseConnection();
  });
