import { goToDashboardPage } from '../core/router.js';
import { applicationData, interfaceState } from '../core/state.js';
import { openModal } from '../modals/modal-manager.js';
import {
  escapeHtml,
  formatMoney,
  formatShortDate,
  formatTransactionPrice,
  getInitials,
} from '../utilities/format.js';
import { createCategoryLookupMap } from '../utilities/summary.js';

export function setupOverviewScreen() {
  const editIncomeButton = document.getElementById('edit-income-button');
  const moreBudgetsButton = document.getElementById('overview-more-budgets');
  const moreHistoryButton = document.getElementById('overview-more-history');

  if (editIncomeButton) {
    editIncomeButton.addEventListener('click', () => {
      openModal('edit-income');
    });
  }

  if (moreBudgetsButton) {
    moreBudgetsButton.addEventListener('click', () => {
      goToDashboardPage('budgets');
    });
  }

  if (moreHistoryButton) {
    moreHistoryButton.addEventListener('click', () => {
      goToDashboardPage('budgets');
    });
  }
}

export function renderOverviewScreen(summary) {
  const overviewSection = document.getElementById('overview-view');
  overviewSection.hidden = interfaceState.currentPage !== 'overview';
  if (interfaceState.currentPage !== 'overview') {
    return;
  }

  document.getElementById('summary-balance-value').textContent = formatMoney(
    summary.availableBalance
  );
  const balanceStatusTag = document.getElementById('summary-savings-tag');
  balanceStatusTag.textContent = summary.balanceStatus.label;
  balanceStatusTag.className = `status-pill status-pill--${summary.balanceStatus.tone}`;

  document.getElementById('summary-income-value').textContent = formatMoney(summary.monthlyIncome);
  document.getElementById('summary-expenses-value').textContent = formatMoney(
    summary.totalExpenses
  );

  const spentLimitTag = document.getElementById('summary-limit-tag');
  spentLimitTag.textContent = `${summary.spentPercentage}% limit`;
  spentLimitTag.className =
    summary.spentPercentage >= 80
      ? 'status-pill status-pill--danger'
      : 'status-pill status-pill--success';

  document.getElementById('overview-budgets-list').innerHTML = summary.categorySummaries
    .map(
      (category) => `
        <div class="overview-budget-item">
          <div class="overview-budget-item__top">
            <p class="overview-budget-item__name">${escapeHtml(category.label)}</p>
            <span class="overview-budget-item__ratio">
              ${escapeHtml(formatMoney(category.spentAmount))}/<strong>${escapeHtml(formatMoney(category.limit))}</strong>
            </span>
          </div>
          <div class="progress-track" role="progressbar" aria-label="${escapeHtml(category.label)} budget usage" aria-valuenow="${category.usedPercentage}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-fill" style="width:${category.progressBarWidth}%;background-color:${escapeHtml(category.color)};"></div>
          </div>
        </div>
      `
    )
    .join('');

  const historyList = document.getElementById('overview-history-list');
  if (!applicationData.transactions.length) {
    historyList.innerHTML = `<p class="empty-state">No transactions recorded yet. Head to Budgets to add one.</p>`;
    return;
  }

  const categoryByKey = createCategoryLookupMap(applicationData.categories);

  historyList.innerHTML = applicationData.transactions
    .map((transaction) => {
      const category = categoryByKey.get(transaction.category);
      const badgeColor = category ? category.color : '#2d3723';
      const { text: formattedPrice, isMoneyReceived } = formatTransactionPrice(transaction.value);
      const amountClass = isMoneyReceived ? 'amount-badge--income' : 'amount-badge--expense';

      return `
        <div class="history-row">
          <div class="history-row__identity">
            <span class="transaction-avatar" style="background-color:${escapeHtml(badgeColor)};" aria-hidden="true">
              ${escapeHtml(getInitials(transaction.title))}
            </span>
            <p class="history-row__title">${escapeHtml(transaction.title)}</p>
          </div>
          <span class="amount-badge ${amountClass}">
            ${escapeHtml(formattedPrice)}
          </span>
          <span class="history-row__date">${escapeHtml(formatShortDate(transaction.date))}</span>
        </div>
      `;
    })
    .join('');
}
