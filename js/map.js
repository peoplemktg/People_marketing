/* Mapa de venta animado. Símbolos $ viajan desde cada canal hacia los ingresos.
   Canal { name, off:true } = canal que el negocio no usa: su $ nunca llega.
   Canal { name, leak:'texto' } = canal que sí usa pero pierde dinero en ese punto.
   Uso: SalesMap(elemento, { sources:[...], target:'Tus ingresos' }) */
window.SalesMap = function (el, opt) {
  if (!el) return;
  const svg = el.querySelector('svg');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LEAK_AT = 0.42, OFF_AT = 0.36;
  const NS = 'http://www.w3.org/2000/svg';
  let routes = [], parts = [], last = 0;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function draw() {
    const W = el.clientWidth - 36, H = el.clientHeight - 44;
    if (W <= 0 || H <= 0) return;
    const src = opt.sources, n = src.length, narrow = W < 520;
    const fs = narrow ? 12 : 14, chipH = narrow ? 30 : 36;
    const tr = narrow ? 24 : 36;
    const tx = W - tr - (narrow ? 6 : 26), ty = H * 0.5;
    let s = '';
    routes = [];
    src.forEach((c, i) => {
      const y = H * (i + 0.5) / n;
      const extra = c.off && !narrow ? 11 : 0;
      const cw = Math.round((c.name.length + extra) * fs * 0.62 + 34);
      const x0 = cw + 2;
      const mx = x0 + (tx - x0) * 0.5;
      const d = `M${x0},${y} C${mx},${y} ${mx},${ty} ${tx - tr},${ty}`;
      const cut = c.off ? OFF_AT : c.leak ? LEAK_AT : 0;
      s += `<path class="r${c.off ? ' off' : ''}" d="${d}" pathLength="1"${cut ? ` stroke-dasharray="${c.off ? '0.012 0.02' : cut + ' 1'}"` : ''}/>`;
      if (c.leak) s += `<path class="rl" d="${d}" pathLength="1" stroke-dasharray="0 ${LEAK_AT} 0.012 0.03 0.012 0.03 0.012 1"/>`;
      s += `<g class="chip${c.off ? ' off' : ''}"><rect x="2" y="${y - chipH / 2}" width="${cw}" height="${chipH}" rx="${chipH / 2}"/><circle cx="${2 + chipH / 2 - 2}" cy="${y}" r="4"/><text x="${2 + chipH / 2 + 8}" y="${y + fs * 0.36}" font-size="${fs}">${esc(c.name)}${c.off && !narrow ? '<tspan class="nu"> · sin usar</tspan>' : ''}</text></g>`;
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
      if (!r.c.leak) return;
      const p = r.el.getPointAtLength(r.len * LEAK_AT);
      lg.insertAdjacentHTML('beforeend', `<g class="lk"><circle cx="${p.x}" cy="${p.y}" r="5"/><text x="${p.x}" y="${p.y - 13}" text-anchor="middle" font-size="${narrow ? 11 : 12}">${esc(r.c.leak)}</text></g>`);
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
      [0.2, 0.5].forEach(f => {
        if (r.cut && f > r.cut) return;
        const p = r.el.getPointAtLength(r.len * f);
        sym(r.c.off ? 'gone' : 'in', p.x, p.y + 5);
      });
    });
  }

  function tick(t) {
    requestAnimationFrame(tick);
    if (!routes.length || !svg.querySelector('.parts')) return;
    const dt = Math.min(64, t - (last || t)); last = t;
    if (Math.random() < dt / 170) {
      const r = routes[Math.floor(Math.random() * routes.length)];
      const p = r.el.getPointAtLength(0);
      parts.push({ r, f: 0, el: sym(r.c.off ? 'gone' : 'in', p.x, p.y + 5), fall: 0, v: 0.00024 + Math.random() * 0.00012 });
    }
    let hit = false;
    parts = parts.filter(o => {
      if (o.r.cut && o.f >= o.r.cut) {
        o.fall += dt * 0.06;
        const p = o.r.el.getPointAtLength(o.r.len * o.r.cut);
        const dy = o.r.c.off ? -o.fall : o.fall;
        o.el.setAttribute('x', p.x + o.fall * 0.2); o.el.setAttribute('y', p.y + 5 + dy);
        o.el.setAttribute('class', 'm lost');
        o.el.style.opacity = Math.max(0, 1 - o.fall / 40);
        if (o.fall > 40) { o.el.remove(); return false; }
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
  if (!reduce) requestAnimationFrame(tick);
};
