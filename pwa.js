
let deferredInstallPrompt = null;

const installButton = document.getElementById('installAppBtn');

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();

  deferredInstallPrompt = event;

  if (installButton) {
    installButton.hidden = false;
    installButton.textContent = 'Install App';
  }
});

if (installButton) {
  installButton.addEventListener('click', async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();

      const result = await deferredInstallPrompt.userChoice;

      if (result.outcome === 'accepted') {
        installButton.hidden = true;
      }

      deferredInstallPrompt = null;
    } else {
      alert(
        'To install OpticalLab, open your browser menu and select Install App or Add to Home Screen.'
      );
    }
  });
}

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;

  if (installButton) {
    installButton.hidden = true;
  }
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(registration => {
        console.log(
          'OpticalLab Service Worker registered:',
          registration.scope
        );
      })
      .catch(error => {
        console.error('Service Worker registration failed:', error);
      });
  });
}
