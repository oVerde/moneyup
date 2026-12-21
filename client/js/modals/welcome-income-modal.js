import { autoDefineBudgetsOnServer, updateIncomeOnServer } from '../api/server-requests.js';
import { applicationData, refreshScreen } from '../core/state.js';
import { showNotificationMessage } from '../utilities/notifications.js';

export function prepareWelcomeIncomeModal() {
  const incomeInput = document.getElementById('welcome-income-amount');
  const autoDefineCheckbox = document.getElementById('welcome-auto-define');
  if (!incomeInput) {
    return;
  }

  incomeInput.value = '0.00';
  if (autoDefineCheckbox) {
    autoDefineCheckbox.checked = true;
  }
  incomeInput.focus();
  incomeInput.select();
}

export function setupWelcomeIncomeModal(closeModal) {
  const welcomeModal = document.getElementById('modal-welcome-income');
  const welcomeForm = document.getElementById('welcome-income-form');
  const incomeInput = document.getElementById('welcome-income-amount');
  const autoDefineCheckbox = document.getElementById('welcome-auto-define');

  if (welcomeModal) {
    welcomeModal.addEventListener('click', (event) => {
      const presetButton = event.target.closest('[data-preset-income]');
      if (!presetButton || !incomeInput) {
        return;
      }

      incomeInput.value = Number(presetButton.getAttribute('data-preset-income')).toFixed(2);
      incomeInput.focus();
    });
  }

  if (welcomeForm) {
    welcomeForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const nextIncome = Number(incomeInput.value);
      if (!Number.isFinite(nextIncome) || nextIncome <= 0) {
        showNotificationMessage(
          'Please enter your monthly income (greater than 0) to continue.',
          'error'
        );
        incomeInput.focus();
        incomeInput.select();
        return;
      }

      try {
        const incomeResponse = await updateIncomeOnServer(nextIncome);
        applicationData.monthlyIncome = incomeResponse.user.monthlyIncome;

        if (autoDefineCheckbox && autoDefineCheckbox.checked) {
          const budgetsResponse = await autoDefineBudgetsOnServer();
          applicationData.categories = budgetsResponse.categories;
        }

        closeModal();
        refreshScreen();
        showNotificationMessage('Monthly income saved! You are ready to track.');
      } catch (error) {
        showNotificationMessage(error.message || 'Could not save monthly income.', 'error');
      }
    });
  }
}
