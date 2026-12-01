/* CoastCraft — page interactions. Front-end only: nothing is sent, uploaded or stored. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  function drawIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  /* ---------- Shared workshop data (also used by map.js) ---------- */
  var WORKSHOPS = [
    {
      id: 'oyster',
      no: 1,
      title: 'Onshore Oyster Morning',
      zone: 'Zone 2 · Sha Kiu Pilot',
      place: 'Chan Cheung Kee drying shed, Sha Kiu',
      season: 'Winter peak Nov–Feb, heritage talks year-round',
      summary:
        'Meet an oyster family at the drying shed, learn the 3–5 year natural growing cycle and take home pre-packaged Golden or Dried Oysters.',
      rules: ['No boats', 'No on-site cooking'],
      lngLat: [113.9979, 22.48585]
    },
    {
      id: 'shell',
      no: 2,
      title: 'Oyster Shell Circularity',
      zone: 'Zone 2 · Sha Kiu Pilot',
      place: 'Onshore shell-sorting station, Sha Kiu',
      season: 'Year-round, off-season income',
      summary:
        'Sort, sun-dry and rain-wash shells on shore. Verified batches go to TNC oyster reefs and Wetland Park filtration.',
      rules: ['No sea dumping'],
      lngLat: [113.9987, 22.4871]
    },
    {
      id: 'footpath',
      no: 3,
      title: 'Footpath Species Log',
      zone: 'Zone 3 · Eco-Learning Footpath',
      place: 'Tsim Bei Tsui footpath and viewpoints',
      season: 'Year-round',
      summary:
        'Walk with a guide, photograph what you notice and add a personal story note. Sightings are stored grid-blurred.',
      rules: ['No mudflat entry', 'No flash', 'Grid-blurred GPS only'],
      lngLat: [114.0101, 22.48588]
    },
    {
      id: 'craft',
      no: 4,
      title: 'Mother-of-Pearl Inlay Craft',
      zone: 'Zone 2 · Sha Kiu Pilot',
      place: 'Shaded onshore craft table, Sha Kiu (location To Be Validated)',
      season: 'Year-round',
      summary:
        'Learn the heritage craft of mother-of-pearl inlay and make a small keepsake from pre-cleaned, verified shell pieces. Craft partner and material source are To Be Validated.',
      rules: ['No shell collecting on the mudflat', 'No boats'],
      noPin: true
    }
  ];

  function workshopById(id) {
    for (var i = 0; i < WORKSHOPS.length; i++) {
      if (WORKSHOPS[i].id === id) return WORKSHOPS[i];
    }
    return null;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(name) {
    var i = document.createElement('i');
    i.setAttribute('data-lucide', name);
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  /* ---------- Header ---------- */
  var header = $('#site-header');
  var navToggle = $('#nav-toggle');

  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setNav(open) {
    header.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  navToggle.addEventListener('click', function () {
    setNav(!header.classList.contains('is-open'));
  });
  $$('#site-nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      setNav(false);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      setNav(false);
      navToggle.focus();
    }
  });

  /* Active nav link */
  var navLinks = $$('#site-nav a');
  var sections = $$('main > section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (a) {
            var on = a.getAttribute('href') === '#' + entry.target.id;
            a.classList.toggle('is-active', on);
            if (on) a.setAttribute('aria-current', 'true');
            else a.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach(function (s) {
      navObserver.observe(s);
    });
  }

  /* ---------- Reveal, split bar, count-up ---------- */
  function formatCount(value, node) {
    var decimals = parseInt(node.getAttribute('data-decimals') || '0', 10);
    var text = value.toFixed(decimals);
    if (node.getAttribute('data-format') === 'comma') {
      text = Number(text).toLocaleString('en-GB');
    }
    return text;
  }

  function countUp(node) {
    var target = parseFloat(node.getAttribute('data-count'));
    if (isNaN(target) || reduceMotion) return;
    var start = null;
    var duration = 1200;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      node.textContent = formatCount(target * eased, node);
      if (p < 1) requestAnimationFrame(frame);
      else node.textContent = formatCount(target, node);
    }
    node.textContent = formatCount(0, node);
    requestAnimationFrame(frame);
  }

  var revealTargets = $$('.reveal, .split, [data-count]');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var t = entry.target;
          if (t.hasAttribute('data-count')) countUp(t);
          else t.classList.add('is-in');
          obs.unobserve(t);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealTargets.forEach(function (t) {
      revealObserver.observe(t);
    });
  } else {
    revealTargets.forEach(function (t) {
      t.classList.add('is-in');
    });
  }

  /* ---------- Map pins panel ---------- */
  var pinList = $('#pin-list');
  var pinDetail = $('#pin-detail');
  var activePin = null;

  function renderPinDetail(w) {
    pinDetail.textContent = '';
    var zone = el('span', 'tag tag--season', w.zone);
    var title = el('h4', null, w.title);
    var place = el('p');
    place.appendChild(el('strong', null, 'Where: '));
    place.appendChild(document.createTextNode(w.place + ' (pin position approximate)'));
    var when = el('p');
    when.appendChild(el('strong', null, 'When: '));
    when.appendChild(document.createTextNode(w.season));
    var summary = el('p', null, w.summary);
    var rules = el('div', 'tags');
    w.rules.forEach(function (r) {
      var tag = el('span', 'tag tag--no');
      tag.appendChild(icon('ban'));
      tag.appendChild(document.createTextNode(r));
      rules.appendChild(tag);
    });
    var book = el('button', 'btn btn--gold btn--block', 'Try the mock booking');
    book.type = 'button';
    book.addEventListener('click', function () {
      openBooking(w.id, book);
    });
    [zone, title, place, when, summary, rules, book].forEach(function (n) {
      pinDetail.appendChild(n);
    });
    drawIcons();
  }

  function selectPin(id, opts) {
    var w = workshopById(id);
    if (!w) return;
    activePin = id;
    $$('.pin-btn', pinList).forEach(function (b) {
      var on = b.getAttribute('data-pin') === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    renderPinDetail(w);
    document.dispatchEvent(
      new CustomEvent('coastcraft:pin', { detail: { id: id, fromMap: !!(opts && opts.fromMap) } })
    );
  }

  if (pinList) {
    WORKSHOPS.forEach(function (w) {
      if (w.noPin) return;
      var b = el('button', 'pin-btn');
      b.type = 'button';
      b.setAttribute('data-pin', w.id);
      b.setAttribute('aria-pressed', 'false');
      b.appendChild(el('span', 'pin-btn__num', String(w.no)));
      b.appendChild(el('span', null, w.title));
      b.appendChild(icon('chevron-right'));
      b.addEventListener('click', function () {
        selectPin(w.id);
      });
      pinList.appendChild(b);
    });
  }

  /* ---------- Live Digital Twin Log (scripted demo data) ---------- */
  var logKg = $('#log-kg');
  var logSightings = $('#log-sightings');
  var logSigned = $('#log-signed');
  var logTotal = $('#log-total');
  var logTicker = $('#log-ticker');
  var LOG_BASE = { kg: 184, sightings: 27, signed: 9, total: 12 };
  var LOG_EVENTS = [
    { who: 'Shell batch', text: '12 kg sun-dried shells weighed at the sorting station.', kg: 12 },
    { who: 'Footpath log', text: 'Wader sighting stored to a 500 m grid cell. Exact GPS discarded.', sightings: 1 },
    { who: 'Academic sign-off', text: 'Species note checked and approved.', signed: 1 },
    { who: 'AI draft', text: 'New trail story drafted. Waiting for both sign-offs.', total: 1 },
    { who: 'Villager sign-off', text: 'Oyster heritage note approved by the host family.', signed: 1 },
    { who: 'Shell batch', text: '8 kg rain-washed shells verified for reef use.', kg: 8 }
  ];
  var logState = null;
  var logIndex = 0;

  function paintLog() {
    logKg.textContent = String(logState.kg);
    logSightings.textContent = String(logState.sightings);
    logSigned.textContent = String(logState.signed);
    logTotal.textContent = String(logState.total);
  }

  function showLogEvent() {
    if (logIndex === 0) {
      logState = { kg: LOG_BASE.kg, sightings: LOG_BASE.sightings, signed: LOG_BASE.signed, total: LOG_BASE.total };
    }
    var ev = LOG_EVENTS[logIndex];
    logState.kg += ev.kg || 0;
    logState.sightings += ev.sightings || 0;
    logState.signed += ev.signed || 0;
    logState.total += ev.total || 0;
    logTicker.style.opacity = '0';
    window.setTimeout(
      function () {
        logTicker.textContent = '';
        logTicker.appendChild(el('strong', null, ev.who + ': '));
        logTicker.appendChild(document.createTextNode(ev.text + ' (demo entry)'));
        logTicker.style.opacity = '1';
        paintLog();
      },
      reduceMotion ? 0 : 280
    );
    logIndex = (logIndex + 1) % LOG_EVENTS.length;
  }

  if (logTicker) {
    logTicker.textContent = '';
    logTicker.appendChild(el('strong', null, 'Demo feed: '));
    logTicker.appendChild(document.createTextNode('scripted sample entries, not live field data.'));
    if (!reduceMotion) {
      window.setInterval(function () {
        if (!document.hidden) showLogEvent();
      }, 4500);
    }
  }

  /* ---------- Mock booking dialog ---------- */
  var dialog = $('#booking');
  var bookingForm = $('#booking-form');
  var bookingConfirm = $('#booking-confirm');
  var bkWorkshop = $('#bk-workshop');
  var bkDate = $('#bk-date');
  var bkGuests = $('#bk-guests');
  var bkName = $('#bk-name');
  var bkRules = $('#bk-rules');
  var bkSeason = $('#bk-season');
  var bookingSub = $('#booking-sub');
  var bookingOpener = null;

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function setError(input, errorNode, show) {
    errorNode.hidden = !show;
    if (show) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function updateSeasonHint() {
    var w = workshopById(bkWorkshop.value);
    if (!w) return;
    bookingSub.textContent = w.title + ' · ' + w.place;
    var hint = 'Season: ' + w.season + '.';
    if (w.id === 'oyster' && bkDate.value) {
      var month = parseInt(bkDate.value.split('-')[1], 10);
      var peak = month >= 11 || month <= 2;
      hint += peak
        ? ' Your date falls in the winter harvest peak.'
        : ' Your date is outside the harvest peak, so this session runs as a heritage talk.';
    }
    bkSeason.textContent = hint;
  }

  function resetBooking() {
    bookingForm.reset();
    bookingForm.hidden = false;
    bookingConfirm.hidden = true;
    [
      [bkDate, $('#bk-date-error')],
      [bkGuests, $('#bk-guests-error')],
      [bkName, $('#bk-name-error')],
      [bkRules, $('#bk-rules-error')]
    ].forEach(function (pair) {
      setError(pair[0], pair[1], false);
    });
  }

  function openBooking(id, opener) {
    if (!dialog || typeof dialog.showModal !== 'function') return;
    resetBooking();
    bookingOpener = opener || null;
    bkDate.min = todayISO();
    if (workshopById(id)) bkWorkshop.value = id;
    updateSeasonHint();
    dialog.showModal();
  }

  function closeBooking() {
    if (dialog.open) dialog.close();
  }

  if (dialog) {
    $$('[data-book]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openBooking(btn.getAttribute('data-book'), btn);
      });
    });
    $('#booking-close').addEventListener('click', closeBooking);
    $('#booking-done').addEventListener('click', closeBooking);
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) closeBooking();
    });
    dialog.addEventListener('close', function () {
      if (bookingOpener && document.contains(bookingOpener)) bookingOpener.focus();
    });
    bkWorkshop.addEventListener('change', updateSeasonHint);
    bkDate.addEventListener('change', updateSeasonHint);

    bookingForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var guests = Number(bkGuests.value);
      var checks = [
        [bkDate, $('#bk-date-error'), !bkDate.value || bkDate.value < bkDate.min],
        [bkGuests, $('#bk-guests-error'), !bkGuests.value || !Number.isInteger(guests) || guests < 1 || guests > 15],
        [bkName, $('#bk-name-error'), !bkName.value.trim()],
        [bkRules, $('#bk-rules-error'), !bkRules.checked]
      ];
      var firstBad = null;
      checks.forEach(function (c) {
        setError(c[0], c[1], c[2]);
        if (c[2] && !firstBad) firstBad = c[0];
      });
      if (firstBad) {
        firstBad.focus();
        return;
      }
      var w = workshopById(bkWorkshop.value);
      var parts = bkDate.value.split('-');
      var date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      $('#sum-workshop').textContent = w ? w.title : '';
      $('#sum-date').textContent = date.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      $('#sum-guests').textContent = guests + (guests === 1 ? ' guest' : ' guests');
      $('#sum-name').textContent = bkName.value.trim();
      bookingForm.hidden = true;
      bookingConfirm.hidden = false;
      $('#booking-done').focus();
    });
  }

  /* ---------- Trail story demo ---------- */
  var storyForm = $('#story-form');
  if (storyForm) {
    var storyZone = $('#story-zone');
    var storyPhoto = $('#story-photo');
    var storyText = $('#story-text');
    var storyCount = $('#story-count');
    var storyFileName = $('#story-file-name');
    var storyEmpty = $('#story-empty');
    var draft = $('#draft');
    var draftPhoto = $('#draft-photo');
    var photoUrl = null;

    function clearPhotoUrl() {
      if (photoUrl) {
        URL.revokeObjectURL(photoUrl);
        photoUrl = null;
      }
    }

    storyText.addEventListener('input', function () {
      storyCount.textContent = String(storyText.value.length);
    });

    storyPhoto.addEventListener('change', function () {
      var f = storyPhoto.files && storyPhoto.files[0];
      storyFileName.textContent = f ? f.name : 'Attach a photo';
    });

    storyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var badZone = !storyZone.value;
      var badText = !storyText.value.trim();
      setError(storyZone, $('#story-zone-error'), badZone);
      setError(storyText, $('#story-text-error'), badText);
      if (badZone) {
        storyZone.focus();
        return;
      }
      if (badText) {
        storyText.focus();
        return;
      }

      clearPhotoUrl();
      draftPhoto.textContent = '';
      var file = storyPhoto.files && storyPhoto.files[0];
      if (file && file.type.indexOf('image/') === 0) {
        photoUrl = URL.createObjectURL(file);
        var img = document.createElement('img');
        img.src = photoUrl;
        img.alt = 'Photo attached to your trail story';
        draftPhoto.appendChild(img);
        draftPhoto.hidden = false;
      } else {
        draftPhoto.hidden = true;
      }
      $('#draft-zone').textContent = storyZone.value;
      $('#draft-text').textContent = storyText.value.trim();
      storyEmpty.hidden = true;
      draft.hidden = false;
      if (window.matchMedia('(max-width: 900px)').matches) {
        draft.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    });

    $('#draft-reset').addEventListener('click', function () {
      storyForm.reset();
      storyCount.textContent = '0';
      storyFileName.textContent = 'Attach a photo';
      clearPhotoUrl();
      draftPhoto.textContent = '';
      draft.hidden = true;
      storyEmpty.hidden = false;
      storyZone.focus();
    });
  }

  /* ---------- Public hooks for map.js ---------- */
  window.CoastCraft = {
    workshops: WORKSHOPS,
    selectPin: selectPin,
    getActivePin: function () {
      return activePin;
    },
    reduceMotion: reduceMotion
  };

  drawIcons();
})();
