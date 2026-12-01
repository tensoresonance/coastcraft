/* CoastCraft — interactive coastal map (MapLibre GL JS + OpenFreeMap tiles).
   Zone geometry is indicative and comes from assets/js/zones-data.js. */
(function () {
  'use strict';

  var container = document.getElementById('twin-map');
  var fallback = document.getElementById('map-fallback');
  var app = window.CoastCraft;
  var geo = window.COASTCRAFT_GEO;
  if (!container) return;

  function showFallback() {
    if (fallback) fallback.hidden = false;
  }

  if (!window.maplibregl || !geo || !app) {
    showFallback();
    return;
  }

  var COLORS = {
    coral: '#D84315',
    emerald: '#2E8B57',
    gold: '#FFB300',
    ocean: '#0288D1',
    navy: '#06324F',
    water: '#9FE3E8',
    land: '#FBF6E6'
  };

  var ZONE_LAYERS = {
    z1: ['z1-tidal-fill', 'z1-tidal-hatch', 'z1-mangrove-fill', 'z1-tidal-line'],
    z2: ['z2-fill', 'z2-line'],
    z3: ['z3-casing', 'z3-line']
  };

  var ZONE_LABELS = [
    { zone: 'z1', text: 'Zone 1 · No Entry', lngLat: [113.99455, 22.4884] },
    { zone: 'z1', text: 'Zone 1 · No Entry', lngLat: [114.0129, 22.4857], offset: [0, 16] },
    { zone: 'z2', text: 'Zone 2 · Sha Kiu Pilot', lngLat: [113.9987, 22.4871], offset: [0, -84] },
    { zone: 'z3', text: 'Zone 3 · Eco-Learning Footpath', lngLat: [114.0044, 22.48585] }
  ];

  var map;
  try {
    map = new maplibregl.Map({
      container: container,
      style: 'https://tiles.openfreemap.org/styles/positron',
      center: [114.0035, 22.4862],
      zoom: 13.6,
      minZoom: 11.5,
      maxZoom: 17,
      maxBounds: [
        [113.9, 22.41],
        [114.1, 22.56]
      ],
      cooperativeGestures: true,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false
    });
  } catch (err) {
    showFallback();
    return;
  }

  app.map = map;
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
  map.addControl(
    new maplibregl.AttributionControl({ compact: true }),
    'bottom-right'
  );

  var loaded = false;
  var loadTimer = window.setTimeout(function () {
    if (!loaded) showFallback();
  }, 15000);

  var labelMarkers = [];
  var pinEls = {};

  function fitView(animate) {
    /* On wide screens the Live Digital Twin Log floats over the lower-left corner,
       so keep the coastline in the upper part of the frame. */
    var narrow = window.matchMedia('(max-width: 640px)').matches;
    map.fitBounds(
      [
        [113.9928, 22.4842],
        [114.0138, 22.4893]
      ],
      {
        padding: narrow
          ? { top: 28, right: 28, bottom: 28, left: 28 }
          : { top: 56, right: 64, bottom: 300, left: 32 },
        duration: animate && !app.reduceMotion ? 900 : 0
      }
    );
  }

  function recolourBase() {
    var layers = map.getStyle().layers || [];
    layers.forEach(function (layer) {
      try {
        if (layer.type === 'background') {
          map.setPaintProperty(layer.id, 'background-color', COLORS.land);
        } else if (layer.type === 'fill' && layer['source-layer'] === 'water') {
          map.setPaintProperty(layer.id, 'fill-color', COLORS.water);
        } else if (layer.type === 'line' && layer['source-layer'] === 'waterway') {
          map.setPaintProperty(layer.id, 'line-color', COLORS.water);
        } else if (layer.type === 'fill' && /park|wood|landcover|grass/.test(layer.id)) {
          map.setPaintProperty(layer.id, 'fill-color', '#D9EFD8');
        }
      } catch (e) {
        /* leave the default colour if a layer cannot be restyled */
      }
    });
  }

  function hatchImage() {
    var size = 24;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var c = canvas.getContext('2d');
    c.strokeStyle = COLORS.coral;
    c.lineWidth = 3;
    c.lineCap = 'square';
    [-size, 0, size].forEach(function (shift) {
      c.beginPath();
      c.moveTo(shift, size);
      c.lineTo(shift + size, 0);
      c.stroke();
    });
    return c.getImageData(0, 0, size, size);
  }

  function addZones() {
    map.addSource('zones', { type: 'geojson', data: geo });
    var hasHatch = false;
    try {
      map.addImage('z1-hatch', hatchImage(), { pixelRatio: 2 });
      hasHatch = true;
    } catch (e) {
      hasHatch = false;
    }

    map.addLayer({
      id: 'z1-tidal-fill',
      type: 'fill',
      source: 'zones',
      filter: ['==', ['get', 'kind'], 'tidalflat'],
      paint: { 'fill-color': '#F3D9B1', 'fill-opacity': 0.85 }
    });
    if (hasHatch) {
      map.addLayer({
        id: 'z1-tidal-hatch',
        type: 'fill',
        source: 'zones',
        filter: ['==', ['get', 'kind'], 'tidalflat'],
        paint: { 'fill-pattern': 'z1-hatch', 'fill-opacity': 0.55 }
      });
    }
    map.addLayer({
      id: 'z1-mangrove-fill',
      type: 'fill',
      source: 'zones',
      filter: ['==', ['get', 'kind'], 'mangrove'],
      paint: { 'fill-color': COLORS.emerald, 'fill-opacity': 0.6 }
    });
    map.addLayer({
      id: 'z1-tidal-line',
      type: 'line',
      source: 'zones',
      filter: ['==', ['get', 'zone'], 'z1'],
      paint: { 'line-color': COLORS.coral, 'line-width': 1.6, 'line-dasharray': [2, 2] }
    });
    map.addLayer({
      id: 'z2-fill',
      type: 'fill',
      source: 'zones',
      filter: ['==', ['get', 'zone'], 'z2'],
      paint: { 'fill-color': COLORS.gold, 'fill-opacity': 0.4 }
    });
    map.addLayer({
      id: 'z2-line',
      type: 'line',
      source: 'zones',
      filter: ['==', ['get', 'zone'], 'z2'],
      paint: { 'line-color': '#B87400', 'line-width': 2.5 }
    });
    map.addLayer({
      id: 'z3-casing',
      type: 'line',
      source: 'zones',
      filter: ['==', ['get', 'zone'], 'z3'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#FFFFFF', 'line-width': 9 }
    });
    map.addLayer({
      id: 'z3-line',
      type: 'line',
      source: 'zones',
      filter: ['==', ['get', 'zone'], 'z3'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': COLORS.ocean, 'line-width': 5 }
    });
  }

  function addLabels() {
    ZONE_LABELS.forEach(function (item) {
      var node = document.createElement('div');
      node.className = 'zone-label zone-label--' + item.zone;
      node.textContent = item.text;
      var marker = new maplibregl.Marker({ element: node, anchor: 'center', offset: item.offset || [0, 0] })
        .setLngLat(item.lngLat)
        .addTo(map);
      labelMarkers.push({ zone: item.zone, marker: marker, node: node });
    });
  }

  function addPins() {
    app.workshops.forEach(function (w) {
      if (w.noPin) return;
      var wrap = document.createElement('div');
      wrap.className = 'pin-wrap';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin';
      btn.setAttribute('aria-label', 'Workshop ' + w.no + ': ' + w.title);
      var num = document.createElement('span');
      num.textContent = String(w.no);
      btn.appendChild(num);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        app.selectPin(w.id, { fromMap: true });
      });
      wrap.appendChild(btn);
      pinEls[w.id] = btn;
      new maplibregl.Marker({ element: wrap, anchor: 'bottom', offset: [0, -10] }).setLngLat(w.lngLat).addTo(map);
    });
  }

  function setZone(zone, visible) {
    (ZONE_LAYERS[zone] || []).forEach(function (id) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', visible ? 'visible' : 'none');
    });
    labelMarkers.forEach(function (item) {
      if (item.zone === zone) item.node.classList.toggle('is-off', !visible);
    });
  }

  function highlightPin(id) {
    Object.keys(pinEls).forEach(function (key) {
      pinEls[key].classList.toggle('is-active', key === id);
    });
  }

  map.on('load', function () {
    loaded = true;
    window.clearTimeout(loadTimer);
    recolourBase();
    addZones();
    addLabels();
    addPins();
    fitView(false);

    var toggles = document.querySelectorAll('input[data-zone]');
    Array.prototype.forEach.call(toggles, function (input) {
      setZone(input.getAttribute('data-zone'), input.checked);
      input.addEventListener('change', function () {
        setZone(input.getAttribute('data-zone'), input.checked);
      });
    });

    /* Zone name labels only appear once the map is zoomed in enough to hold them. */
    function syncLabels() {
      container.classList.toggle('is-far', map.getZoom() < 14);
    }
    map.on('zoom', syncLabels);
    syncLabels();

    if (app.getActivePin()) highlightPin(app.getActivePin());
    container.setAttribute('data-ready', 'true');
  });

  document.addEventListener('coastcraft:pin', function (e) {
    var id = e.detail.id;
    highlightPin(id);
    if (!loaded) return;
    for (var i = 0; i < app.workshops.length; i++) {
      if (app.workshops[i].id === id) {
        map.easeTo({
          center: app.workshops[i].lngLat,
          zoom: Math.max(map.getZoom(), 15),
          duration: app.reduceMotion ? 0 : 900
        });
        break;
      }
    }
  });

  if ('ResizeObserver' in window) {
    new ResizeObserver(function () {
      map.resize();
    }).observe(container);
  }
})();
