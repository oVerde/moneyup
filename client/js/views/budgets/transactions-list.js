import { deleteTransactionOnServer } from '../../api/server-requests.js';
import { applicationData, refreshScreen } from '../../core/state.js';
import { openModal } from '../../modals/modal-manager.js';
import {
  escapeHtml,
  formatShortDate,
  formatTransactionPrice,
  getInitials,
} from '../../utilities/format.js';
import { showNotificationMessage } from '../../utilities/notifications.js';
import { createCategoryLookupMap } from '../../utilities/summary.js';

export function setupTransactionsList() {
  const transactionsContainer = document.getElementById('budgets-transactions-list');
  const addExpenseButton = document.getElementById('open-add-expense-button');
  const resetButton = document.getElementById('open-reset-button');

  if (addExpenseButton) {
    addExpenseButton.addEventListener('click', () => openModal('add-expense'));
  }

  if (resetButton) {
    resetButton.addEventListener('click', () => openModal('reset'));
  }

  if (!transactionsContainer) {
    return;
  }

  transactionsContainer.addEventListener('click', async (event) => {
    const deleteButton = event.target.closest('[data-delete-transaction]');
    if (!deleteButton) {
      return;
    }

    const transactionId = deleteButton.getAttribute('data-delete-transaction');
    try {
      await deleteTransactionOnServer(transactionId);
      applicationData.transactions = applicationData.transactions.filter(
        (transaction) => transaction.id !== transactionId
      );
      refreshScreen();
      showNotificationMessage('Transaction removed.');
    } catch (error) {
      showNotificationMessage(error.message || 'Could not delete transaction.', 'error');
    }
  });
}

export function renderTransactionsList() {
  const transactionsContainer = document.getElementById('budgets-transactions-list');
  if (!applicationData.transactions.length) {
    transactionsContainer.innerHTML = `<p class="empty-state">No transactions yet. Click <strong>Add Expense +</strong> below to record one.</p>`;
    return;
  }

  const categoryByKey = createCategoryLookupMap(applicationData.categories);

  transactionsContainer.innerHTML = applicationData.transactions
    .map((transaction) => {
      const category = categoryByKey.get(transaction.category);
      const badgeColor = category ? category.color : '#2d3723';
      const categoryName = category ? category.label : transaction.category;
      const { text: formattedPrice, isMoneyReceived } = formatTransactionPrice(transaction.value);
      const priceClass = isMoneyReceived ? 'amount-badge--income' : 'amount-badge--expense';
      const descriptionHtml = transaction.description
        ? `<p class="transaction-row__description">${escapeHtml(transaction.description)}</p>`
        : '';

      return `
        <div class="transaction-row">
          <div class="transaction-row__title-cell">
            <span class="transaction-avatar transaction-avatar--small" style="background-color:${escapeHtml(badgeColor)};" aria-hidden="true">
              ${escapeHtml(getInitials(transaction.title))}
            </span>
            <div class="transaction-row__title-wrapper">
              <p class="transaction-row__title">${escapeHtml(transaction.title)}</p>
              ${descriptionHtml}
            </div>
          </div>
          <span class="transaction-row__tag">${escapeHtml(categoryName)}</span>
          <span class="transaction-row__price amount-badge amount-badge--compact ${priceClass}">
            ${escapeHtml(formattedPrice)}
          </span>
          <span class="transaction-row__date">${escapeHtml(formatShortDate(transaction.date))}</span>
          <button
            type="button"
            class="transaction-delete-button"
            data-delete-transaction="${escapeHtml(transaction.id)}"
            aria-label="Delete ${escapeHtml(transaction.title)}"
          >
            <img src="assets/icons/trash.svg" alt="" width="24" height="24">
          </button>
        </div>
      `;
    })
    .join('');
}
