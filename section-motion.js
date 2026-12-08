'use strict';

{
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const active = new Map();
  const titleSelector = [
    '.project-preview h2', '.projects h2', '.expertise h2', '.journey h2',
    '.education h2', '.contact h2', '.case-hero h1', '.case-page h2'
  ].join(', ');
  const cardSelector = [
    '.preview-links a', '.project-card', '.expertise-item', '.timeline-item',
    '.degree', '.certificate-card', '.languages > div', '.contact-links',
    '.case-meta > div', '.case-workflow li', '.case-details > div'
  ].join(', ');
  const spotlightSelector = '.project-dashboard, .timeline-item, .contact-panel, .case-workflow .risk-cover';
  let highlighted = null;
  let frame = 0;

  function motionDisabled() {
    return preference.matches || document.body.dataset.motion === 'reduced';
  }

  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      observer.unobserve(element);
      if (motionDisabled() || element.contains(document.activeElement)) continue;

      const title = element.matches(titleSelector);
      const keyframes = title
        ? [{ clipPath: 'inset(85% -8px -8px)', translate: '0 14px' },
           { clipPath: 'inset(-8px)', translate: '0 0' }]
        : [{ opacity: 0.2, translate: '0 16px' }, { opacity: 1, translate: '0 0' }];
      const animation = element.animate(keyframes, {
        duration: title ? 620 : 530,
        delay: Math.min(order++, 4) * 50,
        easing: 'cubic-bezier(.16, 1, .3, 1)',
        fill: 'backwards'
      });
      active.set(element, animation);
      const forget = () => active.delete(element);
      animation.addEventListener('finish', forget, { once: true });
      animation.addEventListener('cancel', forget, { once: true });
    }
  }, { rootMargin: '0px 0px -5% 0px', threshold: 0.06 });

  document.querySelectorAll(`${titleSelector}, ${cardSelector}`).forEach(element => observer.observe(element));

  document.addEventListener('focusin', event => {
    for (const [element, animation] of active) {
      if (element.contains(event.target)) animation.cancel();
    }
  });

  function clearSpotlight() {
    cancelAnimationFrame(frame);
    frame = 0;
    highlighted?.style.removeProperty('--section-spot');
    highlighted = null;
  }

  function syncMotion() {
    if (motionDisabled()) {
      for (const animation of active.values()) animation.cancel();
      clearSpotlight();
    }
  }

  document.addEventListener('pointermove', event => {
    if (motionDisabled() || !pointer.matches || event.pointerType === 'touch') return;
    const surface = event.target.closest(spotlightSelector);
    if (surface !== highlighted) {
      clearSpotlight();
      highlighted = surface;
    }
    if (!surface) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = surface.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      surface.style.setProperty('--section-spot', `radial-gradient(280px circle at ${x}px ${y}px, #ffc2e453, transparent 72%)`);
    });
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', clearSpotlight);
  document.addEventListener('pointercancel', clearSpotlight);
  document.addEventListener('visibilitychange', clearSpotlight);
  window.addEventListener('scroll', clearSpotlight, { passive: true });
  pointer.addEventListener('change', clearSpotlight);
  preference.addEventListener('change', syncMotion);
  new MutationObserver(syncMotion).observe(document.body, { attributes: true, attributeFilter: ['data-motion'] });
}
