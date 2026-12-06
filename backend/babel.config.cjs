// Solo para Jest: convierte los módulos ESM del backend a CommonJS al ejecutar las pruebas.
module.exports = { presets: [['@babel/preset-env', { targets: { node: 'current' } }]] };
