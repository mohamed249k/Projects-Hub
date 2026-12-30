#!/usr/bin/env node
/**
 * Projects Hub 2027 — V3 Canonical Validator & Static HTML Prerenderer
 * Zero external dependencies. Reproduces V3 cleanly with zero V3/ references.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataPath = path.join(rootDir, 'data', 'projects.json');
const outHtmlPath = path.join(rootDir, 'index.html');
const checkOnly = process.argv.includes('--check');

function assert(cond, msg) {
  if (!cond) {
    console.error(`BUILD ERROR: ${msg}`);
    process.exit(1);
  }
}

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatProjectsCount(n) {
  if (n === 1) return 'مشروع واحد';
  if (n === 2) return 'مشروعان';
  const m = n % 100;
  if (m >= 3 && m <= 10) return `${n} مشاريع`;
  if (m >= 11 && m <= 99) return `${n} مشروعًا`;
  return `${n} مشروع`;
}

function formatDomainsCount(n) {
  if (n === 1) return 'مجال واحد';
  if (n === 2) return 'مجالين';
  const m = n % 100;
  if (m >= 3 && m <= 10) return `${n} مجالات`;
  if (m >= 11 && m <= 99) return `${n} مجالًا`;
  return `${n} مجال`;
}

const ICONS = {
  'arrow-up-left': '<path d="M17 17 7 7"/><path d="M16 7H7v9"/>',
  'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'search': '<circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.1-4.1"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'grid': '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  'list': '<line x1="8" y1="6.5" x2="20" y2="6.5"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="8" y1="17.5" x2="20" y2="17.5"/><circle cx="4.5" cy="6.5" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="4.5" cy="17.5" r="1" fill="currentColor" stroke="none"/>',
  'copy': '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  'menu': '<line x1="4" y1="7.5" x2="20" y2="7.5"/><line x1="4" y1="16.5" x2="20" y2="16.5"/>',
  'rotate-ccw': '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
};

function iconSvg(name, cls = 'icon') {
  return `<svg class="${cls}" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

const mkMark = '<svg class="brand-mark" viewBox="0 0 58 40" width="44" height="30" aria-hidden="true" fill="none"><path d="M3.5 34V6l12 17L28 6v28m25-28L39 20l14 14" stroke="currentColor" stroke-width="5.2" stroke-linejoin="round" stroke-linecap="round"/></svg>';

const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const { site, categories, featuredIds = [], wideIds = [] } = data;
const rawProjects = (data.projects || []).slice().sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

assert(site && site.ownerName && site.canonicalUrl, 'Missing site metadata');
const catIds = new Set();
const catMap = new Map();
const counts = { all: rawProjects.length };
for (const c of categories) {
  assert(!catIds.has(c.id), `Duplicate category id: ${c.id}`);
  catIds.add(c.id);
  catMap.set(c.id, c);
  counts[c.id] = 0;
}

const projIds = new Set();
const projUrls = new Set();
for (const p of rawProjects) {
  assert(p.id && p.title && p.summary && p.url && p.categoryId, `Incomplete project: ${p.id}`);
  assert(!projIds.has(p.id), `Duplicate project id: ${p.id}`);
  assert(!projUrls.has(p.url), `Duplicate URL: ${p.url}`);
  assert(catIds.has(p.categoryId), `Unknown categoryId "${p.categoryId}" on ${p.id}`);
  for (const field of ['coverCard', 'coverLarge', 'realCover']) {
    if (p[field]) {
      assert(!p[field].startsWith('V3/'), `Published build must not reference V3/: ${p[field]}`);
      assert(fs.existsSync(path.join(rootDir, p[field])), `Missing asset ${p[field]}`);
    }
  }
  projIds.add(p.id);
  projUrls.add(p.url);
  counts[p.categoryId] += 1;
}

const sumCats = categories.reduce((s, c) => s + counts[c.id], 0);
assert(sumCats === rawProjects.length, `Category sum mismatch: ${sumCats} vs ${rawProjects.length}`);
assert(featuredIds.length === 3, 'V3 mk-feature requires exactly 3 featuredIds');

const openWide = wideIds.slice(0, 2);
const closeWide = wideIds.slice(2, 4);
const openItems = rawProjects.filter((p) => openWide.includes(p.id)).sort((a, b) => openWide.indexOf(a.id) - openWide.indexOf(b.id));
const closeItems = rawProjects.filter((p) => closeWide.includes(p.id)).sort((a, b) => closeWide.indexOf(a.id) - closeWide.indexOf(b.id));
const midItems = rawProjects.filter((p) => !openWide.includes(p.id) && !closeWide.includes(p.id));
const projects = [...openItems, ...midItems, ...closeItems];

const firstFeatured = rawProjects.find((p) => p.id === featuredIds[0]);
assert(firstFeatured, `Featured ID not found: ${featuredIds[0]}`);
assert(fs.existsSync(path.join(rootDir, 'assets/js/bundle.js')), 'Missing assets/js/bundle.js');
assert(fs.existsSync(path.join(rootDir, 'assets/css/v3.css')), 'Missing assets/css/v3.css');

const countSummary = `${formatProjectsCount(projects.length)} في ${formatDomainsCount(categories.length)}`;

if (checkOnly) {
  console.log(JSON.stringify({ total: projects.length, categories: Object.fromEntries(categories.map((c) => [c.id, counts[c.id]])), countSummary, featuredIds, ok: true }, null, 2));
  process.exit(0);
}

const catTabsHtml = [{ id: 'all', shortLabel: 'الكل' }, ...categories].map((c) => {
  const active = c.id === 'all';
  return `<button type="button" class="cat-tab" data-category="${esc(c.id)}" aria-pressed="${active ? 'true' : 'false'}"><span>${esc(c.shortLabel)}</span><span class="cat-tab-num">${counts[c.id]}</span></button>`;
}).join('\n            ');

const cardsHtml = projects.map((p) => {
  const cat = catMap.get(p.categoryId);
  const isWide = wideIds.includes(p.id);
  const isConcept = p.coverType === 'concept' || p.coverType === 'illustration';
  const conceptHtml = isConcept
    ? '<span class="work-concept-dot" aria-hidden="true"></span><span class="work-concept-label">غلاف فني</span>'
    : '';
  return `
        <article class="work-item${isWide ? ' is-wide' : ''}" data-id="${esc(p.id)}" data-category="${esc(p.categoryId)}">
          <a class="work-media" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="فتح مشروع ${esc(p.title)} في تبويب جديد">
            <img src="${esc(p.coverCard)}" srcset="${esc(p.coverCard)} 640w, ${esc(p.coverLarge || p.coverCard)} 1280w" sizes="(max-width:640px) 94vw, (max-width:1080px) 46vw, ${isWide ? '45vw' : '30vw'}" alt="${esc(p.coverAlt)}" width="640" height="400" loading="lazy" decoding="async" />
          </a>
          <div class="work-copy">
            <div class="work-head">
              <h3 class="work-title"><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">${esc(p.title)}</bdi></a></h3>
              <span class="work-meta-end"><span class="work-cat">${esc(cat.shortLabel)}</span>${conceptHtml}</span>
            </div>
            <p class="work-summary">${esc(p.summary)}</p>
            <div class="work-actions">
              <a class="work-open-link" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="فتح مشروع ${esc(p.title)} في تبويب جديد">
                <span>فتح المشروع</span>
                ${iconSvg('arrow-up-left', 'icon arrow-nudge')}
              </a>
              <button type="button" class="work-details-btn" data-details-id="${esc(p.id)}" aria-label="تفاصيل مشروع ${esc(p.title)}">التفاصيل</button>
            </div>
          </div>
        </article>`;
}).join('');

const embeddedJson = JSON.stringify(data).replace(/</g, '\\u003c');
const ogUrl = `${site.canonicalUrl}assets/og-preview.png`;

const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl" style="background:#0C0D10;color-scheme:dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="color-scheme" content="dark" />
  <meta name="theme-color" content="#0C0D10" />
  <title>${esc(site.title)}</title>
  <meta name="description" content="${esc(site.description)}" />
  <meta name="author" content="${esc(site.ownerName)}" />
  <link rel="canonical" href="${esc(site.canonicalUrl)}" />
  <link rel="icon" type="image/svg+xml" href="./favicon.svg" />
  <link rel="shortcut icon" href="./favicon.svg" />

  <meta property="og:type" content="website" />
  <meta property="og:locale" content="ar_EG" />
  <meta property="og:title" content="${esc(site.title)}" />
  <meta property="og:description" content="${esc(site.description)}" />
  <meta property="og:url" content="${esc(site.canonicalUrl)}" />
  <meta property="og:image" content="${esc(ogUrl)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(site.title)}" />
  <meta name="twitter:description" content="${esc(site.description)}" />
  <meta name="twitter:image" content="${esc(ogUrl)}" />

  <!-- Local WOFF2 Fonts & V3 Dark Stylesheet (zero CDN & zero file:/// CORS errors) -->
  <link rel="stylesheet" href="./assets/css/fonts.css" />
  <link rel="stylesheet" href="./assets/css/v3.css" />
</head>
<body>
  <a href="#gallery" class="skip-link">تخطَّ إلى المشاريع</a>

  <header class="site-header" id="siteHeader">
    <div class="container header-inner">
      <a href="#top" class="brand" aria-label="${esc(site.ownerName)} — الرئيسية">
        ${mkMark}
        <span>${esc(site.ownerName)}</span>
      </a>

      <nav class="header-nav" aria-label="التنقل الرئيسي">
        <a href="#gallery" class="nav-link" aria-current="location">
          <span>المشاريع</span>
          <span class="nav-active-dot" aria-hidden="true"></span>
        </a>
        <a href="#categories" class="nav-link">التصنيفات</a>
        <span class="nav-sep" aria-hidden="true"></span>
        <a href="${esc(site.portfolioUrl)}" target="_blank" rel="noopener noreferrer" class="nav-link">
          <span>الموقع الشخصي</span>
          ${iconSvg('arrow-up-left', 'icon arrow-nudge')}
        </a>
      </nav>

      <button type="button" class="mobile-menu-btn" id="mobileMenuBtn" aria-label="فتح القائمة" aria-haspopup="dialog" aria-controls="mobileMenuModal">
        ${iconSvg('menu')}
      </button>
    </div>
  </header>

  <main id="top">
    <!-- Hero Composition: Right 40% Arabic copy / Left 57% <mk-feature> 3D artwork -->
    <section class="hero" aria-labelledby="heroHeading">
      <div class="container">
        <div class="hero-grid">
          <div class="hero-copy">
            <p class="hero-eyebrow">مكتبة المشاريع</p>
            <h1 id="heroHeading" class="hero-title">
              <span>أفكار تحوّلت</span>
              <span class="line-accent">إلى مشاريع.</span>
            </h1>
            <div class="hero-cta-row">
              <a href="#gallery" class="hero-cta">
                <span>تصفّح المشاريع</span>
                ${iconSvg('chevron-down')}
              </a>
              <span class="hero-count tabular">${esc(countSummary)}</span>
            </div>
          </div>

          <div class="hero-viewer" id="viewer">
            <a class="viewer-fallback" href="${esc(firstFeatured.url)}" target="_blank" rel="noopener noreferrer" aria-label="فتح مشروع ${esc(firstFeatured.title)}">
              <span class="viewer-fallback-stage">
                <img src="${esc(firstFeatured.coverLarge || firstFeatured.coverCard)}" alt="${esc(firstFeatured.coverAlt)}" width="1280" height="800" loading="eager" fetchpriority="high" decoding="sync" />
              </span>
              <span class="viewer-fallback-cap"><bdi dir="ltr">${esc(firstFeatured.title)}</bdi> ↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Preserved Slim Category Strip + Dark Gallery -->
    <section class="gallery-section" id="gallery" aria-label="معرض المشاريع">
      <div class="container">
        <div class="discovery-bar" id="categories">
          <nav class="cat-nav" id="catNav" aria-label="تصفية حسب المجال">
            ${catTabsHtml}
            <span class="cat-underline" id="catUnderline" aria-hidden="true"></span>
          </nav>

          <div class="discovery-tools">
            <div class="search-box" id="searchBox">
              <label for="projectSearch" class="sr-only">ابحث عن مشروع</label>
              <span class="search-icon" aria-hidden="true">${iconSvg('search')}</span>
              <input
                type="search"
                id="projectSearch"
                class="search-input"
                placeholder="ابحث عن مشروع..."
                autocomplete="off"
                spellcheck="false"
                enterkeyhint="search"
              />
              <button type="button" class="search-clear" id="searchClear" aria-label="مسح البحث">
                ${iconSvg('x')}
              </button>
            </div>

            <div class="tool-select-wrap">
              <label for="sortSelect" class="sr-only">ترتيب المشاريع</label>
              <select id="sortSelect" class="tool-select" aria-label="ترتيب المشاريع">
                <option value="curated">المختار</option>
                <option value="alpha-en">A–Z</option>
                <option value="alpha-ar">أ–ي</option>
              </select>
              <span class="tool-chevron" aria-hidden="true">${iconSvg('chevron-down')}</span>
            </div>

            <div class="view-switch" role="group" aria-label="طريقة العرض">
              <button type="button" class="view-btn" data-view="grid" aria-pressed="true" aria-label="عرض شبكي">
                ${iconSvg('grid')}
              </button>
              <button type="button" class="view-btn" data-view="list" aria-pressed="false" aria-label="عرض قائمة">
                ${iconSvg('list')}
              </button>
            </div>
          </div>
        </div>

        <div class="gallery-meta-row">
          <p class="gallery-status" id="galleryStatus" role="status" aria-live="polite">عرض جميع المشاريع (${projects.length})</p>
          <button type="button" class="reset-link" id="resetBtn" hidden>
            ${iconSvg('rotate-ccw')}
            <span>عرض الكل</span>
          </button>
        </div>

        <div class="works-grid is-grid" id="worksGrid">${cardsHtml}
        </div>

        <div class="empty-state" id="emptyState" hidden>
          <p class="empty-title">لم نعثر على مشروع مطابق</p>
          <p class="empty-desc">جرّب كلمة بحث أخرى أو ارجع إلى عرض جميع المشاريع.</p>
          <button type="button" class="empty-reset" id="emptyReset">عرض جميع المشاريع</button>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-brand">
        ${mkMark}
        <p>© <bdi dir="ltr" class="tabular">2027</bdi> ${esc(site.ownerName)}. جميع الحقوق محفوظة.</p>
      </div>
      <div class="footer-links">
        <a href="${esc(site.portfolioUrl)}" target="_blank" rel="noopener noreferrer">الموقع الشخصي ${iconSvg('arrow-up-left')}</a>
        <a href="${esc(site.githubUrl)}" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">GitHub</bdi> ${iconSvg('arrow-up-left')}</a>
        <a href="#top">للأعلى ${iconSvg('arrow-up')}</a>
      </div>
    </div>
  </footer>

  <!-- Project Details Dialog (supports Concept / Real UI switcher!) -->
  <dialog id="previewModal" class="preview-modal" aria-labelledby="modalTitle">
    <div class="modal-bar">
      <div class="modal-badges">
        <span class="modal-cat" id="modalCat"></span>
        <span class="modal-cover-kind" id="modalKind"></span>
      </div>
      <button type="button" class="modal-close" id="modalClose" aria-label="إغلاق المعاينة">
        ${iconSvg('x')}
      </button>
    </div>
    <div class="modal-content">
      <div class="modal-figure">
        <img id="modalImg" src="" alt="" width="1280" height="800" decoding="async" />
      </div>
      <div class="modal-view-switch" id="modalViewSwitch" role="group" aria-label="تبديل نوع المعاينة" hidden>
        <button type="button" class="modal-view-btn" data-modal-view="concept" aria-pressed="true">الغلاف الفني</button>
        <button type="button" class="modal-view-btn" data-modal-view="real" aria-pressed="false">لقطة الواجهة الحقيقية</button>
      </div>
      <h2 class="modal-title" id="modalTitle"></h2>
      <p class="modal-subtitle" id="modalSubtitle"></p>
      <p class="modal-desc" id="modalDesc"></p>
      <div class="modal-tags" id="modalTags" hidden></div>
      <div class="modal-actions">
        <a id="modalLaunch" href="#" target="_blank" rel="noopener noreferrer" class="modal-btn-primary">
          <span>فتح المشروع</span>
          ${iconSvg('arrow-up-left')}
        </a>
        <button type="button" id="modalCopy" class="modal-btn-secondary">
          ${iconSvg('copy')}
          <span>نسخ الرابط</span>
        </button>
      </div>
    </div>
  </dialog>

  <!-- Mobile Menu Dialog -->
  <dialog id="mobileMenuModal" class="preview-modal" aria-labelledby="mobileMenuTitle">
    <div class="modal-bar">
      <h2 id="mobileMenuTitle" style="font-size: 1rem; font-weight: 700;">التنقل</h2>
      <button type="button" class="modal-close" id="mobileMenuClose" aria-label="إغلاق القائمة">
        ${iconSvg('x')}
      </button>
    </div>
    <div class="modal-content">
      <div class="mobile-menu-list">
        <a href="#gallery" class="mobile-menu-link"><span>المشاريع</span>${iconSvg('chevron-left')}</a>
        <a href="#categories" class="mobile-menu-link"><span>التصنيفات</span>${iconSvg('chevron-left')}</a>
        <a href="${esc(site.portfolioUrl)}" target="_blank" rel="noopener noreferrer" class="mobile-menu-link">
          <span>الموقع الشخصي</span>
          ${iconSvg('arrow-up-left')}
        </a>
      </div>
    </div>
  </dialog>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <script id="projects-data" type="application/json">${embeddedJson}</script>
  <script src="./assets/js/bundle.js" defer></script>
</body>
</html>
`;

fs.writeFileSync(outHtmlPath, html, 'utf8');
console.log(`Built V3 index.html cleanly: ${projects.length} projects, ${categories.length} categories, 3 featured (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
