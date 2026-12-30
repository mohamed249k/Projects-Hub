/**
 * Projects Hub 2027 — V3 Classic Browser Bundle (IIFE, zero modules/fetch)
 * Includes adapted <mk-feature> custom element + full catalog controller.
 * Works identically under file:///, local HTTP, and GitHub Pages (/Projects-Hub/).
 */
(function () {
  'use strict';

  /* ========================================================================
     PART 1: Adapted <mk-feature> Featured Artwork Controller
     ======================================================================== */
  if (window.customElements && !customElements.get('mk-feature')) {
    var tau = 2 * Math.PI / 3;
    var clamp = function (x, mn, mx) { return Math.max(mn, Math.min(mx, x)); };
    var circle = function (x) { return ((x % 3) + 3) % 3; };
    var ease = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
    var arrowSvg = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';

    class MKFeature extends HTMLElement {
      constructor() {
        super();
        var self = this;
        var root = this.attachShadow({ mode: 'open' });
        root.innerHTML =
          '<style>' +
            ':host{display:block;position:relative;isolation:isolate;direction:ltr;color:#f6f5f3;--edge:#ffffff29;--accent:#e8c68a;font-family:\'Plus Jakarta Sans\',\'Alexandria\',Arial,sans-serif}' +
            '*{box-sizing:border-box}' +
            '.space{position:relative;aspect-ratio:2.05;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none}' +
            '.light{position:absolute;inset:0 -2%;pointer-events:none;mask-image:radial-gradient(ellipse closest-side,black,transparent);-webkit-mask-image:radial-gradient(ellipse closest-side,black,transparent);opacity:.22}' +
            '.work{display:block;position:absolute;top:50%;left:50%;width:60%;aspect-ratio:1.6;border-radius:clamp(10px,1.35vw,21px);background:#111317;color:#fff;text-decoration:none;outline-offset:5px;cursor:pointer;backface-visibility:hidden;box-shadow:0 1px 0 #ffffff52,0 3px 0 #26282e,0 4px 0 #08080a,0 14px 28px -10px #000a,0 28px 54px -20px #000c}' +
            'img,.glint{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;pointer-events:none}' +
            '.glint{box-shadow:inset 0 0 0 1px #ffffff30,inset 1px 1px 1px #ffffff42}' +
            '.work:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:4px}' +
            '.caption{display:flex;position:relative;align-items:center;justify-content:center;gap:clamp(8px,1.4vw,24px);padding-top:6px}' +
            'button{flex:0 0 auto;width:44px;height:44px;background:transparent;border:1px solid var(--edge);color:inherit;display:grid;place-items:center;border-radius:50%;cursor:pointer;transition:background .18s,color .18s,border-color .18s}' +
            'button:first-child svg{transform:rotate(180deg)}' +
            '.name{display:flex;align-items:center;justify-content:center;font-size:clamp(13px,1.15vw,18px);line-height:1.32;letter-spacing:-.02em;font-weight:600;text-decoration:none;color:inherit;min-height:44px;width:min(20em,66%);text-align:center;gap:9px}' +
            '.name svg{color:var(--accent);transform:rotate(-45deg);width:17px;flex-shrink:0}' +
            '@media(hover:hover){button:hover{background:#f6f5f3;color:#0c0d10;border-color:#f6f5f3}.name:hover{color:var(--accent)}}' +
            '@media(max-width:600px){.work{width:65%}.space{aspect-ratio:1.86}.caption{gap:6px}.name{width:64%;font-size:13px}}' +
            '@media(prefers-reduced-motion:reduce){button{transition:none}}' +
          '</style>' +
          '<section aria-label="مشاريع مختارة" aria-roledescription="معرض">' +
            '<div class="space"></div>' +
            '<div class="caption">' +
              '<button type="button" class="nav-prev" aria-label="إظهار المشروع على اليسار">' + arrowSvg + '</button>' +
              '<a class="name" lang="en" dir="ltr" target="_blank" rel="noopener noreferrer"><span aria-live="polite" aria-atomic="true"></span>' + arrowSvg + '</a>' +
              '<button type="button" class="nav-next" aria-label="إظهار المشروع على اليمين">' + arrowSvg + '</button>' +
            '</div>' +
          '</section>';

        this.space = root.querySelector('.space');
        this.label = root.querySelector('.name');
        this.labelText = this.label.querySelector('span');
        this.reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
        this.shift = 0;
        this.index = 0;
        this.w = 0;
        this.x = this.y = this.tx = this.ty = 0;
        this.size = new ResizeObserver(function () { self.resize(); });
        this.tick = this.tick.bind(this);
        this.motionChange = function () {
          if (!self.reduce.matches || !self.cards) return;
          self.enter = null;
          self.x = self.y = self.tx = self.ty = 0;
          if (self.anim) self.shift = circle(Math.round(self.anim.from + self.anim.d));
          self.anim = null;
          self.pending = 0;
          self.sync(self.shift);
          self.draw(self.shift, 1);
        };

        root.querySelector('.nav-prev').onclick = function () { self.select(-1); };
        root.querySelector('.nav-next').onclick = function () { self.select(1); };

        this.space.onpointermove = function (e) {
          if (self.reduce.matches || e.pointerType !== 'mouse' || self.anim) return;
          var box = self.space.getBoundingClientRect();
          self.tx = clamp((e.clientX - box.left) / box.width * 2 - 1, -1, 1);
          self.ty = clamp((e.clientY - box.top) / box.height * 2 - 1, -1, 1);
          self.start();
        };
        this.space.onpointerleave = function () { self.tx = self.ty = 0; self.start(); };
        this.space.onpointerdown = function (e) {
          self.noClick = false;
          self.down = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY];
        };
        this.space.onpointercancel = function () { self.down = null; };
        this.space.onpointerup = function (e) {
          if (!self.down) return;
          var dx = e.clientX - self.down[0];
          var dy = e.clientY - self.down[1];
          self.down = null;
          if (Math.abs(dx) > 36 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
            self.noClick = true;
            self.select(dx < 0 ? 1 : -1);
          }
        };
      }

      connectedCallback() {
        if (this.reduce.addEventListener) this.reduce.addEventListener('change', this.motionChange);
        this.size.observe(this);
        this.resize();
        if (this.cards) this.start();
      }

      disconnectedCallback() {
        if (this.reduce.removeEventListener) this.reduce.removeEventListener('change', this.motionChange);
        this.size.disconnect();
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }

      set items(data) {
        if (!Array.isArray(data) || data.length !== 3 || data.some(function (x) { return !x.title || !x.image || !/^https?:\/\//i.test(x.url); })) {
          throw new Error('Provide exactly three featured records with title, image and HTTP(S) url.');
        }
        var self = this;
        this.data = data;
        this.space.replaceChildren();
        this.index = 0;
        this.shift = 0;
        this.anim = null;
        this.pending = 0;

        this.cards = data.map(function (item, i) {
          var glow = document.createElement('div');
          glow.className = 'light';
          glow.style.background = item.color || '#bbb';

          var el = document.createElement('a');
          el.className = 'work';
          el.draggable = false;
          el.setAttribute('data-item-index', String(i));
          el.setAttribute('data-item-title', item.title);

          var im = document.createElement('img');
          im.alt = '';
          im.draggable = false;
          im.width = 1280;
          im.height = 800;
          im.fetchPriority = i === 0 ? 'high' : 'auto';
          im.decoding = i === 0 ? 'sync' : 'async';
          im.src = item.image;

          var gloss = document.createElement('span');
          gloss.className = 'glint';

          el.append(im, gloss);
          self.space.append(glow, el);

          el.onclick = function (e) {
            if (self.noClick && e.detail) {
              e.preventDefault();
              self.noClick = false;
              return;
            }
            if (self.anim || i !== self.index) {
              e.preventDefault();
              if (!self.anim) self.select(circle(i - self.index) === 1 ? 1 : -1);
            }
          };
          el.onkeydown = function (e) {
            if (el.getAttribute('role') === 'button' && (e.key === ' ' || e.key === 'Enter')) {
              e.preventDefault();
              el.click();
            }
          };

          return { el: el, gloss: gloss, glow: glow };
        });

        this.sync(0);
        this.enter = this.reduce.matches ? null : performance.now();
        this.resize();
        this.start();
      }

      sync(index) {
        this.index = index;
        var current = this.data[index];
        this.labelText.textContent = current.title;
        this.label.href = current.url;
        var self = this;
        this.cards.forEach(function (card, i) {
          var el = card.el;
          var active = i === index;
          var name = self.data[i].title;
          el.tabIndex = 0;
          el.setAttribute('aria-label', (active ? 'فتح مشروع ' : 'عرض غلاف ') + name);
          if (active) {
            el.removeAttribute('role');
            el.href = self.data[i].url;
            el.target = '_blank';
            el.rel = 'noopener noreferrer';
          } else {
            el.removeAttribute('href');
            el.removeAttribute('target');
            el.removeAttribute('rel');
            el.setAttribute('role', 'button');
          }
        });
      }

      resize() {
        this.w = this.space.clientWidth;
        this.space.style.setProperty('--perspective', (this.w * 1.52) + 'px');
        if (this.cards) this.draw(this.shift, this.enter == null ? 1 : 0);
      }

      select(d) {
        if (!this.cards) return;
        this.enter = null;
        this.x = this.y = this.tx = this.ty = 0;
        if (this.reduce.matches) {
          this.anim = null;
          this.pending = 0;
          this.shift = circle(this.shift + d);
          this.sync(this.shift);
          this.draw(this.shift, 1);
          return;
        }
        // Smooth immediate reversal / rapid-click chaining while keeping caption synced
        if (this.anim) {
          this.pending = d;
          return;
        }
        this.anim = { from: this.shift, d: d, time: performance.now() };
        this.start();
      }

      start() {
        if (!this.raf && this.isConnected && this.cards) {
          this.raf = requestAnimationFrame(this.tick);
        }
      }

      tick(t) {
        this.raf = 0;
        var a = this.anim;
        if (a) {
          var p = clamp((t - a.time) / 720, 0, 1);
          this.shift = a.from + a.d * ease(p);
          var nearest = circle(Math.round(this.shift));
          if (this.index !== nearest) this.sync(nearest);
          if (p >= 1) {
            this.shift = nearest;
            this.anim = null;
            this.sync(nearest);
            if (this.pending) {
              var nextD = this.pending;
              this.pending = 0;
              this.select(nextD);
            }
          }
        }
        var enter = 1;
        if (this.enter != null) {
          var ep = clamp((t - this.enter) / 960, 0, 1);
          enter = 1 - Math.pow(1 - ep, 4);
          if (ep >= 1) this.enter = null;
        }
        this.x += (this.tx - this.x) * 0.13;
        this.y += (this.ty - this.y) * 0.13;
        this.draw(this.shift, enter);
        if (this.anim || this.enter != null || Math.abs(this.tx - this.x) + Math.abs(this.ty - this.y) > 0.001) {
          this.start();
        }
      }

      draw(turn, fan) {
        var w = this.w;
        if (!w) return;
        var small = w < 430;
        var self = this;
        this.cards.forEach(function (card, i) {
          var el = card.el;
          var gloss = card.gloss;
          var glow = card.glow;
          var theta = (i - turn) * tau;
          var s = Math.sin(theta);
          var c = Math.cos(theta);
          var depth = (1 - c) / 1.5;
          var lead = Math.max(0, c);
          var spread = (small ? 0.312 : 0.358) - 0.115 * (c + 0.5);
          var x = w * (s * spread * (0.08 + 0.92 * fan) + self.x * (0.012 + 0.012 * c));
          var y = w * (0.006 * depth + 0.042 * (1 - fan) + self.y * (0.007 + 0.005 * c));
          var z = w * (-0.38 * depth - 0.09 * (1 - fan));
          var yaw = -s * 31 * fan + self.x * 4.3;
          var tilt = 2 * depth - self.y * 3.8 + (1 - fan) * 9;
          el.style.transform =
            'translate(-50%,-50%) perspective(var(--perspective,1200px)) translate3d(' +
            x + 'px,' + y + 'px,' + z + 'px) rotateY(' + yaw + 'deg) rotateX(' + tilt + 'deg) rotateZ(' + (s * 4.1 * fan) + 'deg)';
          el.style.zIndex = String(Math.round(1000 + 990 * c));
          var shade = clamp(0.29 * depth, 0, 0.65);
          var shine = clamp(0.085 + 0.045 * s + 0.05 * self.x, 0.02, 0.2);
          gloss.style.background =
            'linear-gradient(118deg,rgba(255,255,255,' + shine + '),transparent ' + (22 + self.x * 14 + 12 * s) + '%),rgba(3,4,6,' + shade + ')';
          glow.style.opacity = String(lead * 0.23);
        });
        this.label.style.opacity = String(1 - 0.94 * Math.pow(Math.sin(Math.PI * turn), 4));
        this.label.style.transform = 'translateY(' + (-5 * Math.sin(2 * Math.PI * turn)) + 'px)';
      }
    }

    customElements.define('mk-feature', MKFeature);
  }

  /* ========================================================================
     PART 2: Preserved V2 Gallery, Search, Filtering, Details & History Logic
     ======================================================================== */
  var IS_FILE = window.location.protocol === 'file:';
  var CANONICAL_BASE = 'https://mohamed249k.github.io/Projects-Hub/';

  var ARROW_ICON = '<svg class="icon arrow-nudge" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M17 17 7 7"/><path d="M16 7H7v9"/></svg>';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  var DIACRITICS = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;
  var TATWEEL = /\u0640/g;
  var SEPS = /[-_/\\.,:;!?()[\]{}|+•·]+/g;

  function norm(s) {
    return String(s || '')
      .normalize('NFKC')
      .replace(DIACRITICS, '')
      .replace(TATWEEL, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .toLowerCase()
      .replace(SEPS, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function fold(s) {
    return s.replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
  }

  function buildIndex(p, cat) {
    var t = norm(p.title);
    var ar = norm(p.arabicTitle);
    var sum = norm(p.summary);
    var c = norm(cat ? cat.shortLabel + ' ' + cat.fullName : '');
    var al = norm((p.aliases || []).join(' '));
    var tg = norm((p.tags || []).join(' '));
    var all = (t + ' ' + ar + ' ' + al + ' ' + sum + ' ' + c + ' ' + tg).trim();
    return {
      p: { t: t, ar: ar, al: al, sum: sum, c: c, tg: tg, all: all },
      f: { t: fold(t), ar: fold(ar), al: fold(al), sum: fold(sum), c: fold(c), tg: fold(tg), all: fold(all) }
    };
  }

  function scoreMatch(idx, rawQ) {
    var qn = norm(rawQ);
    if (!qn) return 1;
    var qf = fold(qn);
    var tn = qn.split(' ');
    var tf = qf.split(' ');
    for (var i = 0; i < tn.length; i++) {
      if (idx.p.all.indexOf(tn[i]) === -1 && idx.f.all.indexOf(tf[i]) === -1) return 0;
    }
    var sc = 1;
    if (idx.p.t === qn || idx.f.t === qf) sc += 200;
    else if (idx.p.t.indexOf(qn) === 0) sc += 140;
    else if (idx.p.t.indexOf(qn) !== -1) sc += 100;
    else if (idx.f.t.indexOf(qf) !== -1) sc += 85;
    if (idx.p.ar.indexOf(qn) !== -1) sc += 95;
    else if (idx.f.ar.indexOf(qf) !== -1) sc += 80;
    if (idx.p.al.indexOf(qn) !== -1) sc += 70;
    else if (idx.f.al.indexOf(qf) !== -1) sc += 58;
    if (idx.p.c.indexOf(qn) !== -1 || idx.f.c.indexOf(qf) !== -1) sc += 30;
    if (idx.p.sum.indexOf(qn) !== -1 || idx.f.sum.indexOf(qf) !== -1) sc += 24;
    if (idx.p.tg.indexOf(qn) !== -1 || idx.f.tg.indexOf(qf) !== -1) sc += 18;
    return sc;
  }

  function formatStatus(shown, total) {
    if (shown === 0) return 'لا توجد نتائج مطابقة';
    if (shown === total) return 'عرض جميع المشاريع (' + total + ')';
    return 'عرض ' + shown + ' من ' + total;
  }

  function safeHistory(mode, url) {
    if (IS_FILE) return;
    try {
      if (mode === 'push') window.history.pushState(null, '', url);
      else window.history.replaceState(null, '', url);
    } catch (e) {}
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.top = '-999px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function computeCuratedOrder(list, wideIds) {
    var openWide = wideIds.slice(0, 2);
    var closeWide = wideIds.slice(2, 4);
    var openItems = [];
    var midItems = [];
    var closeItems = [];
    list.forEach(function (p) {
      if (openWide.indexOf(p.id) !== -1) openItems.push(p);
      else if (closeWide.indexOf(p.id) !== -1) closeItems.push(p);
      else midItems.push(p);
    });
    openItems.sort(function (a, b) { return openWide.indexOf(a.id) - openWide.indexOf(b.id); });
    closeItems.sort(function (a, b) { return closeWide.indexOf(a.id) - closeWide.indexOf(b.id); });
    return openItems.concat(midItems, closeItems);
  }

  function getSpanClass(idx, total, isCuratedAll, wideSet) {
    if (total === 1) return 'is-solo';
    if (isCuratedAll) return wideSet[idx] ? 'is-wide' : '';
    if (total === 2 || total === 4) return 'is-wide';
    if (total === 5) return idx >= 3 ? 'is-wide' : '';
    if (total === 7) return (idx < 2 || idx >= 5) ? 'is-wide' : '';
    if (total % 3 === 2 && idx >= total - 2) return 'is-wide';
    if (total % 3 === 1 && idx >= total - 2) return 'is-wide';
    if (total % 2 === 1 && idx === total - 1) return 'is-last-odd';
    return '';
  }

  function init() {
    var dataEl = document.getElementById('projects-data');
    if (!dataEl) return;
    var data;
    try { data = JSON.parse(dataEl.textContent || '{}'); } catch (e) { return; }

    var categories = data.categories || [];
    var catMap = {};
    categories.forEach(function (c) { catMap[c.id] = c; });

    var rawProjects = (data.projects || []).slice().sort(function (a, b) { return (a.order || 999) - (b.order || 999); });
    var wideIds = data.wideIds || [];
    var featuredIds = data.featuredIds || [];
    var featuredColors = data.featuredColors || {};
    var projects = computeCuratedOrder(rawProjects, wideIds);
    var projMap = {};
    var idxMap = {};
    projects.forEach(function (p) {
      projMap[p.id] = p;
      idxMap[p.id] = buildIndex(p, catMap[p.categoryId]);
    });

    // Mount <mk-feature> custom element as the SINGLE featured controller!
    var viewerEl = document.getElementById('viewer');
    if (viewerEl && window.customElements && customElements.get('mk-feature') && window.ResizeObserver) {
      var featItems = featuredIds.map(function (id) {
        var p = projMap[id];
        if (!p) return null;
        return {
          title: p.title,
          url: p.url,
          image: p.coverLarge || p.coverCard,
          color: featuredColors[id] || '#e8c68a'
        };
      }).filter(Boolean);

      if (featItems.length === 3) {
        try {
          var feature = document.createElement('mk-feature');
          feature.items = featItems;
          viewerEl.replaceChildren(feature);
        } catch (e) {
          // Keep static linked fallback cover intact
        }
      }
    }

    var validCats = { all: true };
    categories.forEach(function (c) { validCats[c.id] = true; });
    var validSorts = { curated: true, 'alpha-en': true, 'alpha-ar': true };
    var validViews = { grid: true, list: true };

    var state = {
      category: 'all',
      query: '',
      sort: 'curated',
      view: 'grid',
      openProjectId: null
    };

    var header = document.getElementById('siteHeader');
    var catNav = document.getElementById('catNav');
    var catTabs = Array.prototype.slice.call(document.querySelectorAll('.cat-tab'));
    var catUnderline = document.getElementById('catUnderline');
    var searchBox = document.getElementById('searchBox');
    var searchInput = document.getElementById('projectSearch');
    var searchClear = document.getElementById('searchClear');
    var sortSelect = document.getElementById('sortSelect');
    var viewBtns = Array.prototype.slice.call(document.querySelectorAll('.view-btn'));
    var statusEl = document.getElementById('galleryStatus');
    var resetBtn = document.getElementById('resetBtn');
    var gridEl = document.getElementById('worksGrid');
    var emptyEl = document.getElementById('emptyState');
    var emptyReset = document.getElementById('emptyReset');
    var toastEl = document.getElementById('toast');

    var modal = document.getElementById('previewModal');
    var modalClose = document.getElementById('modalClose');
    var modalCat = document.getElementById('modalCat');
    var modalKind = document.getElementById('modalKind');
    var modalImg = document.getElementById('modalImg');
    var modalViewSwitch = document.getElementById('modalViewSwitch');
    var modalViewBtns = Array.prototype.slice.call(document.querySelectorAll('.modal-view-btn'));
    var modalTitle = document.getElementById('modalTitle');
    var modalSubtitle = document.getElementById('modalSubtitle');
    var modalDesc = document.getElementById('modalDesc');
    var modalTags = document.getElementById('modalTags');
    var modalLaunch = document.getElementById('modalLaunch');
    var modalCopy = document.getElementById('modalCopy');

    var mobileMenuBtn = document.getElementById('mobileMenuBtn');
    var mobileMenuModal = document.getElementById('mobileMenuModal');
    var mobileMenuClose = document.getElementById('mobileMenuClose');

    var lastTrigger = null;
    var activeModalProj = null;
    var toastTimer = 0;

    function showToast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2200);
    }

    function readUrlState() {
      if (IS_FILE) return;
      try {
        var sp = new URLSearchParams(window.location.search);
        var c = sp.get('cat');
        var q = sp.get('q');
        var s = sp.get('sort');
        var v = sp.get('view');
        var p = sp.get('project');
        state.category = (c && validCats[c]) ? c : 'all';
        state.query = q ? q.slice(0, 120) : '';
        state.sort = (s && validSorts[s]) ? s : 'curated';
        state.view = (v && validViews[v]) ? v : 'grid';
        state.openProjectId = (p && projMap[p]) ? p : null;
      } catch (e) {}
    }

    function syncUrl(mode) {
      if (IS_FILE) return;
      var sp = new URLSearchParams();
      if (state.category !== 'all') sp.set('cat', state.category);
      if (state.query.trim()) sp.set('q', state.query.trim());
      if (state.sort !== 'curated') sp.set('sort', state.sort);
      if (state.view !== 'grid') sp.set('view', state.view);
      if (state.openProjectId) sp.set('project', state.openProjectId);
      var qs = sp.toString();
      var next = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
      var cur = window.location.pathname + window.location.search + window.location.hash;
      if (next !== cur) safeHistory(mode || 'replace', next);
    }

    function moveCatUnderline() {
      if (!catUnderline || !catNav) return;
      var active = null;
      for (var i = 0; i < catTabs.length; i++) {
        if (catTabs[i].getAttribute('aria-pressed') === 'true') { active = catTabs[i]; break; }
      }
      if (!active) return;
      var navRect = catNav.getBoundingClientRect();
      var tabRect = active.getBoundingClientRect();
      var offsetStart = (navRect.right - tabRect.right) + catNav.scrollLeft;
      catUnderline.style.width = Math.round(tabRect.width) + 'px';
      catUnderline.style.transform = 'translateX(' + (-Math.round(offsetStart)) + 'px)';
      catUnderline.style.opacity = '1';
    }

    function syncCategoryUI() {
      catTabs.forEach(function (tab) {
        tab.setAttribute('aria-pressed', tab.getAttribute('data-category') === state.category ? 'true' : 'false');
      });
      moveCatUnderline();
    }

    function syncControlsUI() {
      if (searchInput && searchInput.value !== state.query) searchInput.value = state.query;
      if (searchBox) searchBox.classList.toggle('has-value', state.query.trim().length > 0);
      if (sortSelect && sortSelect.value !== state.sort) sortSelect.value = state.sort;
      viewBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-view') === state.view ? 'true' : 'false');
      });
      if (gridEl) {
        gridEl.classList.toggle('is-grid', state.view === 'grid');
        gridEl.classList.toggle('is-list', state.view === 'list');
      }
      var hasActive = state.category !== 'all' || state.query.trim().length > 0 || state.sort !== 'curated';
      if (resetBtn) resetBtn.hidden = !hasActive;
    }

    function getFiltered() {
      var q = state.query.trim();
      var hits = [];
      for (var i = 0; i < projects.length; i++) {
        var p = projects[i];
        if (state.category !== 'all' && p.categoryId !== state.category) continue;
        var sc = q ? scoreMatch(idxMap[p.id], q) : 1;
        if (sc > 0) hits.push({ p: p, sc: sc });
      }
      if (q) {
        hits.sort(function (a, b) { return b.sc - a.sc || (a.p.order - b.p.order); });
      } else if (state.sort === 'alpha-en') {
        hits.sort(function (a, b) { return a.p.title.localeCompare(b.p.title, 'en'); });
      } else if (state.sort === 'alpha-ar') {
        hits.sort(function (a, b) { return (a.p.arabicTitle || a.p.title).localeCompare(b.p.arabicTitle || b.p.title, 'ar'); });
      }
      return hits.map(function (h) { return h.p; });
    }

    function renderCard(p, spanCls) {
      var cat = catMap[p.categoryId] || { shortLabel: '' };
      var isConcept = p.coverType === 'concept' || p.coverType === 'illustration';
      var conceptHtml = isConcept
        ? '<span class="work-concept-dot" aria-hidden="true"></span><span class="work-concept-label">غلاف فني</span>'
        : '';
      return (
        '<article class="work-item' + (spanCls ? ' ' + spanCls : '') + '" data-id="' + esc(p.id) + '" data-category="' + esc(p.categoryId) + '">' +
          '<a class="work-media" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" aria-label="فتح مشروع ' + esc(p.title) + ' في تبويب جديد">' +
            '<img src="' + esc(p.coverCard) + '" srcset="' + esc(p.coverCard) + ' 640w, ' + esc(p.coverLarge || p.coverCard) + ' 1280w" sizes="(max-width:640px) 94vw, (max-width:1080px) 46vw, ' + (spanCls === 'is-wide' ? '45vw' : '30vw') + '" alt="' + esc(p.coverAlt) + '" width="640" height="400" loading="lazy" decoding="async" />' +
          '</a>' +
          '<div class="work-copy">' +
            '<div class="work-head">' +
              '<h3 class="work-title"><a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">' + esc(p.title) + '</bdi></a></h3>' +
              '<span class="work-meta-end"><span class="work-cat">' + esc(cat.shortLabel) + '</span>' + conceptHtml + '</span>' +
            '</div>' +
            '<p class="work-summary">' + esc(p.summary) + '</p>' +
            '<div class="work-actions">' +
              '<a class="work-open-link" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer" aria-label="فتح مشروع ' + esc(p.title) + ' في تبويب جديد">' +
                '<span>فتح المشروع</span>' +
                ARROW_ICON +
              '</a>' +
              '<button type="button" class="work-details-btn" data-details-id="' + esc(p.id) + '" aria-label="تفاصيل مشروع ' + esc(p.title) + '">التفاصيل</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }

    function renderGallery(animate) {
      if (!gridEl) return;
      var list = getFiltered();
      var doFlip = animate && !prefersReducedMotion() && typeof Element.prototype.animate === 'function';
      var prevRects = {};

      if (doFlip) {
        var existing = gridEl.querySelectorAll('.work-item');
        for (var i = 0; i < existing.length; i++) {
          prevRects[existing[i].getAttribute('data-id')] = existing[i].getBoundingClientRect();
        }
      }

      if (statusEl) statusEl.textContent = formatStatus(list.length, projects.length);

      if (list.length === 0) {
        gridEl.innerHTML = '';
        if (emptyEl) emptyEl.hidden = false;
        return;
      }

      if (emptyEl) emptyEl.hidden = true;
      var isCuratedAll = state.category === 'all' && !state.query.trim() && state.sort === 'curated';
      var wideSet = {};
      if (isCuratedAll) {
        for (var w = 0; w < list.length; w++) {
          if (wideIds.indexOf(list[w].id) !== -1) wideSet[w] = true;
        }
      }

      var html = '';
      for (var k = 0; k < list.length; k++) {
        var span = state.view === 'grid' ? getSpanClass(k, list.length, isCuratedAll, wideSet) : '';
        html += renderCard(list[k], span);
      }
      gridEl.innerHTML = html;

      if (doFlip) {
        var cards = gridEl.querySelectorAll('.work-item');
        var count = 0;
        for (var j = 0; j < cards.length && count < 18; j++) {
          var card = cards[j];
          var before = prevRects[card.getAttribute('data-id')];
          var after = card.getBoundingClientRect();
          if (before) {
            var dx = before.left - after.left;
            var dy = before.top - after.top;
            if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
              card.animate(
                [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'translate(0,0)' }],
                { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
              );
              count++;
            }
          } else {
            card.animate(
              [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }],
              { duration: 280, delay: Math.min(count * 18, 120), easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
            );
            count++;
          }
        }
      }
    }

    function openDialog(dlg) {
      if (!dlg || dlg.open) return;
      document.body.classList.add('modal-open');
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    }

    function closeDialog(dlg) {
      if (!dlg) return;
      if (typeof dlg.close === 'function' && dlg.open) dlg.close();
      else dlg.removeAttribute('open');
      if (!document.querySelector('dialog[open]')) {
        document.body.classList.remove('modal-open');
      }
    }

    function applyModalImageMode(mode) {
      if (!activeModalProj || !modalImg || !modalKind) return;
      var showReal = mode === 'real' && activeModalProj.realCover;
      modalImg.src = showReal ? activeModalProj.realCover : (activeModalProj.coverLarge || activeModalProj.coverCard);
      modalImg.alt = showReal
        ? ('لقطة حقيقية من واجهة ' + activeModalProj.title)
        : (activeModalProj.coverAlt || activeModalProj.title);
      if (showReal) {
        modalKind.textContent = 'لقطة حقيقية من الواجهة';
      } else {
        var isConcept = activeModalProj.coverType === 'concept' || activeModalProj.coverType === 'illustration';
        modalKind.textContent = isConcept ? 'غلاف فني' : 'لقطة حقيقية من الواجهة';
      }
      modalViewBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-modal-view') === (showReal ? 'real' : 'concept') ? 'true' : 'false');
      });
    }

    function openProjectPreview(id, trigger, push) {
      var p = projMap[id];
      if (!p || !modal) return;
      var cat = catMap[p.categoryId] || { fullName: '', shortLabel: '' };
      lastTrigger = trigger || document.activeElement;
      activeModalProj = p;
      state.openProjectId = p.id;

      if (modalCat) modalCat.textContent = cat.fullName || cat.shortLabel;
      if (modalViewSwitch) modalViewSwitch.hidden = !p.realCover;
      applyModalImageMode('concept');

      if (modalTitle) modalTitle.textContent = p.title;
      if (modalSubtitle) modalSubtitle.textContent = p.arabicTitle || '';
      if (modalDesc) modalDesc.textContent = p.summary || '';
      if (modalTags) {
        if (p.tags && p.tags.length) {
          modalTags.hidden = false;
          modalTags.innerHTML = p.tags.map(function (t) { return '<span class="modal-tag">' + esc(t) + '</span>'; }).join('');
        } else {
          modalTags.hidden = true;
          modalTags.innerHTML = '';
        }
      }
      if (modalLaunch) {
        modalLaunch.href = p.url;
        modalLaunch.setAttribute('aria-label', 'فتح مشروع ' + p.title + ' في تبويب جديد');
      }
      openDialog(modal);
      if (push) syncUrl('push');
    }

    function closeProjectPreview(push) {
      state.openProjectId = null;
      activeModalProj = null;
      closeDialog(modal);
      if (push) syncUrl('push');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        requestAnimationFrame(function () {
          try { lastTrigger.focus({ preventScroll: true }); } catch (e) {}
        });
      }
    }

    // Event bindings
    modalViewBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyModalImageMode(btn.getAttribute('data-modal-view'));
      });
    });

    if (catNav) {
      catNav.addEventListener('click', function (e) {
        var btn = e.target.closest('.cat-tab');
        if (!btn) return;
        var nextCat = btn.getAttribute('data-category');
        if (!validCats[nextCat]) return;
        state.category = nextCat;
        syncCategoryUI();
        syncControlsUI();
        renderGallery(true);
        syncUrl('push');
      });
    }

    var urlDebounce = 0;
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.query = searchInput.value;
        syncControlsUI();
        renderGallery(false);
        clearTimeout(urlDebounce);
        urlDebounce = setTimeout(function () { syncUrl('replace'); }, 180);
      });
    }

    if (searchClear) {
      searchClear.addEventListener('click', function () {
        state.query = '';
        syncControlsUI();
        renderGallery(true);
        syncUrl('replace');
        if (searchInput) searchInput.focus();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        if (!validSorts[sortSelect.value]) return;
        state.sort = sortSelect.value;
        syncControlsUI();
        renderGallery(true);
        syncUrl('push');
      });
    }

    viewBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = btn.getAttribute('data-view');
        if (!validViews[next] || next === state.view) return;
        state.view = next;
        syncControlsUI();
        renderGallery(true);
        syncUrl('replace');
      });
    });

    function resetAll() {
      state.category = 'all';
      state.query = '';
      state.sort = 'curated';
      syncCategoryUI();
      syncControlsUI();
      renderGallery(true);
      syncUrl('push');
    }

    if (resetBtn) resetBtn.addEventListener('click', resetAll);
    if (emptyReset) emptyReset.addEventListener('click', function () { resetAll(); if (searchInput) searchInput.focus(); });

    if (gridEl) {
      gridEl.addEventListener('click', function (e) {
        var detBtn = e.target.closest('button.work-details-btn');
        if (!detBtn) return;
        var pid = detBtn.getAttribute('data-details-id');
        if (pid) openProjectPreview(pid, detBtn, true);
      });
    }

    if (modalClose) modalClose.addEventListener('click', function () { closeProjectPreview(true); });
    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', function () { lastTrigger = mobileMenuBtn; openDialog(mobileMenuModal); });
    if (mobileMenuClose) mobileMenuClose.addEventListener('click', function () { closeDialog(mobileMenuModal); });
    if (mobileMenuModal) {
      mobileMenuModal.addEventListener('click', function (e) {
        if (e.target === mobileMenuModal || e.target.closest('a[href^="#"]')) closeDialog(mobileMenuModal);
      });
    }
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeProjectPreview(true);
      });
      modal.addEventListener('cancel', function (e) {
        e.preventDefault();
        closeProjectPreview(true);
      });
    }

    if (modalCopy) {
      modalCopy.addEventListener('click', function () {
        var pid = state.openProjectId;
        if (!pid) return;
        var shareUrl = IS_FILE
          ? (CANONICAL_BASE + '?project=' + encodeURIComponent(pid))
          : (window.location.origin + window.location.pathname + '?project=' + encodeURIComponent(pid));
        copyText(shareUrl).then(function (ok) {
          showToast(ok ? 'تم نسخ رابط المشروع' : 'تعذّر النسخ تلقائيًا');
          if (ok) {
            var lbl = modalCopy.querySelector('span');
            if (lbl) {
              var orig = lbl.textContent;
              lbl.textContent = 'تم النسخ';
              setTimeout(function () { lbl.textContent = orig; }, 1600);
            }
          }
        });
      });
    }

    function onScroll() {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', moveCatUnderline);
    if (catNav) catNav.addEventListener('scroll', moveCatUnderline, { passive: true });

    document.addEventListener('keydown', function (e) {
      var tag = document.activeElement && document.activeElement.tagName ? document.activeElement.tagName.toLowerCase() : '';
      var editable = tag === 'input' || tag === 'textarea' || tag === 'select' || (document.activeElement && document.activeElement.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchInput) {
          searchInput.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
          setTimeout(function () { searchInput.focus({ preventScroll: true }); searchInput.select(); }, 40);
        }
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !editable && !document.querySelector('dialog[open]')) {
        e.preventDefault();
        if (searchInput) {
          searchInput.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
          setTimeout(function () { searchInput.focus({ preventScroll: true }); }, 40);
        }
        return;
      }
      if (e.key === 'Escape') {
        if (modal && modal.open) { closeProjectPreview(true); return; }
        if (mobileMenuModal && mobileMenuModal.open) { closeDialog(mobileMenuModal); return; }
        if (document.activeElement === searchInput && state.query.trim()) {
          state.query = '';
          syncControlsUI();
          renderGallery(true);
          syncUrl('replace');
        }
      }
    });

    if (!IS_FILE) {
      window.addEventListener('popstate', function () {
        readUrlState();
        syncCategoryUI();
        syncControlsUI();
        renderGallery(false);
        if (state.openProjectId && projMap[state.openProjectId]) openProjectPreview(state.openProjectId, null, false);
        else closeDialog(modal);
      });
    }

    readUrlState();
    syncCategoryUI();
    syncControlsUI();
    onScroll();

    if (state.category !== 'all' || state.query.trim() || state.sort !== 'curated' || state.view !== 'grid') {
      renderGallery(false);
    }
    if (state.openProjectId) {
      openProjectPreview(state.openProjectId, null, false);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(moveCatUnderline);
    } else {
      setTimeout(moveCatUnderline, 120);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
