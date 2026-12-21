import { goToDashboardPage } from '../core/router.js';
import { applicationData, interfaceState, refreshScreen } from '../core/state.js';
import { openModal } from '../modals/modal-manager.js';
import { escapeHtml, getInitials } from '../utilities/format.js';

export function setupTopBar() {
  const navigationTabsContainer = document.getElementById('topbar-navigation');
  const alertsBellButton = document.getElementById('notifications-button');
  const alertsPopover = document.getElementById('notifications-popover');
  const logoutButton = document.getElementById('logout-button');

  if (navigationTabsContainer) {
    navigationTabsContainer.addEventListener('click', (event) => {
      const clickedTab = event.target.closest('[data-route]');
      if (clickedTab) {
        goToDashboardPage(clickedTab.getAttribute('data-route'));
      }
    });
  }

  if (alertsBellButton) {
    alertsBellButton.addEventListener('click', (event) => {
      event.stopPropagation();
      interfaceState.isAlertsOpen = !interfaceState.isAlertsOpen;
      refreshScreen();
    });
  }

  document.addEventListener('click', (event) => {
    if (!interfaceState.isAlertsOpen) {
      return;
    }
    if (alertsPopover && !alertsPopover.contains(event.target) && event.target !== alertsBellButton) {
      interfaceState.isAlertsOpen = false;
      refreshScreen();
    }
  });

  if (logoutButton) {
    logoutButton.addEventListener('click', () => {
      interfaceState.isAlertsOpen = false;
      openModal('logout');
    });
  }
}

export function renderTopBar(summary) {
  const firstName = applicationData.userName.trim().split(/\s+/)[0] || applicationData.userName;
  document.getElementById('user-avatar').textContent = getInitials(applicationData.userName);
  document.getElementById('user-greeting').textContent = `Hello, ${firstName}`;

  document.querySelectorAll('#topbar-navigation [data-route]').forEach((tabButton) => {
    const isCurrentTab = tabButton.getAttribute('data-route') === interfaceState.currentPage;
    tabButton.classList.toggle('is-active', isCurrentTab);
    tabButton.setAttribute('aria-current', isCurrentTab ? 'page' : 'false');
  });

  const alertCount = summary.warningAlerts.length;
  const alertsBellButton = document.getElementById('notifications-button');
  const alertsPopover = document.getElementById('notifications-popover');
  const alertsList = document.getElementById('notifications-list');

  alertsBellButton.hidden = alertCount === 0;
  alertsBellButton.setAttribute('aria-expanded', String(interfaceState.isAlertsOpen));
  document.getElementById('notifications-count').textContent = String(alertCount);
  document.getElementById('notifications-dot').hidden = alertCount === 0;

  alertsPopover.hidden = !interfaceState.isAlertsOpen || alertCount === 0;
  if (alertCount > 0) {
    alertsList.innerHTML = summary.warningAlerts
      .map((alert) => {
        const itemClass = alert.isCritical
          ? 'notifications-popover__item notifications-popover__item--warning'
          : 'notifications-popover__item';
        return `<li class="${itemClass}">${escapeHtml(alert.message)}</li>`;
      })
      .join('');
  }
}
