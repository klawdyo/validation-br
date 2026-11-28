// Exemplo de integração do validation-br com o ArkType.
// ArkType é um validador de runtime com sintaxe inspirada na tipagem nativa do TypeScript e foco em performance.
import { type } from 'arktype'
import { isCPF } from 'validation-br'
import { CPF } from 'validation-br/cpf'

// Valida a string com narrow(isCPF) e encadeia pipe para converter no Value Object CPF.
const CpfSchema = type.string
  .narrow((value, ctx) => isCPF(value) || ctx.mustBe('a valid CPF'))
  .pipe((value) => new CPF(value))

// Compõe o schema do objeto usando o schema de CPF definido acima.
const UserSchema = type({
  cpf: CpfSchema,
})

// Infere o tipo de saída (com cpf tipado como instância de CPF).
type User = typeof UserSchema.infer

// Executa o schema e verifica se o retorno é uma instância de type.errors.
function run(cpf: string) {
  const result = UserSchema({ cpf })
  if (result instanceof type.errors) {
    return { valid: false, message: result.summary }
  }
  const user: User = result
  return { valid: true, cpf: user.cpf.value, masked: user.cpf.mask() }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(run('906.259.666-51')) // -> { valid: true, cpf: '90625966651', masked: '906.259.666-51' }
console.log(run('906.259.666-52')) // -> { valid: false, message: 'cpf must be a valid CPF (was "906.259.666-52")' }
