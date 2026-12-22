import { interfaceState } from '../core/state.js';

const LIVE_SERVER_URL = 'http://web-dev-grupo08.dei.uc.pt:3000';
const SERVER_BASE_URL = navigator.userAgent.includes('Electron') ? LIVE_SERVER_URL : '';

async function sendServerRequest(endpointPath, httpMethod = 'GET', requestBody = null) {
  const headers = {};

  if (interfaceState.authenticationToken) {
    headers.Authorization = `Bearer ${interfaceState.authenticationToken}`;
  }

  const fetchOptions = { method: httpMethod, headers };

  if (requestBody !== null) {
    headers['Content-Type'] = 'application/json';
    fetchOptions.body = JSON.stringify(requestBody);
  }

  const response = await fetch(`${SERVER_BASE_URL}${endpointPath}`, fetchOptions);
  const responseData = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(responseData.error || 'Server request failed.');
  }

  return responseData;
}

export function loginOnServer(email, password) {
  return sendServerRequest('/api/authentication/login', 'POST', { email, password });
}

export function registerOnServer(name, email, password) {
  return sendServerRequest('/api/authentication/register', 'POST', { name, email, password });
}

export function logoutOnServer() {
  return sendServerRequest('/api/authentication/logout', 'POST');
}

export function updateIncomeOnServer(monthlyIncome) {
  return sendServerRequest('/api/user/income', 'PATCH', { monthlyIncome });
}

export function updateCategoryLimitOnServer(categoryKey, limit) {
  return sendServerRequest(`/api/budgets/${encodeURIComponent(categoryKey)}`, 'PATCH', { limit });
}

export function saveCategoryPriorityOnServer(orderedKeys) {
  return sendServerRequest('/api/budgets/priority', 'PUT', { orderedKeys });
}

export function autoDefineBudgetsOnServer() {
  return sendServerRequest('/api/budgets/auto-define', 'POST');
}

export function createTransactionOnServer(transactionData) {
  return sendServerRequest('/api/transactions', 'POST', transactionData);
}

export function deleteTransactionOnServer(transactionId) {
  return sendServerRequest(`/api/transactions/${encodeURIComponent(transactionId)}`, 'DELETE');
}

export function resetAccountOnServer() {
  return sendServerRequest('/api/application/reset', 'POST');
}
