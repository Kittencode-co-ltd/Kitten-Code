/**
 * KITTEN CODE — office map in the contact section (Leaflet + OpenStreetMap tiles).
 *
 * The map is external media: Leaflet (unpkg) and the map tiles (OpenStreetMap) see the visitor's IP,
 * so nothing loads until the visitor allows "External media" in the cookie notice or presses
 * "Show map". In dark mode main.css dims the tiles with a filter.
 */
(function () {
  'use strict';

  var box = document.getElementById('kc-map');
  if (!box) return;
  var canvas = box.querySelector('.kc-map-canvas');
  var LAT = parseFloat(box.getAttribute('data-lat'));
  var LNG = parseFloat(box.getAttribute('data-lng'));
  var LEAFLET = 'https://unpkg.com/leaflet@1.9.4/dist/';
  var started = false, map = null;

  function mediaAllowed() {
    try { var c = JSON.parse(localStorage.getItem('kc-consent') || 'null'); return !!(c && c.v === 1 && c.media); }
    catch (e) { return false; }
  }

  function addCss(href, integrity) {
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href; l.integrity = integrity; l.crossOrigin = '';
    document.head.appendChild(l);
  }
  function addJs(src, integrity, done) {
    var s = document.createElement('script');
    s.src = src; s.integrity = integrity; s.crossOrigin = ''; s.onload = done;
    s.onerror = function () { box.classList.remove('is-loading'); box.classList.add('is-failed'); };
    document.head.appendChild(s);
  }

  function draw() {
    box.classList.remove('is-loading');
    box.classList.add('is-live');
    map = L.map(canvas, { scrollWheelZoom: false, zoomControl: true }).setView([LAT, LNG], 16);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);
    var pin = L.divIcon({ className: 'kc-pin', html: '<span><img src="assets/img/map-pin-logo.png" alt=""></span>', iconSize: [56, 64], iconAnchor: [28, 64], popupAnchor: [0, -62] });
    L.marker([LAT, LNG], { icon: pin, title: 'KITTEN CODE', alt: 'KITTEN CODE' }).addTo(map)
      .bindPopup('<strong>KITTEN CODE</strong><br>347/11 Moo 3, Tha Pho<br>Phitsanulok 65000');
    // a page scroll should not zoom the map; a click on the map hands the wheel to it
    map.on('click', function () { map.scrollWheelZoom.enable(); });
    canvas.addEventListener('mouseleave', function () { map.scrollWheelZoom.disable(); });
  }

  function start() {
    if (started) return;
    started = true;
    box.classList.add('is-loading');
    if (window.L) { draw(); return; }
    addCss(LEAFLET + 'leaflet.css', 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=');
    addJs(LEAFLET + 'leaflet.js', 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=', draw);
  }

  // "Show map" loads it for this visit only
  box.addEventListener('click', function (e) { if (e.target.closest('.kc-map-load')) start(); });
  // allowing external media in the cookie notice loads it straight away
  document.addEventListener('kc:consent', function (e) { if (e.detail && e.detail.media) start(); });
  // already allowed: load once the map is about to scroll into view
  if (mediaAllowed()) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) { io.disconnect(); start(); }
      }, { rootMargin: '300px 0px' });
      io.observe(box);
    } else start();
  }
})();
