if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/track-ready/sw.js', { scope: '/track-ready/' }).catch(function () {});
  });
}
