/* Video con imagen de portada. Con url: clic en la portada carga el video.
   Sin url: la portada solo se muestra en la vista previa (fuera de peoplemarketing.us o con ?demo en el link). */
window.VideoSlot = function (el, url, opt) {
  if (!el) return false;
  opt = opt || {};
  const demo = !/peoplemarketing\.us$/.test(location.hostname) || /[?&]demo\b/.test(location.search);
  if (!url && !demo) return false;
  el.hidden = false;
  el.classList.add('vposter');
  if (opt.thumb) el.classList.add('vthumb');
  el.innerHTML = '<img src="' + (opt.thumb || 'assets/david-video.jpg') + '" alt=""><span class="vgrad"></span>' +
    '<button type="button" class="vplay" aria-label="Ver video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg></button>' +
    '<span class="vlab"><b></b><small></small></span>' + (url ? '' : '<span class="vsoon">Vista previa · aquí va tu video</span>');
  el.querySelector('.vlab b').textContent = opt.title || 'Mensaje de David';
  el.querySelector('.vlab small').textContent = opt.sub || '';
  if (url) el.querySelector('.vplay').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = url + (url.includes('?') ? '&' : '?') + 'autoplay=1';
    f.title = opt.title || 'Video'; f.allow = 'autoplay; accelerometer; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    el.classList.remove('vposter', 'vthumb'); el.innerHTML = ''; el.appendChild(f);
  });
  return true;
};
