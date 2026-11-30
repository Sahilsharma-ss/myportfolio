(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- split hero name into letters ---------- */
  $$('[data-split]').forEach((el, li) => {
    const txt = el.textContent;
    el.textContent = '';
    [...txt].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      s.style.setProperty('--i',i);
      s.style.animationDelay = `${0.15 + li * 0.25 + i * 0.05}s`;
      el.appendChild(s);
    });
  });

  /* ---------- typing effect ---------- */
  const roles = [
    'full-stack developer',
    'builds AI-powered products',
    'RAG · vector search · LLM apps',
    'Node.js · PostgreSQL · React',
    'LeetCode 1850 · top 5%',
  ];
  const typed = $('#typed');
  if (reduced) typed.textContent = roles[0];
  else {
    let r = 0, c = 0, del = false;
    const tick = () => {
      const word = roles[r];
      typed.textContent = word.slice(0, c);
      if (!del && c === word.length) { del = true; return setTimeout(tick, 1700); }
      if (del && c === 0) { del = false; r = (r + 1) % roles.length; return setTimeout(tick, 350); }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 28 : 65);
    };
    setTimeout(tick, 900);
  }

  /* ---------- scroll: progress, nav state, active link ---------- */
  const bar = $('#progress'), nav = $('#nav');
  const sections = $$('main section[id]');
  const links = $$('.links a');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
    nav.style.background = h.scrollTop > 40 ? 'rgba(8,8,13,.82)' : '';
    let cur = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile drawer ---------- */
  const burger = $('#burger'), drawer = $('#drawer');
  const setDrawer = open => {
    drawer.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
  $$('a', drawer).forEach(a => a.addEventListener('click', () => setDrawer(false)));

  /* ---------- reveal on scroll (+ stagger for siblings) ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$('.reveal').forEach(el => {
    const sibs = [...el.parentElement.children].filter(n => n.classList.contains('reveal'));
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 0.08 + 's');
    io.observe(el);
  });

  /* ---------- animated counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    cio.unobserve(e.target);
    const el = e.target, end = parseFloat(el.dataset.count);
    const dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
    if (reduced) { el.textContent = end.toFixed(dec) + suf; return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => {
      const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (end * eased).toFixed(dec) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- spotlight cards ---------- */
  $$('.spot').forEach(el => el.addEventListener('pointermove', e => {
    const b = el.getBoundingClientRect();
    el.style.setProperty('--x', e.clientX - b.left + 'px');
    el.style.setProperty('--y', e.clientY - b.top + 'px');
  }));

  /* ---------- cursor glow, 3D tilt, magnetic buttons ---------- */
  if (fine && !reduced) {
    const glow = $('#glow');
    addEventListener('pointermove', e => {
      glow.style.opacity = 1;
      glow.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      glow.style.left = glow.style.top = 0;
    });
    document.addEventListener('pointerleave', () => (glow.style.opacity = 0));

    const card = $('#card3d'), shine = $('.shine', card);
    const wrap = card.parentElement;
    wrap.addEventListener('pointermove', e => {
      const b = card.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      card.style.transform = `rotateY(${(x - 0.5) * 22}deg) rotateX(${(0.5 - y) * 22}deg)`;
      shine.style.setProperty('--mx', x * 100 + '%');
      shine.style.setProperty('--my', y * 100 + '%');
    });
    wrap.addEventListener('pointerleave', () => (card.style.transform = ''));

    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener('pointerleave', () => (b.style.transform = ''));
    });
  }

  /* ---------- constellation network background ---------- */
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(Math.floor((innerWidth * innerHeight) / 17000), 90);
    pts = Array.from({ length: n }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28,
    }));
  };
  addEventListener('resize', resize);
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  resize();
  const LINK = 130;
  const draw = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
      if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 160) { p.x += (p.x - mouse.x) * 0.012; p.y += (p.y - mouse.y) * 0.012; }
      ctx.fillStyle = dm < 160 ? 'rgba(182,255,60,.9)' : 'rgba(180,200,255,.5)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 6.283); ctx.fill();
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(120,170,255,${(1 - d / LINK) * 0.22})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    if (!document.hidden) requestAnimationFrame(draw);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) draw(); });
  if (reduced) { ctx.clearRect(0, 0, innerWidth, innerHeight); } else draw();

  /* ---------- toast + copy email ---------- */
  const toast = $('#toast');
  let tt;
  const say = msg => {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  const copyMail = async () => {
    const mail = $('#copy-mail').dataset.mail;
    try { await navigator.clipboard.writeText(mail); say('Email copied ✓'); }
    catch { location.href = 'mailto:' + mail; }
  };
  $('#copy-mail').addEventListener('click', copyMail);

  /* ---------- command palette ---------- */
  const pal = $('#palette'), input = $('#pal-input'), list = $('#pal-list');
  const go = id => () => { const t = $(id); t && t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); };
  const open = url => () => window.open(url, '_blank', 'noopener');
  const cmds = [
    ['Go to About', 'section', go('#about')],
    ['Go to Stack', 'section', go('#skills')],
    ['Go to Projects', 'section', go('#projects')],
    ['Go to Wins & Certs', 'section', go('#wins')],
    ['Go to Contact', 'section', go('#contact')],
    ['Open résumé (PDF)', 'file', open('assets/sahil_sharma_Resume.pdf')],
    ['Copy email address', 'action', copyMail],
    ['GitHub profile', 'link', open('https://github.com/sahilsharma-ss')],
    ['LinkedIn profile', 'link', open('https://linkedin.com/in/sahilsharma-ss')],
    ['LeetCode profile', 'link', open('https://leetcode.com/sahilsharma27')],
    ['FasalAI — source', 'project', open('https://github.com/Sahilsharma-ss/FasalAI')],
    ['Smart Subscription Manager — source', 'project', open('https://github.com/Sahilsharma-ss/smart-subscription-manager')],
    ['SmartRelocate — source', 'project', open('https://github.com/AshirwadKumar950/CityMatch')],
  ];
  let shown = [], sel = 0;
  const render = () => {
    const q = input.value.trim().toLowerCase();
    shown = cmds.filter(c => (c[0] + ' ' + c[1]).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(shown.length - 1, 0));
    list.innerHTML = '';
    if (!shown.length) { list.innerHTML = '<li><span class="dim">No matches</span></li>'; return; }
    shown.forEach((c, i) => {
      const li = document.createElement('li');
      li.className = i === sel ? 'sel' : '';
      li.innerHTML = `<span></span><small></small>`;
      li.firstChild.textContent = c[0]; li.lastChild.textContent = c[1];
      li.addEventListener('click', () => run(i));
      li.addEventListener('pointermove', () => { if (sel !== i) { sel = i; render(); } });
      list.appendChild(li);
    });
  };
  const run = i => { const c = shown[i]; if (!c) return; closePal(); c[2](); };
  const openPal = () => { pal.hidden = false; input.value = ''; sel = 0; render(); input.focus(); };
  const closePal = () => { pal.hidden = true; };
  $('#open-palette').addEventListener('click', openPal);
  pal.addEventListener('click', e => { if (e.target === pal) closePal(); });
  input.addEventListener('input', () => { sel = 0; render(); });
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); return; }
    if (pal.hidden) return;
    if (e.key === 'Escape') closePal();
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % shown.length; render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; render(); }
    else if (e.key === 'Enter') run(sel);
  });

  $('#yr').textContent = new Date().getFullYear();
})();
