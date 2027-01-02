// Site enhancements: mobile menu, project filters, current-project boxes, writing filters, photo viewer.
// Everything here is optional: pages are fully readable without JavaScript.
(function () {
  'use strict';

  // ---------- broken images → a quiet placeholder instead of a broken icon ----------
  function replaceBroken(img) {
    if (img.dataset.broken) return;
    img.dataset.broken = '1';
    var box = document.createElement('div');
    box.className = 'img-missing';
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', img.alt || 'Image unavailable');
    box.textContent = img.alt || 'Image unavailable';
    var w = img.getAttribute('width'), h = img.getAttribute('height');
    if (w && h) box.style.aspectRatio = w + ' / ' + h;
    var frame = img.closest('.fig-frame');
    if (frame) frame.removeAttribute('data-lightbox');
    img.replaceWith(box);
  }
  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') replaceBroken(e.target);
  }, true);
  document.querySelectorAll('img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) replaceBroken(img);
  });

  // ---------- mobile menu ----------
  var menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) {
    var head = menuBtn.closest('.site-head');
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close' : 'Menu';
      head.classList.toggle('is-open', open);
    };
    menuBtn.hidden = false;
    head.classList.add('has-menu');
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && head.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
  }

  // ---------- work: category filters (?type=education) ----------
  var projects = document.querySelector('[data-projects]');
  if (projects) {
    var filterBtns = Array.prototype.slice.call(projects.querySelectorAll('[data-filter]'));
    var items = Array.prototype.slice.call(projects.querySelectorAll('[data-cats]'));
    var sections = Array.prototype.slice.call(projects.querySelectorAll('section, [data-group]'));
    var filterStatus = projects.querySelector('[data-filter-status]');
    var applyFilter = function (key) {
      var shown = 0;
      items.forEach(function (el) {
        el.hidden = !!key && el.dataset.cats.split(' ').indexOf(key) === -1;
        if (!el.hidden) shown++;
      });
      sections.forEach(function (s) { s.hidden = !s.querySelector('[data-cats]:not([hidden])'); });
      filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === key)); });
      filterStatus.textContent = key ? shown + (shown === 1 ? ' project' : ' projects') + ' shown' : '';
    };
    projects.querySelector('[data-filters]').hidden = false;
    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        applyFilter(b.dataset.filter);
        history.replaceState(null, '', location.pathname + (b.dataset.filter ? '?type=' + b.dataset.filter : ''));
      });
    });
    var wanted = new URLSearchParams(location.search).get('type');
    if (wanted && filterBtns.some(function (b) { return b.dataset.filter === wanted; })) applyFilter(wanted);
  }

  // ---------- home: current projects ----------
  // Each box already scrolls by touch, trackpad and keyboard. This runs its tabs
  // and arrows, and keeps the tabs in step with the scroll position.
  document.querySelectorAll('[data-slider]').forEach(function (slider) {
    var track = slider.querySelector('[data-track]');
    var slides = Array.prototype.slice.call(track.children);
    var tabs = Array.prototype.slice.call(slider.querySelectorAll('[data-slide-to]'));
    var arrows = Array.prototype.slice.call(slider.querySelectorAll('[data-step]'));
    var calm = matchMedia('(prefers-reduced-motion: reduce)');
    var current = 0;
    var mark = function (index) {
      current = index;
      tabs.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === index)); });
      arrows.forEach(function (b) { b.setAttribute('aria-disabled', String(!slides[index + Number(b.dataset.step)])); });
    };
    var go = function (index) {
      if (slides[index]) track.scrollTo({ left: slides[index].offsetLeft, behavior: calm.matches ? 'auto' : 'smooth' });
    };
    var follow = function () {
      var gaps = slides.map(function (s) { return Math.abs(s.offsetLeft - track.scrollLeft); });
      var index = gaps.indexOf(Math.min.apply(null, gaps));
      if (index !== current) mark(index);
    };
    tabs.forEach(function (b) { b.addEventListener('click', function () { go(Number(b.dataset.slideTo)); }); });
    arrows.forEach(function (b) { b.addEventListener('click', function () { go(current + Number(b.dataset.step)); }); });
    track.addEventListener('scroll', follow, { passive: true });
    slider.querySelector('[data-slider-nav]').hidden = false;
    mark(0);
    follow();
  });

  // ---------- writing: topic filters + search ----------
  var grid = document.querySelector('[data-grid]');
  if (grid) setupFilters(grid);

  function setupFilters(grid) {
    var controls = document.querySelector('[data-controls]');
    var chips = Array.prototype.slice.call(document.querySelectorAll('.fn-filters .chip'));
    var input = document.getElementById('fn-q');
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
    var featured = document.querySelector('.fn-featured');
    var empty = document.querySelector('[data-empty]');
    var emptyDesc = document.querySelector('[data-empty-desc]');
    var status = document.querySelector('.fn-status');
    var label = document.getElementById('collection-title');
    var defaultLabel = label.textContent;
    controls.hidden = false;

    var params = new URLSearchParams(location.search);
    var topic = params.get('topic') || '';
    if (!chips.some(function (c) { return c.dataset.topic === topic; })) topic = '';
    input.value = params.get('q') || '';

    function apply(updateUrl) {
      var q = input.value.trim().toLowerCase();
      var terms = q.split(/\s+/).filter(Boolean);
      var filtering = !!(topic || terms.length);
      var shown = 0;

      cards.forEach(function (card) {
        var isFeaturedCopy = card.hasAttribute('data-featured-copy');
        var match = (!topic || card.dataset.topic === topic) &&
          terms.every(function (t) { return card.dataset.search.indexOf(t) !== -1; });
        // The featured piece has its own slot; its grid copy only shows while filtering.
        var visible = filtering ? match : !isFeaturedCopy;
        card.hidden = !visible;
        if (visible) shown++;
      });

      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.topic === topic)); });
      if (featured) featured.hidden = filtering;
      empty.hidden = shown > 0;

      var activeChip = chips.filter(function (c) { return c.dataset.topic === topic; })[0];
      var topicName = topic && activeChip ? activeChip.firstChild.textContent.trim() : '';
      label.textContent = filtering ? (topicName || 'All writing') : defaultLabel;
      emptyDesc.textContent = [topicName && 'the topic “' + topicName + '”', q && '“' + input.value.trim() + '”'].filter(Boolean).join(' and ') || 'that search';
      status.textContent = filtering ? shown + (shown === 1 ? ' piece' : ' pieces') + ' shown' : '';

      if (updateUrl) {
        var p = new URLSearchParams();
        if (topic) p.set('topic', topic);
        if (q) p.set('q', input.value.trim());
        var qs = p.toString();
        history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
      }
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        topic = chip.dataset.topic;
        apply(true);
      });
    });
    input.addEventListener('input', function () { apply(true); });
    document.querySelector('[data-reset]').addEventListener('click', function () {
      topic = '';
      input.value = '';
      apply(true);
      chips[0].focus();
    });
    apply(false);
  }

  // ---------- article: accessible lightbox for photographs ----------
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (links.length && typeof HTMLDialogElement === 'function') setupLightbox(links);

  function setupLightbox(links) {
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Photo viewer');
    dlg.innerHTML =
      '<figure class="lb-stage"><img class="lb-img" alt=""><figcaption class="lb-caption"></figcaption></figure>' +
      '<p class="lb-count" aria-live="polite"></p>' +
      '<button type="button" class="lb-btn lb-close" aria-label="Close photo viewer">' + icon('M6 6l12 12M18 6L6 18') + '</button>' +
      '<button type="button" class="lb-btn lb-prev" aria-label="Previous photo">' + icon('M15 5l-7 7 7 7') + '</button>' +
      '<button type="button" class="lb-btn lb-next" aria-label="Next photo">' + icon('M9 5l7 7-7 7') + '</button>';
    document.body.appendChild(dlg);

    var img = dlg.querySelector('.lb-img');
    var cap = dlg.querySelector('.lb-caption');
    var count = dlg.querySelector('.lb-count');
    var index = 0;
    var opener = null;
    var active = links;

    function show(i) {
      index = (i + active.length) % active.length;
      var link = active[index];
      var thumb = link.querySelector('img');
      img.src = link.getAttribute('href');
      img.alt = thumb ? thumb.alt : '';
      cap.textContent = link.dataset.caption || '';
      count.textContent = (index + 1) + ' / ' + active.length;
    }

    function open(i, from) {
      // Step through the photos in the same gallery (or the same article body).
      // Re-read the list in case a broken image removed itself from the set.
      var group = from.closest('[data-gallery], .prose');
      active = links.filter(function (l) { return l.hasAttribute('data-lightbox') && l.closest('[data-gallery], .prose') === group; });
      opener = from;
      dlg.toggleAttribute('data-single', active.length < 2);
      show(active.indexOf(from) === -1 ? i : active.indexOf(from));
      dlg.showModal();
      document.body.classList.add('lb-open');
      dlg.querySelector('.lb-close').focus();
    }

    dlg.addEventListener('close', function () {
      document.body.classList.remove('lb-open');
      img.removeAttribute('src');
      if (opener) opener.focus();
    });

    links.forEach(function (link, i) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let "open in new tab" work
        if (!link.hasAttribute('data-lightbox')) return;
        e.preventDefault();
        open(i, link);
      });
    });

    dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.lb-prev').addEventListener('click', function () { show(index - 1); });
    dlg.querySelector('.lb-next').addEventListener('click', function () { show(index + 1); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    });
    // Click on the dark background (not the photo or a button) closes.
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.classList.contains('lb-stage')) dlg.close();
    });

    var startX = null;
    dlg.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (startX === null || active.length < 2) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  // ---------- silent clips: play while on screen, with a pause button ----------
  document.querySelectorAll('[data-clip]').forEach(function (box) {
    var video = box.querySelector('video');
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
    var wanted = !calm; // false once the visitor pauses it
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'clip-btn';
    var label = function () { btn.textContent = video.paused ? 'play' : 'pause'; btn.setAttribute('aria-label', (video.paused ? 'Play' : 'Pause') + ' the clip'); };
    var play = function () { var p = video.play(); if (p) p.catch(label); };
    video.muted = true;
    video.removeAttribute('controls');
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    btn.addEventListener('click', function () { wanted = video.paused; if (wanted) play(); else video.pause(); });
    box.appendChild(btn);
    label();
    new IntersectionObserver(function (entries) {
      if (!entries[entries.length - 1].isIntersecting) video.pause();
      else if (wanted) play();
    }, { threshold: 0.25 }).observe(video);
  });

  function icon(d) {
    return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
})();
