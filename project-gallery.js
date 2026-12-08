'use strict';

{
  const grid = document.querySelector('.warp-grid');
  const cards = [...grid.querySelectorAll('.project-card')];
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.16, 1, .3, 1)';
  let frame = 0;
  let previousScroll = window.scrollY;
  let lastScrollTime = performance.now();
  let target = 0;
  let velocity = 0;
  let moving = false;
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function showScramble() {
    for (const card of cards) {
      if (card.hidden) continue;
      const caption = card.querySelector('.gallery-scramble');
      const source = caption.previousElementSibling.textContent;
      caption.textContent = source.replace(/[\p{L}\p{N}]/gu, () =>
        alphabet[Math.floor(Math.random() * alphabet.length)]);
    }
  }

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const motionDisabled = () => preference.matches || document.body.dataset.motion === 'reduced';

  function applyWarp() {
    const viewportHeight = window.innerHeight;
    for (const card of cards) {
      if (card.hidden) continue;
      const bounds = card.getBoundingClientRect();
      const middle = bounds.top + bounds.height / 2;
      const position = clamp(middle / viewportHeight * 2 - 1, -1, 1);
      const side = bounds.left + bounds.width / 2 < window.innerWidth / 2 ? -1 : 1;
      card.style.setProperty('--gallery-pitch', `${position * velocity * 16}deg`);
      card.style.setProperty('--gallery-yaw', `${side * Math.abs(velocity) * 19}deg`);
      card.style.setProperty('--gallery-zoom', String(1 - Math.abs(velocity) * 0.095));
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    target = 0;
    velocity = 0;
    applyWarp();
    moving = false;
    grid.removeAttribute('data-warping');
  }

  function tick(now) {
    frame = 0;
    if (now - lastScrollTime > 55) target = 0;
    velocity += (target - velocity) * 0.24;
    if (Math.abs(velocity) < 0.004 && target === 0) {
      stop();
      return;
    }
    applyWarp();
    frame = requestAnimationFrame(tick);
  }

  window.addEventListener('scroll', () => {
    const now = performance.now();
    const delta = window.scrollY - previousScroll;
    const elapsed = Math.max(12, now - lastScrollTime);
    previousScroll = window.scrollY;
    lastScrollTime = now;
    if (motionDisabled()) return;
    const bounds = grid.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
      if (moving) stop();
      return;
    }
    target = clamp(delta / elapsed / 1.55, -1, 1);
    if (!moving && Math.abs(target) > 0.22) {
      moving = true;
      showScramble();
      grid.setAttribute('data-warping', '');
    }
    if (frame === 0) frame = requestAnimationFrame(tick);
  }, { passive: true });

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (motionDisabled() || entry.target.contains(document.activeElement)) continue;
      entry.target.querySelector('.gallery-image').animate([
        { opacity: 0.45, clipPath: 'inset(3% 5% 3% 5% round 12px)' },
        { opacity: 1, clipPath: 'inset(0 round 12px)' }
      ], { duration: 540, easing: ease });
    }
  }, { threshold: 0.15 });

  cards.forEach(card => observer.observe(card));
  preference.addEventListener('change', stop);
  new MutationObserver(() => {
    if (motionDisabled()) stop();
  }).observe(document.body, { attributes: true, attributeFilter: ['data-motion'] });
}
