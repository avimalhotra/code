const menu = document.querySelector('.services-menu');
const disclosures = [...menu.querySelectorAll('.disclosure')];

function setDisclosure(button, open) {
  button.setAttribute('aria-expanded', String(open));
  document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
}

function closeMenus() {
  disclosures.forEach(button => setDisclosure(button, false));
}

disclosures.forEach((button, index) => {
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') === 'false';
    if (!open && index === 0) closeMenus();
    else setDisclosure(button, open);
  });
});

document.addEventListener('click', event => {
  if (!menu.contains(event.target) || event.target.closest('.menu-row[href]')) closeMenus();
});

menu.addEventListener('focusout', event => {
  if (event.relatedTarget && !menu.contains(event.relatedTarget)) closeMenus();
});

menu.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const openButton = [...disclosures].reverse().find(button => button.getAttribute('aria-expanded') === 'true');
  if (!openButton) return;
  event.preventDefault();
  setDisclosure(openButton, false);
  openButton.focus();
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stats = document.querySelector('.stats');
stats.addEventListener('pointerenter', () => {
  for (const number of stats.querySelectorAll('[data-counts]')) {
    const values = number.dataset.counts.split(' ');
    const format = value => number.dataset.format.replace('{}', value);
    const finalValue = format(values.at(-1));
    if (reducedMotion.matches) {
      number.textContent = finalValue;
      continue;
    }
    const label = document.createElement('span');
    label.className = 'sr-only';
    label.textContent = finalValue;
    const window = document.createElement('span');
    window.className = 'count-window';
    window.setAttribute('aria-hidden', 'true');
    const reel = document.createElement('span');
    reel.className = 'count-reel';
    reel.style.setProperty('--steps', values.length - 1);
    for (const value of values) {
      const line = document.createElement('span');
      line.textContent = format(value);
      reel.append(line);
    }
    window.append(reel);
    number.replaceChildren(label, window);
  }
}, { once: true });

const quoteTrack = document.querySelector('#quotes');
const quotes = [...quoteTrack.children];
for (const button of document.querySelectorAll('[data-direction]')) {
  button.addEventListener('click', () => {
    const direction = Number(button.dataset.direction);
    const end = quoteTrack.scrollWidth - quoteTrack.clientWidth;
    const current = quoteTrack.scrollLeft;
    const step = quotes[1].offsetLeft - quotes[0].offsetLeft;
    let left = current + direction * step;
    if (direction === -1 && current < 2) left = end;
    if (direction === 1 && current >= end - 2) left = 0;
    quoteTrack.scrollTo({ left, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
}

const dialog = document.querySelector('#account-dialog');
for (const button of document.querySelectorAll('[data-account]')) {
  button.addEventListener('click', () => {
    document.querySelector('#account-heading').textContent = button.dataset.account;
    dialog.showModal();
  });
}

document.querySelector('#subscribe-form').addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('#subscribe-status').textContent = 'This is a static preview. Your email was not sent or saved.';
  event.currentTarget.reset();
});

for (const img of document.images) {
  const showFallback = () => {
    if (!img.alt || !img.isConnected) return;
    const fallback = document.createElement('span');
    fallback.className = 'image-fallback';
    fallback.textContent = img.alt;
    img.replaceWith(fallback);
  };
  img.addEventListener('error', showFallback, { once: true });
  if (img.complete && !img.naturalWidth) showFallback();
}
