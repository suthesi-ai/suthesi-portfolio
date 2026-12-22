const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')].filter(link => !link.classList.contains('nav-cta'));
const sections = [...document.querySelectorAll('main section[id]')];
const backToTop = document.querySelector('.back-to-top');
const settingsPanel = document.querySelector('#settings-panel');
const settingsBackdrop = document.querySelector('#settings-backdrop');
const settingsButton = document.querySelector('.settings-toggle');
const closeSettingsButton = document.querySelector('#close-settings');

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  nav.classList.remove('open');
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  nav.classList.toggle('open', !isOpen);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

function setTheme(theme) {
  document.body.classList.remove('theme-green', 'theme-purple');
  if (theme === 'green') document.body.classList.add('theme-green');
  if (theme === 'purple') document.body.classList.add('theme-purple');
  localStorage.setItem('portfolioTheme', theme);
  document.querySelectorAll('[data-theme]').forEach(button => {
    const selected = button.dataset.theme === theme;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function setScale(scale) {
  const boundedScale = Math.min(1.15, Math.max(0.9, scale));
  document.documentElement.style.setProperty('--page-scale', String(boundedScale));
  localStorage.setItem('portfolioFontScale', String(boundedScale));
}

function setTone(soft) {
  document.body.classList.toggle('soft-navy', soft);
  const button = document.querySelector('#darkModeBtn');
  button.setAttribute('aria-pressed', String(!soft));
  button.textContent = soft ? 'Soft navy · on' : 'Deep navy · on';
  localStorage.setItem('darkMode', soft ? 'false' : 'true');
}

function openSettings() {
  settingsPanel.classList.add('active');
  settingsPanel.setAttribute('aria-hidden', 'false');
  settingsBackdrop.classList.add('visible');
  closeSettingsButton.focus();
}

function closeSettings() {
  settingsPanel.classList.remove('active');
  settingsPanel.setAttribute('aria-hidden', 'true');
  settingsBackdrop.classList.remove('visible');
  settingsButton.focus();
}

settingsButton.addEventListener('click', openSettings);
closeSettingsButton.addEventListener('click', closeSettings);
settingsBackdrop.addEventListener('click', closeSettings);
document.querySelectorAll('[data-theme]').forEach(button => button.addEventListener('click', () => setTheme(button.dataset.theme)));
document.querySelector('#font-down').addEventListener('click', () => setScale(Number(getComputedStyle(document.documentElement).getPropertyValue('--page-scale') || 1) - 0.05));
document.querySelector('#font-up').addEventListener('click', () => setScale(Number(getComputedStyle(document.documentElement).getPropertyValue('--page-scale') || 1) + 0.05));
document.querySelector('#font-reset').addEventListener('click', () => setScale(1));
document.querySelector('#darkModeBtn').addEventListener('click', () => setTone(!document.body.classList.contains('soft-navy')));
document.querySelector('#reset-settings').addEventListener('click', () => {
  setTheme('blue');
  setScale(1);
  setTone(false);
});

const savedTheme = localStorage.getItem('portfolioTheme') || 'blue';
setTheme(savedTheme);
setScale(Number(localStorage.getItem('portfolioFontScale') || 1));
setTone(localStorage.getItem('darkMode') === 'false');

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (settingsPanel.classList.contains('active')) {
    closeSettings();
  } else if (menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});

const sectionObserver = new IntersectionObserver(entries => {
  const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  navLinks.forEach(link => {
    const active = link.hash === `#${visible.target.id}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-22% 0px -62% 0px', threshold: [0, .15, .35, .6] });
sections.forEach(section => sectionObserver.observe(section));

function updateBackToTop() {
  backToTop.classList.toggle('visible', window.scrollY > 500);
}
window.addEventListener('scroll', updateBackToTop, { passive: true });
updateBackToTop();
window.addEventListener('resize', () => {
  if (window.innerWidth > 680) closeMenu();
});

const credentialDialog = document.querySelector('#credential-dialog');
if (credentialDialog) {
  const credentialTitle = document.querySelector('#credential-title');
  const credentialFrame = document.querySelector('.credential-frame');
  const credentialImage = document.querySelector('.credential-image');
  const credentialMessage = document.querySelector('.credential-message');
  const credentialClose = document.querySelector('.credential-close');

  document.querySelectorAll('.credential-trigger').forEach(card => {
    card.addEventListener('click', () => {
      credentialTitle.textContent = card.dataset.credentialTitle;
      credentialFrame.hidden = true;
      credentialImage.hidden = true;
      credentialMessage.hidden = true;
      credentialFrame.removeAttribute('src');
      credentialImage.removeAttribute('src');
      const source = card.dataset.credentialSrc;
      if (source && /\.(?:png|jpe?g)(?:$|\?)/i.test(source)) {
        credentialImage.src = source;
        credentialImage.alt = `${card.dataset.credentialTitle} certificate`;
        credentialImage.hidden = false;
      } else if (source) {
        credentialFrame.src = source;
        credentialFrame.title = `${card.dataset.credentialTitle} certificate`;
        credentialFrame.hidden = false;
      } else {
        credentialMessage.textContent = card.dataset.credentialMessage || 'No certificate scan is available for this item.';
        credentialMessage.hidden = false;
      }
      credentialDialog.showModal();
    });
  });

  credentialClose.addEventListener('click', () => credentialDialog.close());
  credentialDialog.addEventListener('close', () => {
    credentialFrame.removeAttribute('src');
    credentialImage.removeAttribute('src');
  });
}
