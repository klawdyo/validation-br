// Smoke test: consumes the built package the way a CommonJS project would,
// via `require('validation-br')`, resolved through the package's own
// "exports" map (self-reference resolution) instead of a relative dist path.
const assert = require('node:assert');

const { isCPF, isCNPJ } = require('validation-br');
const { CPF } = require('validation-br/cpf');
const { cpfSchema, createSchema } = require('validation-br/standard-schema');

assert.strictEqual(typeof isCPF, 'function');
assert.strictEqual(typeof isCNPJ, 'function');
assert.strictEqual(typeof CPF, 'function');
assert.strictEqual(typeof cpfSchema, 'function');
assert.strictEqual(typeof createSchema, 'function');

const fakeCpf = CPF.generate().toString();
assert.strictEqual(isCPF(fakeCpf), true);
assert.strictEqual(isCPF('00000000000'), false);
assert.strictEqual(CPF.isValid(fakeCpf), true);
assert.strictEqual(CPF.isValid(` ${fakeCpf}`), false);
assert.strictEqual(isCPF(CPF.fake().toString()), true); // fake() depreciado continua funcionando

const schemaResult = cpfSchema()['~standard'].validate(fakeCpf);
assert.strictEqual(schemaResult.value, fakeCpf);
const objectResult = createSchema(CPF, { output: 'object' })['~standard'].validate(fakeCpf);
assert.ok(objectResult.value instanceof CPF);

console.log('CJS dual-build smoke test: OK');
