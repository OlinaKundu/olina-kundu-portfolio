const filters = document.querySelector('.filters');
filters.hidden = false;
function filterProjects(kind) {
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === kind));
  }
  for (const project of document.querySelectorAll('[data-kind]')) {
    project.hidden = kind !== 'all' && !project.dataset.kind.split(' ').includes(kind);
  }
}
filters.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (selected) filterProjects(selected.dataset.filter);
});
document.querySelectorAll('[data-show]').forEach(link => {
  link.addEventListener('click', () => filterProjects(link.dataset.show));
});

const cat = document.querySelector('#cat');
const toggle = document.querySelector('.cat-toggle');
const eligible = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const paint = cat.getContext('2d');
const sprite = [
  '     w     w          ',
  '     ww   ww          ',
  '     wpppwww          ',
  '    wwwwwwwww         ',
  '    wwkw wwwk         ',
  '    wwwwwpwww         ',
  '     wwwwwww    ww    ',
  '      wwwwwwww   ww   ',
  '      wwwwwwwww  ww   ',
  '     wwwwwwwwwwwww    ',
  '     wwsswwwwwssw     ',
  '     ww  ww   ww      ',
];
const colors = {w:'#eff1f6', s:'#b8c3d6', p:'#e2bac5', k:'#374358'};
sprite.forEach((row, y) => Array.from(row).forEach((pixel, x) => {
  if (!colors[pixel]) return;
  paint.fillStyle = colors[pixel];
  paint.fillRect(x,y+2,1,1);
}));

let enabled = true;
try { enabled = localStorage.getItem('cursor-cat') !== 'off'; } catch {}
let idleTimer;
function hideCat() {
  clearTimeout(idleTimer);
  cat.classList.remove('visible');
}
function updateControl() {
  toggle.hidden = !eligible.matches;
  toggle.setAttribute('aria-pressed', String(enabled));
  hideCat();
}
toggle.addEventListener('click', () => {
  enabled = !enabled;
  try { localStorage.setItem('cursor-cat', enabled ? 'on' : 'off'); } catch {}
  updateControl();
});
document.addEventListener('pointermove', event => {
  if (!eligible.matches || !enabled || event.pointerType !== 'mouse' ||
      event.target.closest('a, button, input, textarea, select, [contenteditable]')) {
    hideCat();
    return;
  }
  const x = event.clientX + (event.clientX + 52 > innerWidth ? -42 : 23);
  const y = event.clientY + (event.clientY + 45 > innerHeight ? -30 : 18);
  cat.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  cat.classList.add('visible');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(hideCat, 700);
}, {passive:true});
document.documentElement.addEventListener('pointerleave', hideCat);
document.addEventListener('keydown', hideCat);
document.addEventListener('scroll', hideCat, {passive:true});
window.addEventListener('blur', hideCat);
eligible.addEventListener('change', updateControl);
updateControl();

const profile = document.querySelector('#profile');
document.querySelector('.moon-button').addEventListener('click', () => {
  hideCat();
  profile.showModal();
});

const sun = document.querySelector('.sun');
const orbit = sun.parentElement;
let angle = Number(sun.getAttribute('aria-valuenow'));
function positionSun(degrees) {
  angle = Math.max(0, Math.min(360, Math.round(degrees)));
  const radians = angle * Math.PI / 180;
  sun.style.left = (50 + 41 * Math.cos(radians)) + '%';
  sun.style.top = (50 + 37 * Math.sin(radians)) + '%';
  sun.setAttribute('aria-valuenow', String(angle));
  sun.setAttribute('aria-valuetext', angle + ' degrees');
}
sun.addEventListener('pointerdown', event => {
  if (event.button === 0) sun.setPointerCapture(event.pointerId);
});
sun.addEventListener('pointermove', event => {
  if (!sun.hasPointerCapture(event.pointerId)) return;
  const box = orbit.getBoundingClientRect();
  const x = (event.clientX - box.left - box.width / 2) / (box.width * .41);
  const y = (event.clientY - box.top - box.height / 2) / (box.height * .37);
  positionSun((Math.atan2(y, x) * 180 / Math.PI + 360) % 360);
});
sun.addEventListener('keydown', event => {
  const positions = {ArrowLeft:angle-5, ArrowDown:angle-5, ArrowRight:angle+5, ArrowUp:angle+5, Home:0, End:360};
  if (!(event.key in positions)) return;
  event.preventDefault();
  positionSun(positions[event.key]);
});
positionSun(angle);
