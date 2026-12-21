import { applicationData, interfaceState, refreshScreen } from './state.js';

function readHashRoute() {
  return window.location.hash.replace(/^#\/?/, '').toLowerCase();
}

export function goToDashboardPage(pageName) {
  interfaceState.currentPage = pageName === 'budgets' ? 'budgets' : 'overview';
  interfaceState.isAlertsOpen = false;
  window.location.hash = `#/${interfaceState.currentPage}`;
  refreshScreen();
}

export function goToAuthenticationPage(modeName) {
  interfaceState.authenticationMode = modeName === 'register' ? 'register' : 'login';
  window.location.hash = `#/${interfaceState.authenticationMode}`;
  refreshScreen();
}

export function applyInitialRoute() {
  const initialHash = readHashRoute();
  if (applicationData.isLoggedIn) {
    interfaceState.currentPage = initialHash === 'budgets' ? 'budgets' : 'overview';
    window.location.hash = `#/${interfaceState.currentPage}`;
    return;
  }

  interfaceState.authenticationMode = initialHash === 'register' ? 'register' : 'login';
  window.location.hash = `#/${interfaceState.authenticationMode}`;
}

export function setupHashNavigation() {
  window.addEventListener('hashchange', () => {
    const hashRoute = readHashRoute();

    if (!applicationData.isLoggedIn) {
      if (hashRoute === 'login' || hashRoute === 'register') {
        interfaceState.authenticationMode = hashRoute;
        refreshScreen();
      }
      return;
    }

    if (hashRoute === 'overview' || hashRoute === 'budgets') {
      interfaceState.currentPage = hashRoute;
      interfaceState.isAlertsOpen = false;
      refreshScreen();
    }
  });
}
