// Exemplo de integração do validation-br com o TanStack Form (modo headless via @tanstack/form-core).
// O mesmo contrato de validators funciona em @tanstack/react-form, @tanstack/vue-form, @tanstack/solid-form etc.
import { FieldApi, FormApi } from '@tanstack/form-core'
import { isCPF } from 'validation-br'

// Função validadora reutilizável que retorna undefined quando válido ou a mensagem de erro quando inválido.
const validateCPF = ({ value }: { value: string }) =>
  isCPF(value) ? undefined : 'CPF inválido'

// Cria uma instância headless do formulário e do campo cpf, atualiza o valor e executa a validação.
async function run(cpf: string) {
  const form = new FormApi({
    defaultValues: { cpf: '' },
  })
  form.mount()

  const field = new FieldApi({
    form,
    name: 'cpf',
    validators: {
      onChange: validateCPF,
    },
  })
  field.mount()

  // Simula a alteração do campo (que dispara o validador onChange) e lê os erros do estado do campo.
  field.handleChange(cpf)
  await field.validate('change')

  const errors = field.state.meta.errors
  return {
    valid: errors.length === 0,
    errors,
  }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(await run('906.259.666-51')) // -> { valid: true, errors: [] }
console.log(await run('906.259.666-52')) // -> { valid: false, errors: [ 'CPF inválido' ] }
