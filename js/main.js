'use strict';

/* ============================================================
   Lee CHANGJIN — Portfolio
   모든 기능: 이벤트 → 상태 변경 → 화면 업데이트
   ============================================================ */

/* ---------- 0. 상수 ---------- */
const GITHUB_USER = 'nmariner-leechangjin';
const GITHUB_API = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=12`;
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xkjbvolj';

const THEME_KEY = 'lcj-theme';
const SCROLL_TOP_THRESHOLD = 300;
const NAV_SCROLL_THRESHOLD = 60;
const REVEAL_THRESHOLD = 0.2;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LANGUAGE_CLASS = {
  HTML: 'lang-html',
  CSS: 'lang-css',
  JavaScript: 'lang-javascript',
  TypeScript: 'lang-javascript',
  Python: 'lang-python',
};

const TYPED_PHRASES = [
  '이벤트 → 상태 → 화면, 웹의 동작 원리를 직접 확인합니다.',
  '작게 만들고, 끝까지 확인하는 편입니다.',
  '시맨틱 HTML · 반응형 CSS · 순수 JavaScript',
];

/* ---------- 0-1. 유틸 ---------- */
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (character) => {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return entities[character];
  });

const formatDate = (isoDate) => {
  if (!isoDate) return '날짜 없음';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '날짜 없음';
  return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
};

const readStorage = (key) => {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    return null;
  }
};

const writeStorage = (key, value) => {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    /* 저장이 막힌 브라우저에서는 이번 세션 동안만 테마가 적용된다. */
  }
};

/* ---------- 1. 다크 모드 (상태: theme) ---------- */
const themeToggle = $('#theme-toggle');
const themeQuery = window.matchMedia('(prefers-color-scheme: dark)');

const applyTheme = (theme) => {
  document.documentElement.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
};

const initTheme = () => {
  const savedTheme = readStorage(THEME_KEY);
  const initialTheme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : themeQuery.matches ? 'dark' : 'light';
  applyTheme(initialTheme);

  themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    applyTheme(nextTheme);
    writeStorage(THEME_KEY, nextTheme);
  });

  themeQuery.addEventListener('change', (event) => {
    if (readStorage(THEME_KEY)) return;
    applyTheme(event.matches ? 'dark' : 'light');
  });
};

/* ---------- 2. 햄버거 메뉴 (상태: menuOpen) ---------- */
const navToggle = $('#nav-toggle');
const navMenu = $('#nav-menu');

const setMenuState = (isOpen) => {
  navMenu.classList.toggle('active', isOpen);
  navToggle.classList.toggle('active', isOpen);
  navToggle.setAttribute('aria-expanded', String(isOpen));
  navToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
};

const closeMenu = () => setMenuState(false);

const initNav = () => {
  navToggle.addEventListener('click', () => {
    const isOpen = !navMenu.classList.contains('active');
    setMenuState(isOpen);
  });

  $$('a', navMenu).forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('click', (event) => {
    if (!navMenu.classList.contains('active')) return;
    if (navMenu.contains(event.target) || navToggle.contains(event.target)) return;
    closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    closeMenu();
    navToggle.focus();
  });
};

/* ---------- 3. 부드러운 스크롤 ---------- */
const scrollToElement = (target) => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
};

const initSmoothScroll = () => {
  $$('a[href^="#"]:not(.skip-link)').forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      scrollToElement(target);
      closeMenu();
      window.history.replaceState(null, '', targetId);
    });
  });
};

/* ---------- 4. 스크롤 UI (스크롤 탑 버튼 + 네비 배경) ---------- */
const header = $('#site-header');
const toTopButton = $('#to-top');

const initScrollUi = () => {
  let ticking = false;

  const updateScrollUi = () => {
    const scrollY = window.scrollY;
    header.classList.toggle('scrolled', scrollY >= NAV_SCROLL_THRESHOLD);
    toTopButton.classList.toggle('visible', scrollY >= SCROLL_TOP_THRESHOLD);
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateScrollUi);
    },
    { passive: true }
  );

  toTopButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    navToggle.focus({ preventScroll: true });
  });

  updateScrollUi();
};

/* ---------- 5. 스크롤 애니메이션 (IntersectionObserver, threshold 0.2) ---------- */
let revealObserver;

const initReveal = () => {
  document.documentElement.classList.add('js');
  const targets = $$('.reveal');

  if (!('IntersectionObserver' in window)) {
    targets.forEach((target) => target.classList.add('is-visible'));
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: REVEAL_THRESHOLD }
  );

  targets.forEach((target) => revealObserver.observe(target));
};

const observeReveal = (element) => {
  if (!revealObserver) {
    element.classList.add('is-visible');
    return;
  }
  revealObserver.observe(element);
};

/* ---------- 6. 타이핑 효과 ---------- */
const typedText = $('#typed-text');

const initTyping = () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    typedText.textContent = TYPED_PHRASES[0];
    return;
  }

  let phraseIndex = 0;
  let characterIndex = 0;
  let isDeleting = false;

  const tick = () => {
    const phrase = TYPED_PHRASES[phraseIndex];
    characterIndex += isDeleting ? -1 : 1;
    typedText.textContent = phrase.slice(0, characterIndex);

    let delay = isDeleting ? 24 : 62;

    if (!isDeleting && characterIndex === phrase.length) {
      isDeleting = true;
      delay = 1900;
    } else if (isDeleting && characterIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % TYPED_PHRASES.length;
      delay = 420;
    }

    window.setTimeout(tick, delay);
  };

  window.setTimeout(tick, 700);
};

/* ---------- 7. GitHub API 연동 (상태: loading / success / error / empty) ---------- */
const filterBar = $('#filter-bar');
const projectStatus = $('#project-status');
const projectGrid = $('#project-grid');

const projectsState = {
  status: 'idle',
  repos: [],
  filter: 'all',
  errorMessage: '',
};

const getLanguages = (repos) => {
  const names = repos.map(({ language }) => language || '기타');
  return ['전체', ...new Set(names)];
};

const renderFilters = () => {
  const { repos, filter } = projectsState;

  if (repos.length === 0) {
    filterBar.innerHTML = '';
    return;
  }

  const buttons = getLanguages(repos)
    .map((language) => {
      const value = language === '전체' ? 'all' : language;
      const isActive = filter === value;
      return `<button type="button" class="filter-btn" data-filter="${escapeHtml(value)}" aria-pressed="${isActive}">${escapeHtml(language)}</button>`;
    })
    .join('');

  filterBar.innerHTML = buttons;
};

const createProjectCard = (repo, index) => {
  const {
    name = '',
    description = '',
    html_url: repoUrl = '',
    language = '',
    stargazers_count: stars = 0,
    updated_at: updatedAt = '',
    fork = false,
  } = repo;

  const languageLabel = language || '기타';
  const languageClass = LANGUAGE_CLASS[language] || 'lang-other';

  return `
    <article class="project-card">
      <div class="project-top">
        <span class="project-index mono">${String(index + 1).padStart(2, '0')}</span>
        <span class="project-lang"><span class="lang-dot ${languageClass}"></span>${escapeHtml(languageLabel)}</span>
      </div>
      <h3><a href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(name)}</a></h3>
      <p class="project-desc">${escapeHtml(description) || '설명이 아직 등록되지 않은 저장소입니다.'}</p>
      <p class="project-meta">
        <span>★ ${Number(stars) || 0}</span>
        <span>${escapeHtml(formatDate(updatedAt))} 업데이트</span>
        ${fork ? '<span class="project-fork">fork</span>' : ''}
      </p>
    </article>
  `;
};

const renderStatus = () => {
  const { status, errorMessage } = projectsState;

  if (status === 'loading') {
    projectStatus.innerHTML = `
      <div class="status status-loading">
        <span class="spinner" aria-hidden="true"></span>
        <span class="status-text">프로젝트를 불러오는 중입니다…</span>
      </div>
    `;
    return;
  }

  if (status === 'error') {
    projectStatus.innerHTML = `
      <div class="status status-error">
        <span class="status-mark" aria-hidden="true">!</span>
        <span class="status-text">
          프로젝트를 불러올 수 없습니다
          <span class="status-detail">${escapeHtml(errorMessage)}</span>
        </span>
        <button type="button" class="retry-btn" data-action="retry">다시 시도</button>
      </div>
    `;
    return;
  }

  if (status === 'empty') {
    const detail = projectsState.repos.length === 0 ? '아직 공개된 저장소가 없습니다.' : '선택한 언어의 저장소가 없습니다.';
    projectStatus.innerHTML = `
      <div class="status status-empty">
        <span class="status-mark" aria-hidden="true">0</span>
        <span class="status-text">
          표시할 프로젝트가 없습니다.
          <span class="status-detail">${escapeHtml(detail)}</span>
        </span>
      </div>
    `;
    return;
  }

  projectStatus.innerHTML = '';
};

const renderProjects = () => {
  const { repos, filter, status } = projectsState;

  renderFilters();

  if (status !== 'success' && status !== 'empty') {
    projectStatus.innerHTML = '';
    projectGrid.innerHTML = '';
    renderStatus();
    return;
  }

  const visibleRepos = filter === 'all' ? repos : repos.filter(({ language }) => (language || '기타') === filter);

  if (visibleRepos.length === 0) {
    projectGrid.innerHTML = '';
    projectStatus.innerHTML = `
      <div class="status status-empty">
        <span class="status-mark" aria-hidden="true">0</span>
        <span class="status-text">
          표시할 프로젝트가 없습니다.
          <span class="status-detail">이 언어로 등록된 저장소가 아직 없습니다.</span>
        </span>
      </div>
    `;
    return;
  }

  projectStatus.innerHTML = '';
  projectGrid.innerHTML = visibleRepos.map(createProjectCard).join('');
  $$('.project-card', projectGrid).forEach(observeReveal);
};

const loadProjects = async () => {
  projectsState.status = 'loading';
  renderProjects();

  try {
    const response = await fetch(GITHUB_API, { headers: { Accept: 'application/vnd.github+json' } });

    if (!response.ok) {
      const error = new Error(`GitHub API 요청 실패 (${response.status})`);
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    const repos = Array.isArray(data) ? data : [];

    projectsState.repos = repos;
    projectsState.filter = 'all';
    projectsState.status = repos.length === 0 ? 'empty' : 'success';
    projectsState.errorMessage = '';
  } catch (error) {
    projectsState.repos = [];
    projectsState.filter = 'all';
    projectsState.status = 'error';
    projectsState.errorMessage =
      error.status === 403
        ? 'GitHub API 호출 한도(시간당 60회)를 초과했습니다. 잠시 후 다시 시도해 주세요.'
        : '네트워크 상태를 확인한 뒤 다시 시도해 주세요.';
  }

  renderProjects();
};

const initProjects = () => {
  filterBar.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;

    const { filter } = button.dataset;
    if (filter === projectsState.filter) return;

    projectsState.filter = filter;
    renderFilters();
    renderProjects();
  });

  projectStatus.addEventListener('click', (event) => {
    if (!event.target.closest('[data-action="retry"]')) return;
    loadProjects();
  });

  loadProjects();
};

/* ---------- 8. 문의 폼 유효성 검사 (상태: errors) ---------- */
const contactForm = $('#contact-form');
const formSuccess = $('#form-success');

const validators = {
  name: (value) => (value.trim() ? '' : '이름을 입력해 주세요.'),
  email: (value) => {
    const trimmed = value.trim();
    if (!trimmed) return '이메일을 입력해 주세요.';
    return EMAIL_PATTERN.test(trimmed) ? '' : '이메일 형식이 올바르지 않습니다. (예: you@example.com)';
  },
  message: (value) => {
    const trimmed = value.trim();
    if (!trimmed) return '메시지를 입력해 주세요.';
    return trimmed.length < 5 ? '메시지를 5자 이상 적어 주세요.' : '';
  },
};

const setFieldError = (fieldName, message) => {
  const input = $(`#${fieldName}`);
  const errorElement = $(`#${fieldName}-error`);
  if (!input || !errorElement) return;

  const field = input.closest('.field');
  field.classList.toggle('invalid', Boolean(message));
  errorElement.textContent = message;
};

const validateField = (fieldName) => {
  const input = $(`#${fieldName}`);
  if (!input) return '';
  const message = validators[fieldName](input.value);
  setFieldError(fieldName, message);
  return message;
};

const initForm = () => {
  if (!contactForm) return;

  Object.keys(validators).forEach((fieldName) => {
    const input = $(`#${fieldName}`);
    if (!input) return;

    input.addEventListener('input', () => {
      const errorElement = $(`#${fieldName}-error`);
      if (!errorElement || !errorElement.textContent) return;
      validateField(fieldName);
      formSuccess.classList.remove('is-error');
      formSuccess.textContent = '';
    });

    input.addEventListener('blur', () => {
      if (!input.value.trim()) return;
      validateField(fieldName);
    });
  });

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const firstInvalid = Object.keys(validators).find((fieldName) => validateField(fieldName));
    formSuccess.classList.remove('is-error');
    formSuccess.textContent = '';

    if (firstInvalid) {
      const input = $(`#${firstInvalid}`);
      input.focus();
      return;
    }

    const submitButton = $('.form-submit', contactForm);
    const originalLabel = submitButton ? submitButton.textContent : '';
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = '전송 중…';
    }

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(contactForm),
      });

      if (!response.ok) {
        throw new Error(`Formspree 요청 실패 (${response.status})`);
      }

      formSuccess.textContent = '메시지가 정상적으로 전송되었습니다. 확인 후 답변드리겠습니다.';
      contactForm.reset();
      Object.keys(validators).forEach((fieldName) => setFieldError(fieldName, ''));
    } catch (error) {
      formSuccess.classList.add('is-error');
      formSuccess.textContent = '전송에 실패했습니다. 네트워크 상태를 확인한 뒤 다시 시도해 주세요.';
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    }
  });
};

/* ---------- 9. 시작 ---------- */
initTheme();
initNav();
initSmoothScroll();
initScrollUi();
initReveal();
initTyping();
initProjects();
initForm();
