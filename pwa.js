
let deferredInstallPrompt = null;

const installButtons = [
    document.getElementById('installAppBtn'),
    document.getElementById('installWelcomeBtn')
].filter(Boolean);

function isAppInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
}

function updateInstallButtons() {
    const installed = isAppInstalled();

    installButtons.forEach(button => {
        button.hidden = installed;
    });
}

window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallButtons();
});

installButtons.forEach(button => {
    button.addEventListener('click', async () => {
        if (isAppInstalled()) {
            updateInstallButtons();
            return;
        }

        if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();

            const result = await deferredInstallPrompt.userChoice;

            if (result.outcome === 'accepted') {
                updateInstallButtons();
            }

            deferredInstallPrompt = null;
        } else {
            alert(
                'To install OpticalLab, open your browser menu and select Install App or Add to Home Screen.'
            );
        }
    });
});

window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateInstallButtons();
});

updateInstallButtons();

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(registration => {
                console.log('OpticalLab Service Worker registered:', registration.scope);
            })
            .catch(error => {
                console.error('Service Worker registration failed:', error);
            });
    });
}
