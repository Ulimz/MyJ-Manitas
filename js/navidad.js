/* =========================================================
   DECORACIÓN NAVIDEÑA (temporal)
   Se activa sola del 1 de diciembre al 6 de enero (ambos incluidos).
   Para probarla fuera de esas fechas: añadir ?navidad=1 a la URL.
   ========================================================= */
(function () {
  'use strict';

  var hoy = new Date();
  var mes = hoy.getMonth() + 1;
  var dia = hoy.getDate();
  var enFechas = mes === 12 || (mes === 1 && dia <= 6);
  var forzado = /[?&]navidad=1\b/.test(location.search);
  if (!enFechas && !forzado) return;

  var reducirMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('navidad');

  var GORRO_SVG =
    '<svg viewBox="0 0 120 100" aria-hidden="true" focusable="false">' +
      '<path d="M18 78 C30 40 60 8 98 22 C110 27 112 46 104 60 C96 46 84 40 74 44 C70 56 74 70 80 80 Z" fill="#d62828"/>' +
      '<path d="M40 52 C52 30 74 20 96 26" stroke="#a4161a" stroke-width="5" fill="none" opacity=".45"/>' +
      '<rect x="8" y="70" width="84" height="22" rx="11" fill="#fff"/>' +
      '<circle cx="104" cy="64" r="12" fill="#fff"/>' +
    '</svg>';

  function ponerGorro(contenedor, clase) {
    if (!contenedor) return;
    var g = document.createElement('span');
    g.className = 'navidad-gorro ' + clase;
    g.innerHTML = GORRO_SVG;
    contenedor.appendChild(g);
  }

  function iniciar() {
    /* 1. Guirnalda de luces bajo la cabecera */
    var header = document.getElementById('header');
    if (header) {
      var guirnalda = document.createElement('div');
      guirnalda.className = 'navidad-guirnalda';
      guirnalda.setAttribute('aria-hidden', 'true');
      var html = '';
      for (var i = 0; i < 48; i++) html += '<span class="navidad-bombilla"></span>';
      guirnalda.innerHTML = html;
      header.appendChild(guirnalda);
    }

    /* 2. Gorros de Papá Noel sobre los logos */
    ponerGorro(document.querySelector('.brand'), 'navidad-gorro--cabecera');
    ponerGorro(document.querySelector('.hero__plate'), 'navidad-gorro--hero');

    /* 3. Banner «Felices fiestas» en la portada */
    var heroContenido = document.querySelector('.hero__content');
    if (heroContenido) {
      var banner = document.createElement('p');
      banner.className = 'navidad-banner';
      banner.innerHTML =
        '<span class="navidad-banner__titulo">🎄 ¡Felices fiestas! 🎄</span>' +
        '<span class="navidad-banner__texto">También en Navidad: turnos nocturnos, fines de semana y festivos</span>';
      heroContenido.insertBefore(banner, heroContenido.firstChild);
    }

    /* 4. Botón de música */
    crearBotonMusica();

    /* 5. Nieve */
    if (!reducirMovimiento) crearNieve();
  }

  function crearBotonMusica() {
    var audio = new Audio();
    audio.src = 'audio/villancicos.mp3';
    audio.preload = 'none';
    audio.loop = true;
    audio.volume = 0.5;

    var boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'navidad-musica';
    boton.setAttribute('aria-pressed', 'false');
    boton.setAttribute('aria-label', 'Poner música navideña');
    boton.title = 'Música navideña';
    boton.innerHTML = '<span class="navidad-musica__icono" aria-hidden="true">♪</span>';

    function actualizar(sonando) {
      boton.classList.toggle('is-sonando', sonando);
      boton.setAttribute('aria-pressed', sonando ? 'true' : 'false');
      boton.setAttribute('aria-label', sonando ? 'Parar música navideña' : 'Poner música navideña');
    }

    boton.addEventListener('click', function () {
      if (audio.paused) {
        var p = audio.play();
        if (p && p.catch) p.catch(function () { actualizar(false); });
        actualizar(true);
      } else {
        audio.pause();
        actualizar(false);
      }
    });
    audio.addEventListener('pause', function () { actualizar(false); });
    audio.addEventListener('play', function () { actualizar(true); });

    document.body.appendChild(boton);
  }

  function crearNieve() {
    var canvas = document.createElement('canvas');
    canvas.className = 'navidad-nieve';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var copos = [], ancho = 0, alto = 0, dpr = 1, anim = null;

    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = window.innerWidth; alto = window.innerHeight;
      canvas.width = ancho * dpr; canvas.height = alto * dpr;
      canvas.style.width = ancho + 'px'; canvas.style.height = alto + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cantidad = ancho < 720 ? 35 : 70;
      while (copos.length < cantidad) copos.push(nuevoCopo(true));
      copos.length = cantidad;
    }
    function nuevoCopo(cualquierAltura) {
      return {
        x: Math.random() * ancho,
        y: cualquierAltura ? Math.random() * alto : -10,
        r: 1 + Math.random() * 2.6,
        v: 0.4 + Math.random() * 1.1,
        fase: Math.random() * Math.PI * 2,
        o: 0.5 + Math.random() * 0.5
      };
    }
    function dibujar() {
      ctx.clearRect(0, 0, ancho, alto);
      for (var i = 0; i < copos.length; i++) {
        var c = copos[i];
        c.y += c.v; c.fase += 0.01; c.x += Math.sin(c.fase) * 0.4;
        if (c.y > alto + 10) copos[i] = c = nuevoCopo(false);
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + c.o + ')';
        ctx.fill();
      }
      anim = requestAnimationFrame(dibujar);
    }
    medir();
    window.addEventListener('resize', medir);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(anim); anim = null; }
      else if (!anim) anim = requestAnimationFrame(dibujar);
    });
    anim = requestAnimationFrame(dibujar);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
