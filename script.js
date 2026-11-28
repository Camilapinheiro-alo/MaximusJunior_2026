// Menu mobile
const nav = document.querySelector('nav');
const hamb = document.querySelector('.hamb');

if (hamb && nav) {
  hamb.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    hamb.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });
}

// Animações de entrada ao rolar a página
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealItems = document.querySelectorAll(
  '.section, .purpose, .cases, .contact, .pillars article, .service, .purposeGrid article, .casebelt article, .partner-card'
);

if (!reduceMotion && 'IntersectionObserver' in window) {
  revealItems.forEach((item, index) => {
    item.classList.add('reveal');
    if (item.matches('.pillars article, .service, .purposeGrid article, .casebelt article, .partner-card')) {
      item.style.setProperty('--reveal-delay', `${(index % 4) * 85}ms`);
    }
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

// Carrossel de cases: dois cards por vez no desktop e um no celular
const caseBelt = document.querySelector('.casebelt');
const caseCards = caseBelt ? [...caseBelt.children] : [];
let caseIndex = 0;

function drawCases() {
  if (!caseBelt || !caseCards.length) return;
  const visible = window.innerWidth <= 700 ? 1 : 2;
  const max = Math.max(0, caseCards.length - visible);
  caseIndex = Math.max(0, Math.min(caseIndex, max));
  const gap = 16;
  const width = caseCards[0].getBoundingClientRect().width + gap;
  caseBelt.style.transform = `translateX(-${caseIndex * width}px)`;
  const count = document.querySelector('#count');
  if (count) count.textContent = `${String(caseIndex + 1).padStart(2, '0')} — ${String(caseCards.length).padStart(2, '0')}`;
  const prev = document.querySelector('#prev');
  const next = document.querySelector('#next');
  if (prev) prev.disabled = caseIndex === 0;
  if (next) next.disabled = caseIndex === max;
}

document.querySelector('#prev')?.addEventListener('click', () => { caseIndex--; drawCases(); });
document.querySelector('#next')?.addEventListener('click', () => { caseIndex++; drawCases(); });

// Carrossel de parceiros: navegação manual + avanço automático
const partnerTrack = document.querySelector('.partner-track');
if (partnerTrack) {
  const partnerCards = [...partnerTrack.children];
  const partnerWindow = document.querySelector('.partner-window');
  const partnerPrev = document.querySelector('#partnerPrev');
  const partnerNext = document.querySelector('#partnerNext');
  let partnerIndex = 0;
  let partnerTimer;

  function drawPartners() {
    const visible = window.innerWidth <= 700 ? 1 : window.innerWidth <= 1000 ? 2 : 4;
    const max = Math.max(0, partnerCards.length - visible);
    partnerIndex = Math.max(0, Math.min(partnerIndex, max));
    const width = partnerCards[0].getBoundingClientRect().width + 16;
    partnerTrack.style.transform = `translateX(-${partnerIndex * width}px)`;
    if (partnerPrev) partnerPrev.disabled = partnerIndex === 0;
    if (partnerNext) partnerNext.disabled = partnerIndex === max;
    const count = document.querySelector('#partnerCount');
    if (count) count.textContent = `${String(partnerIndex + 1).padStart(2, '0')} / ${String(partnerCards.length).padStart(2, '0')}`;
  }

  function movePartner(direction) {
    const visible = window.innerWidth <= 700 ? 1 : window.innerWidth <= 1000 ? 2 : 4;
    const max = Math.max(0, partnerCards.length - visible);
    partnerIndex = partnerIndex >= max && direction > 0 ? 0 : partnerIndex + direction;
    drawPartners();
  }

  partnerPrev?.addEventListener('click', () => movePartner(-1));
  partnerNext?.addEventListener('click', () => movePartner(1));

  function startPartnerAuto() {
    if (reduceMotion) return;
    clearInterval(partnerTimer);
    partnerTimer = setInterval(() => movePartner(1), 3500);
  }
  function stopPartnerAuto() { clearInterval(partnerTimer); }

  partnerWindow?.addEventListener('mouseenter', stopPartnerAuto);
  partnerWindow?.addEventListener('mouseleave', startPartnerAuto);
  partnerWindow?.addEventListener('focusin', stopPartnerAuto);
  partnerWindow?.addEventListener('focusout', startPartnerAuto);
  drawPartners();
  startPartnerAuto();
  window.addEventListener('resize', drawPartners);
}

// Destaque do item do menu conforme a seção visível
const sections = [...document.querySelectorAll('main section[id]')];
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        nav?.querySelectorAll('a[href^="#"]').forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}

window.addEventListener('resize', drawCases);
document.querySelector('#year')?.replaceChildren(String(new Date().getFullYear()));
drawCases();
