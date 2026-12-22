import './config/environment.js';
import http from 'node:http';

import { getLoggedInUser } from './helpers/authentication-helpers.js';
import { connectToDatabase } from './config/database.js';
import { sendErrorResponse, setCorsHeaders } from './helpers/http-helpers.js';
import { handleLoginUser, handleLogoutUser, handleRegisterUser } from './routes/authentication-routes.js';
import {
  handleAutoDefineBudgets,
  handleUpdateCategoryLimit,
  handleUpdateCategoryPriority,
} from './routes/budget-routes.js';
import {
  handleGetDashboard,
  handleResetAccountData,
  handleUpdateIncome,
} from './routes/dashboard-routes.js';
import { handleCreateTransaction, handleDeleteTransaction } from './routes/transaction-routes.js';
import { serveStaticClientFile } from './helpers/static-files.js';

const SERVER_PORT = Number(process.env.PORT || 3000);

async function handleApiRequest(method, pathname, request, response) {
  console.log(`${method} ${pathname}`);

  if (method === 'POST' && pathname === '/api/authentication/register') {
    await handleRegisterUser(request, response);
    return;
  }
  if (method === 'POST' && pathname === '/api/authentication/login') {
    await handleLoginUser(request, response);
    return;
  }
  if (method === 'POST' && pathname === '/api/authentication/logout') {
    await handleLogoutUser(request, response);
    return;
  }

  const currentUser = await getLoggedInUser(request);
  if (!currentUser) {
    sendErrorResponse(response, 401, 'Unauthorized. Please sign in first.');
    return;
  }

  if (method === 'GET' && pathname === '/api/dashboard') {
    await handleGetDashboard(response, currentUser);
    return;
  }
  if (method === 'PATCH' && pathname === '/api/user/income') {
    await handleUpdateIncome(request, response, currentUser);
    return;
  }
  if (method === 'POST' && pathname === '/api/application/reset') {
    await handleResetAccountData(response, currentUser);
    return;
  }
  if (method === 'PUT' && pathname === '/api/budgets/priority') {
    await handleUpdateCategoryPriority(request, response, currentUser);
    return;
  }
  if (method === 'POST' && pathname === '/api/budgets/auto-define') {
    await handleAutoDefineBudgets(response, currentUser);
    return;
  }
  if (method === 'PATCH' && pathname.startsWith('/api/budgets/')) {
    const categoryKey = decodeURIComponent(pathname.slice('/api/budgets/'.length));
    await handleUpdateCategoryLimit(request, response, currentUser, categoryKey);
    return;
  }
  if (method === 'POST' && pathname === '/api/transactions') {
    await handleCreateTransaction(request, response, currentUser);
    return;
  }
  if (method === 'DELETE' && pathname.startsWith('/api/transactions/')) {
    const transactionId = decodeURIComponent(pathname.slice('/api/transactions/'.length));
    await handleDeleteTransaction(response, currentUser, transactionId);
    return;
  }

  sendErrorResponse(response, 404, 'API route not found.');
}

async function handleIncomingRequest(request, response) {
  setCorsHeaders(response);

  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }

  const parsedUrl = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  try {
    if (pathname.startsWith('/api/')) {
      await handleApiRequest(request.method, pathname, request, response);
      return;
    }
    await serveStaticClientFile(pathname, response);
  } catch (error) {
    console.error('Server error:', error);
    const message = error && error.message ? error.message : 'Internal server error.';
    sendErrorResponse(response, 500, message);
  }
}

async function startServer() {
  await connectToDatabase();
  const server = http.createServer(handleIncomingRequest);

  server.listen(SERVER_PORT, () => {
    console.log(`MoneyUP! server running at http://localhost:${SERVER_PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
