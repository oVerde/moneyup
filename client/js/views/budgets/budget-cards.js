import { autoDefineBudgetsOnServer, saveCategoryPriorityOnServer } from '../../api/server-requests.js';
import { applicationData, refreshScreen } from '../../core/state.js';
import { openModal } from '../../modals/modal-manager.js';
import { escapeHtml, formatMoney } from '../../utilities/format.js';
import { showNotificationMessage } from '../../utilities/notifications.js';
import { getCategoriesByPriority } from '../../utilities/summary.js';

let draggedCategoryKey = null;

async function saveNewCategoryOrder(orderedCategories) {
  const previousCategories = applicationData.categories.map((category) => ({ ...category }));
  const orderedKeys = orderedCategories.map((category) => category.key);

  orderedCategories.forEach((category, index) => {
    category.priority = index + 1;
  });
  applicationData.categories = orderedCategories;
  refreshScreen();

  try {
    const serverResponse = await saveCategoryPriorityOnServer(orderedKeys);
    applicationData.categories = serverResponse.categories;
    refreshScreen();
  } catch (error) {
    applicationData.categories = previousCategories;
    refreshScreen();
    showNotificationMessage(error.message || 'Could not update priority order.', 'error');
  }
}

function moveCategoryInList(fromIndex, toIndex) {
  const orderedCategories = getCategoriesByPriority(applicationData.categories);
  if (fromIndex < 0 || toIndex < 0 || toIndex >= orderedCategories.length) {
    return;
  }

  const [movedCategory] = orderedCategories.splice(fromIndex, 1);
  orderedCategories.splice(toIndex, 0, movedCategory);
  saveNewCategoryOrder(orderedCategories);
}

async function distributeLimitsByPriority() {
  try {
    const serverResponse = await autoDefineBudgetsOnServer();
    applicationData.categories = serverResponse.categories;
    refreshScreen();
    showNotificationMessage('Monthly limits distributed by priority.');
  } catch (error) {
    showNotificationMessage(error.message || 'Could not auto-define limits.', 'error');
  }
}

export function setupBudgetCards() {
  const cardsContainer = document.getElementById('budget-cards-list');
  const autoDefineButton = document.getElementById('auto-define-button');

  if (autoDefineButton) {
    autoDefineButton.addEventListener('click', distributeLimitsByPriority);
  }

  if (!cardsContainer) {
    return;
  }

  cardsContainer.addEventListener('click', (event) => {
    const arrowButton = event.target.closest('[data-move-direction]');
    if (arrowButton) {
      const categoryKey = arrowButton.getAttribute('data-category');
      const direction = Number(arrowButton.getAttribute('data-move-direction'));
      const orderedCategories = getCategoriesByPriority(applicationData.categories);
      const currentIndex = orderedCategories.findIndex((category) => category.key === categoryKey);
      moveCategoryInList(currentIndex, currentIndex + direction);
      return;
    }

    const editLimitButton = event.target.closest('[data-edit-limit]');
    if (editLimitButton) {
      openModal('edit-limit', editLimitButton.getAttribute('data-edit-limit'));
    }
  });

  cardsContainer.addEventListener('dragstart', (event) => {
    const card = event.target.closest('[data-category-card]');
    if (!card) {
      return;
    }
    draggedCategoryKey = card.getAttribute('data-category-card');
    card.classList.add('is-dragging');
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', draggedCategoryKey);
    }
  });

  cardsContainer.addEventListener('dragover', (event) => {
    const targetCard = event.target.closest('[data-category-card]');
    if (!targetCard || !draggedCategoryKey) {
      return;
    }
    event.preventDefault();
    if (targetCard.getAttribute('data-category-card') === draggedCategoryKey) {
      return;
    }
    if (!targetCard.classList.contains('is-drag-over')) {
      cardsContainer
        .querySelectorAll('.is-drag-over')
        .forEach((card) => card.classList.remove('is-drag-over'));
      targetCard.classList.add('is-drag-over');
    }
  });

  cardsContainer.addEventListener('dragleave', (event) => {
    const card = event.target.closest('[data-category-card]');
    if (card) {
      card.classList.remove('is-drag-over');
    }
  });

  cardsContainer.addEventListener('drop', (event) => {
    const targetCard = event.target.closest('[data-category-card]');
    if (!targetCard || !draggedCategoryKey) {
      return;
    }
    event.preventDefault();
    targetCard.classList.remove('is-drag-over');

    const targetCategoryKey = targetCard.getAttribute('data-category-card');
    if (!targetCategoryKey || targetCategoryKey === draggedCategoryKey) {
      return;
    }

    const orderedCategories = getCategoriesByPriority(applicationData.categories);
    const fromIndex = orderedCategories.findIndex((category) => category.key === draggedCategoryKey);
    const toIndex = orderedCategories.findIndex((category) => category.key === targetCategoryKey);
    moveCategoryInList(fromIndex, toIndex);
  });

  cardsContainer.addEventListener('dragend', () => {
    draggedCategoryKey = null;
    cardsContainer.querySelectorAll('.budget-card').forEach((card) => {
      card.classList.remove('is-dragging', 'is-drag-over');
    });
  });
}

export function renderBudgetCards(summary) {
  document.getElementById('budget-cards-list').innerHTML = summary.categorySummaries
    .map((category, index, allCategories) => {
      const moveUpDisabledAttribute = index === 0 ? 'disabled' : '';
      const moveDownDisabledAttribute = index === allCategories.length - 1 ? 'disabled' : '';

      return `
        <article class="budget-card" draggable="true" data-category-card="${escapeHtml(category.key)}">
          <div class="budget-card__header">
            <div class="budget-card__top">
              <h2 class="budget-card__name">${escapeHtml(category.label)}</h2>
              <div class="budget-card__right">
                <span class="budget-card__percent">${category.usedPercentage}%</span>
                <div class="priority-controls">
                  <button
                    type="button"
                    class="priority-step-button"
                    data-category="${escapeHtml(category.key)}"
                    data-move-direction="-1"
                    aria-label="Increase ${escapeHtml(category.label)} priority"
                    title="Move up"
                    ${moveUpDisabledAttribute}
                  >▲</button>
                  <button
                    type="button"
                    class="priority-step-button"
                    data-category="${escapeHtml(category.key)}"
                    data-move-direction="1"
                    aria-label="Decrease ${escapeHtml(category.label)} priority"
                    title="Move down"
                    ${moveDownDisabledAttribute}
                  >▼</button>
                  <span class="priority-handle" title="Drag to reorder priority" aria-hidden="true">↕</span>
                </div>
              </div>
            </div>
            <p class="budget-card__available">Available: ${escapeHtml(formatMoney(category.remainingAmount))}</p>
            <p class="budget-card__priority">Priority #${category.priority}</p>
          </div>

          <div class="budget-card__progress-wrapper">
            <div class="progress-track" role="progressbar" aria-label="${escapeHtml(category.label)} usage" aria-valuenow="${category.usedPercentage}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-fill" style="width:${category.progressBarWidth}%;background-color:${escapeHtml(category.color)};"></div>
            </div>
          </div>

          <div class="budget-card__footer">
            <span>Monthly Limit</span>
            <button
              type="button"
              class="budget-limit-button"
              data-edit-limit="${escapeHtml(category.key)}"
              title="Click to edit monthly limit"
            >${escapeHtml(formatMoney(category.limit))}</button>
          </div>
        </article>
      `;
    })
    .join('');
}
