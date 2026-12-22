import { ObjectId } from 'mongodb';
import { getTransactionsCollection } from '../config/database.js';
import { readJsonBody, sendErrorResponse, sendJsonResponse } from '../helpers/http-helpers.js';
import { roundMoney } from '../helpers/money-helpers.js';

export function formatTransaction(transactionDocument) {
  return {
    id: transactionDocument._id.toString(),
    title: transactionDocument.title,
    category: transactionDocument.category,
    description: transactionDocument.description || '',
    value: Number(transactionDocument.value),
    date: transactionDocument.date,
  };
}

export async function handleCreateTransaction(request, response, currentUser) {
  const requestBody = await readJsonBody(request);
  const title = String(requestBody.title || '').trim();
  const category = String(requestBody.category || '').trim();
  const description = String(requestBody.description || '').trim();
  const value = Number(requestBody.value);

  if (!title || !category || !Number.isFinite(value) || value === 0) {
    sendErrorResponse(response, 400, 'Please provide a title, category, and non-zero value.');
    return;
  }

  const newTransaction = {
    userId: currentUser._id,
    title,
    category,
    description,
    value: roundMoney(value),
    date: new Date().toISOString(),
  };

  const insertResult = await getTransactionsCollection().insertOne(newTransaction);
  sendJsonResponse(response, 201, {
    transaction: formatTransaction({ ...newTransaction, _id: insertResult.insertedId }),
  });
}

export async function handleDeleteTransaction(response, currentUser, transactionId) {
  if (!ObjectId.isValid(transactionId)) {
    sendErrorResponse(response, 400, 'Invalid transaction ID.');
    return;
  }

  const deleteResult = await getTransactionsCollection().deleteOne({
    _id: new ObjectId(transactionId),
    userId: currentUser._id,
  });

  if (deleteResult.deletedCount === 0) {
    sendErrorResponse(response, 404, 'Transaction not found.');
    return;
  }

  sendJsonResponse(response, 200, { success: true, id: transactionId });
}
