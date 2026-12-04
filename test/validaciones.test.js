'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { crearApp } = require('../src/app');
const { errorHandler } = require('../src/middleware/errorHandler');
const { conErrores } = require('../src/middleware/conErrores');

const ADMIN_TOKEN = 'token-validaciones-test';
let servidor;
let base;

test.before(async () => {
  process.env.ADMIN_TOKEN = ADMIN_TOKEN;
  delete process.env.PUBLIC_CATALOG_ONLY;
  await new Promise((resolve) => {
    servidor = crearApp().listen(0, '127.0.0.1', resolve);
  });
  base = `http://127.0.0.1:${servidor.address().port}`;
});

test.after(() => {
  servidor.close();
});

test('PUT y DELETE /api/productos/:id rechazan identificadores inválidos con 400', async () => {
  for (const id of ['abc', '0', '-3', '1.5']) {
    const resPut = await fetch(`${base}/api/productos/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': ADMIN_TOKEN,
      },
      body: JSON.stringify({ precio: 25 }),
    });
    assert.equal(resPut.status, 400, `PUT id=${id}`);

    const resDel = await fetch(`${base}/api/productos/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': ADMIN_TOKEN },
    });
    assert.equal(resDel.status, 400, `DELETE id=${id}`);
  }
});

test('verificarAdmin rechaza peticiones cuando ADMIN_TOKEN está vacío o no configurado', async () => {
  const tokenAnterior = process.env.ADMIN_TOKEN;
  process.env.ADMIN_TOKEN = '';
  try {
    const res = await fetch(`${base}/api/pedidos`, {
      headers: { 'x-admin-token': '' },
    });
    assert.equal(res.status, 401);
  } finally {
    process.env.ADMIN_TOKEN = tokenAnterior;
  }
});

test('POST /api/pedidos rechaza cantidades no enteras, notas no texto y JSON malformado', async () => {
  const resCantidad = await fetch(`${base}/api/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cliente: { nombre: 'Ana Torres', telefono: '987654321', direccion: 'Av. Grau 120, Barranco' },
      items: [{ productoId: 1, cantidad: 1.5 }],
    }),
  });
  assert.equal(resCantidad.status, 400);

  const resNotas = await fetch(`${base}/api/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cliente: { nombre: 'Ana Torres', telefono: '987654321', direccion: 'Av. Grau 120, Barranco', notas: 12345 },
      items: [{ productoId: 1, cantidad: 1 }],
    }),
  });
  assert.equal(resNotas.status, 400);

  const resJson = await fetch(`${base}/api/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"cliente": ',
  });
  assert.equal(resJson.status, 400);
});

test('rutas inexistentes devuelven 404 en formato JSON', async () => {
  const res = await fetch(`${base}/api/ruta-inexistente`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error, 'Ruta no encontrada');
});

test('sirve correctamente los recursos estáticos CSS y JS de la tienda y administración', async () => {
  const rutas = [
    '/css/style.css',
    '/css/admin.css',
    '/js/store.js',
    '/js/admin.js',
    '/js/svg-catalog.js',
  ];
  for (const ruta of rutas) {
    const res = await fetch(`${base}${ruta}`);
    assert.equal(res.status, 200, `Recurso estático ${ruta}`);
    await res.text();
  }
});

test('errorHandler formatea errores 4xx y 5xx de forma uniforme', () => {
  const respuesta = () => {
    const salida = { statusCode: 200, body: null };
    return {
      headersSent: false,
      status(code) {
        salida.statusCode = code;
        return this;
      },
      json(payload) {
        salida.body = payload;
        return salida;
      },
    };
  };

  const err400 = Object.assign(new Error('Datos incorrectos'), { status: 400 });
  const out400 = errorHandler(err400, {}, respuesta(), () => {});
  assert.deepEqual(out400, { statusCode: 400, body: { error: 'Datos incorrectos', codigo: 400 } });

  const err500 = new Error('Fallo interno sensible');
  const out500 = errorHandler(err500, { path: undefined, method: undefined }, respuesta(), () => {});
  assert.deepEqual(out500, { statusCode: 500, body: { error: 'Error interno del servidor. Por favor contacta al equipo de soporte.', codigo: 500 } });
});

test('conErrores reenvía errores asíncronos a next', async () => {
  let capturado;
  const fallo = new Error('Error asíncrono');
  const wrapped = conErrores(async () => {
    throw fallo;
  });
  await wrapped({}, {}, (err) => {
    capturado = err;
  });
  assert.equal(capturado, fallo);
});

test('POST /api/productos rechaza precio negativo o cero con 400', async () => {
  for (const precio of [0, -1, -99.99]) {
    const res = await fetch(`${base}/api/productos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': ADMIN_TOKEN,
      },
      body: JSON.stringify({
        nombre: 'Pieza Test',
        categoria: 'decoración',
        precio,
        stock: 5,
      }),
    });
    assert.ok(res.status === 400 || res.status === 422, `precio=${precio} debe retornar 400 o 422`);
  }
});

test('POST /api/productos rechaza nombre vacío o solo espacios con 400', async () => {
  for (const nombre of ['', '   ']) {
    const res = await fetch(`${base}/api/productos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': ADMIN_TOKEN,
      },
      body: JSON.stringify({
        nombre,
        categoria: 'vajilla',
        precio: 50,
        stock: 3,
      }),
    });
    assert.ok(res.status === 400 || res.status === 422, `nombre="${nombre}" debe retornar 400 o 422`);
  }
});
