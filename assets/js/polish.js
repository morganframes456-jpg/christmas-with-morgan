(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('.recipient-card,.winter-photo,.wish-card,.winter-strip-item,.panel,.winter-gallery,.wish-section');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    revealItems.forEach(item => { item.classList.add('reveal-on-scroll'); observer.observe(item); });
  } else {
    revealItems.forEach(item => item.classList.add('is-in-view'));
  }

  document.querySelectorAll('[data-wish-card]').forEach(card => {
    card.addEventListener('click', () => {
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
      const label = card.querySelector('.wish-front small');
      if (label) label.textContent = flipped ? 'Tap to turn back' : 'Tap to reveal';
      if (window.showChristmasToast && flipped) window.showChristmasToast('A little Christmas wish, just for you.');
    });
  });

  // Gentle parallax on wide hero images only; disabled on touch and reduced-motion devices.
  if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
    const hero = document.querySelector('.hero-art');
    if (hero) {
      hero.addEventListener('pointermove', event => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        const image = hero.querySelector('img');
        if (image) image.style.transform = `scale(1.055) translate(${x * -8}px, ${y * -6}px)`;
      });
      hero.addEventListener('pointerleave', () => {
        const image = hero.querySelector('img');
        if (image) image.style.transform = '';
      });
    }
  }
})();
