// Exemplo de integração do validation-br com o VineJS.
// VineJS é a biblioteca oficial de validação do AdonisJS v6 (sucessor do Indicative), com foco em performance e TypeScript.
import vine from '@vinejs/vine'
import type { Infer } from '@vinejs/vine/types'
import { isCPF } from 'validation-br'
import { CPF } from 'validation-br/cpf'

// Cria uma regra customizada reaproveitando isCPF do validation-br.
const cpfRule = vine.createRule((value, _options, field) => {
  if (typeof value !== 'string' || !isCPF(value)) {
    field.report('CPF inválido', 'cpf', field)
  }
})

// Define o schema do objeto aplicando a regra cpfRule e transformando o resultado no Value Object CPF.
const userSchema = vine.object({
  cpf: vine
    .string()
    .use(cpfRule())
    .transform((value) => new CPF(value)),
})

// Infere o tipo de saída (com cpf tipado como instância de CPF).
type User = Infer<typeof userSchema>

// Compila o schema em um validador reutilizável de alta performance.
const userValidator = vine.compile(userSchema)

// Executa tryValidate para obter uma tupla [error, data] sem lançar exceção.
async function run(cpf: string) {
  const [error, user] = await userValidator.tryValidate({ cpf })
  if (error || !user) {
    return { valid: false, message: error?.messages?.[0]?.message }
  }
  const typedUser: User = user
  return { valid: true, cpf: typedUser.cpf.value, masked: typedUser.cpf.mask() }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(await run('906.259.666-51')) // -> { valid: true, cpf: '90625966651', masked: '906.259.666-51' }
console.log(await run('906.259.666-52')) // -> { valid: false, message: 'CPF inválido' }
