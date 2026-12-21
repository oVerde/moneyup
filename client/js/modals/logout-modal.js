import { logoutOnServer } from '../api/server-requests.js';
import { goToAuthenticationPage } from '../core/router.js';
import { clearLoggedInUserData, interfaceState } from '../core/state.js';

export function prepareLogoutModal() {
  const cancelButton = document.getElementById('cancel-logout-button');
  if (cancelButton) {
    cancelButton.focus();
  }
}

export function setupLogoutModal(closeModal) {
  const confirmButton = document.getElementById('confirm-logout-button');
  if (!confirmButton) {
    return;
  }

  confirmButton.addEventListener('click', async () => {
    try {
      if (interfaceState.authenticationToken) {
        await logoutOnServer();
      }
    } catch {
    }

    clearLoggedInUserData();
    interfaceState.isAlertsOpen = false;
    closeModal();
    goToAuthenticationPage('login');
  });
}
