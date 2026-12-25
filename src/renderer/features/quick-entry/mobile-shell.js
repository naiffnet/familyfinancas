/**
 * src/renderer/features/quick-entry/mobile-shell.js
 * Ambiente mobile: detecta o aparelho, liga a barra inferior e a gaveta "Mais".
 * A aba ativa da barra é marcada por navigate() em core/router.js.
 */

const MobileShell = {
  isMobile: false,

  init() {
    this.detectDevice();
    this.initBottomNav();
    this.initMoreDrawer();

    window.addEventListener('resize', () => this.detectDevice());
    window.addEventListener('orientationchange', () => this.detectDevice());
  },

  detectDevice() {
    const isElectronApp = !!(window.api && window.api.isElectron);
    document.body.classList.toggle('is-electron-env', isElectronApp);
    document.body.classList.toggle('is-web-env', !isElectronApp);

    const userAgentMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const screenMobile = window.matchMedia('(max-width: 768px)').matches;
    const touchPointer = window.matchMedia('(pointer: coarse)').matches;

    this.isMobile = userAgentMobile || screenMobile || (touchPointer && window.innerWidth <= 900);
    document.body.classList.toggle('is-mobile-env', this.isMobile);
    document.documentElement.classList.toggle('is-mobile-env', this.isMobile);
  },

  initBottomNav() {
    document.querySelectorAll('.mobile-nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const { page, action } = tab.dataset;
        this.toggleMoreDrawer(action === 'more');

        if (action === 'quick-add') {
          vibrateDevice(15);
          MobileQuickEntry.open('expense');
        } else if (page) {
          navigate(page);
        }
      });
    });
  },

  initMoreDrawer() {
    document.getElementById('mobile-more-backdrop')?.addEventListener('click', () => this.toggleMoreDrawer(false));

    // Itens que repetem um botão que já existe na barra de título ou na lateral
    const PROXY_BUTTONS = { theme: 'app-theme-toggle', sync: 'sidebar-sync-btn', logout: 'sidebar-logout' };

    document.querySelectorAll('.mobile-more-item').forEach(item => {
      item.addEventListener('click', () => {
        const { page, action } = item.dataset;
        this.toggleMoreDrawer(false);

        if (page) navigate(page);
        else if (action === 'scanner') openNFCeScannerModal();
        else document.getElementById(PROXY_BUTTONS[action])?.click();
      });
    });
  },

  toggleMoreDrawer(show) {
    document.getElementById('mobile-more-drawer')?.classList.toggle('open', show);
    document.getElementById('mobile-more-backdrop')?.classList.toggle('open', show);
  }
};

// Inicialização automática quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => MobileShell.init());
} else {
  MobileShell.init();
}
