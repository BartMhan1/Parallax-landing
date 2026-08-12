const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Cursor + magnetic focal actions
const cursor = $('.cursor');
let mouse = { x: innerWidth / 2, y: innerHeight / 2 };
let cursorPosition = { ...mouse };
addEventListener('pointermove', (event) => {
  mouse = { x: event.clientX, y: event.clientY };
});
function moveCursor() {
  cursorPosition.x += (mouse.x - cursorPosition.x) * .18;
  cursorPosition.y += (mouse.y - cursorPosition.y) * .18;
  cursor.style.transform = `translate(${cursorPosition.x - 19}px,${cursorPosition.y - 19}px)`;
  requestAnimationFrame(moveCursor);
}
if (!reduceMotion && matchMedia('(pointer:fine)').matches) moveCursor();
$$('a,button,.project').forEach(el => {
  el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
  el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
});
$$('.magnetic').forEach(el => {
  el.addEventListener('pointermove', event => {
    if (reduceMotion) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * .22;
    const y = (event.clientY - rect.top - rect.height / 2) * .22;
    el.style.transform = `translate(${x}px,${y}px)`;
  });
  el.addEventListener('pointerleave', () => el.style.transform = '');
});

// Reveal content without hiding it from no-JS users for long
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .14, rootMargin: '0px 0px -5% 0px' });
$$('.reveal').forEach(el => observer.observe(el));

// Generative hero canvas
function fluidCanvas(canvas, palette) {
  const context = canvas.getContext('2d');
  let width, height, ratio;
  let pointer = { x: .68, y: .42 };
  const blobs = palette.map((color, index) => ({
    color,
    radius: .18 + index * .055,
    speed: .00015 + index * .00004,
    phase: index * 2.1
  }));
  function resize() {
    const rect = canvas.getBoundingClientRect();
    ratio = Math.min(devicePixelRatio, 1.5);
    width = rect.width; height = rect.height;
    canvas.width = width * ratio; canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  canvas.parentElement.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) / rect.width;
    pointer.y = (event.clientY - rect.top) / rect.height;
  });
  function render(time = 0) {
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#050505';
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'screen';
    blobs.forEach((blob, index) => {
      const x = width * (pointer.x * (.15 + index * .08) + .32 + Math.sin(time * blob.speed + blob.phase) * .12);
      const y = height * (pointer.y * (.12 + index * .05) + .25 + Math.cos(time * blob.speed * .8 + blob.phase) * .13);
      const radius = Math.max(width, height) * blob.radius;
      const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, blob.color);
      gradient.addColorStop(1, 'transparent');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    });
    context.globalCompositeOperation = 'source-over';
    if (!reduceMotion) requestAnimationFrame(render);
  }
  resize(); render();
  addEventListener('resize', resize);
}
fluidCanvas($('#hero-canvas'), ['rgba(169,139,255,.8)','rgba(255,91,61,.58)','rgba(223,254,4,.32)']);
fluidCanvas($('#contact-canvas'), ['rgba(91,48,180,.8)','rgba(255,91,61,.45)','rgba(223,254,4,.25)']);

// Service flood colors
$$('.service').forEach(service => {
  service.style.setProperty('--hover-color', service.dataset.color);
});

// Horizontal drag rail
const rail = $('.project-rail');
let dragging = false, startX = 0, startScroll = 0;
rail.addEventListener('pointerdown', event => {
  dragging = true; startX = event.clientX; startScroll = rail.scrollLeft;
  rail.setPointerCapture(event.pointerId);
});
rail.addEventListener('pointermove', event => {
  if (dragging) rail.scrollLeft = startScroll - (event.clientX - startX) * 1.2;
});
rail.addEventListener('pointerup', () => dragging = false);
rail.addEventListener('pointercancel', () => dragging = false);

// Sticky process state follows viewport progress
const processSection = $('.process');
const words = $$('.process-word span');
function updateProcess() {
  const rect = processSection.getBoundingClientRect();
  const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight)));
  const active = Math.min(2, Math.floor(progress * 3));
  words.forEach((word, index) => word.classList.toggle('active', index === active));
}
words[0].classList.add('active');
addEventListener('scroll', updateProcess, { passive: true });

// Lightweight hero parallax
addEventListener('scroll', () => {
  if (reduceMotion) return;
  const amount = Math.min(scrollY, innerHeight);
  $('.hero h1').style.transform = `translateY(${amount * .12}px)`;
  $('.hero-copy').style.transform = `translateY(${amount * -.05}px)`;
}, { passive: true });

// Mobile menu
$('.menu-button').addEventListener('click', event => {
  const open = event.currentTarget.getAttribute('aria-expanded') === 'true';
  event.currentTarget.setAttribute('aria-expanded', String(!open));
  document.body.classList.toggle('menu-open', !open);
});

$$('.site-header nav a, .site-header .header-cta').forEach(link => {
  link.addEventListener('click', () => {
    document.body.classList.remove('menu-open');
    $('.menu-button').setAttribute('aria-expanded', 'false');
  });
});
