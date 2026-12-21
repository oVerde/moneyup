import {
  generateSessionToken,
  getBearerToken,
  hashPassword,
  verifyPassword,
} from '../helpers/authentication-helpers.js';
import { DEFAULT_CATEGORIES } from '../config/constants.js';
import { getSessionsCollection, getUsersCollection } from '../config/database.js';
import { readJsonBody, sendErrorResponse, sendJsonResponse } from '../helpers/http-helpers.js';
import { buildDashboardPayload } from './dashboard-routes.js';

async function createUserSession(userId) {
  const token = generateSessionToken();
  await getSessionsCollection().insertOne({
    token,
    userId,
    createdAt: new Date().toISOString(),
  });
  return token;
}

export async function handleRegisterUser(request, response) {
  const requestBody = await readJsonBody(request);
  const name = String(requestBody.name || '').trim();
  const email = String(requestBody.email || '').trim().toLowerCase();
  const password = String(requestBody.password || '');

  if (!name || !email || !password) {
    sendErrorResponse(response, 400, 'Please fill in name, email, and password.');
    return;
  }

  const usersCollection = getUsersCollection();
  const existingUser = await usersCollection.findOne({ email });
  if (existingUser) {
    sendErrorResponse(response, 409, 'An account with this email already exists.');
    return;
  }

  const newUserDocument = {
    name,
    email,
    passwordHash: hashPassword(password),
    monthlyIncome: 0,
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category, limit: 0 })),
    createdAt: new Date().toISOString(),
  };

  const insertResult = await usersCollection.insertOne(newUserDocument);
  const savedUser = { ...newUserDocument, _id: insertResult.insertedId };
  const token = await createUserSession(savedUser._id);
  const dashboardData = await buildDashboardPayload(savedUser);

  sendJsonResponse(response, 201, { token, ...dashboardData });
}

export async function handleLoginUser(request, response) {
  const requestBody = await readJsonBody(request);
  const email = String(requestBody.email || '').trim().toLowerCase();
  const password = String(requestBody.password || '');

  if (!email || !password) {
    sendErrorResponse(response, 400, 'Please enter your email and password.');
    return;
  }

  const user = await getUsersCollection().findOne({ email });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    sendErrorResponse(response, 401, 'Invalid email or password.');
    return;
  }

  const token = await createUserSession(user._id);
  const dashboardData = await buildDashboardPayload(user);

  sendJsonResponse(response, 200, { token, ...dashboardData });
}

export async function handleLogoutUser(request, response) {
  const token = getBearerToken(request);
  if (token) {
    await getSessionsCollection().deleteOne({ token });
  }
  sendJsonResponse(response, 200, { success: true });
}
