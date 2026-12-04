'use strict';

const { productos: semillaProductos, pedidos: semillaPedidos } = require('./productos');

function crearAlmacenMemoria() {
  const productos = structuredClone(semillaProductos);
  const pedidos = structuredClone(semillaPedidos);
  let siguienteProducto = Math.max(...productos.map((producto) => producto.id)) + 1;
  let siguientePedido = 1002;

  return {
    verificar() {},
    listarProductos(categoria) {
      return categoria ? productos.filter((producto) => producto.categoria === categoria) : productos;
    },
    obtenerProducto(id) {
      return productos.find((producto) => producto.id === id);
    },
    crearProducto(datos) {
      const producto = { id: siguienteProducto++, ...datos };
      productos.push(producto);
      return producto;
    },
    actualizarProducto(id, cambios) {
      const producto = productos.find((item) => item.id === id);
      return producto && Object.assign(producto, cambios);
    },
    eliminarProducto(id) {
      const indice = productos.findIndex((producto) => producto.id === id);
      return indice === -1 ? undefined : productos.splice(indice, 1)[0];
    },
    crearPedido(datos) {
      const pedido = { id: 'PED-' + siguientePedido++, ...datos };
      pedidos.unshift(pedido);
      return pedido;
    },
    obtenerPedido(id) {
      return pedidos.find((pedido) => pedido.id === id);
    },
    listarPedidos() {
      return pedidos;
    },
    actualizarPedido(id, estado) {
      const pedido = pedidos.find((item) => item.id === id);
      return pedido && Object.assign(pedido, { estado });
    },
  };
}

module.exports = { crearAlmacenMemoria };
