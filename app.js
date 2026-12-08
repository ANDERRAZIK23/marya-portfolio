'use strict';

const projects = {
  conges: {
    title: 'Gestion des congés',
    organization: 'Agence Urbaine de Casablanca',
    period: 'Juil. – août 2025',
    description: 'Développement d’une application web de gestion des congés pendant un stage à l’Agence Urbaine de Casablanca.',
    features: [
      { title: 'Application web', detail: 'Développement de l’interface avec Vue.js et du serveur avec Express.js.' },
      { title: 'Base de données', detail: 'Gestion d’une base de données MongoDB et réalisation des opérations CRUD.' }
    ],
    tags: ['Vue.js', 'Express.js', 'MongoDB']
  },
  commerce: {
    title: 'Application e-commerce',
    organization: 'CBI',
    period: 'Juil. 2024',
    description: 'Développement d’une application e-commerce pendant un stage chez CBI.',
    features: [
      { title: 'Application web', detail: 'Développement de l’application avec Django.' },
      { title: 'Interface', detail: 'Réalisation de l’interface en HTML, CSS et JavaScript avec Bootstrap.' }
    ],
    tags: ['Django', 'HTML / CSS', 'JavaScript', 'Bootstrap']
  }
};

const filters = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-categories]');
const filterStatus = document.querySelector('#filter-status');
const projectCount = document.querySelector('#project-count');

filters.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filters.forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    let visibleCount = 0;
    cards.forEach(card => {
      const visible = filter === 'all' || card.dataset.categories.split(' ').includes(filter);
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    projectCount.textContent = String(visibleCount).padStart(2, '0');
    filterStatus.textContent = `${visibleCount} projet${visibleCount > 1 ? 's' : ''} affiché${visibleCount > 1 ? 's' : ''}`;
  });
});

const dialog = document.querySelector('#project-dialog');
const dialogContent = dialog.querySelector('.dialog-inner');
const dialogTitle = document.querySelector('#dialog-title');
const dialogOrganization = document.querySelector('#dialog-organization');
const dialogPeriod = document.querySelector('#dialog-period');
const dialogDescription = document.querySelector('#dialog-description');
const dialogFeatures = document.querySelector('#dialog-features');
const dialogTags = document.querySelector('#dialog-tags');
let dialogTrigger = null;

document.querySelectorAll('[data-project]').forEach(button => {
  button.addEventListener('click', () => {
    const project = projects[button.dataset.project];
    dialogTrigger = button;
    dialogTitle.textContent = project.title;
    dialogOrganization.textContent = project.organization;
    dialogPeriod.textContent = project.period;
    dialogDescription.textContent = project.description;
    dialogFeatures.replaceChildren(...project.features.map(({title, detail}) => {
      const item = document.createElement('li');
      const heading = document.createElement('h4');
      const description = document.createElement('p');
      heading.textContent = title;
      description.textContent = detail;
      item.append(heading, description);
      return item;
    }));
    dialogTags.replaceChildren(...project.tags.map(tag => {
      const item = document.createElement('li');
      item.textContent = tag;
      return item;
    }));
    dialog.showModal();
    dialogContent.scrollTop = 0;
    document.body.classList.add('dialog-open');
  });
});

document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (
    event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom
  )) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  if (dialogTrigger) dialogTrigger.focus();
});

document.querySelector('#year').textContent = String(new Date().getFullYear());

// Motion is optional, and system accessibility preferences take priority.
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionToggle = document.querySelector('.motion-toggle');
let animationsPaused = false;

function motionIsReduced() {
  return animationsPaused || motionPreference.matches;
}

function updateMotion() {
  const reduced = motionIsReduced();
  document.body.dataset.motion = reduced ? 'reduced' : 'full';
  document.documentElement.dataset.motion = document.body.dataset.motion;
  motionToggle.setAttribute('aria-pressed', String(reduced));
  motionToggle.disabled = motionPreference.matches;
  motionToggle.querySelector('.motion-label').textContent = motionPreference.matches
    ? 'Animations réduites'
    : animationsPaused ? 'Reprendre les animations' : 'Pause animations';
  motionToggle.querySelector('.motion-indicator').textContent = reduced ? '▷' : 'Ⅱ';
}

motionToggle.addEventListener('click', () => {
  animationsPaused = !animationsPaused;
  updateMotion();
});
motionPreference.addEventListener('change', updateMotion);
updateMotion();

let scrollFrame = 0;

function updateScrollState() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollableHeight)) : 0;
  document.documentElement.style.setProperty('--reading-progress', String(progress));

}

function scheduleScrollUpdate() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    updateScrollState();
  });
}

window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
window.addEventListener('resize', scheduleScrollUpdate);
updateScrollState();
