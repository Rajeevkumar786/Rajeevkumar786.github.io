(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic footer year
  const yearEl = document.getElementById('yearNow');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // ==================== THEME TOGGLE ====================
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('rk-theme', theme);
    } catch (e) {}
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'light' ? '#f4f7fb' : '#080c14');
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyTheme(next);
      showToast(next === 'light' ? 'Switched to Light theme' : 'Switched to Dark theme');
    });
  }

  // ==================== SCROLL PROGRESS & HEADER ====================
  const scrollProgress = document.getElementById('scrollProgress');
  const siteHeader = document.getElementById('siteHeader');

  function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollTop > 16);
    }
  }
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  // ==================== MOBILE DRAWER ====================
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');

  function setDrawer(open) {
    if (!mobileDrawer || !drawerBackdrop || !mobileMenuBtn) return;
    mobileDrawer.hidden = !open;
    drawerBackdrop.hidden = !open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', () => setDrawer(true));
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', () => setDrawer(false));
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => setDrawer(false));
  document.querySelectorAll('.drawer-link').forEach((link) => {
    link.addEventListener('click', () => setDrawer(false));
  });

  // ==================== SCROLL REVEAL ====================
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ==================== ACTIVE NAV SPY ====================
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === id);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  // ==================== METRIC COUNTERS ====================
  const counterEls = document.querySelectorAll('[data-count]');
  function animateCounter(el) {
    const target = parseFloat(el.getAttribute('data-count'));
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const isPlain = el.getAttribute('data-plain') === 'true';
    if (isPlain || prefersReducedMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    const duration = 1100;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = value.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && counterEls.length) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }

  // ==================== SUBTLE SPOTLIGHT + PORTRAIT TILT ====================
  if (!prefersReducedMotion) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });

    const portraitStage = document.getElementById('portraitStage');
    const portraitFrame = portraitStage ? portraitStage.querySelector('.portrait-frame') : null;
    if (portraitStage && portraitFrame && window.matchMedia('(pointer: fine)').matches) {
      portraitStage.addEventListener('pointermove', (e) => {
        const rect = portraitStage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        portraitFrame.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 7}deg)`;
      });
      portraitStage.addEventListener('pointerleave', () => {
        portraitFrame.style.transform = 'rotateY(0deg) rotateX(0deg)';
      });
    }
  }

  // ==================== PROJECT FILTERS ====================
  const filterButtons = document.querySelectorAll('.filter-pill');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      projectCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  // ==================== STUDY ASSISTANT MINI PREVIEW ====================
  const studyTabs = document.querySelectorAll('.study-tab');
  const studyPanels = document.querySelectorAll('.study-panel');

  studyTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-study-tab');
      studyTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      studyPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.getAttribute('data-study-panel') === target);
      });
    });
  });

  const demoFlashcard = document.getElementById('demoFlashcard');
  if (demoFlashcard) {
    demoFlashcard.addEventListener('click', () => {
      demoFlashcard.classList.toggle('is-flipped');
    });
  }

  const quizOpts = document.querySelectorAll('.quiz-opt');
  const demoQuizFeedback = document.getElementById('demoQuizFeedback');
  quizOpts.forEach((opt) => {
    opt.addEventListener('click', () => {
      const isCorrect = opt.getAttribute('data-correct') === 'true';
      quizOpts.forEach((o) => o.classList.remove('is-correct', 'is-wrong'));
      opt.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
      if (demoQuizFeedback) {
        demoQuizFeedback.textContent = isCorrect
          ? 'Correct! Study packs persist locally via window.localStorage.'
          : 'Not quite — this is a zero-backend app. Try again!';
        demoQuizFeedback.style.color = isCorrect ? '#34d399' : '#f87171';
      }
    });
  });

  // ==================== API EXPLORER MINI PREVIEW ====================
  const apiSamples = {
    analyze: {
      status: '200 OK',
      body: `{
  "id": "analysis_042",
  "matchScore": 84,
  "cosineSimilarity": 0.78,
  "matchedSkills": ["javascript", "node.js", "python", "rest api"],
  "missingSkills": ["docker"],
  "aiFeedback": "optional Gemini coaching enabled",
  "persisted": true
}`
    },
    health: {
      status: '200 OK',
      body: `{
  "status": "ok",
  "service": "ai-resume-analyzer-api",
  "pythonAnalyzer": "ready",
  "geminiConfigured": false,
  "storage": "local JSON store"
}`
    },
    history: {
      status: '200 OK',
      body: `{
  "count": 2,
  "items": [
    { "id": "analysis_042", "matchScore": 84, "role": "Full-Stack Intern" },
    { "id": "analysis_041", "matchScore": 76, "role": "Python Trainee" }
  ]
}`
    },
    delete: {
      status: '200 OK',
      body: `{
  "deleted": true,
  "id": "analysis_042",
  "message": "Analysis removed from local JSON store."
}`
    }
  };

  const apiBtns = document.querySelectorAll('.api-btn');
  const apiOutput = document.getElementById('apiOutput');
  const apiStatusBadge = document.getElementById('apiStatusBadge');

  apiBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-endpoint');
      const sample = apiSamples[key];
      if (!sample) return;
      apiBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      if (apiStatusBadge) apiStatusBadge.textContent = sample.status;
      if (apiOutput) {
        const codeEl = apiOutput.querySelector('code');
        if (codeEl) codeEl.textContent = sample.body;
      }
    });
  });

  // ==================== CASE STUDY MODALS ====================
  const caseStudies = {
    'study-assistant': `
      <span class="tag tag-accent">Frontend + AI &middot; 2026</span>
      <h3 class="case-title" id="modalTitle">AI Study Assistant &amp; Quiz Generator</h3>
      <p class="case-lead">Zero-build browser application built with HTML5, CSS3, and Vanilla JavaScript that converts raw notes into summaries, interactive MCQ quizzes, and 3D flip flashcards.</p>

      <h4 class="case-section-label">Data &amp; AI Pipeline</h4>
      <div class="case-flow">
        <span class="flow-node">Raw Study Notes</span>
        <span class="flow-arrow">&rarr;</span>
        <span class="flow-node">Gemini API / TF-IDF Fallback</span>
        <span class="flow-arrow">&rarr;</span>
        <span class="flow-node">Summary + MCQs + 3D Cards</span>
        <span class="flow-arrow">&rarr;</span>
        <span class="flow-node">localStorage / Export</span>
      </div>

      <h4 class="case-section-label">Key Engineering Highlights</h4>
      <ul class="case-list">
        <li><strong>Dual AI Engine:</strong> Optional Gemini API integration paired with an offline TF-IDF extractive fallback so users get instant output without an API key.</li>
        <li><strong>Interactive Quiz Generator:</strong> Auto-creates 3, 5, or 7 multiple-choice questions with instant grading, answer review, live scoring, and quiz reset.</li>
        <li><strong>3D Flip Flashcards:</strong> Smooth CSS 3D cards featuring Shuffle, Flip All, and Mark Learned progress tracking.</li>
        <li><strong>Productivity &amp; Persistence:</strong> Clipboard copy, Markdown (<code>.md</code>) and JSON (<code>.json</code>) export, <code>Ctrl + Enter</code> shortcut, dark/light theming, and saved study-pack history.</li>
      </ul>

      <h4 class="case-section-label">Repository Modules</h4>
      <table class="case-table">
        <thead><tr><th>File</th><th>Responsibility</th></tr></thead>
        <tbody>
          <tr><td><code>index.html</code></td><td>Semantic, accessible markup for notes, quizzes, and modals</td></tr>
          <tr><td><code>styles.css</code></td><td>Responsive Grid/Flexbox, theme tokens, 3D card flip transitions</td></tr>
          <tr><td><code>app.js</code></td><td>TF-IDF scoring, Gemini Fetch integration, LocalStorage history</td></tr>
        </tbody>
      </table>
    `,
    'resume-analyzer': `
      <span class="tag tag-accent">Backend + AI &middot; 2026</span>
      <h3 class="case-title" id="modalTitle">AI Resume Analyzer &amp; REST API</h3>
      <p class="case-lead">Clean, zero-dependency Node.js REST API integrated with a Python NLP analyzer and optional Gemini AI coaching, complete with a built-in interactive API playground.</p>

      <h4 class="case-section-label">System Architecture</h4>
      <div class="case-flow">
        <span class="flow-node">HTTP Client / Playground</span>
        <span class="flow-arrow">&rarr;</span>
        <span class="flow-node">Node.js Router + Rate Limiter</span>
        <span class="flow-arrow">&rarr;</span>
        <span class="flow-node">Python NLP (analyzer.py)</span>
        <span class="flow-arrow">&rarr;</span>
        <span class="flow-node">JSON Store + Gemini (opt)</span>
      </div>

      <h4 class="case-section-label">REST API Endpoints</h4>
      <table class="case-table">
        <thead><tr><th>Method</th><th>Route</th><th>Purpose</th></tr></thead>
        <tbody>
          <tr><td><code>GET</code></td><td><code>/api/health</code></td><td>Service health &amp; optional AI readiness check</td></tr>
          <tr><td><code>POST</code></td><td><code>/api/analyze</code></td><td>Score resume vs. job description and persist analysis</td></tr>
          <tr><td><code>GET</code></td><td><code>/api/history</code></td><td>List all saved analysis results</td></tr>
          <tr><td><code>GET</code></td><td><code>/api/history/:id</code></td><td>Fetch a single saved analysis record</td></tr>
          <tr><td><code>DELETE</code></td><td><code>/api/history/:id</code></td><td>Delete a saved analysis from local JSON storage</td></tr>
        </tbody>
      </table>

      <h4 class="case-section-label">NLP &amp; Hardening Highlights</h4>
      <ul class="case-list">
        <li>Cosine similarity, keyword coverage, normalized skill matching (<code>html5 &rarr; html</code>, <code>apis &rarr; api</code>), missing-skill detection, and action-verb checks.</li>
        <li>Strict JSON payload validation, in-memory rate limiting, and CORS handling without external npm dependencies.</li>
        <li>Includes <code>tests/smoke.test.js</code> verifying 7 end-to-end endpoint checks via <code>npm test</code>.</li>
      </ul>
    `
  };

  const projectModalBackdrop = document.getElementById('projectModalBackdrop');
  const modalBody = document.getElementById('modalBody');
  const closeProjectModal = document.getElementById('closeProjectModal');

  const resumeModalBackdrop = document.getElementById('resumeModalBackdrop');
  const openResumeBtn = document.getElementById('openResumeBtn');
  const closeResumeModal = document.getElementById('closeResumeModal');

  function openModal(backdrop) {
    if (!backdrop) return;
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    if (projectModalBackdrop) projectModalBackdrop.hidden = true;
    if (resumeModalBackdrop) resumeModalBackdrop.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-modal');
      if (modalBody && caseStudies[id]) {
        modalBody.innerHTML = caseStudies[id];
        openModal(projectModalBackdrop);
      }
    });
  });

  if (openResumeBtn) {
    openResumeBtn.addEventListener('click', () => openModal(resumeModalBackdrop));
  }
  if (closeProjectModal) closeProjectModal.addEventListener('click', closeAllModals);
  if (closeResumeModal) closeResumeModal.addEventListener('click', closeAllModals);

  [projectModalBackdrop, resumeModalBackdrop].forEach((backdrop) => {
    if (!backdrop) return;
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      setDrawer(false);
    }
  });

  // ==================== COPY TO CLIPBOARD & TOAST ====================
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2400);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label || 'Copied to clipboard');
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(label || 'Copied to clipboard');
      } catch (e2) {
        showToast('Copy failed — please select manually');
      }
      document.body.removeChild(ta);
    }
  }

  document.querySelectorAll('[data-copy]').forEach((el) => {
    el.addEventListener('click', () => {
      copyText(el.getAttribute('data-copy'), el.getAttribute('data-label'));
    });
  });

  // ==================== CONTACT FORM ====================
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  const copyMessageBtn = document.getElementById('copyMessageBtn');

  function buildDraft() {
    const name = document.getElementById('senderName').value.trim();
    const email = document.getElementById('senderEmail').value.trim();
    const subject = document.getElementById('senderSubject').value.trim();
    const message = document.getElementById('senderMessage').value.trim();
    return { name, email, subject, message };
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const { name, email, subject, message } = buildDraft();
      if (!name || !email || !subject || !message) {
        if (formNote) {
          formNote.textContent = 'Please complete all fields before sending.';
          formNote.classList.add('is-error');
        }
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (formNote) {
          formNote.textContent = 'Please enter a valid email address.';
          formNote.classList.add('is-error');
        }
        return;
      }
      if (formNote) {
        formNote.textContent = 'Opening your email client with the pre-filled message...';
        formNote.classList.remove('is-error');
      }
      const body = `Hi Rajeev,\n\n${message}\n\nBest regards,\n${name}\n(${email})`;
      const mailto = `mailto:kumarprincekumar403@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;
    });
  }

  if (copyMessageBtn) {
    copyMessageBtn.addEventListener('click', () => {
      const { name, email, subject, message } = buildDraft();
      if (!message && !subject) {
        showToast('Write a quick message first');
        return;
      }
      const draft = `Subject: ${subject || '(No subject)'}\nFrom: ${name || 'Visitor'} <${email || 'email'}>\n\n${message}`;
      copyText(draft, 'Message draft copied');
    });
  }

  // ==================== 30 LIVE DEPLOYED DEMOS ====================
  const liveDemos = [
    // Tools & Utilities (10)
    { repo: 'Age-Calculator', title: 'Age Calculator', category: 'tools', label: 'Tool', desc: 'Compute exact age in years, months, and days from any birth date.' },
    { repo: 'BMI-Calculator', title: 'BMI Calculator', category: 'tools', label: 'Tool', desc: 'Calculate Body Mass Index with instant health category feedback.' },
    { repo: 'Chatgpt', title: 'ChatGPT UI Clone', category: 'tools', label: 'Tool', desc: 'Clean conversational chat interface inspired by ChatGPT.' },
    { repo: 'Day-Predictor', title: 'Day Predictor', category: 'tools', label: 'Tool', desc: 'Predict the exact day of the week for any given date.' },
    { repo: 'Language-Translator', title: 'Language Translator', category: 'tools', label: 'Tool', desc: 'Translate text across languages powered by the MyMemory API.' },
    { repo: 'Notes-Keeper', title: 'Notes Keeper', category: 'tools', label: 'Tool', desc: 'Create, organize, and persist quick notes right in the browser.' },
    { repo: 'Password-Generator', title: 'Password Generator', category: 'tools', label: 'Tool', desc: 'Generate strong, customizable passwords with one-click copy.' },
    { repo: 'Stop-Watch', title: 'Stop Watch', category: 'tools', label: 'Tool', desc: 'Precision stopwatch timer with start, pause, and reset controls.' },
    { repo: 'To-do-List', title: 'To-Do List', category: 'tools', label: 'Tool', desc: 'Manage daily tasks with add, complete, and delete workflows.' },
    { repo: 'Typing-Speed-Test', title: 'Typing Speed Test', category: 'tools', label: 'Tool', desc: 'Measure typing speed (WPM) and accuracy in real time.' },

    // API & Web Apps (7)
    { repo: 'E-Commerce-Website', title: 'E-Commerce Website', category: 'api', label: 'Web App', desc: 'Responsive storefront UI with product catalog and cart layout.' },
    { repo: 'Food-Ordering', title: 'Food Ordering App', category: 'api', label: 'Web App', desc: 'Interactive food menu and online ordering storefront interface.' },
    { repo: 'Github-Profile-Finder', title: 'GitHub Profile Finder', category: 'api', label: 'API App', desc: 'Search any GitHub user and view live profile stats via REST API.' },
    { repo: 'Meme-Generator', title: 'Meme Generator', category: 'api', label: 'API App', desc: 'Fetch random memes from the Imgflip API with quick share support.' },
    { repo: 'Movie-Search-App', title: 'Movie Search App', category: 'api', label: 'API App', desc: 'Search movies and explore details powered by the OMDb API.' },
    { repo: 'Music-Player', title: 'Music Player', category: 'api', label: 'Web App', desc: 'Browser audio player with track controls and clean player UI.' },
    { repo: 'Wheather-App-', title: 'Weather App', category: 'api', label: 'API App', desc: 'Live city and geolocation weather lookup via WeatherAPI.' },

    // Games & Interactive (6)
    { repo: 'Dinosaur-Game', title: 'Dinosaur Game', category: 'games', label: 'Game', desc: 'Endless runner arcade game inspired by Chrome Dino.' },
    { repo: 'Drag-and-Drop', title: 'Drag & Drop', category: 'games', label: 'Interactive', desc: 'Interactive HTML5 drag-and-drop card movement demo.' },
    { repo: 'Jump-Game', title: 'Jump Game', category: 'games', label: 'Game', desc: 'Fast-paced obstacle-jumping browser mini-game.' },
    { repo: 'Memory-Card', title: 'Memory Card Game', category: 'games', label: 'Game', desc: 'Flip-and-match card game built to test visual recall.' },
    { repo: 'Quiz-App', title: 'Quiz App', category: 'games', label: 'Game', desc: 'Multiple-choice quiz experience with live score tracking.' },
    { repo: 'Tic-Tac-Toe', title: 'Tic-Tac-Toe', category: 'games', label: 'Game', desc: 'Classic two-player grid game with win and draw detection.' },

    // UI Widgets (7)
    { repo: 'Analog-Watch', title: 'Analog Watch', category: 'ui', label: 'UI Widget', desc: 'Smooth real-time analog clock built with CSS and JavaScript.' },
    { repo: 'Battery-Indicator', title: 'Battery Indicator', category: 'ui', label: 'UI Widget', desc: 'Live device battery level and charging status visualizer.' },
    { repo: 'Blurring-Image', title: 'Blurring Image Loader', category: 'ui', label: 'UI Widget', desc: 'Progressive percentage-based image unblur loading animation.' },
    { repo: 'Choice-Picker', title: 'Random Choice Picker', category: 'ui', label: 'UI Widget', desc: 'Enter comma-separated options and highlight a random pick.' },
    { repo: 'FAQ-Application', title: 'FAQ Accordion', category: 'ui', label: 'UI Widget', desc: 'Clean expandable FAQ cards with smooth toggle interactions.' },
    { repo: 'Hidden-Search', title: 'Hidden Search Widget', category: 'ui', label: 'UI Widget', desc: 'Compact expandable search bar micro-interaction.' },
    { repo: 'Image-Filter', title: 'Image Filter Studio', category: 'ui', label: 'UI Widget', desc: 'Real-time CSS photo filter adjustments with instant preview.' }
  ];

  const demosGrid = document.getElementById('demosGrid');
  const demosEmpty = document.getElementById('demosEmpty');
  const demoFilterButtons = document.querySelectorAll('.demo-filter-pill');
  const demoSearchInput = document.getElementById('demoSearchInput');
  let activeDemoCategory = 'all';

  function renderDemos() {
    if (!demosGrid) return;
    const query = demoSearchInput ? demoSearchInput.value.trim().toLowerCase() : '';
    const filtered = liveDemos.filter((item) => {
      const catMatch = activeDemoCategory === 'all' || item.category === activeDemoCategory;
      const textMatch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.repo.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query) ||
        item.label.toLowerCase().includes(query);
      return catMatch && textMatch;
    });

    demosGrid.innerHTML = filtered
      .map((item) => {
        const liveUrl = `https://rajeevkumar786.github.io/${item.repo}/`;
        const srcUrl = `https://github.com/Rajeevkumar786/${item.repo}`;
        return `
          <article class="demo-card spotlight-card">
            <div>
              <div class="demo-card-top">
                <span class="demo-cat-tag">${item.label}</span>
                <span class="demo-live-dot" title="Live on GitHub Pages" aria-hidden="true"></span>
              </div>
              <h4 class="demo-card-title">${item.title}</h4>
              <p class="demo-card-desc">${item.desc}</p>
            </div>
            <div class="demo-card-links">
              <a href="${liveUrl}" target="_blank" rel="noopener noreferrer" class="demo-link-live">
                <span>Live Demo</span>
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                  <polyline points="15 3 21 3 21 9"></polyline>
                  <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
              </a>
              <a href="${srcUrl}" target="_blank" rel="noopener noreferrer" class="demo-link-src">Source &rarr;</a>
            </div>
          </article>
        `;
      })
      .join('');

    if (demosEmpty) demosEmpty.hidden = filtered.length > 0;

    if (!prefersReducedMotion) {
      demosGrid.querySelectorAll('.spotlight-card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
      });
    }
  }

  demoFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeDemoCategory = btn.getAttribute('data-demo-filter') || 'all';
      demoFilterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderDemos();
    });
  });

  if (demoSearchInput) {
    demoSearchInput.addEventListener('input', renderDemos);
  }

  renderDemos();
})();
