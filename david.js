/* Aplica la ZONA DE CAMBIOS (window.DAVID). No hace falta tocar nada de aquí. */
(function () {
  var C = window.DAVID || {};
  function todos(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  // ---------- Datos que la persona va dejando por el embudo (se guardan en su navegador)
  // Página 1 guarda nombre + email · Página 3 añade el WhatsApp (y se precargan en el calendario).
  // Las páginas tienen que estar en el mismo dominio para poder leerlos.
  var CLAVE = 'david.datos';
  window.DN_DATOS = function () {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (d && Date.now() - (d.t || 0) < 30 * 24 * 3600 * 1000) return d;   // sirven durante 30 días
    } catch (x) {}
    return {};
  };
  window.DN_GUARDAR = function (nuevos) {
    try {
      var d = window.DN_DATOS();
      Object.keys(nuevos).forEach(function (k) { if (nuevos[k]) d[k] = nuevos[k]; });
      d.t = Date.now();
      localStorage.setItem(CLAVE, JSON.stringify(d));
    } catch (x) {}
  };
  // Pone el nombre de pila de la persona donde haya data-nombre (si no lo sabemos, se queda el texto de respaldo)
  var nombre = String(window.DN_DATOS().nombre || '').trim().split(/\s+/)[0];
  if (nombre) {
    nombre = nombre.charAt(0).toUpperCase() + nombre.slice(1);
    todos('[data-nombre]').forEach(function (el) { el.textContent = el.getAttribute('data-nombre').replace('{nombre}', nombre); });
  }
  todos('[data-cfg-src]').forEach(function (el) { var v = C[el.getAttribute('data-cfg-src')]; if (v) el.src = v; });
  todos('[data-cfg-poster]').forEach(function (el) { var v = C[el.getAttribute('data-cfg-poster')]; if (v) el.poster = v; });

  // Si una foto no carga (aún no tiene enlace), se ve un recuadro que dice dónde va y qué archivo subir
  function aviso(texto, clase) {
    var p = String(texto).split('|'), d = document.createElement('div');
    d.className = 'foto-pendiente' + (clase ? ' ' + clase : '');
    d.innerHTML = '<strong>📷 ' + p[0] + '</strong><span>Sube: ' + p[1] + '</span><span>y pega su enlace en ' + p[2] + '</span>';
    return d;
  }
  todos('img[data-foto]').forEach(function (img) {
    function poner() { if (img.parentNode) img.parentNode.replaceChild(aviso(img.getAttribute('data-foto')), img); }
    if (img.complete && !img.naturalWidth) poner(); else img.addEventListener('error', poner);
  });
  todos('video[data-foto-portada]').forEach(function (v) {
    var prueba = new Image();
    prueba.onerror = function () { v.parentNode.appendChild(aviso(v.getAttribute('data-foto-portada'), 'foto-pendiente--encima')); };
    if (v.poster) prueba.src = v.poster; else prueba.onerror();
  });

  todos('[data-cfg-texto]').forEach(function (el) { var v = C[el.getAttribute('data-cfg-texto')]; if (v) el.textContent = v; });
  todos('[data-cfg-href]').forEach(function (el) { var v = C[el.getAttribute('data-cfg-href')]; if (v) el.href = v; });
  todos('[data-cfg-action]').forEach(function (el) { var v = C[el.getAttribute('data-cfg-action')]; if (v) el.action = v; });
  todos('[data-cfg-wa]').forEach(function (el) {
    el.href = 'https://wa.me/' + String(C.WHATSAPP_NUMERO || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(C.WHATSAPP_MENSAJE || '');
  });
  todos('[data-codigo-en]').forEach(function (el) {
    var t = document.querySelector('template[data-codigo="' + el.getAttribute('data-codigo-en') + '"]');
    var codigo = String(t ? t.innerHTML : '').trim();
    if (!codigo) return;
    if (codigo.indexOf('<') === -1) codigo = '<iframe src="' + codigo + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    el.innerHTML = codigo;
    el.classList.add('con-codigo');
    Array.prototype.slice.call(el.querySelectorAll('script')).forEach(function (viejo) {
      var s = document.createElement('script');
      Array.prototype.slice.call(viejo.attributes).forEach(function (a) { s.setAttribute(a.name, a.value); });
      s.text = viejo.text; viejo.parentNode.replaceChild(s, viejo);
    });
  });
})();
