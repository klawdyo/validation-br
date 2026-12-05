// Smoke test: consumes the built package the way an ESM project would,
// via `import ... from 'validation-br'`, resolved through the package's own
// "exports" map (self-reference resolution) instead of a relative dist path.
import assert from 'node:assert';

import { isCPF, isCNPJ } from 'validation-br';
import { CPF } from 'validation-br/cpf';
import { cpfSchema, createSchema } from 'validation-br/standard-schema';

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

console.log('ESM dual-build smoke test: OK');
