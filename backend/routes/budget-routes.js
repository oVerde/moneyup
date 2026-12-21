import { getUsersCollection } from '../config/database.js';
import { readJsonBody, sendErrorResponse, sendJsonResponse } from '../helpers/http-helpers.js';
import { roundMoney } from '../helpers/money-helpers.js';

const BUDGET_ALLOCATION_RATIO = 0.8;
const PRIORITY_ALLOCATION_WEIGHTS = [0.34, 0.24, 0.18, 0.14, 0.1];
const FALLBACK_ALLOCATION_WEIGHT = 0.1;

export async function handleUpdateCategoryLimit(request, response, currentUser, categoryKey) {
  const requestBody = await readJsonBody(request);
  const nextLimit = Number(requestBody.limit);

  if (!Number.isFinite(nextLimit) || nextLimit < 0) {
    sendErrorResponse(response, 400, 'Limit must be a valid non-negative number.');
    return;
  }

  const updatedCategories = (currentUser.categories || []).map((category) => ({ ...category }));
  const targetCategory = updatedCategories.find((category) => category.key === categoryKey);

  if (!targetCategory) {
    sendErrorResponse(response, 404, 'Budget category not found.');
    return;
  }

  targetCategory.limit = roundMoney(nextLimit);
  await getUsersCollection().updateOne(
    { _id: currentUser._id },
    { $set: { categories: updatedCategories } }
  );

  sendJsonResponse(response, 200, { category: targetCategory });
}

export async function handleUpdateCategoryPriority(request, response, currentUser) {
  const requestBody = await readJsonBody(request);
  if (!Array.isArray(requestBody.orderedKeys) || requestBody.orderedKeys.length === 0) {
    sendErrorResponse(response, 400, 'Please provide orderedKeys as an array of category keys.');
    return;
  }

  const priorityByKey = new Map(
    requestBody.orderedKeys.map((categoryKey, index) => [categoryKey, index + 1])
  );

  const updatedCategories = (currentUser.categories || [])
    .map((category) => ({
      ...category,
      priority: priorityByKey.get(category.key) ?? category.priority,
    }))
    .sort((first, second) => first.priority - second.priority);

  await getUsersCollection().updateOne(
    { _id: currentUser._id },
    { $set: { categories: updatedCategories } }
  );

  sendJsonResponse(response, 200, { categories: updatedCategories });
}

export async function handleAutoDefineBudgets(response, currentUser) {
  const sortedCategories = (currentUser.categories || [])
    .map((category) => ({ ...category }))
    .sort((first, second) => first.priority - second.priority);

  const moneyToAllocate = Math.max(
    0,
    Number(currentUser.monthlyIncome || 0) * BUDGET_ALLOCATION_RATIO
  );

  sortedCategories.forEach((category, index) => {
    const allocationWeight = PRIORITY_ALLOCATION_WEIGHTS[index] ?? FALLBACK_ALLOCATION_WEIGHT;
    category.limit = roundMoney(moneyToAllocate * allocationWeight);
  });

  await getUsersCollection().updateOne(
    { _id: currentUser._id },
    { $set: { categories: sortedCategories } }
  );

  sendJsonResponse(response, 200, { categories: sortedCategories });
}
