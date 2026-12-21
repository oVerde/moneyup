const TOAST_DURATION_MILLISECONDS = 3000;

export function showNotificationMessage(message, type = 'information') {
  const toastContainer = document.getElementById('toast-region');
  if (!toastContainer) {
    return;
  }

  const toastElement = document.createElement('div');
  toastElement.className = type === 'error' ? 'toast toast--error' : 'toast';
  toastElement.textContent = message;
  toastContainer.appendChild(toastElement);

  setTimeout(() => toastElement.remove(), TOAST_DURATION_MILLISECONDS);
}
