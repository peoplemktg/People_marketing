/* Gráfico "Tu cabeza hoy": ideas revueltas flotando y ventas que suben y bajan sin rumbo;
   luego, solo, todo se ordena en 6 pasos conectados y las ventas suben mes a mes. Se repite en bucle.
   Uso: Cabeza(elemento) */
window.Cabeza = function (box) {
  if (!box) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const K = ['Tu producto', 'Oferta clara', 'Anuncios', 'WhatsApp con IA', 'CRM y closer', 'Ventas'];
  const O = ['TikTok', '¿Contrato una agencia?', 'IA', 'Embudos', '¿Bajo el precio?', 'Otro curso', 'Email', 'Google', '¿Hago videos?', 'Influencers', 'Página web', '¿Y si no funciona?', 'Instagram', '¿Por dónde empiezo?'];
  const all = K.map((t, i) => ({ t, k: i })).concat(O.map(t => ({ t, k: -1 }))).sort(() => Math.random() - .5);
  box.insertAdjacentHTML('beforeend',
    '<div class="cz-ph" aria-hidden="true"><span class="on">Hoy</span><span>Con tu canal</span></div>' +
    '<div class="cz-st" aria-hidden="true"><svg class="cz-ln"></svg>' + all.map(w => `<span class="w${w.k >= 0 ? ' k' : ''}${w.t[0] === '¿' ? ' q' : ''}">${w.k >= 0 ? `<i>${w.k + 1}</i>` : ''}${w.t}</span>`).join('') + '</div>' +
    '<div class="cz-bt"><div class="cz-ch"><small>Tus ventas, mes a mes</small><svg aria-hidden="true"></svg></div><p class="cz-say" aria-live="polite"></p></div>');
  const st = box.querySelector('.cz-st'), ln = box.querySelector('.cz-ln'), ch = box.querySelector('.cz-ch svg'), say = box.querySelector('.cz-say');
  const ph = [...box.querySelectorAll('.cz-ph span')];
  const els = [...st.querySelectorAll('.w')];
  const mv = els.map(() => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .0018, vy: (Math.random() - .5) * .0026 }));
  const A = [5, 8, 3, 9, 4, 2, 7, 3, 6, 2, 5, 3], B = [3, 3.6, 4.3, 5, 5.8, 6.6, 7.4, 8.2, 9, 9.8, 10.6, 11.4];
  let ord = false, raf = 0, cur = A.slice(), chartRaf = 0, flowT = 0, centers = [];

  function chaos() {
    const W = st.clientWidth, H = st.clientHeight;
    els.forEach((e, i) => {
      const s = mv[i], w = e.offsetWidth, h = e.offsetHeight; s.x += s.vx; s.y += s.vy;
      if (s.x < 0 || s.x > 1) s.vx *= -1; if (s.y < 0 || s.y > 1) s.vy *= -1;
      s.x = Math.max(0, Math.min(1, s.x)); s.y = Math.max(0, Math.min(1, s.y));
      e.style.left = (s.x * (W - w)) + 'px'; e.style.top = (s.y * (H - h)) + 'px';
    });
    if (!ord) raf = requestAnimationFrame(chaos);
  }
  function layout() {
    const W = st.clientWidth, H = st.clientHeight, cols = W >= 820 ? 6 : W >= 480 ? 3 : 2, rows = Math.ceil(6 / cols);
    centers = K.map((_, k) => {
      const r = Math.floor(k / cols), c0 = k % cols, c = r % 2 ? cols - 1 - c0 : c0; // en zigzag para que la línea siga
      return [W * (c + .5) / cols, H * (r + .5) / rows];
    });
    els.forEach((e, i) => { const w = all[i]; if (w.k < 0) return; const [cx, cy] = centers[w.k]; e.style.left = (cx - e.offsetWidth / 2) + 'px'; e.style.top = (cy - e.offsetHeight / 2) + 'px'; });
    const d = 'M' + centers.map(p => p.map(n => n.toFixed(1)).join(',')).join(' L');
    ln.setAttribute('viewBox', `0 0 ${W} ${H}`);
    ln.innerHTML = `<path class="cz-p" d="${d}" pathLength="1"/><circle class="cz-dot" r="7"/><circle class="cz-dot" r="7"/>`;
  }
  function flow(t) {
    if (!ord) return;
    const p = ln.querySelector('.cz-p'); if (!p) return;
    const L = p.getTotalLength(); flowT = (flowT + 0.004) % 1;
    ln.querySelectorAll('.cz-dot').forEach((c, i) => { const q = p.getPointAtLength(L * ((flowT + i * .5) % 1)); c.setAttribute('cx', q.x); c.setAttribute('cy', q.y); });
    requestAnimationFrame(flow);
  }
  function drawChart() {
    const W = ch.clientWidth, H = ch.clientHeight; if (!W) return;
    const max = 12, x = i => 4 + (W - 8) * i / 11, y = v => 6 + (H - 12) * (1 - v / max);
    const pts = cur.map((v, i) => [x(i), y(v)]), d = 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' L');
    const c = ord ? '#ff4419' : '#ff6b5e';
    ch.setAttribute('viewBox', `0 0 ${W} ${H}`);
    ch.innerHTML = `<path d="${d} L${x(11)},${H} L${x(0)},${H} Z" fill="${ord ? 'rgba(255,68,25,.16)' : 'rgba(255,107,94,.07)'}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${c}"/>`).join('');
  }
  function morph(to) {
    cancelAnimationFrame(chartRaf); const from = cur.slice(), t0 = performance.now();
    if (reduce) { cur = to.slice(); drawChart(); return; }
    const step = t => { const p = Math.min(1, (t - t0) / 1400), e = 1 - (1 - p) ** 3; cur = from.map((v, i) => v + (to[i] - v) * e); drawChart(); if (p < 1) chartRaf = requestAnimationFrame(step); };
    chartRaf = requestAnimationFrame(step);
  }
  function set(n) {
    ord = !!n; box.classList.toggle('ord', ord); ph.forEach((s, i) => s.classList.toggle('on', i === n));
    say.innerHTML = n ? 'Con tu canal: <b>6 pasos en orden</b>. Sabes qué haces, hacia dónde vas y qué cambiar.' : 'Hoy: <b>mil ideas y ninguna en marcha</b>. Vendes, pero no sabes por qué ni qué sigue.';
    cancelAnimationFrame(raf);
    if (ord) { layout(); requestAnimationFrame(flow); } else if (!reduce) chaos();
    morph(n ? B : A);
  }
  const ro = new ResizeObserver(() => { if (ord) layout(); drawChart(); }); ro.observe(box);
  set(0); if (reduce) { set(1); return; }
  let k = 0, loop = 0;
  const io = new IntersectionObserver(es => {
    const vis = es.some(e => e.isIntersecting);
    clearTimeout(loop);
    if (vis) { const tick = () => { k = 1 - k; set(k); loop = setTimeout(tick, k ? 6500 : 4200); }; loop = setTimeout(tick, 3200); }
  }, { threshold: .3 });
  io.observe(box);
};
