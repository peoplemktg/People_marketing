/* Gráfico "Así funciona tu canal de venta": 6 pasos que se encienden, un punto viaja
   del producto a la venta, y abajo mes 1, 2 y 3. Uso: Canal(elemento) */
window.Canal = function (box) {
  if (!box) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = [
    ['1', 'Tu producto estrella', 'Elegimos el que más deja y más se vende.'],
    ['2', 'Una oferta clara', 'Que se entienda en 5 segundos.'],
    ['3', 'Anuncios', 'Gente nueva te conoce cada día.'],
    ['4', 'WhatsApp que responde', 'Al instante, de día y de noche.', 'IA'],
    ['5', 'CRM y closer', 'Seguimiento a cada persona hasta cerrar.'],
    ['$', 'Ventas cada mes', 'Sabes de dónde vienen y qué mejorar.']
  ];
  const P = [['Mes 1', 'Armamos tu canal', 0.12], ['Mes 2', 'Primeras ventas del canal', 0.5], ['Mes 3', 'Ventas que se repiten', 1]];
  box.insertAdjacentHTML('beforeend', '<div class="rail">' + S.map(s => `<div class="nd">${s[3] ? `<em class="ia">${s[3]}</em>` : ''}<div class="c">${s[0]}</div><div><b>${s[1]}</b><span>${s[2]}</span></div></div>`).join('') + '</div>' +
    '<div class="mo">' + P.map(p => `<div><small>${p[0]}</small><span class="bar"><i data-w="${p[2] * 100}%"></i></span><b>${p[1]}</b></div>`).join('') + '</div>');
  const rail = box.querySelector('.rail'), mo = box.querySelector('.mo');
  const nds = [...rail.querySelectorAll('.nd')];
  function lightUp() {
    nds.forEach((n, i) => setTimeout(() => n.classList.add('on'), reduce ? 0 : i * 450));
    mo.querySelectorAll('i').forEach((b, i) => setTimeout(() => b.style.width = b.dataset.w, reduce ? 0 : nds.length * 450 + i * 500));
    if (!reduce) setTimeout(stream, nds.length * 450);
  }
  function stream() {
    if (matchMedia('(max-width:820px)').matches) { setTimeout(stream, 1500); return; }
    const x0 = nds[0].offsetLeft + nds[0].offsetWidth / 2, x1 = nds[5].offsetLeft + nds[5].offsetWidth / 2;
    const pk = document.createElement('i'); pk.className = 'pk'; rail.appendChild(pk);
    const t0 = performance.now(), dur = 3200;
    const mv = t => {
      const p = (t - t0) / dur;
      if (p >= 1) { pk.remove(); const c = nds[5]; c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit'); setTimeout(() => c.classList.remove('hit'), 500); return; }
      pk.style.left = (x0 + (x1 - x0) * p - 7) + 'px';
      const near = Math.round(p * 5); nds.forEach((n, i) => i < 5 && n.classList.toggle('hit', i === near && Math.abs(p * 5 - near) < .12));
      requestAnimationFrame(mv);
    };
    requestAnimationFrame(mv);
    setTimeout(stream, 900);
  }
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); lightUp(); } }, { threshold: .35 });
  io.observe(box);
};
