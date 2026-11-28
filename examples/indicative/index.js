// Exemplo de integração do validation-br com o Indicative.
// Indicative é a biblioteca padrão de validação usada no AdonisJS (versões legadas).
import { validator } from 'indicative'
import { isCPF } from 'validation-br'

// Registra uma regra customizada "cpf" reaproveitando a validação do validation-br.
validator.extend('cpf', {
  async: false,
  validate(data, field) {
    const value = data.original[field]
    return typeof value === 'string' && isCPF(value)
  },
})

// Define o mapa de regras exigindo o campo cpf válido.
const rules = {
  cpf: 'required|cpf',
}

// Executa validateAll com mensagem customizada para a regra "cpf".
async function run(cpf) {
  try {
    const value = await validator.validateAll({ cpf }, rules, {
      'cpf.cpf': 'CPF inválido',
    })
    return { valid: true, value }
  } catch (errors) {
    return { valid: false, errors }
  }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(await run('906.259.666-51')) // -> { valid: true, value: { cpf: '906.259.666-51' } }
console.log(await run('906.259.666-52')) // -> { valid: false, errors: [...] }
