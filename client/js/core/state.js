export const applicationData = {
  isLoggedIn: false,
  userName: '',
  monthlyIncome: 0,
  categories: [],
  transactions: [],
};

export const interfaceState = {
  authenticationToken: null,
  authenticationMode: 'login',
  currentPage: 'overview',
  openModalName: null,
  editingCategoryKey: null,
  isAlertsOpen: false,
};

let onRefreshScreen = function () {};

export function setLoggedInUserData(serverResponse) {
  applicationData.isLoggedIn = true;
  applicationData.userName = serverResponse.user.name;
  applicationData.monthlyIncome = serverResponse.user.monthlyIncome;
  applicationData.categories = serverResponse.categories || [];
  applicationData.transactions = serverResponse.transactions || [];
  interfaceState.authenticationToken = serverResponse.token;
}

export function clearLoggedInUserData() {
  applicationData.isLoggedIn = false;
  applicationData.userName = '';
  applicationData.monthlyIncome = 0;
  applicationData.categories = [];
  applicationData.transactions = [];
  interfaceState.authenticationToken = null;
}

export function setRefreshHandler(handler) {
  onRefreshScreen = handler;
}

export function refreshScreen() {
  onRefreshScreen();
}
