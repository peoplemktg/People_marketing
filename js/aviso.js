/* Píxel de Clientify: solo se carga si la persona acepta. */
(function () {
  var KEY = 'pm-cookies', SRC = 'https://analyticsplusdev.clientify.net/analytics_plus/pixel/puAexeSYBV3Wz9VC';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function pixel() { var s = document.createElement('script'); s.src = SRC; s.defer = true; document.head.appendChild(s); }
  function barra() {
    if (document.querySelector('.aviso')) return;
    var d = document.createElement('div');
    d.className = 'aviso'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Aviso de cookies');
    d.innerHTML = '<p>Uso cookies para saber cómo llegaste aquí y qué páginas miras. ¿Está bien? <a href="privacidad.html">Leer más</a></p><div><button type="button" data-v="no">No</button><button type="button" data-v="si">Sí, está bien</button></div>';
    d.addEventListener('click', function (e) {
      var v = e.target.getAttribute('data-v'); if (!v) return;
      var antes = get(); set(v); d.remove();
      if (v === 'si' && antes !== 'si') pixel();
      if (v === 'no' && antes === 'si') location.reload();
    });
    document.body.appendChild(d);
  }
  var v = get();
  if (v === 'si') pixel(); else if (v !== 'no') barra();
  var c = document.getElementById('cambiar-cookies'); if (c) c.addEventListener('click', barra);
})();
