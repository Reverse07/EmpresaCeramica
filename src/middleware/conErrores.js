'use strict';

function conErrores(handler) {
  return (req, res, next) => handler(req, res).catch(next);
}

module.exports = { conErrores };
