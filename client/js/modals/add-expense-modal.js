import { createTransactionOnServer } from '../api/server-requests.js';
import { applicationData, refreshScreen } from '../core/state.js';
import { escapeHtml } from '../utilities/format.js';
import { showNotificationMessage } from '../utilities/notifications.js';
import { getCategoriesByPriority } from '../utilities/summary.js';

export function prepareAddExpenseModal() {
  const categoryDropdown = document.getElementById('expense-category');
  const titleInput = document.getElementById('expense-title');
  if (!categoryDropdown) {
    return;
  }

  categoryDropdown.innerHTML =
    `<option value="" disabled selected>Category</option>` +
    getCategoriesByPriority(applicationData.categories)
      .map((category) => `<option value="${escapeHtml(category.key)}">${escapeHtml(category.label)}</option>`)
      .join('');

  if (titleInput) {
    titleInput.focus();
  }
}

export function setupAddExpenseModal(closeModal) {
  const valueInput = document.getElementById('expense-value');
  const stepUpButton = document.getElementById('expense-step-up');
  const stepDownButton = document.getElementById('expense-step-down');
  const addExpenseForm = document.getElementById('add-expense-form');

  if (stepUpButton) {
    stepUpButton.addEventListener('click', () => {
      valueInput.value = (Number(valueInput.value || 0) + 1).toFixed(2);
    });
  }

  if (stepDownButton) {
    stepDownButton.addEventListener('click', () => {
      valueInput.value = (Number(valueInput.value || 0) - 1).toFixed(2);
    });
  }

  if (addExpenseForm) {
    addExpenseForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const title = document.getElementById('expense-title').value.trim();
      const category = document.getElementById('expense-category').value;
      const description = document.getElementById('expense-description').value.trim();
      const value = Number(valueInput.value);

      if (!title || !category || !Number.isFinite(value) || value === 0) {
        showNotificationMessage('Enter a title, category, and non-zero value.', 'error');
        return;
      }

      try {
        const serverResponse = await createTransactionOnServer({
          title,
          category,
          description,
          value,
        });

        applicationData.transactions.unshift(serverResponse.transaction);
        event.target.reset();
        closeModal();
        refreshScreen();
        showNotificationMessage(value < 0 ? 'Income/refund added to history.' : 'Expense added.');
      } catch (error) {
        showNotificationMessage(error.message || 'Could not save transaction.', 'error');
      }
    });
  }
}
