import { interfaceState } from '../../core/state.js';
import { renderBudgetCards, setupBudgetCards } from './budget-cards.js';
import { renderTransactionsList, setupTransactionsList } from './transactions-list.js';

export function setupBudgetsScreen() {
  setupBudgetCards();
  setupTransactionsList();
}

export function renderBudgetsScreen(summary) {
  const budgetsSection = document.getElementById('budgets-view');
  budgetsSection.hidden = interfaceState.currentPage !== 'budgets';
  if (interfaceState.currentPage !== 'budgets') {
    return;
  }

  renderBudgetCards(summary);
  renderTransactionsList();
}
