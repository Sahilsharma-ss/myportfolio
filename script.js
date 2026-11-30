(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const body = document.body;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------------- intro loader ---------------- */
  const loader = $('#loader');
  const start = () => body.classList.add('ready');
  let seen = false;
  try { seen = sessionStorage.getItem('intro') === '1'; } catch (e) {}

  if (reduced || seen) {
    loader.classList.add('skip');
    start();
  } else {
    body.classList.add('locked');
    const countEl = $('#loader-count'), barEl = $('#loader-bar');
    const t0 = performance.now(), dur = 1500;
    const step = now => {
      const p = clamp((now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      countEl.textContent = Math.round(e * 100);
      barEl.style.width = e * 100 + '%';
      if (p < 1) return requestAnimationFrame(step);
      setTimeout(() => {
        loader.classList.add('done');
        body.classList.remove('locked');
        setTimeout(start, 250);
        try { sessionStorage.setItem('intro', '1'); } catch (e) {}
      }, 180);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- nav ---------------- */
  const nav = $('#nav');
  const navLinks = $$('.nav-links a');
  const sections = $$('main section[id]');
  let lastY = 0;
  const onScrollNav = () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > 30);
    nav.classList.toggle('hide', y > 500 && y > lastY && !menu.classList.contains('open'));
    lastY = y;
    let cur = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  };

  /* ---------------- mobile menu ---------------- */
  const menu = $('#menu'), menuBtn = $('#menu-btn');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    body.classList.toggle('locked', open);
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------------- reveal on scroll ---------------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => {
    const sibs = [...el.parentElement.children].filter(n => n.classList.contains('reveal'));
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 4) * 0.1 + 's');
    io.observe(el);
  });

  /* ---------------- counters ---------------- */
  const cio = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const el = en.target, end = +el.dataset.count;
      if (reduced) { el.textContent = end; return; }
      const t0 = performance.now(), dur = 1800;
      const tick = now => {
        const p = clamp((now - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------------- manifesto word-by-word ---------------- */
  const manifesto = $('#manifesto');
  manifesto.innerHTML = manifesto.textContent.trim().split(/\s+/)
    .map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', manifesto);
  const updateManifesto = () => {
    const r = manifesto.getBoundingClientRect();
    const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };

  /* ---------------- education line ---------------- */
  const timeline = $('#timeline');
  const updateTimeline = () => {
    const r = timeline.getBoundingClientRect();
    timeline.style.setProperty('--p', clamp((innerHeight * 0.75 - r.top) / r.height).toFixed(3));
  };

  /* ---------------- stacking project cards ---------------- */
  const cards = $$('.card');
  const stackMQ = matchMedia('(min-width: 821px)');
  const updateCards = () => {
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next || !stackMQ.matches || reduced) {
        card.style.removeProperty('--s'); card.style.removeProperty('--br'); return;
      }
      const a = card.getBoundingClientRect(), b = next.getBoundingClientRect();
      const p = clamp((a.bottom - b.top) / a.height);
      card.style.setProperty('--s', (1 - p * 0.06).toFixed(4));
      card.style.setProperty('--br', (1 - p * 0.5).toFixed(3));
    });
  };

  /* ---------------- scroll loop ---------------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollNav(); updateManifesto(); updateTimeline(); updateCards();
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------------- ticker (drift + scroll velocity) ---------------- */
  const row = $('.ticker-row');
  let offset = 0, prevScroll = scrollY, boost = 0;
  const tickerLoop = () => {
    const dy = scrollY - prevScroll; prevScroll = scrollY;
    boost += (Math.abs(dy) * 0.25 - boost) * 0.1;
    offset += 0.45 + boost;
    const half = row.scrollWidth / 2;
    if (half) row.style.transform = `translate3d(${-(offset % half)}px,0,0)`;
    requestAnimationFrame(tickerLoop);
  };
  if (!reduced) requestAnimationFrame(tickerLoop);

  /* ---------------- spotlight surfaces ---------------- */
  $$('.spot').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--x', e.clientX - r.left + 'px');
    el.style.setProperty('--y', e.clientY - r.top + 'px');
  }));

  /* ---------------- cursor, background light, magnetic ---------------- */
  if (finePointer && !reduced) {
    const cursor = $('.cursor'), dot = $('.c-dot'), ring = $('.c-ring'), spot = $('#spot');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      cursor.style.opacity = 1;
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
      spot.style.opacity = 1;
      spot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    });
    const follow = () => {
      rx += (mx - rx) * 0.16; ry += (my - ry) * 0.16;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(follow);
    };
    follow();
    document.addEventListener('pointerover', e => {
      cursor.classList.toggle('hover', !!e.target.closest('a, button, .chips span'));
    });
    document.addEventListener('pointerleave', () => { cursor.style.opacity = 0; spot.style.opacity = 0; });
    document.addEventListener('pointerenter', () => { cursor.style.opacity = 1; });

    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.18}px,${y * 0.3}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------- copy email ---------------- */
  const toast = $('#toast');
  let toastTimer;
  const notify = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  const mail = $('#mail');
  mail.addEventListener('click', async () => {
    const addr = mail.dataset.mail;
    try {
      await navigator.clipboard.writeText(addr);
      notify('Email copied to clipboard');
      $('#mail-hint').textContent = 'Copied ✓';
      setTimeout(() => { $('#mail-hint').textContent = 'Click to copy'; }, 2500);
    } catch (e) {
      location.href = 'mailto:' + addr;
    }
  });

  /* ---------------- footer ---------------- */
  $('#year').textContent = new Date().getFullYear();
  const clock = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  const setClock = () => { clock.textContent = fmt.format(new Date()); };
  setClock();
  setInterval(setClock, 20000);
})();
