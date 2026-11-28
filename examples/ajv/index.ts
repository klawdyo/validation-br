// Exemplo de integração do validation-br com o AJV.
// AJV é o validador de JSON Schema mais rápido e popular do ecossistema Node.js.
import Ajv, { type JSONSchemaType } from 'ajv'
import { isCPF } from 'validation-br'

// Inicializa o AJV e registra o formato customizado "cpf" reaproveitando isCPF do validation-br.
const ajv = new Ajv()
ajv.addFormat('cpf', isCPF)

// Define a interface TypeScript usada para tipar o JSON Schema.
interface UserInput {
  cpf: string
}

// Declara o JSON Schema exigindo o formato customizado "cpf" no campo cpf.
const schema: JSONSchemaType<UserInput> = {
  type: 'object',
  properties: {
    cpf: { type: 'string', format: 'cpf' },
  },
  required: ['cpf'],
  additionalProperties: false,
}

// Compila o schema em uma função de validação de alta performance.
const validate = ajv.compile(schema)

// Valida os dados recebidos e retorna o resultado ou a primeira mensagem de erro do AJV.
function run(cpf: string) {
  const data = { cpf }
  if (!validate(data)) {
    return { valid: false, message: validate.errors?.[0].message }
  }
  return { valid: true, value: data }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(run('906.259.666-51')) // -> { valid: true, value: { cpf: '906.259.666-51' } }
console.log(run('906.259.666-52')) // -> { valid: false, message: 'must match format "cpf"' }
