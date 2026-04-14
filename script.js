const loader = document.getElementById('siteLoader');
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('mainNav');
const header = document.querySelector('.header');
const revealEls = document.querySelectorAll('.reveal');
const typingEl = document.querySelector('.typing');
const cursorGlow = document.getElementById('cursorGlow');
const popup = document.getElementById('offerPopup');
const closePopup = document.getElementById('closePopup');
const popupCta = document.getElementById('popupCta');

window.addEventListener('load', () => {
  setTimeout(() => loader.classList.add('hidden'), 1500);
});

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 18);
});

menuBtn?.addEventListener('click', () => {
  const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
  menuBtn.setAttribute('aria-expanded', String(!expanded));
  nav.classList.toggle('show');
  document.body.classList.toggle('menu-open');
});

nav?.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    nav.classList.remove('show');
    document.body.classList.remove('menu-open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });
revealEls.forEach((el) => observer.observe(el));

const words = typingEl ? JSON.parse(typingEl.dataset.words || '[]') : [];
let wordIndex = 0;
let charIndex = 0;
let deleting = false;
let typingDelay = 95;
function typeWords() {
  if (!typingEl || !words.length) return;
  const currentWord = words[wordIndex];
  typingEl.textContent = currentWord.slice(0, charIndex);
  if (!deleting && charIndex < currentWord.length) {
    charIndex += 1;
    typingDelay = 85;
  } else if (deleting && charIndex > 0) {
    charIndex -= 1;
    typingDelay = 45;
  } else if (!deleting && charIndex === currentWord.length) {
    deleting = true;
    typingDelay = 1500;
  } else {
    deleting = false;
    wordIndex = (wordIndex + 1) % words.length;
    typingDelay = 300;
  }
  setTimeout(typeWords, typingDelay);
}
typeWords();

window.addEventListener('mousemove', (event) => {
  if (!cursorGlow) return;
  cursorGlow.style.left = `${event.clientX}px`;
  cursorGlow.style.top = `${event.clientY}px`;
});

const magneticEls = document.querySelectorAll('.magnetic');
magneticEls.forEach((item) => {
  item.addEventListener('mousemove', (event) => {
    const rect = item.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    item.style.transform = `translate(${x * 0.08}px, ${y * 0.08}px)`;
  });
  item.addEventListener('mouseleave', () => {
    item.style.transform = 'translate(0, 0)';
  });
});

const slides = Array.from(document.querySelectorAll('.slide'));
const slidesWrap = document.getElementById('slides');
const dotsWrap = document.getElementById('sliderDots');
const prevBtn = document.getElementById('prevSlide');
const nextBtn = document.getElementById('nextSlide');
let currentSlide = 0;
let autoSlide;

function renderDots() {
  if (!dotsWrap) return;
  dotsWrap.innerHTML = '';
  slides.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = index === currentSlide ? 'active' : '';
    dot.setAttribute('aria-label', `الانتقال للصورة ${index + 1}`);
    dot.addEventListener('click', () => goToSlide(index));
    dotsWrap.appendChild(dot);
  });
}

function goToSlide(index) {
  slides.forEach((slide, i) => slide.classList.toggle('active', i === index));
  currentSlide = index;
  renderDots();
}

function nextSlide() { goToSlide((currentSlide + 1) % slides.length); }
function prevSlide() { goToSlide((currentSlide - 1 + slides.length) % slides.length); }
function startAutoSlide() {
  clearInterval(autoSlide);
  autoSlide = setInterval(nextSlide, 4200);
}
if (slides.length) {
  renderDots();
  startAutoSlide();
  nextBtn?.addEventListener('click', () => { nextSlide(); startAutoSlide(); });
  prevBtn?.addEventListener('click', () => { prevSlide(); startAutoSlide(); });
  slidesWrap?.addEventListener('mouseenter', () => clearInterval(autoSlide));
  slidesWrap?.addEventListener('mouseleave', startAutoSlide);
}

let popupShown = false;
function showPopup() {
  if (popupShown || !popup) return;
  popupShown = true;
  popup.classList.add('show');
  popup.setAttribute('aria-hidden', 'false');
}
setTimeout(showPopup, 30000);
window.addEventListener('mouseout', (event) => {
  if (event.clientY <= 0) showPopup();
});
closePopup?.addEventListener('click', () => {
  popup.classList.remove('show');
  popup.setAttribute('aria-hidden', 'true');
});
popup?.addEventListener('click', (event) => {
  if (event.target === popup) {
    popup.classList.remove('show');
    popup.setAttribute('aria-hidden', 'true');
  }
});
popupCta?.addEventListener('click', () => {
  popup.classList.remove('show');
  popup.setAttribute('aria-hidden', 'true');
});

const canvas = document.getElementById('rgbBg');
const ctx = canvas?.getContext('2d');
let width = 0;
let height = 0;
let centerX = 0;
let centerY = 0;
const beams = [];
const beamCount = 24;

function resizeCanvas() {
  if (!canvas || !ctx) return;
  width = canvas.width = window.innerWidth * devicePixelRatio;
  height = canvas.height = window.innerHeight * devicePixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  centerX = window.innerWidth / 2;
  centerY = window.innerHeight / 2;
}

function createBeams() {
  beams.length = 0;
  for (let i = 0; i < beamCount; i += 1) {
    beams.push({
      angle: (Math.PI * 2 / beamCount) * i,
      length: 120 + Math.random() * 260,
      speed: 0.002 + Math.random() * 0.004,
      hue: Math.random() * 360,
      width: 2 + Math.random() * 5,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function drawBackground(time) {
  if (!ctx) return;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  const bgGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(window.innerWidth, window.innerHeight) * 0.7);
  bgGradient.addColorStop(0, 'rgba(65, 26, 104, 0.16)');
  bgGradient.addColorStop(0.35, 'rgba(14, 9, 26, 0.08)');
  bgGradient.addColorStop(1, 'rgba(4, 2, 10, 0.18)');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  beams.forEach((beam, index) => {
    const pulse = Math.sin(time * beam.speed + beam.phase) * 0.5 + 0.5;
    const dynamicLength = beam.length * (0.72 + pulse * 0.34);
    const angle = beam.angle + Math.sin(time * 0.0002 + index * 0.8) * 0.2;
    const endX = centerX + Math.cos(angle) * dynamicLength;
    const endY = centerY + Math.sin(angle) * dynamicLength;

    const grad = ctx.createLinearGradient(centerX, centerY, endX, endY);
    grad.addColorStop(0, `hsla(${beam.hue}, 100%, 70%, 0.02)`);
    grad.addColorStop(0.3, `hsla(${(beam.hue + 60) % 360}, 100%, 68%, 0.18)`);
    grad.addColorStop(1, `hsla(${(beam.hue + 140) % 360}, 100%, 70%, 0.36)`);

    ctx.beginPath();
    ctx.lineWidth = beam.width;
    ctx.strokeStyle = grad;
    ctx.lineCap = 'round';
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
  });

  const coreGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 160);
  coreGradient.addColorStop(0, 'rgba(255,255,255,0.20)');
  coreGradient.addColorStop(0.2, 'rgba(255,95,197,0.16)');
  coreGradient.addColorStop(0.45, 'rgba(95,124,255,0.10)');
  coreGradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = coreGradient;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 160, 0, Math.PI * 2);
  ctx.fill();

  requestAnimationFrame(drawBackground);
}

if (canvas && ctx) {
  resizeCanvas();
  createBeams();
  requestAnimationFrame(drawBackground);
  window.addEventListener('resize', resizeCanvas);
}
