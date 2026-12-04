/**
 * Adaptador de almacenamiento en memoria para desarrollo y testing
 * Los datos se pierden al reiniciar el servidor
 * @module data/memoria
 */

const { productos: semillaProductos, pedidos: semillaPedidos } = require('./productos');

/**
 * Crea una instancia del almacén en memoria
 * @returns {Object} Interfaz del almacén con métodos CRUD
 */
function crearAlmacenMemoria() {
  const productos = structuredClone(semillaProductos);
  const pedidos = structuredClone(semillaPedidos);
  let siguienteProducto = Math.max(...productos.map((producto) => producto.id)) + 1;
  let siguientePedido = 1002;

  return {
    /**
     * Verifica la disponibilidad del almacén (siempre disponible en memoria)
     */
    verificar() {},

    /**
     * Lista productos con filtro opcional por categoría
     * @param {string} [categoria] - Categoría para filtrar (ej: "vajilla")
     * @returns {Array} Array de productos
     */
    listarProductos(categoria) {
      return categoria ? productos.filter((producto) => producto.categoria === categoria) : productos;
    },

    /**
     * Obtiene un producto por ID
     * @param {number} id - ID del producto
     * @returns {Object|undefined} Producto encontrado o undefined
     */
    obtenerProducto(id) {
      return productos.find((producto) => producto.id === id);
    },

    /**
     * Crea un nuevo producto
     * @param {Object} datos - Datos del producto (nombre, categoria, precio, etc.)
     * @returns {Object} Producto creado con ID asignado
     */
    crearProducto(datos) {
      const producto = { id: siguienteProducto++, ...datos };
      productos.push(producto);
      return producto;
    },

    /**
     * Actualiza un producto existente
     * @param {number} id - ID del producto
     * @param {Object} cambios - Campos a actualizar
     * @returns {Object|undefined} Producto actualizado o undefined si no existe
     */
    actualizarProducto(id, cambios) {
      const producto = productos.find((item) => item.id === id);
      return producto && Object.assign(producto, cambios);
    },

    /**
     * Elimina un producto por ID
     * @param {number} id - ID del producto a eliminar
     * @returns {Object|undefined} Producto eliminado o undefined si no existe
     */
    eliminarProducto(id) {
      const indice = productos.findIndex((producto) => producto.id === id);
      return indice === -1 ? undefined : productos.splice(indice, 1)[0];
    },

    /**
     * Crea un nuevo pedido
     * @param {Object} datos - Datos del pedido (cliente, items, total, estado)
     * @returns {Object} Pedido creado con ID asignado (formato PED-XXXX)
     */
    crearPedido(datos) {
      const pedido = { id: 'PED-' + siguientePedido++, ...datos };
      pedidos.unshift(pedido);
      return pedido;
    },

    /**
     * Obtiene un pedido por ID
     * @param {string} id - ID del pedido (formato PED-XXXX)
     * @returns {Object|undefined} Pedido encontrado o undefined
     */
    obtenerPedido(id) {
      return pedidos.find((pedido) => pedido.id === id);
    },

    /**
     * Lista todos los pedidos
     * @returns {Array} Array de pedidos ordenados por fecha (más reciente primero)
     */
    listarPedidos() {
      return pedidos;
    },

    /**
     * Actualiza el estado de un pedido
     * @param {string} id - ID del pedido
     * @param {string} estado - Nuevo estado ("pendiente", "en preparación", "entregado")
     * @returns {Object|undefined} Pedido actualizado o undefined si no existe
     */
    actualizarPedido(id, estado) {
      const pedido = pedidos.find((item) => item.id === id);
      return pedido && Object.assign(pedido, { estado });
    },
  };
}

module.exports = { crearAlmacenMemoria };
