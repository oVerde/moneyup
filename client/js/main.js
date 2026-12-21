import { applyInitialRoute, setupHashNavigation } from './core/router.js';
import { applicationData, refreshScreen, setRefreshHandler } from './core/state.js';
import { renderModals, setupModals } from './modals/modal-manager.js';
import { calculateFinancialSummary } from './utilities/summary.js';
import { renderAuthenticationScreen, setupAuthenticationScreen } from './views/authentication/authentication.js';
import { renderDoodleWallpaper } from './views/authentication/wallpaper.js';
import { renderBudgetsScreen, setupBudgetsScreen } from './views/budgets/budgets.js';
import { renderTopBar, setupTopBar } from './views/header.js';
import { renderOverviewScreen, setupOverviewScreen } from './views/overview.js';

function renderEntireApplication() {
  renderAuthenticationScreen();
  renderModals();
  if (!applicationData.isLoggedIn) {
    return;
  }

  const summary = calculateFinancialSummary(applicationData);
  renderTopBar(summary);
  renderOverviewScreen(summary);
  renderBudgetsScreen(summary);
}

setRefreshHandler(renderEntireApplication);

document.addEventListener('DOMContentLoaded', () => {
  renderDoodleWallpaper();
  setupAuthenticationScreen();
  setupTopBar();
  setupOverviewScreen();
  setupBudgetsScreen();
  setupModals();

  setupHashNavigation();
  applyInitialRoute();
  refreshScreen();
});
