(() => {
  const root = document.documentElement;
  const WA_NUMBER = '966544691255';

  // ---- Theme toggle ----
  const themeBtn = document.getElementById('themeToggle');
  themeBtn?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // ---- Sticky header state ----
  const header = document.getElementById('header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- Mobile nav ----
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const closeNav = () => { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));

  // ---- Active nav link on scroll ----
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  // ---- Reveal on scroll ----
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  // ---- Stat counters (final value is already in the HTML, so no "0" if JS fails) ----
  const counters = document.querySelectorAll('[data-count]');
  const runCounter = el => {
    const target = +el.dataset.count;
    const start = performance.now();
    const dur = 1400;
    const tick = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(c => co.observe(c));
  }

  // ---- Services accordion ----
  document.querySelectorAll('.svc:not(.svc--link)').forEach(item => {
    const btn = item.querySelector('.svc__head');
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      document.querySelectorAll('.svc.is-open').forEach(o => {
        o.classList.remove('is-open');
        o.querySelector('.svc__head').setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  // ---- Booking form → WhatsApp ----
  const form = document.getElementById('bookForm');
  const err = document.getElementById('formError');
  // Pre-select the service when arriving from a service page (contact.html?service=...)
  const wanted = new URLSearchParams(location.search).get('service');
  if (form && wanted) {
    const opt = [...form.service.options].find(o => o.text === wanted);
    if (opt) form.service.value = opt.value;
  }
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const phone = (d.phone || '').replace(/[^\d+]/g, '');
    if (!d.name.trim()) { err.textContent = 'من فضلك اكتبي الاسم.'; form.name.focus(); return; }
    if (phone.replace(/\D/g, '').length < 9) { err.textContent = 'من فضلك اكتبي رقم جوال صحيح.'; form.phone.focus(); return; }
    err.textContent = '';
    const msg = [
      'مرحباً، أرغب في حجز موعد في عيادة د. إيمان السيد.',
      `الاسم: ${d.name.trim()}`,
      `الجوال: ${phone}`,
      `الخدمة: ${d.service}`,
      `اليوم المفضل: ${d.day}`,
      d.notes.trim() ? `ملاحظات: ${d.notes.trim()}` : ''
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  // ---- Year ----
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
