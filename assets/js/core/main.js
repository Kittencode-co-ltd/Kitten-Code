/**
* Template Name: Dewi
* Template URL: https://bootstrapmade.com/dewi-free-multi-purpose-html-template/
* Updated: Aug 07 2024 with Bootstrap v5.3.3
* Author: BootstrapMade.com
* License: https://bootstrapmade.com/license/
*/

(function() {
  "use strict";

  /**
   * Apply .scrolled class to the body as the page is scrolled down
   */
  function toggleScrolled() {
    const selectBody = document.querySelector('body');
    const selectHeader = document.querySelector('#header');
    if (!selectHeader.classList.contains('scroll-up-sticky') && !selectHeader.classList.contains('sticky-top') && !selectHeader.classList.contains('fixed-top')) return;
    window.scrollY > 100 ? selectBody.classList.add('scrolled') : selectBody.classList.remove('scrolled');
  }

  document.addEventListener('scroll', toggleScrolled);
  window.addEventListener('load', toggleScrolled);


  /**
   * Mobile nav toggle
   */
  const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

  // Opens instantly (CSS animates the panel in); closing plays the exit animation first.
  var closeTimer = null;
  function mobileNavToogle() {
    var body = document.body;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!body.classList.contains('mobile-nav-active')) {
      clearTimeout(closeTimer);
      body.classList.remove('mnav-closing');
      var header = document.getElementById('header');
      if (header) document.documentElement.style.setProperty('--mnav-top', Math.round(header.getBoundingClientRect().bottom + 10) + 'px');
      body.classList.add('mobile-nav-active');
      mobileNavToggleBtn.setAttribute('aria-expanded', 'true');
    } else if (!body.classList.contains('mnav-closing')) {
      mobileNavToggleBtn.setAttribute('aria-expanded', 'false');
      if (reduce) { body.classList.remove('mobile-nav-active'); return; }
      body.classList.add('mnav-closing');
      closeTimer = setTimeout(function() { body.classList.remove('mobile-nav-active', 'mnav-closing'); }, 260);
    }
  }
  // Tapping the dimmed area outside the panel closes the menu
  var navmenuEl = document.getElementById('navmenu');
  if (navmenuEl) navmenuEl.addEventListener('click', function(e) {
    if (e.target === navmenuEl && document.body.classList.contains('mobile-nav-active')) mobileNavToogle();
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && document.body.classList.contains('mobile-nav-active')) { mobileNavToogle(); mobileNavToggleBtn.focus(); }
  });
  mobileNavToggleBtn.addEventListener('click', mobileNavToogle);

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.mobile-nav-active')) {
        mobileNavToogle();
      }
    });

  });

  /**
   * Preloader
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove();
    });
  }

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  scrollTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  window.addEventListener('load', () => {
    aosInit();
    // Listen for image load events in capture phase to refresh AOS when lazy-loaded images load
    document.body.addEventListener('load', (e) => {
      if (e && e.target && e.target.tagName === 'IMG') {
        if (typeof AOS !== 'undefined') {
          AOS.refresh();
        }
      }
    }, true);
  });

  /**
   * Initiate glightbox
   */
  if (typeof GLightbox === 'function' && document.querySelector('.glightbox')) {
    GLightbox({ selector: '.glightbox' });
  }

  /**
   * Initiate Pure Counter
   * data-kc-since="2019" keeps a "years since" counter current without editing the page.
   */
  document.querySelectorAll('[data-kc-since]').forEach(function(el) {
    var years = new Date().getFullYear() - parseInt(el.getAttribute('data-kc-since'), 10);
    if (years > 0) el.setAttribute('data-purecounter-end', String(years));
  });
  if (typeof PureCounter === 'function' && document.querySelector('.purecounter')) new PureCounter();

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    if (typeof Swiper !== 'function') return;
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      if (swiperElement.swiper) return;

      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      new Swiper(swiperElement, config);
    });
    if (typeof AOS !== 'undefined') {
      AOS.refresh();
    }
  }

  window.addEventListener("load", initSwiper);

  /**
   * Init isotope layout and filters
   */
  if (typeof Isotope === 'function' && typeof imagesLoaded === 'function') document.querySelectorAll('.isotope-layout').forEach(function(isotopeItem) {
    let layout = isotopeItem.getAttribute('data-layout') ?? 'masonry';
    let filter = isotopeItem.getAttribute('data-default-filter') ?? '*';
    let sort = isotopeItem.getAttribute('data-sort') ?? 'original-order';

    // Items marked .portfolio-hidden stay collapsed until "Load More" is clicked
    let withHidden = function(f) {
      return isotopeItem.querySelector('.isotope-item.portfolio-hidden') ? f + ':not(.portfolio-hidden)' : f;
    };

    let initIsotope;
    let filtersEl = isotopeItem.querySelector('.isotope-filters');
    let reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Slide the marker under the active filter
    let moveMarker = function() {
      let active = filtersEl && filtersEl.querySelector('.filter-active');
      if (!active) return;
      filtersEl.style.setProperty('--x', active.offsetLeft + 'px');
      filtersEl.style.setProperty('--w', active.offsetWidth + 'px');
    };
    // How many items each filter shows (hidden "Load More" items included)
    let countFilters = function() {
      if (!filtersEl) return;
      filtersEl.querySelectorAll('li').forEach(function(li) {
        let f = li.getAttribute('data-filter');
        let n = isotopeItem.querySelectorAll('.isotope-item' + (f === '*' ? '' : f)).length;
        let c = li.querySelector('.pf-count');
        if (c) c.textContent = n;
      });
      moveMarker();
    };

    // Cards wipe in as they scroll into view
    if (!reduceMotion && 'IntersectionObserver' in window) {
      isotopeItem.classList.add('pf-js');
      let seen = new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (e.isIntersecting) { e.target.classList.add('pf-in'); seen.unobserve(e.target); }
        });
      }, { threshold: 0.15 });
      isotopeItem.querySelectorAll('.isotope-item').forEach(function(item) { seen.observe(item); });
      isotopeItem._pfSeen = seen;
    }

    imagesLoaded(isotopeItem.querySelector('.isotope-container'), function() {
      initIsotope = new Isotope(isotopeItem.querySelector('.isotope-container'), {
        itemSelector: '.isotope-item',
        layoutMode: layout,
        filter: withHidden(filter),
        sortBy: sort,
        stagger: reduceMotion ? 0 : 40,
        transitionDuration: reduceMotion ? 0 : '0.55s',
        hiddenStyle: { opacity: 0, transform: 'scale(0.9) translateY(14px)' },
        visibleStyle: { opacity: 1, transform: 'scale(1)' }
      });
      countFilters();
    });
    countFilters();

    let pick = function(li) {
      let current = isotopeItem.querySelector('.isotope-filters .filter-active');
      if (current) current.classList.remove('filter-active');
      li.classList.add('filter-active');
      moveMarker();
      if (initIsotope) initIsotope.arrange({ filter: withHidden(li.getAttribute('data-filter')) });
      // cards brought in by a filter are already on screen: show them
      isotopeItem.querySelectorAll('.isotope-item').forEach(function(item) { item.classList.add('pf-in'); });
      if (typeof aosInit === 'function') {
        aosInit();
      }
    };
    isotopeItem.querySelectorAll('.isotope-filters li').forEach(function(li) {
      li.addEventListener('click', function() { pick(li); }, false);
      li.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(li); }
      });
    });
    window.addEventListener('resize', moveMarker);
    document.addEventListener('kc:langchange', function() {
      requestAnimationFrame(function() { moveMarker(); if (initIsotope) initIsotope.layout(); });
    });

    let loadMoreBtn = isotopeItem.parentElement.querySelector('.portfolio-load-more');
    if (loadMoreBtn) {
      let hiddenCount = isotopeItem.querySelectorAll('.isotope-item.portfolio-hidden').length;
      let moreN = loadMoreBtn.querySelector('.pf-more-n');
      if (moreN && hiddenCount) moreN.textContent = '+' + hiddenCount;
      loadMoreBtn.addEventListener('click', function() {
        isotopeItem.querySelectorAll('.isotope-item.portfolio-hidden').forEach(function(item) {
          item.classList.remove('portfolio-hidden');
        });
        let activeFilter = isotopeItem.querySelector('.isotope-filters .filter-active');
        if (initIsotope) initIsotope.arrange({
          filter: activeFilter ? activeFilter.getAttribute('data-filter') : '*'
        });
        loadMoreBtn.parentElement.remove();
      });
    }

  });

  /**
   * Correct scrolling position upon page load for URLs containing hash links.
   */
  window.addEventListener('load', function(e) {
    if (window.location.hash) {
      if (document.querySelector(window.location.hash)) {
        setTimeout(() => {
          let section = document.querySelector(window.location.hash);
          let scrollMarginTop = getComputedStyle(section).scrollMarginTop;
          window.scrollTo({
            top: section.offsetTop - parseInt(scrollMarginTop),
            behavior: 'smooth'
          });
        }, 100);
      }
    }
  });

  /**
   * Navmenu Scrollspy
   */
  let navmenulinks = document.querySelectorAll('.navmenu a:not(.lang-btn)');

  function navmenuScrollspy() {
    navmenulinks.forEach(navmenulink => {
      if (!navmenulink.hash) return;
      let section = document.querySelector(navmenulink.hash);
      if (!section) return;
      let position = window.scrollY + 200;
      if (position >= section.offsetTop && position <= (section.offsetTop + section.offsetHeight)) {
        document.querySelectorAll('.navmenu a.active:not(.lang-btn)').forEach(link => link.classList.remove('active'));
        navmenulink.classList.add('active');
      } else {
        navmenulink.classList.remove('active');
      }
    })
  }
  window.addEventListener('load', navmenuScrollspy);

  /**
   * Journey timeline: the orange line fills as far as you have scrolled,
   * arrows (mouse) and drag-to-scroll, edge fades, and a stagger index for the reveal.
   */
  document.querySelectorAll('.timeline-scroll').forEach(function(box) {
    var list = box.querySelector('.timeline');
    var foot = box.parentElement.querySelector('.timeline-foot');
    var prev = foot && foot.querySelector('[data-dir="-1"]');
    var next = foot && foot.querySelector('[data-dir="1"]');
    if (!list) return;

    list.querySelectorAll('.timeline-item').forEach(function(item, i) { item.style.setProperty('--i', i); });

    function check() {
      var max = box.scrollWidth - box.clientWidth;
      var atEnd = box.scrollLeft >= max - 4;
      box.classList.toggle('at-end', atEnd);
      box.classList.toggle('scrolled-in', box.scrollLeft > 4);
      box.classList.toggle('no-overflow', max <= 4);
      list.style.setProperty('--tp', Math.min(1, (box.scrollLeft + box.clientWidth) / box.scrollWidth).toFixed(4));
      if (prev) prev.disabled = box.scrollLeft <= 4;
      if (next) next.disabled = atEnd;
    }
    box.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();

    // once the line has drawn in, let it follow scrolling quickly
    list.addEventListener('transitionend', function(e) {
      if (e.target === list && list.classList.contains('in-view')) list.classList.add('drawn');
    });

    function step() {
      var item = list.querySelector('.timeline-item');
      return item ? item.getBoundingClientRect().width : box.clientWidth * 0.8;
    }
    [prev, next].forEach(function(btn) {
      if (!btn) return;
      btn.addEventListener('click', function() {
        box.scrollBy({ left: step() * Number(btn.getAttribute('data-dir')), behavior: 'smooth' });
      });
    });

    // drag with the mouse (touch already swipes natively)
    var startX = 0, startLeft = 0, moved = false, down = false;
    box.addEventListener('pointerdown', function(e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startLeft = box.scrollLeft;
    });
    window.addEventListener('pointermove', function(e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; box.classList.add('dragging'); }
      if (moved) box.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function() {
      if (!down) return;
      down = false;
      if (!moved) return;
      // let the snap settle on the nearest milestone
      var left = box.scrollLeft;
      box.classList.remove('dragging');
      box.scrollLeft = left;
      var w = step();
      box.scrollTo({ left: Math.round(left / w) * w, behavior: 'smooth' });
    });
    box.addEventListener('click', function(e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });
  document.addEventListener('scroll', navmenuScrollspy);

})();

/**
 * Payment Section
 *  [data-pay-method]  switches the visible panel (#panel-<method>)
 *  [data-acno-toggle] shows / hides the full account number
 *  [data-acno-copy]   copies the account number (enabled only while shown)
 * Brand colours come from the .brand-<method> classes in main.css.
 */
(function() {
  "use strict";

  function t(key, fallback) {
    var v = window.KCi18n && window.KCi18n.t(key);
    return typeof v === 'string' && v ? v : fallback;
  }

  function setToggleLabel(btn, shown) {
    btn.setAttribute('aria-pressed', shown ? 'true' : 'false');
    btn.querySelector('i').className = shown ? 'bi bi-eye-slash' : 'bi bi-eye';
    var label = btn.querySelector('span');
    label.setAttribute('data-i18n', shown ? 'payment.hide' : 'payment.show');
    label.textContent = shown ? t('payment.hide', 'Hide') : t('payment.show', 'Show');
  }

  // The account number "decodes" digit by digit when it is shown.
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function decode(el) {
    var real = el.getAttribute('data-real') || el.textContent.trim();
    el.setAttribute('data-real', real);
    if (reduceMotion) { el.textContent = real; return; }
    clearInterval(el._t);
    var frame = 0, total = 14;
    el._t = setInterval(function() {
      frame++;
      var settled = Math.floor(real.length * frame / total);
      el.textContent = real.split('').map(function(ch, i) {
        if (i < settled || ch === '-') return ch;
        return String(Math.floor(Math.random() * 10));
      }).join('');
      if (frame >= total) { clearInterval(el._t); el.textContent = real; }
    }, 40);
  }

  document.addEventListener('click', function(e) {
    var method = e.target.closest('[data-pay-method]');
    if (method) {
      var code = method.getAttribute('data-pay-method');
      document.querySelectorAll('[data-pay-method]').forEach(function(c) {
        var on = c === method;
        c.classList.toggle('active', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      document.querySelectorAll('.payment-panel').forEach(function(p) {
        p.hidden = p.id !== 'panel-' + code;
      });
      return;
    }

    var toggle = e.target.closest('[data-acno-toggle]');
    if (toggle) {
      var panel = toggle.closest('.payment-panel');
      var full = panel.querySelector('[data-acno-full]');
      var show = full.hidden;
      full.hidden = !show;
      panel.querySelector('[data-acno-mask]').hidden = show;
      panel.querySelector('[data-acno-copy]').disabled = !show;
      setToggleLabel(toggle, show);
      if (show) decode(full);
      return;
    }

    var copy = e.target.closest('[data-acno-copy]');
    if (copy) {
      var box = copy.closest('.payment-panel');
      var fullEl = box.querySelector('[data-acno-full]');
      var text = fullEl.getAttribute('data-real') || fullEl.textContent.trim();
      navigator.clipboard.writeText(text).then(function() {
        var icon = copy.querySelector('i');
        copy.classList.add('copied');
        if (icon) icon.className = 'bi bi-check2';
        clearTimeout(copy._t);
        copy._t = setTimeout(function() {
          copy.classList.remove('copied');
          if (icon) icon.className = 'bi bi-clipboard';
        }, 2500);
        var msg = box.querySelector('[data-acno-msg]');
        msg.classList.add('show');
        clearTimeout(msg._t);
        msg._t = setTimeout(function() { msg.classList.remove('show'); }, 2500);
      });
    }
  });
})();

/**
 * Motion layer: scroll progress bar, hero parallax, card tilt, in-view reveals.
 * Everything is skipped when the visitor has "reduce motion" turned on.
 */
(function() {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Scroll progress bar along the top of the page */
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  /* Hero: content drifts and fades as you scroll away, background follows the mouse */
  var hero = document.querySelector('.hero.hero-minimal');
  if (hero && !reduce) {
    var cue = document.createElement('a');
    cue.className = 'scroll-cue';
    cue.href = '#about';
    cue.setAttribute('aria-label', 'Scroll down');
    hero.appendChild(cue);

    if (finePointer) {
      hero.addEventListener('pointermove', function(e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      hero.addEventListener('pointerleave', function() {
        hero.style.setProperty('--mx', 0);
        hero.style.setProperty('--my', 0);
      });
    }
  }

  /* Back-to-top button: ring fills with reading progress, arrow launches on click */
  var topBtn = document.querySelector('.scroll-top');
  if (topBtn) {
    topBtn.addEventListener('click', function() {
      if (reduce) return;
      topBtn.classList.remove('launch');
      void topBtn.offsetWidth;
      topBtn.classList.add('launch');
      setTimeout(function() { topBtn.classList.remove('launch'); }, 700);
    });
  }

  var ticking = false;
  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    bar.style.transform = 'scaleX(' + progress + ')';
    if (topBtn) topBtn.style.setProperty('--p', (progress * 100).toFixed(1));
    if (hero && !reduce) {
      var p = Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1);
      hero.style.setProperty('--hs', p.toFixed(3));
    }
    ticking = false;
  }
  window.addEventListener('scroll', function() {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('load', onScroll);
  onScroll();

  /* How we work: light the steps one at a time, filling the line between them.
     Wide screens play the whole path once it is in view; narrow screens light
     each step as you scroll down to it. */
  document.querySelectorAll('.process-list').forEach(function(list) {
    var steps = Array.prototype.slice.call(list.querySelectorAll('.process-step'));
    var lit = -1, target = -1, timer = null;
    function light(i) {
      if (i > 0) steps[i - 1].classList.add('done');
      steps[i].classList.add('on');
    }
    function run() {
      if (timer || lit >= target) return;
      lit++;
      if (lit === 0) light(0);
      else {
        steps[lit - 1].classList.add('done');        // the line runs to the next node...
        setTimeout(light.bind(null, lit), reduce ? 0 : 320); // ...which lights when it arrives
      }
      timer = setTimeout(function() { timer = null; run(); }, reduce ? 0 : 460);
    }
    function goTo(i) { if (i > target) { target = i; run(); } }

    if (reduce || !('IntersectionObserver' in window)) { steps.forEach(function(s, i) { light(i); }); return; }
    if (window.matchMedia('(min-width: 992px)').matches) {
      var whole = new IntersectionObserver(function(entries) {
        if (entries[0].isIntersecting) { goTo(steps.length - 1); whole.disconnect(); }
      }, { threshold: 0.35 });
      whole.observe(list);
    } else {
      var each = new IntersectionObserver(function(entries) {
        entries.forEach(function(en) {
          if (en.isIntersecting) { goTo(steps.indexOf(en.target)); each.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -25% 0px' });
      steps.forEach(function(s) { each.observe(s); });
    }
  });

  /* Contact: copy the email address, then say so for two seconds */
  document.querySelectorAll('.kc-copy[data-copy]').forEach(function(btn) {
    function legacyCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok ? Promise.resolve() : Promise.reject();
    }
    btn.addEventListener('click', function() {
      var text = btn.getAttribute('data-copy');
      var job = navigator.clipboard ? navigator.clipboard.writeText(text).catch(function() { return legacyCopy(text); }) : legacyCopy(text);
      job.then(function() {
        var icon = btn.querySelector('i');
        btn.classList.add('copied');
        if (icon) icon.className = 'bi bi-check2';
        clearTimeout(btn._t);
        btn._t = setTimeout(function() {
          btn.classList.remove('copied');
          if (icon) icon.className = 'bi bi-clipboard';
        }, 2000);
      });
    });
  });

  /* Featured services: "Read more" opens the full description */
  document.querySelectorAll('.feat-card .feat-more').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var card = btn.closest('.feat-card');
      var open = card.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* Featured services: show the first six tags, put the rest behind a "+N" chip */
  document.querySelectorAll('.feat-tags').forEach(function(list) {
    var items = list.querySelectorAll('li');
    var KEEP = 6;
    if (items.length <= KEEP) return;
    for (var x = KEEP; x < items.length; x++) items[x].classList.add('is-extra');
    var li = document.createElement('li');
    li.style.setProperty('--t', KEEP);
    var more = document.createElement('button');
    more.type = 'button';
    more.className = 'feat-tag-more';
    more.textContent = '+' + (items.length - KEEP);
    more.setAttribute('aria-label', '+' + (items.length - KEEP));
    more.addEventListener('click', function() { list.classList.add('show-all'); li.remove(); });
    li.appendChild(more);
    list.appendChild(li);
  });

  /* Featured services: the photo assembles from tiles that clear in a random order */
  if (!reduce) {
    document.querySelectorAll('.feat-card .feat-media').forEach(function(media) {
      var tiles = document.createElement('div');
      tiles.className = 'feat-tiles';
      tiles.setAttribute('aria-hidden', 'true');
      for (var t = 0; t < 40; t++) {
        var cell = document.createElement('span');
        cell.style.setProperty('--d', (Math.random() * 0.7).toFixed(2) + 's');
        tiles.appendChild(cell);
      }
      media.appendChild(tiles);
    });
  }

  /* Awards & credentials: numbers count up, copyright numbers decode, once each card is in view */
  document.querySelectorAll('.rec-card').forEach(function(c, i) { c.style.setProperty('--i', i); });
  if (!reduce && 'IntersectionObserver' in window) {
    var countUp = function(el) {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var nodes = [];
      while (walker.nextNode()) if (/\d/.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
      nodes.forEach(function(node) {
        var finalText = node.nodeValue, start = null;
        (function tick(now) {
          if (start === null) start = now;
          var k = Math.min((now - start) / 900, 1), e = 1 - Math.pow(1 - k, 3);
          node.nodeValue = finalText.replace(/\d+/g, function(n) { return String(Math.round(parseInt(n, 10) * e)); });
          if (k < 1) requestAnimationFrame(tick); else node.nodeValue = finalText;
        })(performance.now());
      });
    };
    var decodeCode = function(el, delay) {
      var real = el.textContent;
      setTimeout(function() {
        var frame = 0, total = 16;
        var timer = setInterval(function() {
          frame++;
          var settled = Math.floor(real.length * frame / total);
          el.textContent = real.split('').map(function(ch, i) {
            return i < settled || !/\d/.test(ch) ? ch : String(Math.floor(Math.random() * 10));
          }).join('');
          if (frame >= total) { clearInterval(timer); el.textContent = real; }
        }, 40);
      }, delay);
    };
    var credSeen = new IntersectionObserver(function(entries) {
      entries.forEach(function(en) {
        if (!en.isIntersecting) return;
        credSeen.unobserve(en.target);
        var hl = en.target.querySelector('.rec-highlight');
        if (hl) setTimeout(function() { countUp(hl); }, 200 + (parseInt(en.target.style.getPropertyValue('--i'), 10) || 0) * 150);
        en.target.querySelectorAll('.proof-list code').forEach(function(code, i) {
          if (/\d{3,}/.test(code.textContent)) decodeCode(code, 300 + i * 100);
        });
      });
    }, { threshold: 0.35 });
    document.querySelectorAll('.rec-card, .proof-card').forEach(function(c) { credSeen.observe(c); });
  }

  /* Team slider: the person in the centre is in focus, the rest step back; a thin line times the next move */
  var tmEl = document.querySelector('.tm-swiper');
  if (tmEl && typeof Swiper === 'function') {
    var tmBar = document.querySelector('.tm-timer span');
    new Swiper(tmEl, {
      loop: true,
      centeredSlides: true,
      speed: 750,
      grabCursor: true,
      slidesPerView: 1.25,
      spaceBetween: 14,
      autoplay: reduce ? false : { delay: 3400, disableOnInteraction: false, pauseOnMouseEnter: true },
      keyboard: { enabled: true, onlyInViewport: true },
      navigation: { prevEl: '.tm-prev', nextEl: '.tm-next' },
      breakpoints: {
        576: { slidesPerView: 2.1, spaceBetween: 18 },
        992: { slidesPerView: 3, spaceBetween: 24 },
        1200: { slidesPerView: 3.4, spaceBetween: 28 }
      },
      on: {
        autoplayTimeLeft: function(sw, time, progress) {
          if (tmBar) tmBar.style.transform = 'scaleX(' + (1 - progress).toFixed(3) + ')';
        },
        slideChangeTransitionStart: function(sw) {
          // replay the small "arrive" motion on the newly centred card
          var card = sw.slides[sw.activeIndex] && sw.slides[sw.activeIndex].querySelector('.tm-card');
          if (!card) return;
          card.classList.remove('tm-arrive');
          void card.offsetWidth;
          card.classList.add('tm-arrive');
        }
      }
    });
  }

  /* About photos drift at different speeds as the section scrolls past */
  var aboutMedia = document.querySelector('.about-media');
  if (aboutMedia && !reduce) {
    var aboutTick = false;
    var driftAbout = function() {
      var r = aboutMedia.getBoundingClientRect();
      var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight; // about -1 … 1
      aboutMedia.style.setProperty('--ap', Math.max(-1, Math.min(1, p)).toFixed(3));
      aboutTick = false;
    };
    window.addEventListener('scroll', function() {
      if (!aboutTick) { aboutTick = true; requestAnimationFrame(driftAbout); }
    }, { passive: true });
    driftAbout();
  }

  /* Burger menu language picker: slide the highlight to the active language */
  function syncLangPill() {
    document.querySelectorAll('.mnav-langs').forEach(function(group) {
      var btns = Array.prototype.slice.call(group.querySelectorAll('.mnav-lang'));
      var i = btns.findIndex(function(b) { return b.classList.contains('active'); });
      group.style.setProperty('--li', Math.max(i, 0));
      group.style.setProperty('--ln', btns.length);
    });
  }
  syncLangPill();
  document.addEventListener('kc:langchange', syncLangPill);
  document.addEventListener('click', function(e) { if (e.target.closest && e.target.closest('.mnav-lang')) setTimeout(syncLangPill, 0); });

  /* KITTEN values: the acronym decodes letter by letter, and each letter
     stays linked to its card (hover one, the other lights up). */
  document.querySelectorAll('.kitten-acronym').forEach(function(row) {
    var letters = Array.prototype.slice.call(row.querySelectorAll('span[data-v]'));
    var scope = row.closest('section') || document;
    function pair(i, on) {
      var l = row.querySelector('[data-v="' + i + '"]');
      var c = scope.querySelector('.value-card[data-v="' + i + '"]');
      if (l) l.classList.toggle('hot', on);
      if (c) c.classList.toggle('hot', on);
    }
    letters.forEach(function(l) {
      var i = l.getAttribute('data-v');
      l.addEventListener('mouseenter', function() { pair(i, true); });
      l.addEventListener('mouseleave', function() { pair(i, false); });
    });
    scope.querySelectorAll('.value-card[data-v]').forEach(function(c) {
      var i = c.getAttribute('data-v');
      c.addEventListener('mouseenter', function() { pair(i, true); });
      c.addEventListener('mouseleave', function() { pair(i, false); });
    });

    if (reduce || !('IntersectionObserver' in window)) { letters.forEach(function(l) { l.classList.add('lit'); }); return; }
    var GLYPHS = '01<>/{}[]#=+*';
    function decode(l, delay) {
      var final = l.textContent, n = 0;
      setTimeout(function() {
        var t = setInterval(function() {
          if (++n > 8) { clearInterval(t); l.textContent = final; l.classList.add('lit'); return; }
          l.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }, 45);
      }, delay);
    }
    var seen = new IntersectionObserver(function(entries) {
      if (!entries[0].isIntersecting) return;
      seen.disconnect();
      letters.forEach(function(l, i) { decode(l, i * 140); });
    }, { threshold: 0.6 });
    seen.observe(row);
  });

  if (reduce) {
    document.querySelectorAll('.section-title, .process-list, .stats, .timeline, .product-card, .vision-statement, .about-media, .about-facts, .mission-list, .feat-card, .kc-footer, .kc-sheet, .kc-sheet-foot, .rec-card, .proof-card, .tm-group, .svc-hero, .svc-block, .svc-cta-card').forEach(function(el) { el.classList.add('in-view'); });
    return;
  }

  /* Cards lean towards the pointer (desktop mouse only) */
  if (finePointer) {
    var tiltSel = '.svc-card, .feat-card, .value-card, .rec-card, .proof-card, .tm-card, .trust-card';
    document.querySelectorAll(tiltSel).forEach(function(card) {
      card.classList.add('tilt');
      card.addEventListener('pointermove', function(e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (y * -8).toFixed(2) + 'deg');
        card.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function() {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* Our products: the accuracy figure counts up once the card is in view */
  document.querySelectorAll('.product-count[data-to]').forEach(function(el) {
    var to = Number(el.getAttribute('data-to'));
    var card = el.closest('.product-card');
    if (!card || !('MutationObserver' in window)) return;
    el.textContent = '0';
    new MutationObserver(function(list, mo) {
      if (!card.classList.contains('in-view')) return;
      mo.disconnect();
      var start = null;
      (function tick(t) {
        if (start === null) start = t;
        // same 1.6s ease-out (after a 0.3s wait) as the ring in CSS, so number and ring land together
        var k = Math.min(Math.max((t - start - 300) / 1600, 0), 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(tick);
        else { var box = el.closest('.product-proof'); if (box) box.classList.add('counted'); }
      })(performance.now());
    }).observe(card, { attributes: true, attributeFilter: ['class'] });
  });

  /* Add .in-view once an element scrolls into view (drives line draws and pops in CSS) */
  var watch = document.querySelectorAll('.section-title, .process-list, .stats, .timeline, .product-card, .vision-statement, .about-media, .about-facts, .mission-list, .feat-card, .kc-footer, .kc-sheet, .kc-sheet-foot, .rec-card, .proof-card, .tm-group, .svc-hero, .svc-block, .svc-cta-card');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(en) {
        if (en.isIntersecting) { (en.target._kcReveal || en.target).classList.add('in-view'); io.unobserve(en.target); }
      });
    }, { threshold: 0.25 });
    watch.forEach(function(el) {
      // The timeline is several screens wide, so watch its (screen-wide) scroll box instead
      var box = el.classList.contains('timeline') && el.closest('.timeline-scroll');
      if (box) { box._kcReveal = el; io.observe(box); } else io.observe(el);
    });
  } else {
    watch.forEach(function(el) { el.classList.add('in-view'); });
  }
})();
