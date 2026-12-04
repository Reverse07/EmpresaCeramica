'use strict';

const { crearApp } = require('./app');
const { abrirAlmacenPostgres } = require('./data/postgres');

async function iniciar() {
  const puerto = Number(process.env.PORT) || 3000;
  const almacen = process.env.DATABASE_URL || process.env.PGHOST
    ? await abrirAlmacenPostgres(process.env.DATABASE_URL)
    : undefined;
  const servidor = crearApp(almacen).listen(puerto, '0.0.0.0', () => {
    console.log(`Ludier escuchando en el puerto ${puerto}`);
  });
  servidor.once('error', async (error) => {
    console.error('No se pudo escuchar el puerto:', error.code || error.name);
    await almacen?.cerrar();
    process.exitCode = 1;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => servidor.close(() => almacen?.cerrar()));
  }
}

iniciar().catch((error) => {
  console.error('No se pudo iniciar Ludier:', error.code || error.message);
  process.exitCode = 1;
});
