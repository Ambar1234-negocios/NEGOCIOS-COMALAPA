(() => {
  'use strict';

  const staging = window.ENTORNO?.ambiente === 'staging';

  const root = document.querySelector('#portada-demo');
  if (!root) return;
  const choices = [
    ['Bodega Aurrerá', '🛒'], ['Súper Willys', '🧺'], ['Carnicería', '🥩'],
    ['Farmacia', '💊'], ['Ferretería', '🛠️'], ['Otro', '📦']
  ];

  // El renderizador recibe productos listos para mostrar. La fuente futura
  // deberá seleccionar productos publicados de catálogos elegibles.
  const demoProducts = [
    { name: 'Perfume ámbar', store: 'Perfumería Dicams', category: 'Perfumes', icon: '🧴', demo: true },
    { name: 'Camisa de lino', store: 'Shopping Morales', category: 'Ropa', icon: '👕', demo: true },
    { name: 'Aretes de aro', store: 'Fundación Dondé', category: 'Joyería', icon: '💎', demo: true },
    { name: 'Juego de puntas', store: 'Ferretería Horizonte', category: 'Herramientas', icon: '🛠️', price: 190, demo: true },
    { name: 'Reloj de correa', store: 'Relojería Brisa', category: 'Relojes', icon: '⌚', demo: true },
    { name: 'Bolso pequeño', store: 'Abazarlo Boutique', category: 'Accesorios', icon: '👜', demo: true }
  ];
  function orderProducts(products) {
    for (let index = products.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [products[index], products[other]] = [products[other], products[index]];
    }
    try {
      const previous = sessionStorage.getItem('tendencias-primer-producto');
      if (products.length > 1 && products[0].name === previous) {
        const other = 1 + Math.floor(Math.random() * (products.length - 1));
        [products[0], products[other]] = [products[other], products[0]];
      }
      if (products.length) sessionStorage.setItem('tendencias-primer-producto', products[0].name);
    } catch {
      // La selección sigue siendo aleatoria cuando el navegador bloquea el almacenamiento.
    }

  }

  const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
  const priceText = product => product.price == null ? 'Consultar precio' : money.format(product.price) + ' MXN';
  const modal = root.querySelector('dialog');
  const modalTitle = root.querySelector('#demo-modal-titulo');
  const form = root.querySelector('.demo-form');
  const detail = root.querySelector('.demo-detail');
  const result = root.querySelector('.demo-result');
  const resultStatus = result.querySelector('[role="status"]');
  const whatsapp = result.querySelector('.demo-whatsapp');
  const store = form.elements.tienda;

  function openDialog(title, panel) {
    modalTitle.textContent = title;
    for (const section of [form, detail, result]) section.hidden = section !== panel;
    modal.showModal();
  }

  const preference = form.elements.preferencia;
  const storeName = form.elements.tiendaNombre;
  const choiceField = form.querySelector('.demo-store-choice');
  const nameField = form.querySelector('.demo-store-name');
  const specificCategories = {
    Ferretería: { name: 'ferretería', example: 'Ej. taladro o tornillos' },
    Farmacia: { name: 'farmacia', example: 'Ej. gasas o vendas' },
    Carnicería: { name: 'carnicería', example: 'Ej. carne molida, bistec o chorizo' }
  };

  function updateStoreName() {
    const specific = !preference.disabled && preference.value === 'especifica';
    nameField.hidden = !specific;
    storeName.disabled = !specific;
    storeName.required = specific;
  }
  preference.addEventListener('change', updateStoreName);

  function openPurchase(label) {
    form.reset();
    store.value = label;
    const category = specificCategories[label];
    const butcher = label === 'Carnicería';
    const storeField = form.querySelector('.demo-store-field');
    storeField.hidden = Boolean(category);
    store.disabled = storeField.hidden;
    choiceField.hidden = !category;
    preference.disabled = !category;
    if (category) {
      choiceField.querySelector('span').textContent = '¿En qué ' + category.name + '?';
      nameField.querySelector('span').textContent = 'Nombre de la ' + category.name;
      preference.options[1].textContent = 'Indicar una ' + category.name + ' específica';
    }
    updateStoreName();
    form.querySelector('.demo-product-label').textContent = butcher ? '¿Qué productos quieres comprar?' : '¿Qué necesitas?';
    form.elements.necesidad.placeholder = category?.example ?? '';
    form.querySelector('.demo-quantity-label').textContent = butcher ? 'Cantidad o presupuesto' : 'Cantidad (opcional)';
    form.elements.cantidad.placeholder = butcher ? 'Ej. 1 kg o $100 de carne molida' : 'Ej. 2 bolsas';
    form.elements.cantidad.required = butcher;
    form.elements.cantidad.pattern = butcher ? '.*\\S.*' : '';
    if (!butcher) form.elements.cantidad.removeAttribute('pattern');
    openDialog((butcher ? 'Comprar en carnicería' : 'Compra por encargo') + (staging ? ' · DEMO' : ''), form);
    form.elements.necesidad.focus();
  }

  const shops = document.querySelector('#demo-compras-local .demo-shops');
  const track = shops.querySelector('.demo-shop-track');
  const mensajesCompra = {
    'Bodega Aurrerá': 'Hola, quiero realizar un pedido de Bodega Aurrerá.',
    'Súper Willys': 'Hola, quiero realizar un pedido de Súper Willys.',
    'Carnicería': 'Hola, quiero realizar un pedido de carnicería.',
    'Farmacia': 'Hola, quiero realizar un pedido de farmacia.',
    'Ferretería': 'Hola, quiero realizar un pedido de ferretería.',
    'Otro': 'Hola, quiero solicitar una compra por encargo.'
  };
  for (const [label, icon] of choices) {
    store.add(new Option(label, label));
    const link = document.createElement(staging ? 'button' : 'a');
    if (staging) link.type = 'button';
    else {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-disabled', 'true');
    }
    link.className = 'demo-shop';
    const symbol = document.createElement('span');
    symbol.setAttribute('aria-hidden', 'true');
    symbol.textContent = icon;
    link.append(symbol, label);
    link.dataset.shop = label;
    track.append(link);
  }

  for (const item of [...track.children]) {
    const copy = item.cloneNode(true);
    copy.tabIndex = -1;
    copy.setAttribute('aria-hidden', 'true');
    track.append(copy);
  }

  if (staging) {
    track.addEventListener('click', event => {
      const item = event.target.closest('[data-shop]');
      if (!item) return;
      resultStatus.textContent = 'WhatsApp simulado: ' + mensajesCompra[item.dataset.shop] + ' No se envió ningún mensaje.';
      openDialog('Compra por encargo · DEMO', result);
    });
  } else {
    // El contacto es el mismo que configura el panel maestro para Mandaditos.
    // Los enlaces se habilitan solo cuando existe un destino válido, sin abrir formularios.
    const contactos = window.ContactosExhibicion;
    const activarEnlaces = () => {
      const numero = contactos?.numero(contactos.actual?.mandaditos?.numero);
      if (numero) {
        for (const link of track.querySelectorAll('[data-shop]')) {
          link.href = 'https://wa.me/' + numero + '?text=' + encodeURIComponent(mensajesCompra[link.dataset.shop]);
          link.removeAttribute('aria-disabled');
        }
      } else {
        const aviso = document.createElement('p');
        aviso.className = 'demo-note';
        aviso.setAttribute('role', 'status');
        aviso.textContent = 'El contacto de Mandaditos no está disponible por el momento.';
        shops.after(aviso);
      }
    };
    Promise.resolve(contactos?.lista).then(activarEnlaces, activarEnlaces);
  }

  const online = document.querySelector('#demo-encargo button');
  store.add(new Option('Compra en línea', 'Compra en línea'));
  online?.addEventListener('click', () => openPurchase('Compra en línea'));

  const grid = root.querySelector('.demo-products');
  const cargarFotoTendencia=tarjeta=>{const img=tarjeta.querySelector('img[data-foto-tendencia]');if(!img)return;img.loading='eager';img.decoding='async';img.src=img.dataset.fotoTendencia;delete img.dataset.fotoTendencia;};
  const observadorTendencias='IntersectionObserver' in window?new IntersectionObserver((entries,observer)=>{for(const entry of entries){if(entry.isIntersecting){cargarFotoTendencia(entry.target);observer.unobserve(entry.target);}}},{threshold:0}):null;
  function renderTrends(products) {
    observadorTendencias?.disconnect();
    grid.replaceChildren();
    if (staging) orderProducts(products);
    grid.closest('section').hidden = !products.length;
    products.concat(products).forEach((product, index) => {
      const card = root.querySelector('#demo-product-template').content.cloneNode(true);
      const illustration = card.querySelector('.demo-illustration');
      if (product.photo) {
        const image = document.createElement('img');
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        if(observadorTendencias) image.dataset.fotoTendencia=product.photo;
        else image.src=product.photo;
        illustration.replaceChildren(image);
      } else {
        illustration.querySelector('span').textContent = product.icon;
      }
      card.querySelector('.demo-badge').hidden = !product.demo;
      card.querySelector('.demo-category').textContent = product.category;
      card.querySelector('h3').textContent = product.name;
      card.querySelector('.demo-store').textContent = product.store;
      card.querySelector('.demo-price').textContent = priceText(product);
      let button = card.querySelector('button');
      if (product.url) {
        card.firstElementChild.classList.add('demo-product-photo');
        card.querySelector('.demo-category').remove();
        card.querySelector('.demo-price').remove();
        const heading = card.querySelector('h3');
        const caption = document.createElement('p');
        caption.className = 'demo-caption';
        const productName = document.createElement('strong');
        productName.textContent = product.name.replace(/\s+calidad original$/i, '');
        const storeName = document.createElement('span');
        storeName.textContent = product.store;
        caption.append(productName, storeName);
        heading.replaceWith(caption);
        card.querySelector('.demo-store').remove();
        const link = document.createElement('a');
        link.className = 'demo-action demo-business-link';
        link.href = product.url;
        button.replaceWith(link);
        button = link;
      }
      if (index >= products.length) {
        card.firstElementChild.classList.add('demo-repeat');
        card.firstElementChild.setAttribute('aria-hidden', 'true');
        button.tabIndex = -1;
      }
      button.textContent = product.url ? 'Ver negocio' : (product.demo && product.price == null ? 'Consultar' : 'Ver producto');
      button.setAttribute('aria-label', product.url ? 'Ver negocio: ' + product.store + ' · ' + product.name : button.textContent + ': ' + product.name);
      if (!product.url) button.addEventListener('click', () => {
        detail.textContent = product.store + ' · ' + product.category + ' · ' + priceText(product) +
          (product.demo ? '. Ejemplo visual. La disponibilidad y el precio no están confirmados.' : '.');
        openDialog(product.name + (product.demo ? ' · DEMO' : ''), detail);
      });
      const elemento=card.firstElementChild;
      grid.append(card);
      if(product.photo)observadorTendencias?.observe(elemento);
    });
  }


  root.querySelector('.demo-all').addEventListener('click', event => {
    const expanded = grid.classList.toggle('demo-expanded');
    grid.scrollLeft = 0;
    event.currentTarget.setAttribute('aria-expanded', String(expanded));
    event.currentTarget.textContent = expanded ? 'Ver carrusel' : 'Ver todo';
  });

  // Desplazamiento continuo compatible con pantallas táctiles y altas tasas de refresco.
  function prepararCarrusel(fila, obtenerCopia, velocidad, expandido = () => false) {
    let pausaHasta = 0, presionado = false, posicion = 0, anterior, ultimoEscrito = null;
    const visible = () => {
      const r = fila.getBoundingClientRect();
      return fila.isConnected && r.width > 0 && r.height > 0 &&
        r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
    };
    const pausa = () => { pausaHasta = performance.now() + 1800; };
    fila.addEventListener('pointerdown', () => { presionado = true; pausa(); }, {passive:true});
    const soltar = () => { if (presionado) { presionado = false; pausa(); } };
    window.addEventListener('pointerup', soltar, {passive:true});
    window.addEventListener('pointercancel', soltar, {passive:true});
    // Algunos navegadores móviles mantienen :active tras un toque; no lo usamos como bloqueo.
    fila.addEventListener('touchend', soltar, {passive:true});
    fila.addEventListener('touchcancel', soltar, {passive:true});
    window.addEventListener('blur', soltar);
    fila.addEventListener('wheel', pausa, {passive:true});
    fila.addEventListener('keydown', pausa);
    function mover(tiempo) {
      const dt = Math.min(tiempo - (anterior ?? tiempo), 50);
      anterior = tiempo;
      const copia = obtenerCopia();
      if (copia && !document.hidden && visible() &&
          !modal.open && !expandido() && !presionado && tiempo >= pausaHasta &&
          !fila.querySelector(':focus-visible')) {
        const primero = fila.matches('.demo-shops') ? track.firstElementChild : fila.firstElementChild;
        const ciclo = primero ? copia.offsetLeft - primero.offsetLeft : 0;
        const maximo = fila.scrollWidth - fila.clientWidth;
        if (ciclo > 0 && maximo >= ciclo - 2) {
          // Acumular fracciones, escribir solo píxeles enteros y recuperar el desplazamiento manual.
          if (ultimoEscrito === null || Math.abs(fila.scrollLeft - ultimoEscrito) > 1) posicion = fila.scrollLeft;
          posicion = (posicion + dt * velocidad) % ciclo;
          const destino = Math.min(Math.floor(posicion), maximo);
          if (destino !== ultimoEscrito) {
            fila.scrollLeft = destino;
            ultimoEscrito = fila.scrollLeft;
          }
        }
      } else {
        posicion = fila.scrollLeft;
        ultimoEscrito = null;
      }
      requestAnimationFrame(mover);
    }
    requestAnimationFrame(mover);
  }
  prepararCarrusel(shops, () => track.children[choices.length], 0.035);
  prepararCarrusel(grid, () => grid.querySelector('.demo-repeat'), 0.045, () => grid.classList.contains('demo-expanded'));

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const preferenceValue = data.get('preferencia');
    const destination = preferenceValue === 'especifica'
      ? store.value + ' (' + data.get('tiendaNombre').trim() + ')'
      : store.value + (preferenceValue === 'cualquiera' ? ' (cualquiera disponible)' : '');
    const quantity = data.get('cantidad')?.trim();
    const need = data.get('necesidad').trim();
    const reference = data.get('referencia')?.trim();
    if (staging) {
      resultStatus.textContent = 'Solicitud simulada para ' + destination + ': ' + need +
        (quantity ? ' · Cantidad o presupuesto: ' + quantity : '') + '. No se envió ningún mensaje.';
    } else {
      const contacts = window.ContactosExhibicion;
      const number = contacts?.numero(contacts.actual.mandaditos.numero);
      if (number) {
        const lines = ['Hola, quiero solicitar una compra por encargo.', 'Tienda: ' + destination, 'Producto(s): ' + need];
        if (quantity) lines.push('Cantidad o presupuesto: ' + quantity);
        if (reference) lines.push('Referencia: ' + reference);
        whatsapp.href = 'https://wa.me/' + number + '?text=' + encodeURIComponent(lines.join('\n'));
        whatsapp.hidden = false;
      }
      resultStatus.textContent = number
        ? 'Tu lista está lista. Abre WhatsApp para revisar y enviar tu mensaje.'
        : 'El contacto de Mandaditos no está disponible por el momento.';
    }
    form.reset();
    form.hidden = true;
    result.hidden = false;
    resultStatus.focus();
  });

  modal.querySelector('.demo-close').addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => {
    form.reset();
    resultStatus.textContent = '';
    whatsapp.hidden = true;
    whatsapp.removeAttribute('href');
  });
  document.querySelector('#demo-compras-local').hidden = false;
  root.hidden = false;
  if (staging) {
    renderTrends(demoProducts);
  } else {
    grid.closest('section').hidden = true;
    cargaNegociosPublicados.then(() => {
      const byBusiness = [];
      const seen = new Set();
      for (const business of Object.values(negocios).flat()) {
        if (!business.slug || seen.has(business.slug) || business.activo === false ||
            !['visual', 'tecnico', 'digital'].includes(business.tipoCatalogo) ||
            business.catalogoServicios || ['comida', 'cat-comida-y-restaurantes'].includes(business.categoria)) continue;
        const products = (business.productos || []).filter(product =>
          product.enTendencias === true && product.disponible !== false && !product.eliminado &&
          product.nombre && !(business.seccionesOcultas || []).includes(product.seccion));
        if (!products.length) continue;

        seen.add(business.slug);
        orderProducts(products);
        byBusiness.push(products.slice(0, 3).map(product => {
          let photo = '';
          if (product.foto) {
            try {
              const url = new URL(product.foto, location.origin);
              if (url.protocol === 'https:') photo = url.href;
            } catch {}
          }

          return {
            name: product.nombre,
            store: business.nombre,
            category: product.seccion || 'Catálogo',
            price: Number.isFinite(product.precio) ? product.precio : null,
            photo,
            icon: '🛍️',
            url: '?' + new URLSearchParams({ negocio: business.slug })
          };
        }));
      }
      const selected = [];
      for (let index = 0; index < 3; index++) {
        for (const products of byBusiness) {
          if (products[index]) selected.push(products[index]);
        }
      }
      renderTrends(selected);
    }).catch(error => console.warn('No se pudo cargar Tendencias.', error));
  }
})();
