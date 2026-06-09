// script.js
document.addEventListener('DOMContentLoaded', () => {
  // بيانات المشاريع كاملة
  const projects = [
    { name: "Metadata Exposure Visualizer", desc: "كاشف تسريب البيانات الوصفية", category: "الأمن السيبراني والتوعية الأمنية", url: "https://mohamed249k.github.io/Metadata-Exposure-Visualizer/", icon: "🛡️" },
    { name: "Full Attack Chain Simulator", desc: "محاكاة سلسلة هجوم كاملة", category: "الأمن السيبراني والتوعية الأمنية", url: "https://mohamed249k.github.io/Full-Attack-Chain-Simulator/", icon: "⚔️" },
    { name: "Fake AI Chat Phishing", desc: "محاكاة تصيد عبر دردشة وهمية", category: "الأمن السيبراني والتوعية الأمنية", url: "https://mohamed249k.github.io/Fake-AI-Chat-Phishing/", icon: "💬" },
    { name: "Exposed", desc: "أداة كشف التعرض الرقمي", category: "الأمن السيبراني والتوعية الأمنية", url: "https://mohamed249k.github.io/Exposed/", icon: "🔓" },
    { name: "Man-in-the-Middle Attack", desc: "شرح هجوم رجل في المنتصف", category: "الأمن السيبراني والتوعية الأمنية", url: "https://mohamed249k.github.io/Man-in-the-Middle-attack-works/", icon: "🎭" },
    { name: "Digital Footprint Leak Simulator", desc: "محاكي تسرب البصمة الرقمية", category: "الأمن السيبراني والتوعية الأمنية", url: "https://mohamed249k.github.io/Digital-Footprint-Leak-Simulator/", icon: "👣" },
    { name: "SecureScan", desc: "أداة فحص أمني سريعة", category: "الأمن السيبراني والتوعية الأمنية", url: "https://mohamed249k.github.io/SecureScan/", icon: "🔍" },
    { name: "ChatGen", desc: "مولد محادثات ذكي", category: "الذكاء الاصطناعي والأدوات الذكية", url: "https://mohamed249k.github.io/ChatGen/", icon: "🤖" },
    { name: "CodeMentor AI", desc: "مرشد برمجي بالذكاء الاصطناعي", category: "الذكاء الاصطناعي والأدوات الذكية", url: "https://mohamed249k.github.io/CodeMentor-AI/", icon: "🧠" },
    { name: "AI Resume Analyzer", desc: "محلل سيرة ذاتية ذكي", category: "الذكاء الاصطناعي والأدوات الذكية", url: "https://mohamed249k.github.io/AI-Resume-Analyzer/", icon: "📄" },
    { name: "YouTube Analyzer", desc: "محلل فيديوهات يوتيوب", category: "الذكاء الاصطناعي والأدوات الذكية", url: "https://mohamed249k.github.io/YouTube-Analyzer/", icon: "🎬" },
    { name: "Hospital AI System", desc: "نظام مستشفى ذكي", category: "الأنظمة والمحاكاة المتقدمة", url: "https://mohamed249k.github.io/Hospital-AI-System/", icon: "🏥" },
    { name: "Tactical Military HUD", desc: "واجهة تكتيكية عسكرية", category: "الأنظمة والمحاكاة المتقدمة", url: "https://mohamed249k.github.io/Tactical-Military-HUD/", icon: "🎯" },
    { name: "Digital Soul Profile", desc: "ملف الروح الرقمية", category: "الأنظمة والمحاكاة المتقدمة", url: "https://mohamed249k.github.io/Digital-Soul-Profile/", icon: "✨" },
    { name: "Esteqama", desc: "تطبيق استقامة", category: "المشاريع الإسلامية والتعليمية", url: "https://mohamed249k.github.io/Esteqama/", icon: "☪️" },
    { name: "Sadka Garya", desc: "صدقة جارية رقمية", category: "المشاريع الإسلامية والتعليمية", url: "https://mohamed249k.github.io/sadka-garya/", icon: "🌙" },
    { name: "Path of Light", desc: "طريق النور", category: "المشاريع الإسلامية والتعليمية", url: "https://mohamed249k.github.io/Path-of-Light/", icon: "🕋" },
    { name: "Dua Finder", desc: "باحث الأدعية", category: "المشاريع الإسلامية والتعليمية", url: "https://mohamed249k.github.io/Dua-Finder/", icon: "📿" },
    { name: "Islami Quiz", desc: "مسابقة إسلامية", category: "المشاريع الإسلامية والتعليمية", url: "https://mohamed249k.github.io/Islami-Quiz-Application/", icon: "🏆" },
    { name: "Bookmarks Efficiently", desc: "إدارة الإشارات المرجعية", category: "الأدوات والإنتاجية", url: "https://mohamed249k.github.io/bookmarks-efficiently/", icon: "📑" },
    { name: "Password Generator", desc: "مولد كلمات مرور", category: "الأدوات والإنتاجية", url: "https://mohamed249k.github.io/Password-Generator/", icon: "🔑" },
    { name: "Smart File Manager", desc: "مدير ملفات ذكي", category: "الأدوات والإنتاجية", url: "https://mohamed249k.github.io/Smart-File-Manager-Web-Desktop-Style-/", icon: "📁" },
    { name: "Ceremonial Touch", desc: "موقع خدمات احتفالية", category: "مواقع الأعمال والخدمات", url: "https://elmohammady.github.io/CEREMONIAL-TOUCH1/", icon: "💍" },
    { name: "Shaban Fish", desc: "موقع أسماك شعبان", category: "مواقع الأعمال والخدمات", url: "https://elmohammady.github.io/Shaban-Fish/", icon: "🐟" },
    { name: "Ma3arf", desc: "منصة معارف", category: "منصات ومشاريع متنوعة", url: "https://mohamed249k.github.io/Ma3arf/", icon: "🌐" }
  ];

  const featuredSlugs = [
    "Hospital-AI-System",
    "Tactical-Military-HUD",
    "Digital-Soul-Profile",
    "YouTube-Analyzer"
  ];

  const projectsGrid = document.getElementById('projectsGrid');
  const featuredGrid = document.getElementById('featuredGrid');
  const categoriesGrid = document.getElementById('categoriesGrid');
  const searchInput = document.getElementById('projectSearch');
  const filterTags = document.querySelectorAll('.filter-tag');
  const emptyState = document.getElementById('emptyState');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.querySelector('.nav-links');

  let activeCategory = 'all';

  // عرض المشاريع
  function renderProjects(filter = 'all', searchTerm = '') {
    if (!projectsGrid) return;
    const filtered = projects.filter(p => {
      const matchCat = filter === 'all' || p.category === filter;
      const matchSearch = p.name.includes(searchTerm) || p.desc.includes(searchTerm) || p.category.includes(searchTerm);
      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      projectsGrid.innerHTML = '';
      emptyState.style.display = 'block';
    } else {
      emptyState.style.display = 'none';
      projectsGrid.innerHTML = filtered.map(p => `
        <div class="project-card">
          <div class="card-img">${p.icon || '📦'}</div>
          <span class="card-category">${p.category}</span>
          <h3 class="card-title">${p.name}</h3>
          <p class="card-desc">${p.desc}</p>
          <a href="${p.url}" target="_blank" rel="noopener" class="card-btn">تجربة المشروع ↗</a>
        </div>
      `).join('');
    }
  }

  function renderFeatured() {
    if (!featuredGrid) return;
    const featuredProjects = projects.filter(p => featuredSlugs.some(slug => p.url.includes(slug)));
    featuredGrid.innerHTML = featuredProjects.map(p => `
      <div class="project-card">
        <div class="card-img">${p.icon || '⭐'}</div>
        <span class="card-category">${p.category}</span>
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.desc}</p>
        <a href="${p.url}" target="_blank" rel="noopener" class="card-btn">تجربة المشروع ↗</a>
      </div>
    `).join('');
  }

  function renderCategories() {
    if (!categoriesGrid) return;
    const cats = [...new Set(projects.map(p => p.category))];
    categoriesGrid.innerHTML = cats.map(cat => `
      <div class="category-card">
        <div class="category-icon">📂</div>
        <div class="category-name">${cat}</div>
      </div>
    `).join('');
  }

  // أحداث التصفية
  filterTags.forEach(tag => {
    tag.addEventListener('click', () => {
      filterTags.forEach(t => t.classList.remove('active'));
      tag.classList.add('active');
      activeCategory = tag.dataset.category;
      renderProjects(activeCategory, searchInput?.value || '');
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      renderProjects(activeCategory, e.target.value);
    });
  }

  // قائمة الجوال
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });
  }

  // إغلاق القائمة عند النقر على رابط
  document.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('show');
      document.querySelectorAll('.nav-item').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // عدادات إحصائية بسيطة
  const animateCounters = () => {
    document.querySelectorAll('.stat-number').forEach(el => {
      const target = +el.dataset.count;
      if (!target || el.classList.contains('counted')) return;
      el.classList.add('counted');
      let current = 0;
      const increment = target / 40;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          el.textContent = target;
          clearInterval(timer);
        } else {
          el.textContent = Math.floor(current);
        }
      }, 25);
    });
  };

  // بدء التشغيل
  renderProjects();
  renderFeatured();
  renderCategories();
  animateCounters();

  // تحديث الروابط النشطة عند التمرير البسيط (اختياري)
  window.addEventListener('scroll', () => {
    const sections = ['home', 'projects', 'categories', 'featured'];
    let current = 'home';
    sections.forEach(id => {
      const sec = document.getElementById(id);
      if (sec && window.scrollY >= sec.offsetTop - 200) {
        current = id;
      }
    });
    document.querySelectorAll('.nav-item').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) link.classList.add('active');
    });
  });
});