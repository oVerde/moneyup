import { interfaceState } from '../core/state.js';
import { prepareAddExpenseModal, setupAddExpenseModal } from './add-expense-modal.js';
import { prepareEditIncomeModal, setupEditIncomeModal } from './edit-income-modal.js';
import { prepareEditLimitModal, setupEditLimitModal } from './edit-limit-modal.js';
import { prepareLogoutModal, setupLogoutModal } from './logout-modal.js';
import { prepareResetModal, setupResetModal } from './reset-modal.js';
import { prepareWelcomeIncomeModal, setupWelcomeIncomeModal } from './welcome-income-modal.js';

const MODAL_ELEMENT_IDS = {
  'add-expense': 'modal-add-expense',
  'edit-income': 'modal-edit-income',
  'edit-limit': 'modal-edit-limit',
  reset: 'modal-reset',
  'welcome-income': 'modal-welcome-income',
  logout: 'modal-logout',
};

const MODAL_PREPARERS = {
  'add-expense': prepareAddExpenseModal,
  'edit-income': prepareEditIncomeModal,
  'edit-limit': prepareEditLimitModal,
  reset: prepareResetModal,
  'welcome-income': prepareWelcomeIncomeModal,
  logout: prepareLogoutModal,
};

const CANCEL_BUTTON_IDS = [
  'cancel-add-expense',
  'cancel-edit-income',
  'cancel-edit-limit',
  'cancel-reset-button',
  'cancel-logout-button',
];

export function renderModals() {
  const activeModal = interfaceState.openModalName;
  document.getElementById('modal-backdrop').hidden = !activeModal;

  for (const [modalName, elementId] of Object.entries(MODAL_ELEMENT_IDS)) {
    document.getElementById(elementId).hidden = activeModal !== modalName;
  }
}

export function openModal(modalName, categoryKey = null) {
  interfaceState.openModalName = modalName;
  interfaceState.editingCategoryKey = categoryKey;
  renderModals();

  const prepareModal = MODAL_PREPARERS[modalName];
  if (prepareModal) {
    prepareModal(categoryKey);
  }
}

export function closeModal() {
  interfaceState.openModalName = null;
  interfaceState.editingCategoryKey = null;
  renderModals();
}

export function setupModals() {
  const backdrop = document.getElementById('modal-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', (event) => {
      if (event.target.id === 'modal-backdrop' && interfaceState.openModalName !== 'welcome-income') {
        closeModal();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      interfaceState.openModalName &&
      interfaceState.openModalName !== 'welcome-income'
    ) {
      closeModal();
    }
  });

  for (const buttonId of CANCEL_BUTTON_IDS) {
    const button = document.getElementById(buttonId);
    if (button) {
      button.addEventListener('click', closeModal);
    }
  }

  setupAddExpenseModal(closeModal);
  setupEditIncomeModal(closeModal);
  setupEditLimitModal(closeModal);
  setupResetModal(closeModal);
  setupWelcomeIncomeModal(closeModal);
  setupLogoutModal(closeModal);
}
