/**
 * IdeaForge - Main JavaScript
 * Handles: Animations, Particles, Navigation, Counter, Scroll Events, Voting, Bookmarks, Toasts
 */

'use strict';

// Global mouse tracker for animations
window.mouseX = 0;
window.mouseY = 0;
document.addEventListener('mousemove', e => {
  window.mouseX = e.clientX;
  window.mouseY = e.clientY;
}, { passive: true });

/* =============================================
   PARTICLE SYSTEM
   ============================================= */
(function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.5 + 0.1,
      color: ['99, 102, 241', '139, 92, 246', '6, 182, 212', '16, 185, 129'][Math.floor(Math.random() * 4)]
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 120 }, createParticle);
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.strokeStyle = `rgba(99, 102, 241, ${0.08 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawConnections();
    particles.forEach(p => {
      // Dynamic mouse repulsion
      const dx = p.x - window.mouseX;
      const dy = p.y - window.mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 140) {
        const force = (140 - dist) / 140;
        p.x += (dx / dist) * force * 2.5;
        p.y += (dy / dist) * force * 2.5;
      }

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
      ctx.fill();
    });
    animId = requestAnimationFrame(animate);
  }

  init();
  animate();
  window.addEventListener('resize', () => { resize(); });
})();

/* =============================================
   NAVBAR – SCROLL & MOBILE MENU
   ============================================= */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburger.classList.toggle('open');
    });

    // Close on link click
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
      });
    });
  }

  // Active link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Dynamic Auth Navbar Welcome Display
  const currentUser = localStorage.getItem('currentUser');
  const navActions = document.querySelector('.nav-actions');
  if (currentUser && navActions) {
    navActions.innerHTML = `
      <span id="navWelcome" style="color:var(--text-secondary);font-size:0.88rem;margin-right:12px">👋 Welcome, ${currentUser}</span>
      <a href="login.html" class="btn btn-ghost" style="font-size:0.82rem;padding:8px 14px" onclick="localStorage.removeItem('currentUser')">Logout</a>
    `;
  }
})();

/* =============================================
   COUNTER ANIMATION
   ============================================= */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-num');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-target'), 10);
        const duration = 1800;
        const step = target / (duration / 16);
        let current = 0;
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            el.textContent = target.toLocaleString();
            clearInterval(timer);
          } else {
            el.textContent = Math.floor(current).toLocaleString();
          }
        }, 16);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();

/* =============================================
   SCROLL REVEAL ANIMATIONS
   ============================================= */
(function initScrollReveal() {
  const elements = document.querySelectorAll('.animate-on-scroll');
  if (!elements.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  elements.forEach(el => observer.observe(el));
})();

/* =============================================
   TOAST NOTIFICATIONS
   ============================================= */
window.showToast = function(message, type = 'info', duration = 3500) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span>${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = '0.4s ease';
    setTimeout(() => toast.remove(), 400);
  }, duration);
};

/* =============================================
   VOTING SYSTEM (localStorage)
   ============================================= */
window.ideaVotes = JSON.parse(localStorage.getItem('ideaVotes') || '{}');

window.handleVote = function(ideaId, type, countEl) {
  const key = `${ideaId}_${type}`;
  const opposite = type === 'up' ? 'down' : 'up';
  const oppositeKey = `${ideaId}_${opposite}`;

  if (ideaVotes[key]) {
    delete ideaVotes[key];
    if (countEl) countEl.textContent = parseInt(countEl.textContent) - 1;
    showToast('Vote removed', 'info');
  } else {
    if (ideaVotes[oppositeKey]) {
      delete ideaVotes[oppositeKey];
    }
    ideaVotes[key] = true;
    if (countEl) countEl.textContent = parseInt(countEl.textContent) + 1;
    showToast(type === 'up' ? '👍 Upvoted!' : '👎 Downvoted', 'success');
  }

  localStorage.setItem('ideaVotes', JSON.stringify(ideaVotes));
};

/* =============================================
   BOOKMARK SYSTEM (localStorage)
   ============================================= */
window.ideaBookmarks = JSON.parse(localStorage.getItem('ideaBookmarks') || '[]');

window.toggleBookmark = function(ideaId, btn) {
  const idx = ideaBookmarks.indexOf(ideaId);
  if (idx === -1) {
    ideaBookmarks.push(ideaId);
    if (btn) btn.classList.add('active');
    showToast('🔖 Idea bookmarked!', 'success');
  } else {
    ideaBookmarks.splice(idx, 1);
    if (btn) btn.classList.remove('active');
    showToast('Bookmark removed', 'info');
  }
  localStorage.setItem('ideaBookmarks', JSON.stringify(ideaBookmarks));
};

/* =============================================
   SMOOTH SCROLL for anchor links
   ============================================= */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* =============================================
   RATING BARS ANIMATION (triggered on scroll)
   ============================================= */
(function initRatingBars() {
  const bars = document.querySelectorAll('.rating-bar div');
  if (!bars.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'barFill 1.5s ease forwards';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  bars.forEach(b => observer.observe(b));
})();

/* =============================================
   CURSOR TRAIL EFFECT (subtle)
   ============================================= */
(function initCursorTrail() {
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  if (isMobile) return;

  const trail = [];
  const TRAIL_LENGTH = 8;

  for (let i = 0; i < TRAIL_LENGTH; i++) {
    const dot = document.createElement('div');
    dot.style.cssText = `
      position: fixed; width: ${6 - i * 0.5}px; height: ${6 - i * 0.5}px;
      border-radius: 50%; pointer-events: none; z-index: 99999;
      background: rgba(99, 102, 241, ${0.4 - i * 0.04});
      transition: transform 0.1s ease;
      transform: translate(-50%, -50%);
    `;
    document.body.appendChild(dot);
    trail.push({ el: dot, x: 0, y: 0 });
  }

  function animateTrail() {
    trail.forEach((t, i) => {
      const prev = i === 0 ? { x: window.mouseX, y: window.mouseY } : trail[i - 1];
      t.x += (prev.x - t.x) * 0.35;
      t.y += (prev.y - t.y) * 0.35;
      t.el.style.left = `${t.x}px`;
      t.el.style.top = `${t.y}px`;
    });
    requestAnimationFrame(animateTrail);
  }

  animateTrail();
})();

/* =============================================
   CHART BARS ANIMATION (Dashboard)
   ============================================= */
(function initChartBars() {
  const bars = document.querySelectorAll('.chart-bar');
  if (!bars.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const targetH = bar.getAttribute('data-height') || '60%';
        bar.style.height = '0';
        setTimeout(() => {
          bar.style.transition = 'height 1s cubic-bezier(0.4, 0, 0.2, 1)';
          bar.style.height = targetH;
        }, 100 + parseInt(bar.getAttribute('data-delay') || 0));
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(b => observer.observe(b));
})();

/* =============================================
   LIVE SEARCH (Marketplace)
   ============================================= */
(function initSearch() {
  const searchInput = document.querySelector('.search-input');
  if (!searchInput) return;

  let debounceTimer;
  searchInput.addEventListener('input', function() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const query = this.value.toLowerCase().trim();
      const cards = document.querySelectorAll('.idea-card-full, .idea-card');
      cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = query && !text.includes(query) ? 'none' : '';
      });
    }, 300);
  });
})();

/* =============================================
   CATEGORY FILTER PILLS
   ============================================= */
(function initFilters() {
  const pills = document.querySelectorAll('.filter-pill');
  if (!pills.length) return;

  pills.forEach(pill => {
    pill.addEventListener('click', function() {
      pills.forEach(p => p.classList.remove('active'));
      this.classList.add('active');

      const category = this.getAttribute('data-cat');
      const cards = document.querySelectorAll('.idea-card-full');
      cards.forEach(card => {
        if (!category || category === 'all') {
          card.style.display = '';
        } else {
          const cat = card.getAttribute('data-category') || '';
          card.style.display = cat.toLowerCase() === category.toLowerCase() ? '' : 'none';
        }
      });
    });
  });
})();

/* =============================================
   MULTI-STEP FORM
   ============================================= */
(function initMultiStepForm() {
  const steps = document.querySelectorAll('.form-step');
  const indicators = document.querySelectorAll('.step-indicator');
  if (!steps.length) return;

  let current = 0;

  function showStep(idx) {
    steps.forEach((s, i) => {
      s.classList.toggle('active', i === idx);
    });
    indicators.forEach((ind, i) => {
      ind.classList.toggle('active', i === idx);
      ind.classList.toggle('done', i < idx);
    });
    current = idx;
  }

  document.querySelectorAll('[data-next-step]').forEach(btn => {
    btn.addEventListener('click', () => showStep(Math.min(current + 1, steps.length - 1)));
  });

  document.querySelectorAll('[data-prev-step]').forEach(btn => {
    btn.addEventListener('click', () => showStep(Math.max(current - 1, 0)));
  });

  // Category chips
  document.querySelectorAll('.category-chip').forEach(chip => {
    chip.addEventListener('click', function() {
      this.classList.toggle('selected');
    });
  });
})();

/* =============================================
   DRAG-AND-DROP (BMC Builder)
   ============================================= */
(function initBMC() {
  const bmcCells = document.querySelectorAll('.bmc-cell');
  if (!bmcCells.length) return;

  bmcCells.forEach(cell => {
    cell.addEventListener('dragover', e => { e.preventDefault(); cell.classList.add('drag-over'); });
    cell.addEventListener('dragleave', () => cell.classList.remove('drag-over'));
    cell.addEventListener('drop', e => {
      e.preventDefault();
      cell.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain');
      const item = document.getElementById(id);
      if (item) cell.appendChild(item);
    });
  });

  document.querySelectorAll('.bmc-item').forEach(item => {
    item.setAttribute('draggable', true);
    item.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', item.id);
      item.style.opacity = '0.5';
    });
    item.addEventListener('dragend', () => { item.style.opacity = ''; });
  });
})();

/* =============================================
   FORM VALIDATION
   ============================================= */
(function initFormValidation() {
  document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', function(e) {
      let valid = true;
      this.querySelectorAll('[required]').forEach(field => {
        if (!field.value.trim()) {
          valid = false;
          field.style.borderColor = '#ef4444';
          field.style.boxShadow = '0 0 0 3px rgba(239,68,68,0.15)';
          field.addEventListener('input', function() {
            this.style.borderColor = '';
            this.style.boxShadow = '';
          }, { once: true });
        }
      });
      if (!valid) {
        e.preventDefault();
        showToast('Please fill in all required fields', 'error');
      }
    });
  });
})();

/* =============================================
   PASSWORD TOGGLE (Auth Pages)
   ============================================= */
(function initPasswordToggle() {
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', function() {
      const input = this.closest('.input-wrapper').querySelector('input');
      if (!input) return;
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      this.textContent = isPassword ? '🙈' : '👁️';
    });
  });
})();

/* =============================================
   GLASSMORPHISM EFFECT ON SCROLL (Feature Cards)
   ============================================= */
/* =============================================
   GLASSMORPHISM EFFECT ON SCROLL (Spotlight Cards)
   ============================================= */
(function initCardGlow() {
  const cards = document.querySelectorAll('.feature-card, .role-card, .idea-card, .kpi-card, .team-card, .dash-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
})();

/* =============================================
   TEXT SCRAMBLE / HOLOGRAPHIC DECODING EFFECT
   ============================================= */
class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#________';
    this.update = this.update.bind(this);
  }
  setText(newText) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise((resolve) => this.resolve = resolve);
    this.queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 15);
      const end = start + Math.floor(Math.random() * 15);
      this.queue.push({ from, to, start, end });
    }
    cancelAnimationFrame(this.frameId);
    this.frame = 0;
    this.update();
    return promise;
  }
  update() {
    let output = '';
    let complete = 0;
    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.randomChar();
          this.queue[i].char = char;
        }
        output += `<span class="dud">${char}</span>`;
      } else {
        output += from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameId = requestAnimationFrame(this.update);
      this.frame++;
    }
  }
  randomChar() {
    return this.chars[Math.floor(Math.random() * this.chars.length)];
  }
}

(function initScramble() {
  const selectors = '.nav-link, .section-badge, .gradient-text, .gradient-text-2, .logo-accent, .stat-label, .kpi-label';
  const elements = document.querySelectorAll(selectors);
  
  elements.forEach(el => {
    const fx = new TextScramble(el);
    const originalText = el.innerText;
    let isRunning = false;
    
    el.addEventListener('mouseenter', () => {
      if (isRunning) return;
      isRunning = true;
      fx.setText(originalText).then(() => {
        isRunning = false;
      });
    });
  });
})();

/* =============================================
   SCORE METER ANIMATION (Dashboard)
   ============================================= */
(function initScoreMeter() {
  const scoreCircle = document.querySelector('.score-circle');
  if (!scoreCircle) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const score = parseInt(scoreCircle.getAttribute('data-score') || 87);
        const deg = (score / 100) * 360;
        scoreCircle.style.background = `conic-gradient(
          linear-gradient(135deg, #10b981, #06b6d4) 0deg ${deg}deg,
          rgba(255,255,255,0.08) ${deg}deg 360deg
        )`;
        observer.unobserve(scoreCircle);
      }
    });
  }, { threshold: 0.5 });

  observer.observe(scoreCircle);
})();

/* =============================================
   BACK TO TOP
   ============================================= */
(function initBackToTop() {
  const btn = document.createElement('button');
  btn.textContent = '↑';
  btn.setAttribute('aria-label', 'Back to top');
  btn.style.cssText = `
    position: fixed; bottom: 24px; left: 24px; z-index: 999;
    width: 44px; height: 44px; border-radius: 50%;
    background: rgba(99,102,241,0.2); border: 1px solid rgba(99,102,241,0.4);
    color: #818cf8; font-size: 1.2rem; cursor: pointer;
    display: none; align-items: center; justify-content: center;
    backdrop-filter: blur(10px); transition: all 0.3s ease;
  `;
  document.body.appendChild(btn);

  window.addEventListener('scroll', () => {
    btn.style.display = window.scrollY > 400 ? 'flex' : 'none';
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  btn.addEventListener('mouseenter', () => { btn.style.background = 'rgba(99,102,241,0.5)'; btn.style.transform = 'scale(1.1)'; });
  btn.addEventListener('mouseleave', () => { btn.style.background = 'rgba(99,102,241,0.2)'; btn.style.transform = ''; });
})();

console.log('%c⚡ IdeaForge Loaded', 'color: #818cf8; font-size: 1.2rem; font-weight: bold;');
