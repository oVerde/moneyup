import { resetAccountOnServer } from '../api/server-requests.js';
import { applicationData, refreshScreen } from '../core/state.js';
import { showNotificationMessage } from '../utilities/notifications.js';

export function prepareResetModal() {
  const cancelButton = document.getElementById('cancel-reset-button');
  if (cancelButton) {
    cancelButton.focus();
  }
}

export function setupResetModal(closeModal) {
  const confirmButton = document.getElementById('confirm-reset-button');
  if (!confirmButton) {
    return;
  }

  confirmButton.addEventListener('click', async () => {
    try {
      const serverResponse = await resetAccountOnServer();
      applicationData.monthlyIncome = serverResponse.user.monthlyIncome;
      applicationData.categories = serverResponse.categories;
      applicationData.transactions = serverResponse.transactions;
      closeModal();
      refreshScreen();
      showNotificationMessage('All values and transaction history have been reset.');
    } catch (error) {
      showNotificationMessage(error.message || 'Could not reset account data.', 'error');
    }
  });
}
