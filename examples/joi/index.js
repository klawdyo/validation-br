// Exemplo de integração do validation-br com o Joi.
// Joi é um validador de esquemas usado em aplicações Node, React, Vue etc.
import Joi from 'joi'
import { isCPF } from 'validation-br'

// Um método customizado do Joi pode chamar diretamente uma função isX do validation-br.
const cpfSchema = Joi.string().custom((value, helpers) => {
  if (!isCPF(value)) return helpers.error('any.invalid')
  return value
}, 'validação de CPF')

// Compõe o schema do objeto exigindo o campo cpf validado pelo cpfSchema.
const schema = Joi.object({
  cpf: cpfSchema.required(),
})

// Executa a validação e retorna o valor validado ou a mensagem de erro do Joi.
function run(cpf) {
  const { error, value } = schema.validate({ cpf })
  return error ? { valid: false, message: error.message } : { valid: true, value }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(run('906.259.666-51')) // -> { valid: true, value: { cpf: '906.259.666-51' } }
console.log(run('906.259.666-52')) // -> { valid: false, message: '"cpf" contains an invalid value' }
