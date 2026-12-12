/* Gráfico "Los 100 que te escriben": 100 puntos (personas) bajan por tu venta
   y en cada paso se caen los que se pierden. Al final quedan los que compran.
   Uso: Cien(elemento, { pasos:[{ n:100, t:'texto' }, { n:55, t:'texto', cae:'por qué se fueron' }, ...], final:'texto' }) */
window.Cien = function (el, opt) {
  if (!el) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pasos = opt.pasos, total = pasos[0].n;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  el.innerHTML =
    '<div class="c-top"><b class="c-n">' + total + '</b><span class="c-t">' + esc(pasos[0].t) + '</span></div>' +
    '<div class="c-grid" aria-hidden="true">' + '<i></i>'.repeat(total) + '</div>' +
    '<ol class="c-steps">' + pasos.slice(1).map(p =>
      '<li><span class="c-k">' + p.n + '</span><span><b>' + esc(p.t) + '</b><em>✕ ' + esc(p.cae) + '</em></span></li>').join('') + '</ol>' +
    '<div class="c-end"><b>' + esc(opt.final) + '</b><button type="button" class="c-re">Ver de nuevo</button></div>';

  const dots = [...el.querySelectorAll('.c-grid i')];
  const nEl = el.querySelector('.c-n'), tEl = el.querySelector('.c-t');
  const lis = [...el.querySelectorAll('.c-steps li')];
  const end = el.querySelector('.c-end');
  // orden aleatorio fijo para que los que se caen salgan de todas partes
  const order = dots.map((_, i) => i).sort(() => Math.random() - 0.5);
  let timers = [];

  function countTo(from, to, ms) {
    const t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / ms);
      nEl.textContent = Math.round(from + (to - from) * k);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function reset() {
    timers.forEach(clearTimeout); timers = [];
    dots.forEach(d => { d.className = ''; d.style.transitionDelay = ''; });
    lis.forEach(l => l.classList.remove('on'));
    end.classList.remove('on'); el.classList.remove('done');
    nEl.textContent = total; tEl.textContent = pasos[0].t;
  }
  function showFinal() {
    let alive = total;
    pasos.slice(1).forEach((p, i) => {
      order.slice(p.n, alive).forEach(k => dots[k].className = 'gone');
      alive = p.n; lis[i].classList.add('on');
    });
    order.slice(0, alive).forEach(k => dots[k].className = 'buy');
    nEl.textContent = alive; tEl.textContent = pasos[pasos.length - 1].t;
    end.classList.add('on'); el.classList.add('done');
  }
  function play() {
    reset();
    if (reduce) { showFinal(); return; }
    let alive = total, at = 900;
    pasos.slice(1).forEach((p, i) => {
      const from = alive;
      timers.push(setTimeout(() => {
        order.slice(p.n, from).forEach((k, j) => {
          dots[k].style.transitionDelay = (j * 14) + 'ms';
          dots[k].className = 'fall';
        });
        lis[i].classList.add('on');
        tEl.textContent = p.t;
        countTo(from, p.n, 900);
        if (i === pasos.length - 2) order.slice(0, p.n).forEach(k => timers.push(setTimeout(() => dots[k].className = 'buy', 900)));
      }, at));
      alive = p.n; at += 2300;
    });
    timers.push(setTimeout(() => { end.classList.add('on'); el.classList.add('done'); }, at));
  }

  el.querySelector('.c-re').addEventListener('click', play);
  let started = false;
  const io = new IntersectionObserver(es => {
    if (!started && es.some(e => e.isIntersecting)) { started = true; play(); io.disconnect(); }
  }, { threshold: 0.4 });
  io.observe(el);
};
