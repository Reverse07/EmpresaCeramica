(function () {
  'use strict';

  const escapar = window.LudierSVGs.escapeXml;

  const TOKEN_STORAGE_KEY = 'ludier_admin_token';

  const state = {
    token: '',
    productos: [],
    pedidos: [],
    filtroEstadoPedido: 'todos',
    filtroBusquedaProducto: '',
    filtroCategoriaProducto: 'todas',
    filtroBusquedaPedido: '',
    productoEnEdicion: null,
  };

  const elements = {
    authContainer: document.getElementById('admin-auth-view'),
    appContainer: document.getElementById('admin-app-view'),
    tokenInput: document.getElementById('admin-token-input'),
    loginBtn: document.getElementById('admin-login-btn'),
    logoutBtn: document.getElementById('admin-logout-btn'),
    sessionTokenIndicator: document.getElementById('session-token-indicator'),
    sessionTokenSpan: document.getElementById('session-token-display'),
    tabBtns: [...document.querySelectorAll('.admin-tab-btn')],
    dashboardOrdersBtn: document.getElementById('dashboard-ver-pedidos'),
    dashboardRecent: document.getElementById('dashboard-pedidos-recientes'),
    dashboardStates: document.querySelectorAll('[data-dashboard-state]'),
    btnNuevoProducto: document.getElementById('btn-nuevo-producto'),
    productSearchInput: document.getElementById('admin-product-search'),
    productCategoryFilter: document.getElementById('admin-product-category-filter'),
    productsTableBody: document.getElementById('products-table-body'),
    productsBadgeCount: document.getElementById('products-badge-count'),
    ordersTableBody: document.getElementById('orders-table-body'),
    ordersBadgeCount: document.getElementById('orders-badge-count'),
    orderSearchInput: document.getElementById('admin-order-search'),
    statCatalogProducts: document.getElementById('stat-catalog-products'),
    statTotalOrders: document.getElementById('stat-total-orders'),
    statActiveOrders: document.getElementById('stat-active-orders'),
    statOrderAmount: document.getElementById('stat-order-amount'),
    orderFilterBtns: document.querySelectorAll('.order-filter-btn'),
    svgPreviewBox: document.getElementById('admin-svg-preview-box'),
    previewName: document.getElementById('admin-preview-name'),
    previewPrice: document.getElementById('admin-preview-price'),
    previewFinish: document.getElementById('admin-preview-finish'),
    productModalOverlay: document.getElementById('admin-product-modal-overlay'),
    productModalClose: document.getElementById('admin-product-modal-close'),
    productModalTitle: document.getElementById('admin-product-modal-title'),
    productForm: document.getElementById('admin-product-form'),
    formProductId: document.getElementById('form-product-id'),
    formNombre: document.getElementById('form-nombre'),
    formCategoria: document.getElementById('form-categoria'),
    formPrecio: document.getElementById('form-precio'),
    formTipoSvg: document.getElementById('form-tipo-svg'),
    formColorEsmalte: document.getElementById('form-color-esmalte'),
    formColorHex: document.getElementById('form-color-hex'),
    formDimensiones: document.getElementById('form-dimensiones'),
    formAcabado: document.getElementById('form-acabado'),
    formDescripcion: document.getElementById('form-descripcion'),
    formCancelBtn: document.getElementById('admin-form-cancel-btn'),
    formSubmitBtn: document.getElementById('admin-form-submit-btn'),
    toastContainer: document.getElementById('toast-container'),
  };

  function formatoSoles(monto) {
    return 'S/ ' + Number(monto).toFixed(2);
  }

  function formatoFecha(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso || 'Fecha no disponible';
    }
  }

  function mostrarToast(mensaje, tipo) {
    if (!elements.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast' + (tipo ? ' toast-' + tipo : '');
    toast.textContent = mensaje;
    elements.toastContainer.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(function () {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 250);
    }, 3200);
  }

  function headersAdmin() {
    return {
      'Content-Type': 'application/json',
      'x-admin-token': state.token,
    };
  }

  // Comprobar token almacenado o ingresado
  async function verificarYConectar(tokenCandidato) {
    if (!tokenCandidato || !tokenCandidato.trim()) {
      mostrarToast('Por favor introduce un token', 'error');
      return;
    }

    try {
      const res = await fetch('/api/pedidos', {
        headers: { 'x-admin-token': tokenCandidato.trim() },
      });

      if (!res.ok) {
        throw new Error('Token inválido. Usa el ADMIN_TOKEN configurado en este servidor.');
      }

      const pedidos = await res.json();
      state.token = tokenCandidato.trim();
      state.pedidos = pedidos;

      try {
        sessionStorage.setItem(TOKEN_STORAGE_KEY, state.token);
      } catch {
        // Ignorar
      }

      mostrarToast('Sesión iniciada', 'success');
      activarVistaAdmin();
      renderizarResumenPedidos();
      renderizarPedidos();
      cargarProductos();
    } catch (err) {
      mostrarToast(err.message || 'Error de autenticación', 'error');
    }
  }

  function activarVistaAdmin() {
    if (elements.authContainer) elements.authContainer.style.display = 'none';
    if (elements.appContainer) elements.appContainer.style.display = 'block';
    if (elements.statCatalogProducts) elements.statCatalogProducts.textContent = '—';
    activarPestana(elements.tabBtns[0]);
    if (elements.sessionTokenIndicator) elements.sessionTokenIndicator.classList.add('active');
    if (elements.sessionTokenSpan) {
      elements.sessionTokenSpan.textContent = 'Sesión activa';
    }
  }

  function cerrarSesion() {
    state.token = '';
    try {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // Ignorar
    }
    if (elements.authContainer) elements.authContainer.style.display = 'block';
    if (elements.appContainer) elements.appContainer.style.display = 'none';
    if (elements.sessionTokenIndicator) elements.sessionTokenIndicator.classList.remove('active');
    if (elements.sessionTokenSpan) elements.sessionTokenSpan.textContent = 'Sin autenticar';
    if (elements.tokenInput) elements.tokenInput.value = '';
    mostrarToast('Sesión cerrada correctamente');
  }

  async function cargarProductos() {
    try {
      const res = await fetch('/api/productos');
      if (!res.ok) throw new Error('Error al obtener productos');
      state.productos = await res.json();
      if (elements.statCatalogProducts) elements.statCatalogProducts.textContent = state.productos.length;
      renderizarProductos();
    } catch (err) {
      mostrarToast(err.message || 'Error al cargar productos', 'error');
    }
  }

  async function cargarPedidos() {
    try {
      const res = await fetch('/api/pedidos', {
        headers: headersAdmin(),
      });
      if (res.status === 401) {
        cerrarSesion();
        return;
      }
      if (!res.ok) throw new Error('Error al obtener pedidos');
      state.pedidos = await res.json();
      renderizarResumenPedidos();
      renderizarPedidos();
    } catch (err) {
      mostrarToast(err.message || 'Error al cargar pedidos', 'error');
    }
  }

  function renderizarProductos() {
    if (elements.productsBadgeCount) {
      elements.productsBadgeCount.textContent = state.productos.length;
    }
    if (!elements.productsTableBody) return;

    const consulta = state.filtroBusquedaProducto.trim().toLowerCase();
    const categoriaFiltro = state.filtroCategoriaProducto;
    const productosFiltrados = state.productos.filter(function (p) {
      const coincideCat = categoriaFiltro === 'todas' || (p.categoria || '').toLowerCase() === categoriaFiltro;
      const texto = [p.nombre, p.descripcion, p.acabado, p.categoria].join(' ').toLowerCase();
      const coincideTexto = !consulta || texto.includes(consulta);
      return coincideCat && coincideTexto;
    });

    if (productosFiltrados.length === 0) {
      elements.productsTableBody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 2rem; color: var(--c-muted);">No hay piezas que coincidan con el filtro actual.</td></tr>';
      return;
    }

    let html = '';
    productosFiltrados.forEach(function (p) {
      const svgThumb = window.LudierSVGs
        ? window.LudierSVGs.obtenerSvgCeramica(p.tipoSvg, p.colorEsmalte, p.nombre)
        : '';

      html += [
        '<tr>',
        '  <td><div class="table-thumb">' + svgThumb + '</div></td>',
        '  <td style="font-weight: 600; color: var(--c-dark);">#' + escapar(p.id) + '</td>',
        '  <td>',
        '    <div style="font-weight: 600; color: var(--c-dark);">' + escapar(p.nombre) + '</div>',
        '    <div style="font-size: 0.8rem; color: var(--c-muted); max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">' + escapar(p.descripcion || '') + '</div>',
        '  </td>',
        '  <td><span class="card-category-badge" style="position:static;">' + escapar(p.categoria) + '</span></td>',
        '  <td style="font-weight: 700; color: var(--c-clay-dark);">' + formatoSoles(p.precio) + '</td>',
        '  <td style="font-size: 0.82rem; color: var(--c-muted);">' + escapar(p.dimensiones || '-') + '<br><em>' + escapar(p.acabado || '-') + '</em></td>',
        '  <td>',
        '    <div class="table-actions">',
        '      <button class="btn btn-secondary btn-sm" data-action="edit-product" data-id="' + escapar(p.id) + '">Editar</button>',
        '      <button class="btn btn-secondary btn-sm" style="color: var(--c-error-text); border-color: #fca5a5;" data-action="delete-product" data-id="' + escapar(p.id) + '">Eliminar</button>',
        '    </div>',
        '  </td>',
        '</tr>',
      ].join('');
    });

    elements.productsTableBody.innerHTML = html;
  }

  function renderizarResumenPedidos() {
    if (!elements.dashboardRecent) return;

    const cantidades = { pendiente: 0, 'en preparación': 0, entregado: 0 };
    let importe = 0;
    for (const pedido of state.pedidos) {
      if (Object.hasOwn(cantidades, pedido.estado)) cantidades[pedido.estado]++;
      importe += Number(pedido.total || 0);
    }
    const total = state.pedidos.length;
    elements.statTotalOrders.textContent = total;
    elements.statActiveOrders.textContent = cantidades.pendiente + cantidades['en preparación'];
    elements.statOrderAmount.textContent = formatoSoles(importe);

    for (const fila of elements.dashboardStates) {
      const cantidad = cantidades[fila.dataset.dashboardState];
      fila.querySelector('strong').textContent = cantidad;
      fila.querySelector('.dashboard-bar > span').style.width = (total ? cantidad / total * 100 : 0) + '%';
    }
    elements.dashboardRecent.innerHTML = state.pedidos.slice(0, 5).map(function (pedido) {
      return '<li><div><strong>' + escapar(pedido.id) + '</strong><small>' +
        escapar(formatoFecha(pedido.creadoEn)) + '</small></div><div><strong>' +
        formatoSoles(pedido.total) + '</strong><small>' + escapar(pedido.estado) + '</small></div></li>';
    }).join('') || '<li class="dashboard-empty">Todavía no hay pedidos registrados.</li>';
  }

  function renderizarPedidos() {
    if (elements.ordersBadgeCount) {
      elements.ordersBadgeCount.textContent = state.pedidos.length;
    }
    if (!elements.ordersTableBody) return;

    const consulta = state.filtroBusquedaPedido.trim().toLowerCase();
    const pedidosFiltrados = state.pedidos.filter(function (p) {
      const coincideEstado = state.filtroEstadoPedido === 'todos' || p.estado === state.filtroEstadoPedido;
      const texto = [p.id, p.cliente && p.cliente.nombre, p.cliente && p.cliente.direccion].join(' ').toLowerCase();
      const coincideTexto = !consulta || texto.includes(consulta);
      return coincideEstado && coincideTexto;
    });

    if (pedidosFiltrados.length === 0) {
      elements.ordersTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 2.5rem; color: var(--c-muted);">No hay pedidos en este estado.</td></tr>';
      return;
    }

    let html = '';
    pedidosFiltrados.forEach(function (ped) {
      const badgeClase = ped.estado === 'pendiente'
        ? 'badge-pendiente'
        : ped.estado === 'en preparación'
          ? 'badge-en-preparacion'
          : 'badge-entregado';

      const itemsList = ped.items.map(function (it) {
        return '<li><strong>' + escapar(it.cantidad) + 'x</strong> ' + escapar(it.nombre) + ' <span style="color:var(--c-muted);">(' + formatoSoles(it.subtotal || it.precioUnitario * it.cantidad) + ')</span></li>';
      }).join('');

      html += [
        '<tr>',
        '  <td>',
        '    <strong style="color: var(--c-dark); font-size: 0.95rem;">' + escapar(ped.id) + '</strong><br>',
        '    <span style="font-size: 0.78rem; color: var(--c-muted);">' + formatoFecha(ped.creadoEn) + '</span>',
        '  </td>',
        '  <td>',
        '    <div class="customer-info-cell">',
        '      <span class="customer-name">' + escapar(ped.cliente.nombre) + '</span>',
        '      <span class="customer-meta">📞 ' + escapar(ped.cliente.telefono) + '</span>',
        '      <span class="customer-meta">📍 ' + escapar(ped.cliente.direccion) + '</span>',
        (ped.cliente.notas ? '      <span class="customer-meta" style="font-style: italic;">📝 ' + escapar(ped.cliente.notas) + '</span>' : ''),
        '    </div>',
        '  </td>',
        '  <td>',
        '    <ul class="order-items-list">' + itemsList + '</ul>',
        '  </td>',
        '  <td style="font-weight: 700; font-size: 1.1rem; color: var(--c-clay-dark);">' + formatoSoles(ped.total) + '</td>',
        '  <td>',
        '    <span class="badge-status ' + badgeClase + '">' + escapar(ped.estado) + '</span>',
        '  </td>',
        '  <td>',
        '    <select class="status-select" data-action="change-order-status" data-id="' + escapar(ped.id) + '">',
        '      <option value="pendiente"' + (ped.estado === 'pendiente' ? ' selected' : '') + '>Pendiente</option>',
        '      <option value="en preparación"' + (ped.estado === 'en preparación' ? ' selected' : '') + '>En preparación</option>',
        '      <option value="entregado"' + (ped.estado === 'entregado' ? ' selected' : '') + '>Entregado</option>',
        '    </select>',
        '  </td>',
        '</tr>',
      ].join('');
    });

    elements.ordersTableBody.innerHTML = html;
  }

  async function actualizarEstadoPedido(id, nuevoEstado) {
    try {
      const res = await fetch('/api/pedidos/' + id, {
        method: 'PATCH',
        headers: headersAdmin(),
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al actualizar pedido');
      }

      mostrarToast('Pedido ' + id + ' actualizado a «' + nuevoEstado + '»', 'success');
      await cargarPedidos();
    } catch (err) {
      mostrarToast(err.message || 'No fue posible actualizar el estado', 'error');
    }
  }

  function actualizarVistaPreviaProducto() {
    const tipoSvg = elements.formTipoSvg ? elements.formTipoSvg.value : 'taza';
    const color = (elements.formColorHex ? elements.formColorHex.value : '#c4704f').trim();
    const nombre = (elements.formNombre ? elements.formNombre.value : '').trim() || 'Nueva pieza artesanal';
    const precio = parseFloat(elements.formPrecio ? elements.formPrecio.value : '0');
    const acabado = (elements.formAcabado ? elements.formAcabado.value : '').trim() || 'Esmalte artesanal';

    if (elements.svgPreviewBox && window.LudierSVGs) {
      elements.svgPreviewBox.innerHTML = window.LudierSVGs.obtenerSvgCeramica(tipoSvg, color, nombre);
    }
    if (elements.previewName) elements.previewName.textContent = nombre;
    if (elements.previewPrice) elements.previewPrice.textContent = formatoSoles(Number.isFinite(precio) && precio > 0 ? precio : 0);
    if (elements.previewFinish) elements.previewFinish.textContent = acabado;
  }

  function abrirModalProducto(producto) {
    state.productoEnEdicion = producto || null;

    if (elements.productForm) {
      elements.productForm.reset();
    }

    if (producto) {
      if (elements.productModalTitle) elements.productModalTitle.textContent = 'Editar Producto #' + producto.id;
      if (elements.formSubmitBtn) elements.formSubmitBtn.textContent = 'Guardar Cambios';
      if (elements.formProductId) elements.formProductId.value = producto.id;
      if (elements.formNombre) elements.formNombre.value = producto.nombre || '';
      if (elements.formCategoria) elements.formCategoria.value = producto.categoria || 'vajilla';
      if (elements.formPrecio) elements.formPrecio.value = producto.precio || '';
      if (elements.formTipoSvg) elements.formTipoSvg.value = producto.tipoSvg || 'taza';
      if (elements.formColorHex) elements.formColorHex.value = producto.colorEsmalte || '#c4704f';
      if (elements.formColorEsmalte) elements.formColorEsmalte.value = producto.colorEsmalte || '#c4704f';
      if (elements.formDimensiones) elements.formDimensiones.value = producto.dimensiones || '';
      if (elements.formAcabado) elements.formAcabado.value = producto.acabado || '';
      if (elements.formDescripcion) elements.formDescripcion.value = producto.descripcion || '';
    } else {
      if (elements.productModalTitle) elements.productModalTitle.textContent = 'Nuevo Producto Cerámico';
      if (elements.formSubmitBtn) elements.formSubmitBtn.textContent = 'Crear Producto';
      if (elements.formProductId) elements.formProductId.value = '';
      if (elements.formCategoria) elements.formCategoria.value = 'vajilla';
      if (elements.formTipoSvg) elements.formTipoSvg.value = 'taza';
      if (elements.formColorHex) elements.formColorHex.value = '#c4704f';
      if (elements.formColorEsmalte) elements.formColorEsmalte.value = '#c4704f';
    }

    if (elements.productModalOverlay) {
      elements.productModalOverlay.classList.add('active');
    }
    actualizarVistaPreviaProducto();
  }

  function cerrarModalProducto() {
    if (elements.productModalOverlay) {
      elements.productModalOverlay.classList.remove('active');
    }
    state.productoEnEdicion = null;
  }

  async function guardarProducto(e) {
    e.preventDefault();

    const id = elements.formProductId ? elements.formProductId.value : '';
    const nombre = (elements.formNombre ? elements.formNombre.value : '').trim();
    const categoria = (elements.formCategoria ? elements.formCategoria.value : '').trim();
    const precio = parseFloat(elements.formPrecio ? elements.formPrecio.value : '0');
    const tipoSvg = elements.formTipoSvg ? elements.formTipoSvg.value : 'taza';
    const colorEsmalte = (elements.formColorHex ? elements.formColorHex.value : '#c4704f').trim();
    const dimensiones = (elements.formDimensiones ? elements.formDimensiones.value : '').trim();
    const acabado = (elements.formAcabado ? elements.formAcabado.value : '').trim();
    const descripcion = (elements.formDescripcion ? elements.formDescripcion.value : '').trim();

    if (!nombre) {
      mostrarToast('El nombre de la pieza es requerido', 'error');
      return;
    }
    if (!categoria) {
      mostrarToast('La categoría es requerida', 'error');
      return;
    }
    if (isNaN(precio) || precio <= 0) {
      mostrarToast('Ingresa un precio válido en Soles', 'error');
      return;
    }

    const payload = {
      nombre: nombre,
      categoria: categoria,
      precio: precio,
      tipoSvg: tipoSvg,
      colorEsmalte: colorEsmalte,
      dimensiones: dimensiones,
      acabado: acabado,
      descripcion: descripcion,
    };

    try {
      let res;
      if (id) {
        // PUT /api/productos/:id
        res = await fetch('/api/productos/' + id, {
          method: 'PUT',
          headers: headersAdmin(),
          body: JSON.stringify(payload),
        });
      } else {
        // POST /api/productos
        res = await fetch('/api/productos', {
          method: 'POST',
          headers: headersAdmin(),
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al guardar el producto');
      }

      mostrarToast(id ? 'Producto actualizado correctamente' : 'Producto creado con éxito', 'success');
      cerrarModalProducto();
      await cargarProductos();
    } catch (err) {
      mostrarToast(err.message || 'No fue posible guardar', 'error');
    }
  }

  async function eliminarProducto(id) {
    const prod = state.productos.find(function (p) { return p.id === id; });
    const nombre = prod ? prod.nombre : ('#' + id);

    if (!window.confirm('¿Estás seguro de eliminar «' + nombre + '» del catálogo?')) {
      return;
    }

    try {
      const res = await fetch('/api/productos/' + id, {
        method: 'DELETE',
        headers: headersAdmin(),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al eliminar el producto');
      }

      mostrarToast('Producto eliminado del catálogo', 'success');
      await cargarProductos();
    } catch (err) {
      mostrarToast(err.message || 'No fue posible eliminar', 'error');
    }
  }

  function activarPestana(seleccionada, moverFoco = false) {
    if (!seleccionada) return;
    for (const boton of elements.tabBtns) {
      const activa = boton === seleccionada;
      boton.classList.toggle('active', activa);
      boton.setAttribute('aria-selected', String(activa));
      boton.tabIndex = activa ? 0 : -1;
      const idPanel = boton.getAttribute('aria-controls') || 'tab-' + boton.dataset.tab + '-view';
      const panel = document.getElementById(idPanel);
      if (panel) panel.hidden = !activa;
    }
    if (moverFoco) seleccionada.focus();
  }

  function inicializarEventos() {
    // Autenticación
    if (elements.loginBtn && elements.tokenInput) {
      elements.loginBtn.addEventListener('click', function () {
        verificarYConectar(elements.tokenInput.value);
      });
      elements.tokenInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          verificarYConectar(elements.tokenInput.value);
        }
      });
    }

    if (elements.logoutBtn) {
      elements.logoutBtn.addEventListener('click', cerrarSesion);
    }

    // Pestañas
    elements.tabBtns.forEach(function (btn, index, tabs) {
      btn.addEventListener('click', function () {
        activarPestana(btn);
      });
      btn.addEventListener('keydown', function (e) {
        const destinos = {
          ArrowRight: (index + 1) % tabs.length,
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
        };
        if (!Object.hasOwn(destinos, e.key)) return;
        e.preventDefault();
        activarPestana(tabs[destinos[e.key]], true);
      });
    });
    elements.dashboardOrdersBtn?.addEventListener('click', function () {
      activarPestana(elements.tabBtns.find((btn) => btn.dataset.tab === 'pedidos'), true);
    });

    // Filtros de pedidos
    elements.orderFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        elements.orderFilterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        state.filtroEstadoPedido = btn.getAttribute('data-status');
        renderizarPedidos();
      });
    });

    // Acciones de tabla de productos
    if (elements.productsTableBody) {
      elements.productsTableBody.addEventListener('click', function (e) {
        const btn = e.target.closest('button');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const id = Number(btn.getAttribute('data-id'));

        if (action === 'edit-product') {
          const prod = state.productos.find(function (p) { return p.id === id; });
          abrirModalProducto(prod);
        } else if (action === 'delete-product') {
          eliminarProducto(id);
        }
      });
    }

    // Cambio de estado en tabla de pedidos
    if (elements.ordersTableBody) {
      elements.ordersTableBody.addEventListener('change', function (e) {
        const sel = e.target.closest('select');
        if (!sel) return;
        const id = sel.getAttribute('data-id');
        const nuevoEstado = sel.value;
        actualizarEstadoPedido(id, nuevoEstado);
      });
    }

    // Modal nuevo / editar producto
    if (elements.btnNuevoProducto) {
      elements.btnNuevoProducto.addEventListener('click', function () {
        abrirModalProducto(null);
      });
    }
    if (elements.productModalClose) {
      elements.productModalClose.addEventListener('click', cerrarModalProducto);
    }
    if (elements.formCancelBtn) {
      elements.formCancelBtn.addEventListener('click', cerrarModalProducto);
    }
    if (elements.productModalOverlay) {
      elements.productModalOverlay.addEventListener('click', function (e) {
        if (e.target === elements.productModalOverlay) {
          cerrarModalProducto();
        }
      });
    }
    if (elements.productForm) {
      elements.productForm.addEventListener('submit', guardarProducto);
    }

    // Búsqueda y filtro en catálogo y pedidos
    if (elements.productSearchInput) {
      elements.productSearchInput.addEventListener('input', function (e) {
        state.filtroBusquedaProducto = e.target.value;
        renderizarProductos();
      });
    }
    if (elements.productCategoryFilter) {
      elements.productCategoryFilter.addEventListener('change', function (e) {
        state.filtroCategoriaProducto = e.target.value;
        renderizarProductos();
      });
    }
    if (elements.orderSearchInput) {
      elements.orderSearchInput.addEventListener('input', function (e) {
        state.filtroBusquedaPedido = e.target.value;
        renderizarPedidos();
      });
    }

    // Sincronización de color picker y vista previa en tiempo real
    if (elements.formColorEsmalte && elements.formColorHex) {
      elements.formColorEsmalte.addEventListener('input', function (e) {
        elements.formColorHex.value = e.target.value;
        actualizarVistaPreviaProducto();
      });
      elements.formColorHex.addEventListener('input', function (e) {
        elements.formColorEsmalte.value = e.target.value;
        actualizarVistaPreviaProducto();
      });
    }
    [elements.formNombre, elements.formPrecio, elements.formTipoSvg, elements.formAcabado].forEach(function (campo) {
      if (campo) {
        campo.addEventListener('input', actualizarVistaPreviaProducto);
        campo.addEventListener('change', actualizarVistaPreviaProducto);
      }
    });

    // Paleta de presets de colores
    const colorPresets = document.querySelectorAll('.color-preset');
    colorPresets.forEach(function (preset) {
      preset.addEventListener('click', function () {
        const c = preset.getAttribute('data-color');
        if (elements.formColorEsmalte) elements.formColorEsmalte.value = c;
        if (elements.formColorHex) elements.formColorHex.value = c;
        actualizarVistaPreviaProducto();
      });
    });

    // Tecla escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        cerrarModalProducto();
      }
    });
  }

  // Inicializar verificación de token almacenado
  let tokenGuardado = '';
  try {
    tokenGuardado = sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    tokenGuardado = '';
  }

  inicializarEventos();

  if (tokenGuardado) {
    verificarYConectar(tokenGuardado);
  }
})();
