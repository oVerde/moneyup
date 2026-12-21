import { updateCategoryLimitOnServer } from '../api/server-requests.js';
import { applicationData, interfaceState, refreshScreen } from '../core/state.js';
import { showNotificationMessage } from '../utilities/notifications.js';
import { findCategoryByKey } from '../utilities/summary.js';

export function prepareEditLimitModal(categoryKey) {
  const selectedCategory = findCategoryByKey(applicationData.categories, categoryKey);
  if (!selectedCategory) {
    return;
  }

  document.getElementById('edit-limit-title').textContent = `${selectedCategory.label} Monthly Limit`;

  const limitInput = document.getElementById('limit-amount');
  if (!limitInput) {
    return;
  }
  limitInput.value = Number(selectedCategory.limit || 0).toFixed(2);
  limitInput.focus();
  limitInput.select();
}

export function setupEditLimitModal(closeModal) {
  const editLimitForm = document.getElementById('edit-limit-form');
  if (!editLimitForm) {
    return;
  }

  editLimitForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const nextLimit = Number(document.getElementById('limit-amount').value);
    const targetCategory = findCategoryByKey(
      applicationData.categories,
      interfaceState.editingCategoryKey
    );

    if (!targetCategory || !Number.isFinite(nextLimit) || nextLimit < 0) {
      showNotificationMessage('Please enter a valid limit amount.', 'error');
      return;
    }

    try {
      const serverResponse = await updateCategoryLimitOnServer(targetCategory.key, nextLimit);
      targetCategory.limit = serverResponse.category.limit;
      closeModal();
      refreshScreen();
      showNotificationMessage('Monthly category limit updated.');
    } catch (error) {
      showNotificationMessage(error.message || 'Could not update category limit.', 'error');
    }
  });
}
