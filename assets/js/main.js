// Floating particles
function createParticle() {
  const p = document.createElement('div');
  p.className = 'particle';
  const size = Math.random() * 4 + 1;
  p.style.cssText = `
    width: ${size}px; height: ${size}px;
    left: ${Math.random() * 100}vw;
    background: ${Math.random() > 0.5 ? '#6c63ff' : '#a78bfa'};
    opacity: ${Math.random() * 0.4 + 0.1};
    animation-duration: ${Math.random() * 15 + 10}s;
    animation-delay: ${Math.random() * 5}s;
  `;
  document.body.appendChild(p);
  setTimeout(() => p.remove(), 25000);
}
// respect users who prefer reduced motion — skip the particle animation
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReducedMotion) setInterval(createParticle, 800);

// ─── Mobile menu toggle ───
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  // close the menu after clicking a link
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// ─── Back to top ───
const backToTop = document.getElementById('backToTop');
if (backToTop) {
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}

// ─── Scroll reveal + staggered grids + count-up stats ───
// (skipped entirely for users who prefer reduced motion — they get the static page)
if (!prefersReducedMotion) {
  const revealEls = document.querySelectorAll(
    '.section-label, .section-title, .section-sub, ' +
    '.pain-card, .pain-cta, .service-card, .testimonial-card, ' +
    '.price-card, .step, .faq-item, ' +
    '.about-image-wrap, .about-content, .contact-item, .contact-form'
  );
  revealEls.forEach(el => el.classList.add('reveal'));

  // stagger items that live inside a grid/list so they cascade in one-by-one
  document.querySelectorAll(
    '.services-grid, .pain-grid, .testimonials-grid, .pricing-grid, .process-steps, .faq-list, .contact-items'
  ).forEach(grid => {
    Array.from(grid.children).forEach((child, i) => {
      if (child.classList.contains('reveal')) child.style.transitionDelay = (i * 0.08) + 's';
    });
  });

  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealIO.observe(el));

  // count-up the hero stats (e.g. "50+", "100%", "7 ימים")
  setTimeout(() => {
    document.querySelectorAll('.stat-num').forEach(el => {
      const match = el.textContent.trim().match(/^(\d+)(.*)$/s);
      if (!match) return;
      const target = parseInt(match[1], 10);
      const suffix = match[2];
      const duration = 1300;
      const startedAt = performance.now();
      el.textContent = '0' + suffix;
      function tick(now) {
        const p = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);   // ease-out
        el.textContent = Math.round(eased * target) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, 600);
}

// Contact form submit → Netlify Forms (AJAX, so we keep the inline success message)
function handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  const originalText = btn.textContent;

  btn.disabled = true;
  btn.textContent = 'שולח...';

  fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(new FormData(form)).toString()
  })
    .then((res) => {
      if (!res.ok) throw new Error('Network response was not ok');
      btn.textContent = '✓ ההודעה נשלחה בהצלחה!';
      btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
      form.reset();
    })
    .catch((err) => {
      console.error('Form submit failed:', err);
      btn.disabled = false;
      btn.textContent = '✗ שגיאה — נסה שוב או שלח ב-WhatsApp';
      btn.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
      setTimeout(() => { btn.textContent = originalText; btn.style.background = ''; }, 4000);
    });
}
