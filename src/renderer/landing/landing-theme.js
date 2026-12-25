/**
 * src/renderer/landing/landing-theme.js
 * Aplica o tema salvo antes da primeira pintura da landing page.
 * Fica em arquivo próprio (e não inline no <head>) para funcionar com a CSP script-src 'self'.
 */
(function () {
  let savedTheme = 'dark-emerald';
  try {
    savedTheme = localStorage.getItem('financas_theme') || savedTheme;
  } catch (e) { /* localStorage indisponível: mantém o tema padrão */ }
  document.documentElement.setAttribute('data-theme', savedTheme);
})();
