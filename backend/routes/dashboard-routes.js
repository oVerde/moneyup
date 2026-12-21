import { DEFAULT_CATEGORIES } from '../config/constants.js';
import { getTransactionsCollection, getUsersCollection } from '../config/database.js';
import { readJsonBody, sendErrorResponse, sendJsonResponse } from '../helpers/http-helpers.js';
import { roundMoney } from '../helpers/money-helpers.js';
import { formatTransaction } from './transaction-routes.js';

export function formatPublicUser(userDocument) {
  return {
    id: userDocument._id.toString(),
    name: userDocument.name,
    email: userDocument.email,
    monthlyIncome: Number(userDocument.monthlyIncome || 0),
  };
}

export async function buildDashboardPayload(userDocument) {
  const userTransactions = await getTransactionsCollection()
    .find({ userId: userDocument._id })
    .sort({ date: -1 })
    .toArray();

  const sortedCategories = [...(userDocument.categories || [])].sort(
    (first, second) => first.priority - second.priority
  );

  return {
    user: formatPublicUser(userDocument),
    categories: sortedCategories,
    transactions: userTransactions.map(formatTransaction),
  };
}

export async function handleGetDashboard(response, currentUser) {
  const dashboardData = await buildDashboardPayload(currentUser);
  sendJsonResponse(response, 200, dashboardData);
}

export async function handleUpdateIncome(request, response, currentUser) {
  const requestBody = await readJsonBody(request);
  const nextIncome = Number(requestBody.monthlyIncome);

  if (!Number.isFinite(nextIncome) || nextIncome < 0) {
    sendErrorResponse(response, 400, 'Monthly income must be a valid non-negative number.');
    return;
  }

  const roundedIncome = roundMoney(nextIncome);
  await getUsersCollection().updateOne(
    { _id: currentUser._id },
    { $set: { monthlyIncome: roundedIncome } }
  );

  sendJsonResponse(response, 200, {
    user: formatPublicUser({ ...currentUser, monthlyIncome: roundedIncome }),
  });
}

export async function handleResetAccountData(response, currentUser) {
  const zeroCategories = DEFAULT_CATEGORIES.map((category) => ({ ...category, limit: 0 }));

  await getUsersCollection().updateOne(
    { _id: currentUser._id },
    { $set: { monthlyIncome: 0, categories: zeroCategories } }
  );
  await getTransactionsCollection().deleteMany({ userId: currentUser._id });

  sendJsonResponse(response, 200, {
    user: formatPublicUser({ ...currentUser, monthlyIncome: 0 }),
    categories: zeroCategories,
    transactions: [],
  });
}
