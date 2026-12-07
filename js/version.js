// Controle central de versão do sistema (Versionamento Semântico: MAJOR.MINOR.PATCH)
// - PATCH (1.0.x): correções de bug, ajustes visuais ou de texto
// - MINOR (1.x.0): novas funcionalidades sem quebrar o existente
// - MAJOR (x.0.0): grande reformulação estrutural ou mudança incompatível
(function () {
  window.APP_VERSION = '1.0.0';
  function applyVersion() {
    document.querySelectorAll('.app-version').forEach((el) => {
      el.textContent = 'v' + window.APP_VERSION;
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyVersion);
  } else {
    applyVersion();
  }
})();
