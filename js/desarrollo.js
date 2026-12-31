// Banco de pruebas: abre el portfolio real en dos marcos, PC y móvil.
(() => {
  const mandos = document.getElementById('mandos');
  const marcos = [...document.querySelectorAll('iframe')];
  const query = new URLSearchParams(location.search);

  if (location.protocol === 'file:') {
    document.getElementById('aviso').hidden = false;
    return;
  }

  const estado = { paleta: 'web', seccion: 'experience', tema: 'light', idioma: 'es' };
  for (const nombre of Object.keys(estado)) {
    const mando = mandos.elements[nombre];
    if ([...mando.options].some((o) => o.value === query.get(nombre))) estado[nombre] = query.get(nombre);
    mando.value = estado[nombre];
  }

  // Tema e idioma viajan por las mismas preferencias que usa el portfolio
  function guardar() {
    history.replaceState(null, '', '?' + new URLSearchParams(estado));
    localStorage.setItem('preferredTheme', estado.tema);
    localStorage.setItem('preferredLang', estado.idioma);
  }

  // Las paletas de prueba no están en la web: se cuelgan aquí, dentro de cada marco
  function pintar(marco) {
    const doc = marco.contentDocument;
    if (!doc.getElementById('paletas')) {
      doc.head.insertAdjacentHTML('beforeend', '<link id="paletas" rel="stylesheet" href="css/paletas.css">');
    }
    doc.documentElement.dataset.paleta = estado.paleta;
  }
  const recargar = () => marcos.forEach((marco) => marco.contentWindow.location.reload());

  mandos.addEventListener('change', (event) => {
    const { name, value } = event.target;
    estado[name] = value;
    guardar();
    if (name === 'seccion') {
      marcos.forEach((marco) => marco.contentDocument.getElementById(value)?.scrollIntoView({ behavior: 'instant' }));
    } else if (name === 'paleta') {
      marcos.forEach(pintar);
    } else {
      recargar();
    }
  });
  document.getElementById('recargar').addEventListener('click', recargar);

  function escalar() {
    // Primero el móvil: su ancho decide cuánto queda para el de PC
    [...marcos].reverse().forEach((marco) => {
      const caja = marco.parentElement;
      const [ancho, alto] = [Number(marco.width), Number(marco.height)];
      const escala = marco.closest('.pc') ? caja.clientWidth / ancho : Math.min(1, (innerWidth - 60) / ancho, 0.86);
      marco.style.transform = `scale(${escala})`;
      caja.style.height = `${alto * escala + (caja.offsetHeight - caja.clientHeight)}px`;
      if (!marco.closest('.pc')) caja.style.width = `${ancho * escala + 12}px`;
    });
  }

  guardar();
  escalar();
  new ResizeObserver(escalar).observe(document.querySelector('main'));
  new ResizeObserver(escalar).observe(document.querySelector('.pc .marco'));
  marcos.forEach((marco) => {
    marco.addEventListener('load', () => pintar(marco));
    marco.src = `index.html#${estado.seccion}`;
  });
})();
