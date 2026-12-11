/* Mapa animado: dónde se rompe el camino del dinero.
   Pieza { name } = funciona: su $ llega a tus ingresos.
   Pieza { name, leak:'texto' } = ahí se rompe: el camino se corta, el $ cae y se pierde.
   Uso: SalesMap(elemento, { sources:[...], target:'Tus ingresos' }) */
window.SalesMap = function (el, opt) {
  if (!el) return;
  const svg = el.querySelector('svg');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const CUTS = [0.2, 0.3, 0.2, 0.3, 0.2, 0.3];
  let routes = [], parts = [], last = 0, lost = 0;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cnt = document.createElement('div');
  cnt.className = 'lostc';
  cnt.innerHTML = 'se fue mientras lees <b>-$0</b>';
  el.appendChild(cnt);
  const cntB = cnt.querySelector('b');

  function draw() {
    const W = el.clientWidth - 36, H = el.clientHeight - 74;
    if (W <= 0 || H <= 0) return;
    const src = opt.sources, n = src.length, narrow = W < 520;
    const fs = narrow ? 12 : 14, chipH = narrow ? 30 : 36;
    const tr = narrow ? 24 : 36;
    const tx = W - tr - (narrow ? 6 : 26), ty = H * 0.5;
    let s = '';
    routes = [];
    src.forEach((c, i) => {
      const y = H * (i + 0.5) / n;
      const cw = Math.round(c.name.length * fs * 0.6 + 34);
      const x0 = cw + 2;
      const mx = x0 + (tx - x0) * 0.5;
      const d = `M${x0},${y} C${mx},${y} ${mx},${ty} ${tx - tr},${ty}`;
      const cut = c.leak ? CUTS[i % CUTS.length] : 0;
      if (cut) {
        s += `<path class="r" d="${d}" pathLength="1" stroke-dasharray="${cut - 0.02} 1"/>`;
        s += `<path class="rd" d="${d}" pathLength="1" stroke-dasharray="0 ${cut + 0.03} 0.006 0.018 0.006 0.018 0.006 0.018 0.006 0.018 0.006 0.018 0.006 0.018 0.006 0.018 0.006 0.018 0.006 1"/>`;
      } else s += `<path class="r ok" d="${d}" pathLength="1"/>`;
      s += `<g class="chip${cut ? ' bad' : ''}"><rect x="2" y="${y - chipH / 2}" width="${cw}" height="${chipH}" rx="${chipH / 2}"/><circle cx="${2 + chipH / 2 - 2}" cy="${y}" r="4"/><text x="${2 + chipH / 2 + 8}" y="${y + fs * 0.36}" font-size="${fs}">${esc(c.name)}</text></g>`;
      routes.push({ d, c, cut, y });
    });
    s += `<circle class="halo" cx="${tx}" cy="${ty}" r="${tr * 1.9}"/><circle class="tgt" cx="${tx}" cy="${ty}" r="${tr}"/><text class="tsym" x="${tx}" y="${ty + tr * 0.36}" text-anchor="middle" font-size="${tr}">$</text>`;
    s += `<text class="tl" x="${tx}" y="${ty + tr + (narrow ? 20 : 26)}" text-anchor="middle" font-size="${narrow ? 13 : 15}">${esc(opt.target || 'Tus ingresos')}</text>`;
    s += '<g class="parts"></g><g class="leaks"></g>';
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = s;
    const ps = svg.querySelectorAll('path.r');
    routes.forEach((r, i) => { r.el = ps[i]; r.len = ps[i].getTotalLength(); });
    const lg = svg.querySelector('.leaks');
    routes.forEach(r => {
      if (!r.cut) return;
      const p = r.el.getPointAtLength(r.len * r.cut);
      const k = 'M' + [[-5, -10], [2, -3], [-3, 2], [5, 10]].map(([a, b]) => `${p.x + a},${p.y + b}`).join(' L');
      lg.insertAdjacentHTML('beforeend', `<g class="lk"><circle class="ring" cx="${p.x}" cy="${p.y}" r="11"/><path d="${k}"/><text x="${p.x}" y="${p.y - 16}" text-anchor="middle" font-size="${narrow ? 11 : 12}">✕ ${esc(r.c.leak)}</text></g>`);
    });
    parts = [];
    if (reduce) staticParts();
  }

  function sym(cls, x, y) {
    const t = document.createElementNS(NS, 'text');
    t.setAttribute('class', 'm ' + cls); t.setAttribute('text-anchor', 'middle');
    t.setAttribute('x', x); t.setAttribute('y', y); t.textContent = '$';
    svg.querySelector('.parts').appendChild(t);
    return t;
  }
  function staticParts() {
    routes.forEach(r => {
      [0.15, 0.6].forEach(f => {
        if (r.cut && f > r.cut) return;
        const p = r.el.getPointAtLength(r.len * f);
        sym('in', p.x, p.y + 5);
      });
    });
  }

  function tick(t) {
    requestAnimationFrame(tick);
    if (!routes.length || !svg.querySelector('.parts')) return;
    const dt = Math.min(64, t - (last || t)); last = t;
    if (Math.random() < dt / 150) {
      const r = routes[Math.floor(Math.random() * routes.length)];
      const p = r.el.getPointAtLength(0);
      parts.push({ r, f: 0, el: sym('in', p.x, p.y + 5), fall: 0, v: 0.00026 + Math.random() * 0.00012 });
    }
    let hit = false;
    parts = parts.filter(o => {
      if (o.r.cut && o.f >= o.r.cut) {
        if (!o.fall) { lost += 40 + Math.floor(Math.random() * 160); cntB.textContent = '-$' + lost.toLocaleString('es-CO'); cnt.classList.remove('tk'); void cnt.offsetWidth; cnt.classList.add('tk'); }
        o.fall += dt * 0.05;
        const p = o.r.el.getPointAtLength(o.r.len * o.r.cut);
        o.el.setAttribute('x', p.x + o.fall * 0.25); o.el.setAttribute('y', p.y + 5 + o.fall * (1 + o.fall / 40));
        o.el.setAttribute('class', 'm lost');
        o.el.style.opacity = Math.max(0, 1 - o.fall / 34);
        if (o.fall > 34) { o.el.remove(); return false; }
        return true;
      }
      o.f += o.v * dt;
      if (o.f >= 1) { o.el.remove(); hit = true; return false; }
      const p = o.r.el.getPointAtLength(o.r.len * o.f);
      o.el.setAttribute('x', p.x); o.el.setAttribute('y', p.y + 5);
      return true;
    });
    if (hit) { const tg = svg.querySelector('.tgt'); if (tg) { tg.classList.remove('pop'); void tg.getBBox(); tg.classList.add('pop'); } }
  }

  const ro = new ResizeObserver(draw); ro.observe(el);
  draw();
  if (reduce || !opt.sources.some(s => s.leak)) cnt.hidden = true;
  if (!reduce) requestAnimationFrame(tick);
};
