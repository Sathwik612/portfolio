document.getElementById('year').textContent = new Date().getFullYear();

const progressBar = document.getElementById('scroll-progress-bar');
const backToTop = document.querySelector('.back-to-top');
const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.getElementById('site-navigation');

function updateScrollUI() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = progress + '%';
  backToTop.classList.toggle('is-visible', window.scrollY > 500);
}
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  navigation.classList.toggle('is-open', !expanded);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}));

const projectCards = [...document.querySelectorAll('.project-card')];
const filterButtons = [...document.querySelectorAll('.filter-button')];
const projectCount = document.getElementById('project-count');
filterButtons.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  let visible = 0;
  filterButtons.forEach(item => {
    const active = item === button;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-pressed', String(active));
  });
  projectCards.forEach(card => {
    const show = filter === 'all' || card.dataset.category === filter;
    card.classList.toggle('is-hidden', !show);
    if (show) visible++;
  });
  projectCount.textContent = 'Showing ' + visible + ' project' + (visible === 1 ? '' : 's');
}));

const modal = document.getElementById('project-modal');
const modalTitle = document.getElementById('modal-title');
const modalDescription = document.getElementById('modal-description');
const modalTags = document.getElementById('modal-tags');
const modalRepo = document.getElementById('modal-repo');
let lastFocused = null;

function closeModal() {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  if (lastFocused) lastFocused.focus();
}
document.querySelectorAll('.quick-view').forEach(button => button.addEventListener('click', () => {
  const card = button.closest('.project-card');
  lastFocused = button;
  modalTitle.textContent = card.querySelector('h3').textContent;
  modalDescription.textContent = card.querySelector('p').textContent;
  modalTags.replaceChildren(...[...card.querySelectorAll('.tags span')].map(tag => {
    const chip = document.createElement('span');
    chip.textContent = tag.textContent;
    return chip;
  }));
  const repositoryLink = card.querySelector('.project-link');
  modalRepo.href = repositoryLink.href;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  modal.querySelector('.modal-close').focus();
}));
modal.querySelectorAll('[data-modal-close]').forEach(element => element.addEventListener('click', closeModal));
modal.querySelector('.modal-close').addEventListener('click', closeModal);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
});

const revealTargets = document.querySelectorAll('.section-heading, .project-card, .about-copy, .skill-card, .contact-inner');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal');
    element.style.transitionDelay = (index % 4) * 70 + 'ms';
    revealObserver.observe(element);
  });
} else {
  revealTargets.forEach(element => element.classList.add('is-visible'));
}

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...navigation.querySelectorAll('a')];
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        const active = link.getAttribute('href') === '#' + entry.target.id;
        link.classList.toggle('is-current', active);
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}


// Optional visual-effects control: useful for visitors who prefer a calmer page.
const effectsToggle = document.getElementById('effects-toggle');
if (effectsToggle) {
  effectsToggle.addEventListener('click', () => {
    const isOn = effectsToggle.getAttribute('aria-pressed') === 'true';
    document.body.classList.toggle('effects-off', isOn);
    effectsToggle.setAttribute('aria-pressed', String(!isOn));
    effectsToggle.setAttribute('aria-label', isOn ? 'Turn visual effects on' : 'Turn visual effects off');
    effectsToggle.querySelector('.effects-label').textContent = isOn ? 'Effects off' : 'Effects on';
    const toast = document.getElementById('site-toast');
    if (toast) {
      toast.textContent = isOn ? 'Visual effects paused' : 'Visual effects enabled';
      toast.classList.add('is-visible');
      window.clearTimeout(window.__siteToastTimer);
      window.__siteToastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 1700);
    }
  });
}

// Subtle pointer-following light on project cards (disabled for touch and reduced motion).
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  projectCards.forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--pointer-x', (event.clientX - rect.left) + 'px');
      card.style.setProperty('--pointer-y', (event.clientY - rect.top) + 'px');
    });
  });
}

// Keep keyboard focus inside the project dialog while it is open.
document.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || !modal.classList.contains('is-open')) return;
  const focusable = [...modal.querySelectorAll('a[href],button:not([disabled])')];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
