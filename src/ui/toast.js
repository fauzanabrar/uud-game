/**
 * Pengelola notifikasi toast melayang di bagian atas layar.
 *
 * @param {HTMLElement} toastEl
 */
export function createToast(toastEl) {
  let toastTimer = null;

  return function showToast(message, isError = false) {
    if (!toastEl) return;
    if (toastTimer) clearTimeout(toastTimer);
    toastEl.textContent = message;
    toastEl.classList.toggle('is-error', isError);
    toastEl.classList.remove('hidden');
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 3400);
  };
}
