// Translations
const translations = {
  es: {
    'hero.title': 'Veritas',
    'header.home': 'Inicio',
    'hero.subtitle': 'Sí, fue otro intento de hacer una app con IA. Este iba con cariño.',
    'hero.description': 'Con Rubén Romera nos propusimos algo simple: un diario para ponerle palabras a lo que sientes, con IA útil y sin postureo terapéutico.',
    'hero.features': 'Ver lo que construimos',
    'hero.demo': 'Ver el vídeo',
    'features.title': 'Lo que construimos',
    'features.subtitle': 'Un producto pequeño, con decisiones muy concretas: utilidad real, tono humano y cero drama técnico innecesario.',
    'features.personal': 'Espacio personal',
    'features.journal': 'Flujo de diario',
    'features.peopleevents': 'Contexto de personas y eventos',
    'features.vera': 'Vera integrada con tono cercano',
    'features.cards': 'Sistema de cards y recomendaciones',
    'premium.title': 'Lo técnico, sin vender humo',
    'premium.subtitle': 'Aquí va el resumen real de arquitectura: wrapper, contexto psicológico y privacidad total en móvil.',
    'premium.vera': 'Wrapper propio sobre DeepSeek para controlar prompts, tono y consistencia',
    'premium.evaluations': 'Contexto de perfil psicológico para respuestas más útiles y menos genéricas',
    'premium.report': 'Nada de guardar tu vida en nuestra BBDD: los datos y el diario vivían en tu móvil',
    'premium.insights': 'No era terapia: era autoayuda escrita para entenderte mejor',
    'demo.title': 'Así funcionaba Veritas',
    'demo.description': 'Escribías cómo te había ido el día, la app leía la entrada y te daba tres consejos. Después podías hablarlo con Vera, sacar una carta o apuntar a las personas que te importan.',
    'demo.label': 'Vídeo de Veritas en funcionamiento, un minuto, con música y sin voz',
    'how.title': 'Cómo lo construimos',
    'how.step1.title': 'Primero escuchar',
    'how.step1.desc': 'Partimos de casos reales: días buenos, días raros y días reguleros.',
    'how.step2.title': 'Luego iterar',
    'how.step2.desc': 'Ajustamos prompts y UX hasta que la app acompañara sin estorbar.',
    'how.step3.title': 'Privacidad por defecto',
    'how.step3.desc': 'Sin guardar datos personales en nuestra base de datos: todo se quedaba en el teléfono.',
    'how.step4.title': 'Honestidad de producto',
    'how.step4.desc': 'No terapia, no milagros: solo escritura guiada para autoayuda.',
    'faq.title': 'Preguntas que nos hacíamos nosotros',
    'faq.q1': '¿De verdad fue "otro intento" de app con IA?',
    'faq.a1': 'Sí, totalmente. Pero estaba hecho con cariño, con límites claros y con foco en utilidad de verdad.',
    'faq.q2': '¿Qué pintaba DeepSeek aquí?',
    'faq.a2': 'Usábamos un wrapper propio para controlar mejor contexto, estilo y seguridad de las respuestas.',
    'faq.q3': '¿Guardabais algo en vuestra BBDD?',
    'faq.a3': 'No. El diario y el contexto del usuario se quedaban en el móvil. Punto.',
    'faq.q4': '¿Era una herramienta terapéutica?',
    'faq.a4': 'No. Era una herramienta de autoayuda en formato diario para poner palabras a los sentimientos. No diagnosticaba ni sustituía la ayuda profesional.',
    'cta.title': 'Veritas, con los pies en la tierra',
    'cta.subtitle': 'Estuvo en la App Store entre 2025 y 2026. Ya no se puede descargar, pero el vídeo enseña cómo era.',
    'cta.video': 'Ver el vídeo',
    'cta.partner': 'Portfolio de Rubén Romera',
    'cta.contact': 'Contactar'
  },
  en: {
    'hero.title': 'Veritas',
    'hero.subtitle': 'Yes, it was another AI app attempt. This one was built with care.',
    'header.home': 'Home',
    'hero.description': 'Together with Ruben Romera, we built a journal app to help people put words to feelings, with useful AI and no fake therapeutic claims.',
    'hero.features': 'See what we built',
    'hero.demo': 'Watch the video',
    'features.title': 'What we built',
    'features.subtitle': 'A small product with very intentional decisions: real utility, human tone, and no unnecessary technical drama.',
    'features.personal': 'Personal space',
    'features.journal': 'Journal flow',
    'features.peopleevents': 'People and events context',
    'features.vera': 'Vera integrated with a close tone',
    'features.cards': 'Cards and recommendation system',
    'premium.title': 'Technical side, no hype',
    'premium.subtitle': 'A real architecture snapshot: DeepSeek wrapper, psychological profile context, and full on-device privacy.',
    'premium.vera': 'Custom wrapper on top of DeepSeek to control prompts, tone, and consistency',
    'premium.evaluations': 'Psychological profile context to generate less generic and more useful responses',
    'premium.report': 'We never stored your life in our DB: journal data stayed on your phone',
    'premium.insights': 'Not a therapy tool: a self-help journal to understand yourself better',
    'demo.title': 'How Veritas worked',
    'demo.description': 'You wrote about your day, the app read the entry and gave you three tips. Then you could talk it over with Vera, draw a card, or keep track of the people who matter to you.',
    'demo.label': 'Video of Veritas in use, one minute, with music and no voice-over',
    'how.title': 'How we built it',
    'how.step1.title': 'Listen first',
    'how.step1.desc': 'We started from real cases: good days, messy days, and weird days.',
    'how.step2.title': 'Then iterate',
    'how.step2.desc': 'We tuned prompts and UX until the app supported you without getting in your way.',
    'how.step3.title': 'Privacy by default',
    'how.step3.desc': 'No personal data stored in our database: everything stayed on device.',
    'how.step4.title': 'Product honesty',
    'how.step4.desc': 'No therapy claims, no miracles: guided journaling for self-help.',
    'faq.title': 'Questions we asked ourselves',
    'faq.q1': 'Was this really "another AI app attempt"?',
    'faq.a1': 'Yes, absolutely. But it was built with care, clear limits, and practical value in mind.',
    'faq.q2': 'Why DeepSeek here?',
    'faq.a2': 'We used a custom wrapper to better control context, style, and response safety.',
    'faq.q3': 'Did you store user data in your DB?',
    'faq.a3': 'No. Journal data and user context stayed on the phone. Full stop.',
    'faq.q4': 'Was it a therapeutic tool?',
    'faq.a4': 'No. It was a self-help journaling tool to put words to feelings. It did not diagnose or replace professional support.',
    'cta.title': 'Veritas, with feet on the ground',
    'cta.subtitle': 'It was on the App Store between 2025 and 2026. You can no longer download it, but the video shows what it was like.',
    'cta.video': 'Watch the video',
    'cta.partner': 'Ruben Romera portfolio',
    'cta.contact': 'Contact'
  }
};

const savedPreferredLang = (localStorage.getItem('preferredLang') || '').toLowerCase();
let currentLang = savedPreferredLang.startsWith('en') ? 'en' : 'es';

// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.documentElement.classList.add('dark');
  const logoImg = document.getElementById('logoImg');
  if (logoImg) {
    logoImg.src = 'img/Veritas/veritas-logo-dark.webp';
  }
}

themeToggle.addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
  const isDark = document.documentElement.classList.contains('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  //logo en modo oscuro
  const logoImg = document.getElementById('logoImg');
  if (isDark) {
    logoImg.src = 'img/Veritas/veritas-logo-dark.webp';
  } else {
    logoImg.src = 'img/Veritas/veritas-logo.webp';
  }
});

// Language Toggle
const langToggle = document.getElementById('langToggle');
const langText = document.getElementById('langText');

// Un vídeo por idioma. Si se cambia a mitad, sigue por el mismo segundo
function updateDemoVideo() {
  const video = document.getElementById('demoVideo');
  const src = `img/Veritas/veritas-demo-${currentLang}.mp4`;
  video.setAttribute('aria-label', translations[currentLang]['demo.label']);
  if (video.getAttribute('src') === src) return;
  const time = video.currentTime;
  const playing = !video.paused;
  video.poster = `img/Veritas/veritas-demo-${currentLang}.webp`;
  video.src = src;
  if (time > 0) video.addEventListener('loadedmetadata', () => { video.currentTime = time; }, { once: true });
  if (time > 0 || playing) video.load();
  if (playing) video.play().catch(() => {});
}

function updateLanguage() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[currentLang][key]) {
      el.textContent = translations[currentLang][key];
    }
  });
  updateDemoVideo();
  langText.textContent = currentLang === 'es' ? 'EN' : 'ES';
  document.documentElement.setAttribute('lang', currentLang);
  localStorage.setItem('preferredLang', currentLang);
}

langToggle.addEventListener('click', () => {
  currentLang = currentLang === 'es' ? 'en' : 'es';
  updateLanguage();
});

// Scroll Animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Back to Top Button
const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  if (window.scrollY > 600) {
    backToTop.classList.add('show');
  } else {
    backToTop.classList.remove('show');
  }
});

backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Smooth Scroll for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

updateLanguage();
