import { updateIncomeOnServer } from '../api/server-requests.js';
import { applicationData, refreshScreen } from '../core/state.js';
import { showNotificationMessage } from '../utilities/notifications.js';

export function prepareEditIncomeModal() {
  const incomeInput = document.getElementById('income-amount');
  if (!incomeInput) {
    return;
  }

  incomeInput.value = Number(applicationData.monthlyIncome || 0).toFixed(2);
  incomeInput.focus();
  incomeInput.select();
}

export function setupEditIncomeModal(closeModal) {
  const editIncomeForm = document.getElementById('edit-income-form');
  if (!editIncomeForm) {
    return;
  }

  editIncomeForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const nextIncome = Number(document.getElementById('income-amount').value);
    if (!Number.isFinite(nextIncome) || nextIncome < 0) {
      showNotificationMessage('Please enter a valid monthly income.', 'error');
      return;
    }

    try {
      const serverResponse = await updateIncomeOnServer(nextIncome);
      applicationData.monthlyIncome = serverResponse.user.monthlyIncome;
      closeModal();
      refreshScreen();
      showNotificationMessage('Monthly income updated.');
    } catch (error) {
      showNotificationMessage(error.message || 'Could not update income.', 'error');
    }
  });
}
