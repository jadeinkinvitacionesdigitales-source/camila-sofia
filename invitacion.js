(function () {
  'use strict';
  var C = window.CUMPLE || {};
  var q = function (s) { return document.querySelector(s); };
  var body = document.body;
  var reducir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- aviso ---------- */
  var tAviso;
  function aviso(txt) {
    var a = q('#aviso'); a.textContent = txt; a.classList.add('visible');
    clearTimeout(tAviso); tAviso = setTimeout(function () { a.classList.remove('visible'); }, 3200);
  }

  /* ---------- datos ---------- */
  if (C.edad) document.querySelectorAll('[data-edad]').forEach(function (el) { el.textContent = C.edad; });

  /* ---------- nombre letra por letra ---------- */
  var nom = q('#nombre');
  nom.innerHTML = Array.from(C.nombre || nom.textContent).map(function (ch, i) {
    if (ch === ' ') return ' ';
    return '<span class="letra" style="animation-delay:' + (1.1 + i * 0.07).toFixed(2) + 's">' + ch + '</span>';
  }).join('');

  /* ---------- flores en los laterales, una debajo de otra ---------- */
  (function () {
    var capa = q('#laterales'), main = q('#invitacion');
    if (!capa) return;
    var flores = ['hibisco-pastel', 'plumeria-crema', 'hibisco-durazno', 'plumeria-rosa', 'hibisco-grande', 'plumeria-amarilla',
      'hibisco-rosa', 'plumeria', 'hibisco-coral', 'hibisco-naranja'];
    var alto = 0;
    function sembrar() {
      var H = main.scrollHeight;
      if (Math.abs(H - alto) < 40) return; alto = H;
      var semilla = 7, azar = function () { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };
      var W = main.clientWidth, paso = W < 420 ? 118 : 135, html = '', n = 0;
      for (var y = q('.portada').offsetHeight; y < H - 60; y += paso) {
        ['izq', 'der'].forEach(function (lado, k) {
          var t = Math.round((W < 420 ? 92 : 112) + azar() * 42);
          var top = Math.round(y + k * paso / 2 + (azar() - .5) * 26);
          if (top > H - 40) return;
          var fuera = Math.round(t * (0.52 + azar() * 0.12));
          var giro = Math.round((azar() - .5) * 70);
          var espejo = azar() < .5 ? ' scaleX(-1)' : '';
          var f = flores[n++ % flores.length];
          html += '<img src="media-elementos-' + f + '.webp" alt="" loading="lazy" style="width:' + t + 'px;top:' + top + 'px;' +
            (lado === 'izq' ? 'left' : 'right') + ':-' + fuera + 'px;transform:rotate(' + giro + 'deg)' + espejo +
            ';--d:' + (6 + azar() * 4).toFixed(1) + 's;--r:-' + (azar() * 6).toFixed(1) + 's">';
        });
      }
      capa.innerHTML = html;
    }
    sembrar();
    addEventListener('load', sembrar);
    if ('ResizeObserver' in window) new ResizeObserver(function () { sembrar(); }).observe(main);
  })();

  /* ---------- calendario de diciembre ---------- */
  (function () {
    var f = new Date(C.fecha), y = f.getFullYear(), m = f.getMonth(), d = f.getDate();
    var inicio = new Date(y, m, 1).getDay(), total = new Date(y, m + 1, 0).getDate();
    var html = '';
    for (var i = 0; i < inicio; i++) html += '<span></span>';
    for (var n = 1; n <= total; n++) html += '<span' + (n === d ? ' class="dia"' : '') + '>' + n + '</span>';
    q('#cal-grid').innerHTML = html;
  })();

  /* ---------- enlaces ---------- */
  if (C.mapa) q('#btn-mapa').href = C.mapa;
  var fotos = q('#btnFotos');
  if (C.drive) {
    fotos.href = C.drive;
  } else if (C.whatsapp) {
    fotos.href = 'https://wa.me/' + C.whatsapp + '?text=' +
      encodeURIComponent('Hola, quiero compartir mis fotos de la fiesta de ' + C.nombre + '.');
    fotos.querySelector('svg').nextSibling.textContent = ' Enviar fotos por WhatsApp';
  } else {
    fotos.hidden = true;
    fotos.style.display = 'none';
  }
  (function () {
    var f = function (iso) { return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    q('#btn-calendario').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent('Cumpleaños de ' + C.nombre + ' · Tropicoqueta') +
      '&dates=' + f(C.fecha) + '/' + f(C.fin) +
      '&location=' + encodeURIComponent(C.lugar + ', ' + C.direccion) +
      '&details=' + encodeURIComponent('¡Trae tu vestido de baño! Dress code: casual tropical.');
  })();

  /* ---------- música ---------- */
  var audio = q('#cancion');
  q('#rep-titulo').textContent = C.cancionTitulo || '';
  var fmt = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  var cargada = false;
  function cargar() {
    if (cargada || !C.cancion) return;
    audio.src = C.cancion; cargada = true;
    audio.addEventListener('loadedmetadata', function () {
      if (C.cancionInicio && audio.currentTime < 1) audio.currentTime = C.cancionInicio;
      q('#rep-total').textContent = fmt(audio.duration);
    }, { once: true });
  }
  function tocar() { cargar(); if (!C.cancion) return; var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
  function alternar() { if (audio.paused) tocar(); else audio.pause(); }
  audio.addEventListener('play', function () { body.classList.add('sonando'); });
  audio.addEventListener('pause', function () { body.classList.remove('sonando'); });
  audio.addEventListener('timeupdate', function () {
    if (!audio.duration) return;
    q('#rep-progreso').style.width = (audio.currentTime / audio.duration * 100) + '%';
    q('#rep-actual').textContent = fmt(audio.currentTime);
  });
  q('#rep-play').addEventListener('click', alternar);
  q('#musica-flotante').addEventListener('click', alternar);
  q('.rep-barra').addEventListener('click', function (e) {
    if (!audio.duration) return;
    var r = this.getBoundingClientRect();
    audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
  });
  if (!C.cancion) q('#reproductor').style.display = 'none';

  /* ---------- confeti y pétalos ---------- */
  var cv = q('#confeti'), cx = cv.getContext('2d'), piezas = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var colores = ['#ec5a92', '#f4842f', '#fbc49a', '#ffe27a', '#ff9cc2', '#ffffff', '#d42a72'];
  function medir() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  medir(); addEventListener('resize', medir);
  function pieza(rafaga) {
    return {
      x: rafaga ? W / 2 + (Math.random() - .5) * 60 : Math.random() * W,
      y: rafaga ? H / 2 : -20 - Math.random() * H * .3,
      vx: rafaga ? (Math.random() - .5) * 16 : (Math.random() - .5) * .6,
      vy: rafaga ? -Math.random() * 15 - 4 : Math.random() * .8 + .5,
      r: Math.random() * 6 + 4, a: Math.random() * 6.28, va: (Math.random() - .5) * .12,
      c: colores[Math.random() * colores.length | 0], t: Math.random() < .45 ? 'petalo' : (Math.random() < .5 ? 'circulo' : 'cuadro'),
      rafaga: rafaga, vida: 1
    };
  }
  function dibujar(p) {
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.globalAlpha = p.vida * (p.rafaga ? 1 : .75); cx.fillStyle = p.c;
    if (p.t === 'petalo') { cx.beginPath(); cx.ellipse(0, 0, p.r * .55, p.r, 0, 0, 6.28); cx.fill(); }
    else if (p.t === 'circulo') { cx.beginPath(); cx.arc(0, 0, p.r * .45, 0, 6.28); cx.fill(); }
    else { cx.fillRect(-p.r * .4, -p.r * .25, p.r * .8, p.r * .5); }
    cx.restore();
  }
  var animando = false, ambiente = 10;
  function ciclo() {
    cx.clearRect(0, 0, W, H);
    var lluvia = piezas.filter(function (p) { return !p.rafaga; }).length;
    if (body.classList.contains('abierto') && lluvia < ambiente && Math.random() < .05) piezas.push(pieza(false));
    piezas = piezas.filter(function (p) {
      if (p.rafaga) { p.vy += .32; p.vx *= .985; p.vida -= .006; } else { p.x += Math.sin((p.y + p.a * 40) / 50) * .4; }
      p.x += p.vx; p.y += p.vy; p.a += p.va;
      dibujar(p);
      return p.y < H + 30 && p.vida > 0;
    });
    requestAnimationFrame(ciclo);
  }
  function rafaga(n) { for (var i = 0; i < n; i++) piezas.push(pieza(true)); }
  if (!reducir) { animando = true; requestAnimationFrame(ciclo); }

  /* ---------- apertura ---------- */
  var ap = q('#apertura'), abierta = false;
  function entrar(conSonido) {
    if (abierta) return; abierta = true;
    if (conSonido) tocar();
    ap.classList.add('abriendo');
    if (animando) setTimeout(function () { rafaga(140); }, 350);
    setTimeout(function () { body.classList.remove('cerrado'); body.classList.add('abierto'); window.scrollTo(0, 0); }, 500);
    setTimeout(function () { ap.remove(); }, 2100);
  }
  ap.addEventListener('click', function () { entrar(true); });
  if (/[?&]abierta/.test(location.search)) {
    ap.remove(); abierta = true; body.classList.remove('cerrado'); body.classList.add('abierto');
    document.querySelectorAll('.revela, .revela-izq, .revela-der, .revela-giro, .abanico').forEach(function (el) { el.classList.add('visto'); });
  }

  /* ---------- cuenta regresiva ---------- */
  var meta = new Date(C.fecha).getTime(), previo = {};
  function poner(id, v) {
    var el = q(id); if (el.textContent === v) return;
    el.textContent = v;
    if (previo[id] !== undefined) { el.classList.remove('salta'); void el.offsetWidth; el.classList.add('salta'); }
    previo[id] = v;
  }
  function cuenta() {
    var r = Math.max(0, meta - Date.now());
    poner('#c-dias', String(Math.floor(r / 864e5)).padStart(2, '0'));
    poner('#c-horas', ('0' + Math.floor(r / 36e5) % 24).slice(-2));
    poner('#c-min', ('0' + Math.floor(r / 6e4) % 60).slice(-2));
    poner('#c-seg', ('0' + Math.floor(r / 1e3) % 60).slice(-2));
  }
  cuenta(); setInterval(cuenta, 1000);

  /* ---------- aparecer al bajar ---------- */
  var obs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('visto'); obs.unobserve(e.target);
      if (e.target.id === 'abanico' && animando) rafaga(40);
    });
  }, { threshold: 0.18 }) : null;
  document.querySelectorAll('.revela, .revela-izq, .revela-der, .revela-giro, .abanico').forEach(function (el) { obs ? obs.observe(el) : el.classList.add('visto'); });

  /* ---------- paralaje suave ---------- */
  var px = Array.prototype.slice.call(document.querySelectorAll('[data-px]'));
  var pendiente = false;
  function paralaje() {
    pendiente = false;
    var vh = innerHeight;
    px.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      var centro = r.top + r.height / 2 - vh / 2;
      el.style.marginTop = (centro * parseFloat(el.dataset.px)).toFixed(1) + 'px';
    });
  }
  if (!reducir) {
    addEventListener('scroll', function () { if (!pendiente) { pendiente = true; requestAnimationFrame(paralaje); } }, { passive: true });
    paralaje();
  }

  /* ---------- confirmación por WhatsApp ---------- */
  function whatsapp(texto) {
    if (!C.whatsapp) { aviso('Falta el número de WhatsApp'); return; }
    window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  }
  var rsvp = q('#form-rsvp');
  rsvp.addEventListener('change', function () {
    var si = rsvp.querySelector('input[name=asiste]:checked').value === 'si';
    q('#rsvp-personas-caja').style.display = si ? '' : 'none';
  });
  rsvp.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = q('#rsvp-nombre').value.trim(); if (!n) return;
    var si = rsvp.querySelector('input[name=asiste]:checked').value === 'si';
    whatsapp(si
      ? '🌺 ¡Confirmo mi asistencia al cumpleaños de ' + C.nombre + '!\nNombre: ' + n + '\nPersonas: ' + q('#rsvp-personas').value
      : '💌 Lo siento, no podré asistir al cumpleaños de ' + C.nombre + '.\nNombre: ' + n);
    if (si && animando) rafaga(80);
    aviso(si ? '¡Gracias! Te espero 🌺' : 'Gracias por avisar 💗');
  });
})();
