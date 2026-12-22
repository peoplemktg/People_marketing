/* Activa la animación de las fotos cuando entran en pantalla */
(function(){var els=document.querySelectorAll('.dcard[data-anim]');if(!els.length)return;
if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return;}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.25});
els.forEach(function(e){io.observe(e)});})();
