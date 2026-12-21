import { loginOnServer, registerOnServer } from '../../api/server-requests.js';
import { goToAuthenticationPage, goToDashboardPage } from '../../core/router.js';
import { applicationData, interfaceState, setLoggedInUserData } from '../../core/state.js';
import { openModal } from '../../modals/modal-manager.js';

export function setupAuthenticationScreen() {
  const switchModeButton = document.getElementById('authentication-toggle-mode');
  const authenticationForm = document.getElementById('authentication-form');
  const errorMessage = document.getElementById('authentication-error');

  if (switchModeButton) {
    switchModeButton.addEventListener('click', () => {
      const nextMode = interfaceState.authenticationMode === 'login' ? 'register' : 'login';
      errorMessage.textContent = '';
      goToAuthenticationPage(nextMode);
    });
  }

  if (authenticationForm) {
    authenticationForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      errorMessage.textContent = '';

      const fullNameInput = document.getElementById('authentication-name');
      const emailInput = document.getElementById('authentication-email');
      const passwordInput = document.getElementById('authentication-password');

      const fullName = fullNameInput.value.trim();
      const email = emailInput.value.trim();
      const password = passwordInput.value;

      if (interfaceState.authenticationMode === 'register' && !fullName) {
        errorMessage.textContent = 'Please enter your full name.';
        fullNameInput.focus();
        return;
      }

      if (!email || !password) {
        errorMessage.textContent = 'Please enter your email and password.';
        return;
      }

      try {
        const isNewAccount = interfaceState.authenticationMode === 'register';
        const serverResponse = isNewAccount
          ? await registerOnServer(fullName, email, password)
          : await loginOnServer(email, password);

        setLoggedInUserData(serverResponse);
        authenticationForm.reset();
        goToDashboardPage('overview');

        if (isNewAccount || applicationData.monthlyIncome <= 0) {
          openModal('welcome-income');
        }
      } catch (error) {
        errorMessage.textContent = error.message || 'Authentication failed.';
      }
    });
  }
}

export function renderAuthenticationScreen() {
  const authenticationScreen = document.getElementById('authentication-screen');
  const applicationShell = document.getElementById('application-shell');
  if (!authenticationScreen || !applicationShell) {
    return;
  }

  authenticationScreen.hidden = applicationData.isLoggedIn;
  applicationShell.hidden = !applicationData.isLoggedIn;
  if (applicationData.isLoggedIn) {
    return;
  }

  const isRegisterMode = interfaceState.authenticationMode === 'register';
  document.getElementById('authentication-title').textContent = isRegisterMode
    ? 'Create Account'
    : 'Sign In';
  document.getElementById('authentication-name-field').hidden = !isRegisterMode;
  document.getElementById('authentication-name').required = isRegisterMode;
  document.getElementById('authentication-email').placeholder = isRegisterMode
    ? 'Enter your email*'
    : 'Email*';
  document.getElementById('authentication-password').placeholder = isRegisterMode
    ? 'Create a password*'
    : 'Password*';
  document.getElementById('authentication-submit-label').textContent = isRegisterMode
    ? 'Register'
    : 'Continue';
  document.getElementById('authentication-switch-prefix').textContent = isRegisterMode
    ? 'Already have an account? '
    : "Don't have an account? ";
  document.getElementById('authentication-toggle-mode').textContent = isRegisterMode
    ? 'Sign In'
    : 'Register';
}
