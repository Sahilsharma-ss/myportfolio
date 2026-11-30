(() => {
  'use strict';
  const nav = document.getElementById('nav');
  const links = [...document.querySelectorAll('.links a')];
  const sections = [...document.querySelectorAll('main section[id]')];

  const onScroll = () => {
    nav.classList.toggle('stuck', window.scrollY > 8);
    let current = '';
    sections.forEach(s => {
      if (s.getBoundingClientRect().top < window.innerHeight * 0.35) current = s.id;
    });
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + current));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const secs = document.querySelectorAll('.sec');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    secs.forEach(s => io.observe(s));
  } else {
    secs.forEach(s => s.classList.add('in'));
  }

  document.getElementById('yr').textContent = new Date().getFullYear();
})();
