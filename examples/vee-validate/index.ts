// Exemplo de integração do validation-br com o VeeValidate.
// VeeValidate é uma das bibliotecas mais populares para validação de formulários no Vue.js.
import { defineRule, validate } from 'vee-validate'
import { isCPF } from 'validation-br'

// Registra globalmente a regra customizada "cpf" reaproveitando isCPF do validation-br.
defineRule('cpf', (value: unknown) => {
  if (typeof value !== 'string' || !isCPF(value)) {
    return 'CPF inválido'
  }
  return true
})

// Executa a função validate do VeeValidate aplicando a regra "cpf" registrada acima.
async function run(cpf: string) {
  const result = await validate(cpf, 'cpf')
  return {
    valid: result.valid,
    errors: result.errors,
  }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(await run('906.259.666-51')) // -> { valid: true, errors: [] }
console.log(await run('906.259.666-52')) // -> { valid: false, errors: [ 'CPF inválido' ] }
