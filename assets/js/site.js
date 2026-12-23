(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // A warm string of Christmas lights across the top of every page.
  const garland = document.createElement('div');
  garland.className = 'light-garland';
  garland.setAttribute('aria-hidden','true');
  for (let i = 0; i < 56; i++) {
    const bulb = document.createElement('span');
    bulb.className = 'bulb';
    bulb.style.animationDelay = `${-(Math.random() * 2.5).toFixed(2)}s`;
    garland.appendChild(bulb);
  }
  document.body.appendChild(garland);

  // A quiet snowfall effect made entirely in the browser.
  const snowLayer = $('.snow-layer');
  if (snowLayer) {
    const count = window.matchMedia('(max-width: 600px)').matches ? 22 : 38;
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('span');
      flake.className = 'snowflake';
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.opacity = `${0.25 + Math.random() * 0.65}`;
      flake.style.width = `${2 + Math.random() * 4}px`;
      flake.style.height = flake.style.width;
      flake.style.animationDuration = `${9 + Math.random() * 15}s`;
      flake.style.animationDelay = `${-Math.random() * 22}s`;
      snowLayer.appendChild(flake);
    }
  }

  const toast = $('.toast');
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }
  window.showChristmasToast = showToast;

  // Keep the small bell sound effect; full songs are handled by music.js.
  window.cwmBellTone = bellTone;

  const bellButton = $('[data-bell]');
  if (bellButton) bellButton.addEventListener('click', () => {
    bellTone(1046, 1.15, 0.13);
    setTimeout(() => bellTone(784, 1.1, 0.09), 170);
    showToast('A little Christmas sparkle for you!');
  });

  $$('[data-reveal]').forEach(button => {
    button.addEventListener('click', () => {
      const reveal = document.getElementById(button.dataset.reveal);
      if (!reveal) return;
      const isOpen = reveal.classList.toggle('is-open');
      button.textContent = isOpen ? 'Close your surprise' : 'Open your surprise';
      if (isOpen) {
        bellTone(880, 0.8, 0.07);
        showToast('A little note, just for you.');
      }
    });
  });

  const countdown = $('[data-countdown]');
  if (countdown) {
    const target = new Date(2026, 11, 25, 0, 0, 0).getTime();
    const updateCountdown = () => {
      const remaining = target - Date.now();
      if (remaining <= 0) {
        countdown.textContent = 'Merry Christmas!';
        return;
      }
      const days = Math.floor(remaining / 86400000);
      const hours = Math.floor((remaining % 86400000) / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      countdown.textContent = `${days}d  ${String(hours).padStart(2,'0')}h  ${String(minutes).padStart(2,'0')}m  ${String(seconds).padStart(2,'0')}s`;
    };
    updateCountdown();
    setInterval(updateCountdown, 1000);
  }
})();
