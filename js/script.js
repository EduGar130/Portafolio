let modalOpened = false;
let activeSectionId = 0;
let experienceCounterInterval = null;
let experienceHighlightDismissed = false;
let fadeOnTranslation = false;
const THEME_STORAGE_KEY = 'preferredTheme';
const THEME_ANIMATION_MS = 760;
let isThemeAnimating = false;

function getInitialThemePreference() {
  let storedTheme = null;
  try {
    storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch (e) {
    storedTheme = null;
  }

  if (storedTheme === 'dark' || storedTheme === 'light') {
    return storedTheme;
  }

  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefersDark ? 'dark' : 'light';
}

function applyThemeState(isDark, persist) {
  document.documentElement.classList.toggle('dark-mode', isDark);
  if (document.body) {
    document.body.classList.toggle('dark', isDark);
  }

  if (persist !== false) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch (e) {
      // no-op if storage is unavailable
    }
  }
}

function resolveThemeOverlayColor(targetDarkMode) {
  const rootStyle = getComputedStyle(document.documentElement);
  const fallback = targetDarkMode ? '#01579B' : '#03a9f4';
  const cssValue = rootStyle.getPropertyValue(targetDarkMode ? '--bg-dark' : '--bg-light');
  return (cssValue || '').trim() || fallback;
}

function getRevealRadius(x, y) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const farthestX = Math.max(x, width - x);
  const farthestY = Math.max(y, height - y);
  return Math.hypot(farthestX, farthestY);
}

function updateViewportHeightVar() {
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}

function bindViewportHeightFallback() {
  updateViewportHeightVar();
  window.addEventListener('resize', updateViewportHeightVar, { passive: true });
  window.addEventListener('orientationchange', updateViewportHeightVar);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateViewportHeightVar);
  }
}

function applySidebarWaveRhythm() {
  const docEl = document.documentElement;
  const primaryButtons = Array.from(document.querySelectorAll('#sidebar li'));
  const secondaryButtons = Array.from(document.querySelectorAll('#sidebar2 li'));
  const sequenceLength = primaryButtons.length || 7;
  const stepMs = 30;

  docEl.classList.add('theme-wave-sidebar');

  primaryButtons.forEach((item, index) => {
    const delay = (sequenceLength - 1 - index) * stepMs;
    item.style.setProperty('--wave-delay', `${delay}ms`);
    const icon = item.querySelector('i');
    if (icon) icon.style.setProperty('--wave-delay', `${delay}ms`);
  });

  secondaryButtons.forEach((item, index) => {
    const logicalIndex = index % sequenceLength;
    const delay = (sequenceLength - 1 - logicalIndex) * stepMs;
    item.style.setProperty('--wave-delay', `${delay}ms`);
    const icon = item.querySelector('i');
    if (icon) icon.style.setProperty('--wave-delay', `${delay}ms`);
  });
}

function clearSidebarWaveRhythm() {
  document.documentElement.classList.remove('theme-wave-sidebar');

  const waveTargets = document.querySelectorAll('#sidebar li, #sidebar2 li, #sidebar a i, #sidebar2 a i');
  waveTargets.forEach((target) => {
    target.style.removeProperty('--wave-delay');
  });
}

function animateThemeRadial(event, targetDarkMode, onThemeMidpoint) {
  const x = typeof event?.clientX === 'number' ? event.clientX : window.innerWidth / 2;
  const y = typeof event?.clientY === 'number' ? event.clientY : window.innerHeight / 2;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasClipPathSupport = window.CSS && CSS.supports('clip-path', 'circle(12px at 10px 10px)');

  if (reducedMotion || !hasClipPathSupport) {
    applySidebarWaveRhythm();
    applyThemeState(targetDarkMode);
    if (typeof onThemeMidpoint === 'function') onThemeMidpoint();
    clearSidebarWaveRhythm();
    isThemeAnimating = false;
    return;
  }

  const overlay = document.createElement('div');
  const revealColor = resolveThemeOverlayColor(targetDarkMode);
  applySidebarWaveRhythm();
  overlay.className = 'theme-radial-overlay';
  overlay.style.setProperty('--reveal-x', `${x}px`);
  overlay.style.setProperty('--reveal-y', `${y}px`);
  overlay.style.setProperty('--theme-reveal-color', revealColor);
  overlay.style.clipPath = `circle(0px at ${x}px ${y}px)`;
  document.body.appendChild(overlay);

  const maxRadius = getRevealRadius(x, y);
  let midApplied = false;
  let cleaned = false;

  requestAnimationFrame(() => {
    overlay.style.clipPath = `circle(${maxRadius}px at ${x}px ${y}px)`;
  });

  const midpointTimer = setTimeout(() => {
    if (!midApplied) {
      applyThemeState(targetDarkMode);
      if (typeof onThemeMidpoint === 'function') onThemeMidpoint();
      midApplied = true;
    }
  }, THEME_ANIMATION_MS / 2);

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    clearTimeout(midpointTimer);
    if (!midApplied) {
      applyThemeState(targetDarkMode);
      if (typeof onThemeMidpoint === 'function') onThemeMidpoint();
      midApplied = true;
    }
    overlay.remove();
    clearSidebarWaveRhythm();
    isThemeAnimating = false;
  };

  overlay.addEventListener('transitionend', cleanup, { once: true });
  setTimeout(cleanup, THEME_ANIMATION_MS + 120);
}

function toggleThemeWithRadial(event, targetDarkMode, onThemeMidpoint) {
  if (isThemeAnimating) return;
  isThemeAnimating = true;
  animateThemeRadial(event, targetDarkMode, onThemeMidpoint);
}

function init(){
  const enlaceCV = document.querySelector('#cv-link .cv-link') || document.querySelector('a.cv-link[download]');
  bindViewportHeightFallback();
  const initialTheme = getInitialThemePreference();
  applyThemeState(initialTheme === 'dark', false);

  function updateVeritasProjectLogo() {
    const logoImg = document.getElementById('veritasProjectLogo');
    if (!logoImg) return;
    const isDark = document.documentElement.classList.contains('dark-mode');
    logoImg.src = isDark ? 'img/Veritas/veritas-logo-dark.webp' : 'img/Veritas/veritas-logo.webp';
  }

  // Preferencia guardada en localStorage > navegador
  const storedLang = (localStorage.getItem('preferredLang') || '').toLowerCase();
  const navigatorLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
  const initialLang = storedLang || (navigatorLang.startsWith('es') ? 'es' : 'en');

  // Helper para aplicar idioma y persistir elección
  function setLanguage(lang) {
    lang = (lang || 'en').toLowerCase();
    localStorage.setItem('preferredLang', lang);
    document.documentElement.setAttribute('lang', lang);
    if (enlaceCV) {
      if (lang === 'es') {
        enlaceCV.href = 'assets/CV_Eduardo.pdf';
        enlaceCV.setAttribute('download', 'cv_eduardo.pdf');
      } else {
        enlaceCV.href = 'assets/CV_Eduardo_En.pdf';
        enlaceCV.setAttribute('download', 'cv_eduardo_en.pdf');
      }
    }
    // update lang wheel visual state
    const langWheel = document.getElementById('langWheel');
    if (langWheel) {
      if (lang === 'en') langWheel.parentElement.classList.add('rotated');
      else langWheel.parentElement.classList.remove('rotated');
    }
    loadLanguage(lang);
  }

  // Inicializar idioma
  setLanguage(initialLang);
  if(initialLang === 'en'){
    degreeLang += 180;
    const langWheel = document.getElementById('langWheel');
    if (langWheel.style) langWheel.style.transform = `rotate(${degreeLang}deg)`;
  }

  // Añadir listener al lang wheel para alternar entre 'es' y 'en'
  const langWheel = document.getElementById('langWheel');
  if (langWheel) {
    langWheel.addEventListener('click', () => {
      const current = (localStorage.getItem('preferredLang') || initialLang).toLowerCase();
      const next = current === 'es' ? 'en' : 'es';
      setLanguage(next);
      fadeOnTranslation = true;
      degreeLang += 180;
      // proteger acceso a style
      if (langWheel.style) langWheel.style.transform = `rotate(${degreeLang}deg)`;
    });
  }

  // mode wheel: manejo independiente de rotación y modo oscuro
  const modeWheel = document.getElementById('modeWheel');
  if (modeWheel) {
    darkMode = document.documentElement.classList.contains('dark-mode');
    if (darkMode) {
      degree = 180;
      if (modeWheel.style) modeWheel.style.transform = `rotate(${degree}deg)`;
    }

    modeWheel.addEventListener('click', (event) => {
      if (isThemeAnimating) return;
      const targetDarkMode = !darkMode;
      degree += 180;
      // proteger acceso a style
      if (modeWheel.style) modeWheel.style.transform = `rotate(${degree}deg)`;
      toggleThemeWithRadial(event, targetDarkMode, () => {
        darkMode = targetDarkMode;
        updateVeritasProjectLogo();
      });
    });
  }

  updateVeritasProjectLogo();

  // La descarga no dice nada por sí sola: el icono confirma que ha empezado
  if (enlaceCV) {
    const cvIcon = enlaceCV.querySelector('i');
    let cvTimer = null;
    enlaceCV.addEventListener('click', () => {
      cvIcon.classList.replace('fa-file-pdf', 'fa-check');
      clearTimeout(cvTimer);
      cvTimer = setTimeout(() => cvIcon.classList.replace('fa-check', 'fa-file-pdf'), 1800);
    });
  }

  initExperienceCounter();
  initTimeline();

  initSectionPaging();

  // Garantizar que los .certificate-tile con onclick llamen a openPostit incluso si el inline handler falla
  try {
    const certTiles = document.querySelectorAll('.certificate-tile[onclick]');
    certTiles.forEach(tile => {
      // evitar agregar múltiples listeners si init se ejecuta varias veces
      if (tile.dataset.modalListenerAttached) return;
      const onclick = tile.getAttribute('onclick') || '';
      const match = onclick.match(/openPostit\(['"]([^'"]+)['"]/);
      if (match && match[1]) {
        const postitId = match[1];
        tile.addEventListener('click', (e) => {
          e.preventDefault();
          try { openPostit(postitId); } catch(err) { console.warn('openPostit call failed', err); }
        });
        tile.dataset.modalListenerAttached = '1';
      }
    });
  } catch (e) {
    console.warn('certificate tile binding error', e);
  }

  const highlightTile = document.getElementById('experience-highlight-tile');
  const highlightCloseButton = document.getElementById('minsait-highlight-close');
  const highlightToggle = document.getElementById('minsait-highlight-toggle');
  const experienceSection = document.getElementById('experience');

  // Por debajo de 1280px la nota es una tira que se despliega al tocarla
  function setExperienceHighlightExpanded(isExpanded) {
    if (!highlightTile || !highlightToggle) return;
    highlightTile.classList.toggle('is-expanded', isExpanded);
    highlightToggle.setAttribute('aria-expanded', String(isExpanded));
  }

  function setExperienceHighlightState(isOpen, animateClose = false) {
    if (!highlightTile) return;
    if (isOpen) {
      highlightTile.classList.remove('is-closing');
    }
    highlightTile.classList.toggle('is-open', isOpen);
    highlightTile.classList.toggle('is-visible', isOpen);
    highlightTile.setAttribute('aria-hidden', String(!isOpen));

    if (!isOpen) {
      setExperienceHighlightExpanded(false);
      if (animateClose) {
        highlightTile.classList.add('is-closing');
        window.setTimeout(() => {
          highlightTile.classList.remove('is-closing');
        }, 520);
      } else {
        highlightTile.classList.remove('is-closing');
      }
    }
  }

  if (highlightCloseButton) {
    highlightCloseButton.addEventListener('click', (event) => {
      event.preventDefault();
      experienceHighlightDismissed = true;
      setExperienceHighlightState(false, false);
    });
  }

  if (highlightTile && highlightToggle) {
    highlightToggle.addEventListener('click', () => {
      setExperienceHighlightExpanded(!highlightTile.classList.contains('is-expanded'));
    });
    document.addEventListener('click', (event) => {
      if (!highlightTile.contains(event.target)) setExperienceHighlightExpanded(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !highlightTile.classList.contains('is-expanded')) return;
      if (highlightTile.contains(document.activeElement)) highlightToggle.focus({ preventScroll: true });
      setExperienceHighlightExpanded(false);
    });
  }

  const highlightCtaButton = document.getElementById('minsait-highlight-cta');
  if (highlightCtaButton) {
    highlightCtaButton.addEventListener('click', (event) => {
      event.preventDefault();
      window.location.href = 'minsait.html';
    });
  }

  if (experienceSection && highlightTile) {
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const syncHighlight = (isActive) => {
      const isOpen = highlightTile.classList.contains('is-open');

      if (isActive && !experienceHighlightDismissed) {
        setExperienceHighlightState(true, false);
      } else if (isOpen && !experienceHighlightDismissed) {
        setExperienceHighlightState(false, true);
      } else {
        setExperienceHighlightState(false, false);
      }
      if (!isActive) {
        experienceHighlightDismissed = false;
      }
    };

    if ('IntersectionObserver' in window) {
      const highlightObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          syncHighlight(entry.isIntersecting && entry.intersectionRatio >= 0.35);
        });
      }, {
        threshold: [0.25, 0.35, 0.5],
        rootMargin: '0px 0px -8% 0px'
      });

      highlightObserver.observe(experienceSection);
    } else {
      syncHighlight(true);
    }

    if (reducedMotion && !experienceHighlightDismissed) {
      setExperienceHighlightState(true);
    }
  }

  // Hace clicables los iconos de welcome sin usar <a> para no alterar estilos.
  try {
    const welcomeIconItems = document.querySelectorAll('#welcome-section .welcome-icons li[data-url]');
    welcomeIconItems.forEach(item => {
      if (item.dataset.linkListenerAttached) return;
      item.style.cursor = 'pointer';
      item.addEventListener('click', () => {
        const url = item.dataset.url;
        if (url) window.open(url, '_blank', 'noopener,noreferrer');
      });
      item.dataset.linkListenerAttached = '1';
    });
  } catch (e) {
    console.warn('welcome icon link binding error', e);
  }

}

function verifyMax768pxWidth() {
  return window.matchMedia("(max-width: 768px)").matches;
}

/* Paginación por secciones.
   Escritorio: la rueda, el teclado y las pestañas llevan de sección en sección, y
   cualquier otro scroll (barra, foco, buscar en la página) acaba encajado en una.
   Móvil: scroll libre; aquí solo se marca la sección activa. */
function initSectionPaging() {
  const sections = Array.from(document.querySelectorAll('main > section'));
  const links = Array.from(document.querySelectorAll('#sidebar a[href^="#"], #sidebar2 a[href^="#"]'));
  const tabs = Array.from(document.querySelectorAll('#sidebar2 li'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasScrollEnd = 'onscrollend' in window;
  const WHEEL_LOCK_MS = 500;

  let current = -1;
  let animating = false;
  let animationTimer = null;
  let resizing = false;
  let resizeTimer = null;
  let idleTimer = null;
  let lastStep = 0;
  let lastWheelAt = 0;
  let lastWheelSize = 0;
  let touchStart = null;

  if (!sections.length) return;

  const isMobile = () => verifyMax768pxWidth();
  const isTall = (section) => section.offsetHeight > window.innerHeight + 2;

  // La sección que ocupa el centro de la ventana. Comparar con el borde superior
  // fallaba con el escalado de Windows, donde scrollY queda en 899,2 y no en 900.
  function sectionInView() {
    const middle = window.scrollY + window.innerHeight / 2;
    let found = 0;
    sections.forEach((section, index) => {
      if (middle >= section.offsetTop) found = index;
    });
    return found;
  }

  // Las pestañas ya pasadas salen por arriba. Depende solo de la sección activa y
  // no de medidas tomadas al cargar, así que recargar a media página no las descoloca.
  function paintTabs() {
    tabs.forEach((tab, index) => {
      const passed = index < current;
      tab.style.transform = passed ? 'translateY(calc(-100vh - 300px))' : 'translateY(0)';
      tab.style.pointerEvents = passed ? 'none' : 'auto';
      tab.classList.toggle('pasada', passed);
    });
  }

  function setActive(index, writeUrl = true) {
    if (index === current) return;
    current = index;
    sections[index].classList.add('vista');
    sections.forEach((section, i) => section.classList.toggle('activa', i === index));
    const id = sections[index].id;
    activeSectionId = id;
    links.forEach((link) => {
      const isActive = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('active-section', isActive);
      if (isActive) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    paintTabs();
    updateSEOForSection(id);
    if (writeUrl) {
      const url = index === 0 ? location.pathname + location.search : `#${id}`;
      try { history.replaceState(null, '', url); } catch (e) {}
    }
  }

  function goTo(index, instant = false) {
    const target = Math.max(0, Math.min(index, sections.length - 1));
    const top = sections[target].offsetTop;
    setActive(target);
    clearTimeout(animationTimer);
    if (Math.abs(window.scrollY - top) <= 1) {
      animating = false;
      return;
    }
    if (instant || reducedMotion.matches) {
      animating = false;
      window.scrollTo({ top, behavior: 'instant' });
      return;
    }
    animating = true;
    window.scrollTo({ top, behavior: 'smooth' });
    // Red de seguridad por si el scroll se interrumpe y no llega a su destino
    animationTimer = setTimeout(() => {
      animating = false;
      settle();
    }, 1400);
  }

  function step(direction) {
    const target = current + direction;
    if (target < 0 || target >= sections.length) return;
    lastStep = performance.now();
    goTo(target);
  }

  // Encaja la vista cuando el usuario suelta el scroll entre dos secciones
  function settle() {
    if (animating || resizing || modalOpened) return;
    const index = sectionInView();
    setActive(index);
    if (isMobile()) return;
    const section = sections[index];
    if (isTall(section)) {
      const start = section.offsetTop;
      const end = start + section.offsetHeight - window.innerHeight;
      if (window.scrollY >= start && window.scrollY <= end) return;
    }
    goTo(index);
  }

  function onScroll() {
    if (resizing || modalOpened) return;
    if (!animating) setActive(sectionInView());
    if (!hasScrollEnd) {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(onScrollEnd, 180);
    }
  }

  function onScrollEnd() {
    if (animating) {
      // Un scroll interrumpido también avisa: solo vale si ha llegado
      if (Math.abs(window.scrollY - sections[current].offsetTop) > 2) return;
      clearTimeout(animationTimer);
      animating = false;
    }
    settle();
  }

  // ¿Queda contenido por ver dentro de una sección más alta que la ventana?
  function hasRoom(direction) {
    const section = sections[current];
    if (!isTall(section)) return false;
    const start = section.offsetTop;
    const end = start + section.offsetHeight - window.innerHeight;
    return direction > 0 ? window.scrollY < end - 1 : window.scrollY > start + 1;
  }

  function onWheel(event) {
    // Ctrl + rueda es el zoom del navegador
    if (isMobile() || event.ctrlKey) return;
    const size = Math.abs(event.deltaY);
    const direction = Math.sign(event.deltaY);
    if (!modalOpened && !animating && direction && hasRoom(direction)) return;
    event.preventDefault();

    const now = performance.now();
    const newGesture = now - lastWheelAt > 120;
    // La inercia de un trackpad va a menos; una rueda que sigue girando, no
    const stillPushing = size >= 40 && size >= lastWheelSize;
    lastWheelAt = now;
    lastWheelSize = size;

    if (modalOpened || size < 4 || now - lastStep < WHEEL_LOCK_MS) return;
    if (newGesture || stillPushing) step(direction);
  }

  function onKeyDown(event) {
    if (isMobile() || modalOpened || event.defaultPrevented) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === ' ' && event.target.closest('a, button, input, textarea, select')) return;

    const direction = {
      ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': event.shiftKey ? -1 : 1
    }[event.key];

    if (direction) {
      if (!animating && hasRoom(direction)) return;
      event.preventDefault();
      if (!event.repeat || performance.now() - lastStep > WHEEL_LOCK_MS) step(direction);
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      goTo(event.key === 'Home' ? 0 : sections.length - 1);
    }
  }

  function onTouchStart(event) {
    touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }

  function onTouchMove(event) {
    if (isMobile() || modalOpened || !touchStart) return;
    const diffX = event.touches[0].clientX - touchStart.x;
    const diffY = event.touches[0].clientY - touchStart.y;
    if (Math.abs(diffY) < 50 || Math.abs(diffY) < Math.abs(diffX)) return;
    if (hasRoom(diffY < 0 ? 1 : -1)) return;
    touchStart = null; // un gesto, una sección
    step(diffY < 0 ? 1 : -1);
  }

  function onLinkClick(event) {
    const id = event.currentTarget.getAttribute('href').slice(1);
    const index = sections.findIndex((section) => section.id === id);
    if (index < 0) return;
    event.preventDefault();
    goTo(index);
  }

  // Al cambiar el tamaño de la ventana se conserva la sección en la que estabas
  function onResize() {
    if (isMobile()) return;
    resizing = true;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resizing = false;
      goTo(current, true);
    }, 120);
  }

  // Tabular hasta un enlace de otra sección lleva a esa sección
  function onFocusIn(event) {
    if (isMobile() || modalOpened) return;
    const index = sections.findIndex((section) => section.contains(event.target));
    if (index >= 0 && index !== current) goTo(index);
  }

  // Posición inicial: la de la URL, sin animación y sin animar tampoco las pestañas
  function restore() {
    const fromHash = sections.findIndex((section) => `#${section.id}` === location.hash);
    if (isMobile()) {
      setActive(sectionInView(), false);
      return;
    }
    goTo(fromHash >= 0 ? fromHash : 0, true);
  }

  // En escritorio la posición la pone la URL; en móvil, el navegador, que recuerda
  // el punto exacto dentro de la sección.
  function applyScrollRestoration() {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = isMobile() ? 'auto' : 'manual';
    }
  }

  applyScrollRestoration();
  document.documentElement.classList.add('tabs-sin-animar', 'con-trazos');
  restore();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.documentElement.classList.remove('tabs-sin-animar');
  }));

  // Volver con el botón Atrás puede traer la página congelada a mitad de un scroll
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    animating = false;
    resizing = false;
    settle();
  });
  window.addEventListener('hashchange', () => {
    const index = sections.findIndex((section) => `#${section.id}` === location.hash);
    if (index >= 0) goTo(index);
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  if (hasScrollEnd) window.addEventListener('scrollend', onScrollEnd);
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('focusin', onFocusIn);
  window.matchMedia('(max-width: 768px)').addEventListener('change', applyScrollRestoration);
  links.forEach((link) => link.addEventListener('click', onLinkClick));
}

let darkMode = false;
let degree = 0;
let degreeLang = 0;

const FALLBACK_TRANSLATIONS = {
  es: {
    about: {
      title: "Sobre Mí",
      description: "Soy ingeniero de software full-stack con experiencia en el desarrollo de aplicaciones empresariales usando Java, Spring Boot, Angular y microservicios, contribuyendo actualmente a la transformación digital del sector educativo en la Generalitat Valenciana a través de Minsait."
    },
    certificates: {
      title: "Mis Certificados",
      efset: "Inglés C1",
      responsive: "Responsive Web Design",
      frontend: "Arquitectura Frontend",
      degree: "Ingeniería Informática - UNED",
      c1ModalTitle: "Certificado Inglés C1",
      c1ModalDesc: "Por privacidad no puedo exponer en internet mi certificado de Inglés C1. En un proceso avanzado de entrevista estaré encantado de adjuntarlo.",
      c1ModalDismiss: "Entendido",
      degreeModalTitle: "Título de Ingeniería Informática",
      degreeModalDesc: "Por privacidad no puedo exponer en internet mi título de Ingeniería Informática. En un proceso avanzado de entrevista estaré encantado de adjuntarlo.",
      degreeModalDismiss: "Entendido"
    },
    contact: {
      title: "Contacto",
      call: "Llamarme: 634 437 545",
      whatsapp: "Enviarme un WhatsApp",
      email: "edugar130@gmail.com",
      linkedin: "Mi perfil en LinkedIn"
    },
    experience: {
      title: "Experiencia laboral",
      liveLabel: "Experiencia total en el sector",
      timelineTitle: "Cronograma profesional",
      detailsCta: "Ver detalle",
      highlight: {
        kicker: "Experiencia destacada",
        title: "Minsait (Indra Group)",
        subtitle: "Tecnología de gran escala con foco en calidad, seguridad y entrega constante.",
        description: "Trabajo en sistemas empresariales para sector público, cuidando cada detalle para que el producto sea sólido, útil y mantenible.",
        badge: "IBM Partner",
        meta: "Sector público · software de alto impacto",
        cta: "Quiero saber más",
        ibmLink: "Ver perfil de partner de IBM"
      },
      minsait: {
        title: "Minsait",
        role: "Ingeniero de Software",
        period: "ene. 2024 - actualidad"
      },
      balearia: {
        title: "Baleària",
        role: "Becario Full-Stack",
        period: "nov. 2023 - ene. 2024"
      },
      arribaia: {
        title: "ArribaIA",
        role: "Fundador y responsable técnico",
        period: "sept. 2025 - actualidad"
      },
      siteCta: "Visitar la web (se abre en otra pestaña)",
      today: "Hoy",
      goal: "Ingeniero sénior"
    },
    projects: {
      title: "Proyectos destacados",
      itur: "Estudio y hábitos",
      inventory: "Gestor de Inventario",
      compiler: "Compilador desde cero",
      veritas: "Descubre tu Verdad",
      vosvil: "Concierge de lujo",
      arribaia: "ArribaIA GEO"
    },
    skills: {
      title: "Habilidades",
      description: "Experiencia en Java, Spring Boot, Angular, SQL, JavaScript, TypeScript, CSS, y HTML. Competente en React.js, Bootstrap, Redux y desarrollo de APIs RESTful. Familiarizado con Docker, Git, metodologías ágiles y herramientas como Jira y Slack."
    },
    welcome: {
      title: "Bienvenid@ a mi Portafolio",
      description: "¡Hola! Soy Eduardo García Romera, ingeniero informático y apasionado por la tecnología. Aquí encontrarás una muestra de mis proyectos y habilidades.",
      cv: "Descargar mi CV"
    }
  },
  en: {
    about: {
      title: "About Me",
      description: "I am a full-stack software engineer with experience developing enterprise applications using Java, Spring Boot, Angular, and microservices. I am currently contributing to the digital transformation of the education sector in the public sector of Valencia through Minsait."
    },
    certificates: {
      title: "My Certificates",
      efset: "Advanced English C1",
      responsive: "Responsive Web Design",
      frontend: "Frontend Architecture",
      degree: "Computer Engineering - UNED",
      c1ModalTitle: "English Certificate - C1",
      c1ModalDesc: "For privacy reasons, I cannot publish my C1 English certificate online. In an advanced interview stage, I will be happy to provide it.",
      c1ModalDismiss: "Dismiss",
      degreeModalTitle: "Computer Engineering Degree",
      degreeModalDesc: "For privacy reasons, I cannot publish my engineering degree online. In an advanced interview stage, I will be happy to provide it.",
      degreeModalDismiss: "Dismiss"
    },
    contact: {
      title: "Contact",
      description: "Let’s talk! You can reach me through the following channels:",
      call: "Call me: 634 437 545",
      whatsapp: "Send me a WhatsApp",
      email: "edugar130@gmail.com",
      linkedin: "My LinkedIn profile"
    },
    experience: {
      title: "Work Experience",
      liveLabel: "Total experience in the sector",
      timelineTitle: "Professional timeline",
      detailsCta: "View details",
      highlight: {
        kicker: "Featured experience",
        title: "Minsait (Indra Group)",
        subtitle: "Large-scale technology focused on quality, security, and steady delivery.",
        description: "I work on enterprise systems for the public sector, taking care of every detail so the product is solid, useful, and maintainable.",
        badge: "IBM Partner",
        meta: "Public sector · high-impact software",
        cta: "I want to know more",
        ibmLink: "View IBM partner profile"
      },
      minsait: {
        title: "Minsait",
        role: "Software Engineer",
        period: "Jan 2024 - Present"
      },
      balearia: {
        title: "Baleària",
        role: "Full-Stack Intern",
        period: "Nov 2023 - Jan 2024"
      },
      arribaia: {
        title: "ArribaIA",
        role: "Founder and technical lead",
        period: "Sept 2025 - Present"
      },
      siteCta: "Visit website (opens in a new tab)",
      today: "Today",
      goal: "Senior engineer"
    },
    projects: {
      title: "Featured Projects",
      itur: "Study & Habits",
      inventory: "Inventory Manager",
      compiler: "Compiler from Scratch",
      veritas: "Discover Your Truth",
      vosvil: "Luxury Concierge",
      arribaia: "ArribaIA GEO"
    },
    skills: {
      title: "Skills",
      description: "Experience with Java, Spring Boot, Angular, SQL, JavaScript, TypeScript, CSS, and HTML. Proficient in React.js, Bootstrap, Redux, and RESTful API development. Familiar with Docker, Git, agile methodologies, and tools like Jira and Slack."
    },
    welcome: {
      title: "Welcome to My Portfolio",
      description: "Hi! I'm Eduardo García Romera, a computer engineer passionate about technology. Here you'll find a showcase of my projects and skills.",
      cv: "Download My CV"
    }
  }
};
 

function loadLanguage(lang) {
  console.log(`Loading language: ${lang}`);
  // La versión pública de Itur se abre en el mismo idioma que el portfolio
  const iturLink = document.getElementById('itur-link');
  if (iturLink) {
    iturLink.href = `https://portatron.taild9c721.ts.net/itur/?lang=${lang === 'es' ? 'es' : 'en'}`;
  }
  fetch(`assets/${lang}.json`)
    .then(response => {
      if (!response.ok) {
        throw new Error(`Failed to load language file: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      applyTranslations(data);
    })
    .catch(error => {
      console.warn('Falling back to embedded translations:', error);
      const fallback = FALLBACK_TRANSLATIONS[lang] || FALLBACK_TRANSLATIONS.es;
      applyTranslations(fallback);
    });
}

function applyTranslations(data) {
  // Solo al cambiar de idioma a mano, no en la primera carga
  if (fadeOnTranslation) {
    fadeOnTranslation = false;
    const root = document.documentElement;
    root.classList.add('cambia-idioma');
    setTimeout(() => root.classList.remove('cambia-idioma'), 360);
  }
  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && typeof value === 'string') {
      el.textContent = value;
    }
  };

  document.querySelector('#welcome-section h1').textContent = data.welcome.title;
  document.querySelector('#welcome-section p').textContent = data.welcome.description;
  setText('cv_text', data.welcome.cv);

  document.querySelector('#about h2').textContent = data.about.title;
  document.querySelector('#about p').textContent = data.about.description;
  if (data.about.social) {
    document.querySelector('#social a[href*="linkedin"]').setAttribute('aria-label', data.about.social.linkedin);
    document.querySelector('#social a[href*="github"]').setAttribute('aria-label', data.about.social.github);
  }

  document.querySelector('#skills h2').textContent = data.skills.title;
  document.querySelector('#skills p').textContent = data.skills.description;

  document.querySelector('#projects h2').textContent = data.projects.title;
  setText('itur', data.projects.itur);
  setText('tfg', data.projects.inventory);
  setText('compilador', data.projects.compiler);
  setText('veritas', data.projects.veritas);
  setText('vosvil', data.projects.vosvil);
  setText('arribaia', data.projects.arribaia);

  setText('certificates-title', data.certificates.title);
  setText('ef-set', data.certificates.efset);
  setText('responsive-web-design', data.certificates.responsive);
  setText('arquitectura-frontend', data.certificates.frontend);
  setText('degree-uned', data.certificates.degree);
  // i18n for C1 modal
  if (data.certificates.c1ModalTitle) {
    const c1TitleEl = document.getElementById('c1-modal-title');
    if (c1TitleEl) c1TitleEl.textContent = data.certificates.c1ModalTitle;
  }
  if (data.certificates.c1ModalDesc) {
    const c1DescEl = document.getElementById('c1-modal-desc');
    if (c1DescEl) c1DescEl.textContent = data.certificates.c1ModalDesc;
  }
  if (data.certificates.c1ModalDismiss) {
    const c1DismissEl = document.getElementById('c1-modal-dismiss');
    if (c1DismissEl) c1DismissEl.textContent = data.certificates.c1ModalDismiss;
  }
  if (data.certificates.degreeModalTitle) {
    const degreeTitleEl = document.getElementById('degree-modal-title');
    if (degreeTitleEl) degreeTitleEl.textContent = data.certificates.degreeModalTitle;
  }
  if (data.certificates.degreeModalDesc) {
    const degreeDescEl = document.getElementById('degree-modal-desc');
    if (degreeDescEl) degreeDescEl.textContent = data.certificates.degreeModalDesc;
  }
  if (data.certificates.degreeModalDismiss) {
    const degreeDismissEl = document.getElementById('degree-modal-dismiss');
    if (degreeDismissEl) degreeDismissEl.textContent = data.certificates.degreeModalDismiss;
  }

  setText('experience-title', data.experience.title);
  setText('experience-live-label', data.experience.liveLabel);
  setText('experience-timeline-title', data.experience.timelineTitle);
  setText('minsait-highlight-kicker', data.experience.highlight.kicker);
  setText('minsait-highlight-title', data.experience.highlight.title);
  setText('minsait-highlight-subtitle', data.experience.highlight.subtitle);
  setText('minsait-highlight-description', data.experience.highlight.description);
  setText('minsait-highlight-badge', data.experience.highlight.badge);
  setText('minsait-highlight-meta', data.experience.highlight.meta);
  setText('minsait-highlight-cta', data.experience.highlight.cta);
  setText('minsait-ibm-link-text', data.experience.highlight.ibmLink);
  setText('minsait-mobile-badge', data.experience.highlight.badge);
  setText('minsait-link-title', data.experience.minsait.title);
  setText('minsait-link-role', data.experience.minsait.role);
  setText('balearia-link-title', data.experience.balearia.title);
  setText('balearia-link-role', data.experience.balearia.role);
  setText('arribaia-link-title', data.experience.arribaia.title);
  setText('arribaia-link-role', data.experience.arribaia.role);
  setText('timeline-minsait-period', data.experience.minsait.period);
  setText('timeline-balearia-period', data.experience.balearia.period);
  setText('timeline-arribaia-period', data.experience.arribaia.period);
  setText('timeline-today', data.experience.today);
  setText('timeline-goal', data.experience.goal);
  setText('minsait-link-cta', data.experience.detailsCta);
  setText('balearia-link-cta', data.experience.detailsCta);
  setText('arribaia-link-cta', data.experience.siteCta);

  document.querySelector('#contact h2').textContent = data.contact.title;
  setText('phone-text', data.contact.call);
  setText('whatsapp-text', data.contact.whatsapp);
  setText('email-text', data.contact.email);
  setText('linkedin-text', data.contact.linkedin);

  updateExperienceCounter();
  updateTimelineDurations();
}

function daysInMonthUTC(year, monthIndex) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function getCalendarDiff(startDate, endDate) {
  let years = endDate.getUTCFullYear() - startDate.getUTCFullYear();
  let months = endDate.getUTCMonth() - startDate.getUTCMonth();
  let days = endDate.getUTCDate() - startDate.getUTCDate();
  let hours = endDate.getUTCHours() - startDate.getUTCHours();
  let minutes = endDate.getUTCMinutes() - startDate.getUTCMinutes();
  let seconds = endDate.getUTCSeconds() - startDate.getUTCSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }

  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }

  if (hours < 0) {
    hours += 24;
    days -= 1;
  }

  if (days < 0) {
    const previousMonth = (endDate.getUTCMonth() - 1 + 12) % 12;
    const previousMonthYear = previousMonth === 11 ? endDate.getUTCFullYear() - 1 : endDate.getUTCFullYear();
    days += daysInMonthUTC(previousMonthYear, previousMonth);
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  return { years, months, days, hours, minutes, seconds };
}

function pluralize(value, singular, plural) {
  return `${value} ${value === 1 ? singular : plural}`;
}

function formatExperienceCounter(diff, lang) {
  if (lang === 'en') {
    return `${pluralize(diff.years, 'year', 'years')} ${pluralize(diff.months, 'month', 'months')}`;
  }

  return `${pluralize(diff.years, 'año', 'años')} ${pluralize(diff.months, 'mes', 'meses')}`;
}

function getCurrentLang() {
  return (localStorage.getItem('preferredLang') || document.documentElement.lang || 'es').toLowerCase().startsWith('en') ? 'en' : 'es';
}

function updateExperienceCounter() {
  const counterEl = document.getElementById('experience-live-counter');
  if (!counterEl) return;

  const startText = counterEl.dataset.sectorStart;
  if (!startText) return;

  const startDate = new Date(startText);
  const now = new Date();
  const lang = getCurrentLang();

  if (Number.isNaN(startDate.getTime())) return;

  const diff = getCalendarDiff(startDate, now);
  counterEl.textContent = formatExperienceCounter(diff, lang);
}

function initExperienceCounter() {
  if (!document.getElementById('experience-live-counter')) return;
  if (experienceCounterInterval) {
    clearInterval(experienceCounterInterval);
  }
  updateExperienceCounter();
  experienceCounterInterval = setInterval(updateExperienceCounter, 1000);
}

function formatDuration(diff, lang) {
  const [year, years, month, months, and] = lang === 'en'
    ? ['year', 'years', 'month', 'months', 'and']
    : ['año', 'años', 'mes', 'meses', 'y'];
  const parts = [];
  if (diff.years) parts.push(pluralize(diff.years, year, years));
  if (diff.months || !diff.years) parts.push(pluralize(diff.months, month, months));
  return parts.join(` ${and} `);
}

// Duración de cada puesto y, en --m, el hueco que deja debajo: la raíz de los
// meses que pasan hasta que empieza el siguiente (el último, hasta hoy)
function updateTimelineDurations() {
  const jobs = Array.from(document.querySelectorAll('.tl .puesto'));
  const lang = getCurrentLang();
  const now = new Date();

  jobs.forEach((job, index) => {
    const start = new Date(job.dataset.start);
    const end = job.dataset.end ? new Date(job.dataset.end) : now;
    const next = jobs[index + 1] ? new Date(jobs[index + 1].dataset.start) : now;
    const gap = getCalendarDiff(start, next);
    job.style.setProperty('--m', Math.sqrt(gap.years * 12 + gap.months).toFixed(2));
    job.querySelector('.tl-duracion').textContent = formatDuration(getCalendarDiff(start, end), lang);
  });
}

/* Cronograma: línea recta con una bifurcación para ArribaIA.
   La línea se traza de arriba abajo al llegar a la sección, y cada pieza recibe en
   --q (de 0 a 1) cuánto lleva dibujado; el resto es CSS. Sin JavaScript --q vale 1. */
function initTimeline() {
  const list = document.querySelector('.tl');
  if (!list) return;

  const [trunk, branch, future] = list.querySelectorAll('.tl-trazo path');
  const items = Array.from(list.querySelectorAll('li'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DRAW_MS = 1900;
  // El boli llega a la meta al 80 % del tiempo; el resto es para que la meta aparezca
  const PEN_SPEED = 1.25;
  const ITEM_SPAN = 0.25;

  let layout = null;
  let drawn = 0;
  let target = 0;
  let lastFrame = 0;
  let running = false;

  const clamp = (value) => Math.max(0, Math.min(1, value));

  // Alturas de la rama a intervalos iguales de su longitud. En las curvas hay más línea
  // que altura: con esto la rama se dibuja a la par de la principal.
  function heightsAlong(path) {
    const length = path.getTotalLength();
    const steps = Math.max(2, Math.round(length / 3));
    return Array.from({ length: steps + 1 }, (_, index) => path.getPointAtLength(length * index / steps).y);
  }

  function portionAbove(heights, y) {
    const index = heights.findIndex((height) => height > y);
    if (index <= 0) return index < 0 ? 1 : 0;
    const from = heights[index - 1];
    return (index - 1 + (y - from) / (heights[index] - from)) / (heights.length - 1);
  }

  // offsetTop/offsetLeft y no getBoundingClientRect: dan el tamaño final aunque el
  // logotipo esté todavía encogido
  function centerOf(element) {
    let x = element.offsetWidth / 2;
    let y = element.offsetHeight / 2;
    for (let node = element; node && node !== list; node = node.offsetParent) {
      x += node.offsetLeft;
      y += node.offsetTop;
    }
    const half = element.offsetHeight / 2;
    return { x, y, top: y - half, bottom: y + half };
  }

  function measure() {
    if (!list.offsetHeight) return;
    const marks = items.map((item) => centerOf(item.querySelector('.tl-logo, .tl-punto')));
    const [today, goal] = marks.slice(-2);
    const { x, y: start } = marks[0];

    layout = {
      marks,
      start,
      height: goal.y - start,
      today: today.y,
      future: { x, from: today.bottom + 6, to: goal.top - 5 },
      branch: null
    };
    trunk.setAttribute('d', `M${x} ${start}V${today.y}`);

    // La rama sale de la principal, baja en paralelo y vuelve justo antes de «Hoy»
    const index = items.findIndex((item) => item.classList.contains('par'));
    if (index > 0) {
      const mark = marks[index];
      const from = Math.max(marks[index - 1].bottom + 2, mark.top - 46);
      const bend = (mark.top - from) * 0.62;
      const to = today.top - 8;
      const back = Math.min(44, Math.max(16, to - mark.bottom));
      branch.setAttribute('d',
        `M${x} ${from}C${x} ${from + bend} ${mark.x} ${mark.top - bend} ${mark.x} ${mark.top}` +
        `V${to - back}C${mark.x} ${to - back * 0.38} ${x} ${to - back * 0.62} ${x} ${to}`
      );
      layout.branch = heightsAlong(branch);
    }
    paint();
  }

  function paint() {
    if (!layout) return;
    const progress = drawn * PEN_SPEED;
    const pen = layout.start + progress * layout.height;
    const { x, from, to } = layout.future;
    trunk.style.setProperty('--q', clamp((pen - layout.start) / (layout.today - layout.start)).toFixed(4));
    if (layout.branch) branch.style.setProperty('--q', portionAbove(layout.branch, pen).toFixed(4));
    future.setAttribute('d', pen > from ? `M${x} ${from}V${Math.min(pen, to).toFixed(1)}` : '');
    items.forEach((item, index) => {
      const reached = (layout.marks[index].y - layout.start) / layout.height;
      item.style.setProperty('--q', clamp((progress - reached) / ITEM_SPAN).toFixed(4));
    });
  }

  function frame(now) {
    drawn = Math.min(target, drawn + Math.max(0, Math.min(50, now - lastFrame)) / DRAW_MS);
    lastFrame = now;
    paint();
    running = drawn < target;
    if (running) requestAnimationFrame(frame);
  }

  // visible: parte del cronograma a la vista o, si es más alto que la pantalla, parte
  // de la pantalla que llena. A medias se dibuja a medias; solo se borra al salir del todo.
  function onVisibility(visible) {
    if (reducedMotion.matches) {
      drawn = target = 1;
      paint();
    } else if (!visible) {
      drawn = target = 0;
      paint();
    } else {
      target = Math.max(target, clamp((visible - 0.25) / 0.7));
      if (drawn < target && !running) {
        running = true;
        lastFrame = performance.now();
        requestAnimationFrame(frame);
      }
    }
  }

  updateTimelineDurations();
  measure();

  // También cada fila: cambiar de idioma puede moverlas sin que cambie el alto total
  const resizeObserver = new ResizeObserver(measure);
  [list, ...items].forEach((element) => resizeObserver.observe(element));

  new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    const viewport = entry.rootBounds ? entry.rootBounds.height : window.innerHeight;
    const full = Math.min(entry.boundingClientRect.height, viewport);
    onVisibility(entry.isIntersecting && full ? entry.intersectionRect.height / full : 0);
  }, { threshold: Array.from({ length: 41 }, (_, index) => index / 40) }).observe(list);
}

// Popups estilo post-it: reutilizan la animación de "experiencia destacada"
// (peel-in/out) para el certificado C1 y el título de grado. Sin overlay de
// fondo, igual que el post-it de experiencia, pero pausan la paginación por
// secciones mientras están abiertos.
function updatePostitOpenState() {
  const anyOpen = document.querySelector('.postit-popup.is-open') !== null;
  modalOpened = anyOpen;
  try {
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  } catch (e) {}
}

function openPostit(id, event) {
  if (event) event.stopPropagation();
  const tile = document.getElementById(id);
  if (!tile) return;
  tile.classList.remove('is-closing');
  tile.classList.add('is-open', 'is-visible');
  tile.setAttribute('aria-hidden', 'false');
  updatePostitOpenState();
  try {
    const focusable = tile.querySelector('button, a, [tabindex]');
    if (focusable) focusable.focus();
  } catch (e) {}
}

function closePostit(id) {
  const tile = document.getElementById(id);
  if (!tile || !tile.classList.contains('is-open')) return;
  tile.classList.remove('is-open', 'is-visible');
  tile.classList.add('is-closing');
  tile.setAttribute('aria-hidden', 'true');
  updatePostitOpenState();
  window.setTimeout(() => {
    tile.classList.remove('is-closing');
  }, 520);
}

document.querySelectorAll('.postit-popup').forEach((tile) => {
  const closeBtn = tile.querySelector('.experience-highlight-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', (event) => {
      event.preventDefault();
      closePostit(tile.id);
    });
  }
  const actionBtn = tile.querySelector('.experience-highlight-action');
  if (actionBtn) {
    actionBtn.addEventListener('click', (event) => {
      event.preventDefault();
      closePostit(tile.id);
    });
  }
});

// Cerrar al pulsar fuera de la nota
window.addEventListener('click', function(event) {
  document.querySelectorAll('.postit-popup.is-open').forEach((tile) => {
    if (!tile.contains(event.target)) {
      closePostit(tile.id);
    }
  });
});

// Cerrar con la tecla Escape
window.addEventListener('keydown', function(event) {
  if (event.key === 'Escape') {
    document.querySelectorAll('.postit-popup.is-open').forEach((tile) => closePostit(tile.id));
  }
});

// Safe fallback to avoid errors if not provided elsewhere.
function updateSEOForSection(sectionId) {
  if (!sectionId) return;
  try {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const titleEl = section.querySelector('h1, h2, h3');
    if (titleEl) {
      document.title = titleEl.textContent + ' | Eduardo García Romera';
    }
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && section.querySelector('p')) {
      metaDesc.setAttribute('content', section.querySelector('p').textContent.slice(0, 150));
    }
  } catch (e) {
    // no-op: don't break the page
    console.warn('updateSEOForSection error', e);
  }
}

// Init when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
  