{
  const top = document.querySelector('.top');
  const onScroll = () => { if (top) top.classList.toggle('scrolled', scrollY > 20); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const fine = matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (fine) document.querySelectorAll('.btn:not(.sm)').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--x', ((e.clientX - r.left - r.width / 2) * 0.18) + 'px');
      b.style.setProperty('--y', ((e.clientY - r.top - r.height / 2) * 0.3) + 'px');
    });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--x', '0px'); b.style.setProperty('--y', '0px'); });
  });

  const track = document.querySelector('.track');
  if (track) {
    const sts = track.querySelectorAll('.st');
    const upd = () => {
      const r = track.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.25)));
      track.style.setProperty('--p', (p * 100) + '%');
      sts.forEach((s, i) => s.classList.toggle('on', p >= i / sts.length + 0.02));
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }
}
