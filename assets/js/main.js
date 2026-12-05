/* Nafis Dizayn — bosh sahifa skriptlari
   Kutubxonalar: Lenis (silliq scroll), GSAP + ScrollTrigger (animatsiya).
   Kutubxonalar yuklanmasa ham sayt to‘liq ishlaydi — faqat animatsiyasiz. */

const CONFIG = {
  // So‘rovlarni qabul qiladigan manzil (masalan, Telegram botga uzatuvchi server yoki
  // Formspree / Google Apps Script). Bo‘sh bo‘lsa, so‘rov matni nusxalanadi va
  // mijozga qo‘ng‘iroq yoki Instagram Direct orqali yuborish taklif qilinadi.
  leadEndpoint: '',
  phone: '+998996637000',
  phoneLabel: '(99) 663 70 00',
  instagramDM: 'https://ig.me/m/nafisdizayn',
};

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Smooth scroll (Lenis) ---------- */
let lenis = null;
if (window.Lenis && !reduceMotion) {
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 3), smoothWheel: true });
  if (window.gsap && window.ScrollTrigger) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}

const headerOffset = () => ($('#header')?.offsetHeight || 70) - 1;

function scrollToTarget(target) {
  if (lenis) lenis.scrollTo(target, { offset: -headerOffset() });
  else {
    const y = target.getBoundingClientRect().top + window.scrollY - headerOffset();
    window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
}

/* ---------- Header: fon, yashirinish, menyu ---------- */
const header = $('#header');
const nav = $('#nav');
const burger = $('#burger');
const dock = $('.dock');
const hero = $('.hero');
let lastY = window.scrollY;

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 40);
  const menuOpen = nav.classList.contains('is-open');
  header.classList.toggle('is-hidden', !menuOpen && y > lastY && y > 400);
  if (dock) dock.classList.toggle('is-visible', y > hero.offsetHeight * 0.6);
  lastY = y;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
  document.body.style.overflow = open ? 'hidden' : '';
  if (lenis) open ? lenis.stop() : lenis.start();
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false); });

/* Ichki havolalar */
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? document.body : $(id);
    if (!target) return;
    e.preventDefault();
    if (nav.classList.contains('is-open')) setMenu(false);
    if (a.dataset.service) selectService(a.dataset.service);
    scrollToTarget(id === '#top' ? 0 : target);
    history.replaceState(null, '', id);
  });
});

/* Faol menyu bandi */
const navLinks = $$('.nav a[href^="#"]');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + entry.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
navLinks.forEach((l) => { const s = $(l.getAttribute('href')); if (s) sectionObserver.observe(s); });

/* ---------- Tabs (Kimlar uchun) ---------- */
const tabs = $$('[role="tab"]');
function activateTab(tab, focus = false) {
  tabs.forEach((t) => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(t.getAttribute('aria-controls'));
    panel.hidden = !on;
    if (on) {
      panel.classList.remove('is-entering');
      void panel.offsetWidth;
      panel.classList.add('is-entering');
    }
  });
  if (focus) tab.focus();
  tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', (e) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    activateTab(tabs[(i + dir + tabs.length) % tabs.length], true);
  });
});

/* ---------- Lightbox ---------- */
const lb = $('#lightbox');
const lbImg = $('.lightbox__img', lb);
const galleryItems = $$('[data-lightbox]');
const sources = galleryItems.map((b) => {
  const img = $('img', b);
  // katta versiya: -sm olib tashlanadi
  return { src: img.getAttribute('src').replace('-sm.', '.'), alt: img.alt };
});
let lbIndex = 0;
let lbReturnFocus = null;
function showLb(i) {
  lbIndex = (i + sources.length) % sources.length;
  lbImg.src = sources[lbIndex].src;
  lbImg.alt = sources[lbIndex].alt;
}
function openLb(i) {
  lbReturnFocus = document.activeElement;
  showLb(i);
  lb.hidden = false;
  document.body.style.overflow = 'hidden';
  if (lenis) lenis.stop();
  $('.lightbox__close', lb).focus();
}
function closeLb() {
  lb.hidden = true;
  document.body.style.overflow = '';
  if (lenis) lenis.start();
  lbReturnFocus?.focus();
}
galleryItems.forEach((b, i) => b.addEventListener('click', () => openLb(i)));
$('.lightbox__close', lb).addEventListener('click', closeLb);
$('.lightbox__nav--prev', lb).addEventListener('click', () => showLb(lbIndex - 1));
$('.lightbox__nav--next', lb).addEventListener('click', () => showLb(lbIndex + 1));
lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
document.addEventListener('keydown', (e) => {
  if (lb.hidden) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowRight') showLb(lbIndex + 1);
  if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
});
let touchX = null;
lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
  touchX = null;
});

/* ---------- Forma ---------- */
const form = $('#lead-form');
const statusBox = $('#form-status');

function selectService(value) {
  const input = $$('input[name="service"]', form).find((i) => i.value === value);
  if (input) input.checked = true;
}

const phoneInput = form.elements.phone;
phoneInput.addEventListener('focus', () => { if (!phoneInput.value) phoneInput.value = '+998 '; });
phoneInput.addEventListener('input', () => {
  let d = phoneInput.value.replace(/\D/g, '');
  if (!d.startsWith('998')) d = '998' + d.replace(/^998/, '');
  d = d.slice(0, 12);
  const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)].filter(Boolean);
  phoneInput.value = '+' + p.join(' ');
  phoneInput.removeAttribute('aria-invalid');
});
form.elements.name.addEventListener('input', () => form.elements.name.removeAttribute('aria-invalid'));

function buildMessage(data) {
  return [
    'Assalomu alaykum! Saytdan so‘rov:',
    `Ism: ${data.name}`,
    `Telefon: ${data.phone}`,
    `Xizmat: ${data.service}`,
    `Obyekt: ${data.object}`,
    data.area ? `Maydon: ${data.area} m²` : null,
  ].filter(Boolean).join('\n');
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  data.name = (data.name || '').trim();
  const digits = (data.phone || '').replace(/\D/g, '');

  let ok = true;
  if (data.name.length < 2) { form.elements.name.setAttribute('aria-invalid', 'true'); ok = false; }
  if (digits.length !== 12) { phoneInput.setAttribute('aria-invalid', 'true'); ok = false; }
  if (!ok) {
    statusBox.textContent = 'Iltimos, ismingiz va telefon raqamingizni to‘liq kiriting.';
    (form.elements.name.getAttribute('aria-invalid') ? form.elements.name : phoneInput).focus();
    return;
  }

  const btn = $('button[type="submit"]', form);
  const message = buildMessage(data);

  if (CONFIG.leadEndpoint) {
    btn.disabled = true;
    btn.textContent = 'Yuborilmoqda…';
    try {
      const res = await fetch(CONFIG.leadEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, message, page: location.href }),
      });
      if (!res.ok) throw new Error(res.status);
      statusBox.innerHTML = `Rahmat, ${escapeHtml(data.name)}! So‘rovingiz qabul qilindi. Menejerimiz ish vaqtida 15 daqiqa ichida bog‘lanadi.`;
      form.reset();
    } catch (err) {
      statusBox.innerHTML = `So‘rovni yuborib bo‘lmadi. Iltimos, qo‘ng‘iroq qiling: <a href="tel:${CONFIG.phone}">${CONFIG.phoneLabel}</a>`;
    } finally {
      btn.disabled = false;
      btn.textContent = 'So‘rov yuborish';
    }
    return;
  }

  // Server ulanmagan: matnni nusxalab, aloqa yo‘llarini taklif qilamiz
  let copied = false;
  try { await navigator.clipboard.writeText(message); copied = true; } catch (_) { /* ruxsat yo‘q */ }
  statusBox.innerHTML = `
    ${copied ? 'So‘rov matni nusxalandi.' : ''} Uni Instagram Direct’ga yuboring yoki hoziroq qo‘ng‘iroq qiling —
    menejerimiz o‘lchov vaqtini kelishadi.
    <div class="hero__actions" style="margin-top:14px">
      <a class="btn btn--gold btn--sm" href="tel:${CONFIG.phone}">Qo‘ng‘iroq: ${CONFIG.phoneLabel}</a>
      <a class="btn btn--ghost btn--sm" href="${CONFIG.instagramDM}" target="_blank" rel="noopener">Instagram’da yozish</a>
    </div>`;
});

/* ---------- Video: ko‘rinmaganda pauza ---------- */
const video = $('.hero__video');
if (video) {
  if (reduceMotion) { video.removeAttribute('autoplay'); video.pause(); }
  new IntersectionObserver(([entry]) => {
    if (reduceMotion) return;
    entry.isIntersecting ? video.play().catch(() => {}) : video.pause();
  }).observe(video);
}

/* ---------- Animatsiyalar (GSAP) ---------- */
if (window.gsap && window.ScrollTrigger && !reduceMotion) {
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('js-anim');

  // Hero
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero__arch', { clipPath: 'inset(100% 0 0 0 round 1000px 1000px 0 0)', duration: 1.6, ease: 'power4.inOut' })
    .from('.hero__video', { scale: 1.25, duration: 2.2, ease: 'power3.out' }, '<')
    .from('.hero__line', { scaleX: 0, duration: 1.2, ease: 'power2.inOut' }, '<0.4')
    .from('.hero__leaf', { autoAlpha: 0, y: 16, duration: 1 }, '<0.3')
    .to('[data-hero]', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.12 }, 0.35);

  // 250+ hisoblagich
  const counter = $('[data-count]');
  if (counter) {
    const obj = { v: 0 };
    tl.to(obj, { v: +counter.dataset.count, duration: 1.8, ease: 'power2.out', onUpdate: () => { counter.textContent = Math.round(obj.v); } }, 0.9);
  }

  // Hero matni scroll bilan sekin ko‘tariladi
  gsap.to('.hero__text', { yPercent: -12, autoAlpha: 0.25, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Umumiy reveal
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1, overwrite: true }),
  });

  // Ravoq rasmlar pastdan ochiladi
  $$('.service__img, .promise__media .arch').forEach((el) => {
    gsap.from(el, {
      clipPath: 'inset(100% 0% 0% 0% round 1000px 1000px 0 0)',
      duration: 1.5, ease: 'power4.inOut',
      scrollTrigger: { trigger: el, start: 'top 82%', once: true },
    });
    const img = $('img', el);
    gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Galereya — rasm ichida yengil parallaks (ramka joyida qoladi)
  $$('.gallery__item img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -4, scale: 1.1 }, { yPercent: 4, scale: 1.1, ease: 'none', scrollTrigger: { trigger: img.closest('.gallery__item'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Oltin chiziq chiziladi
  $$('.gold-line').forEach((el) => {
    gsap.from(el, { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'power2.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
}
