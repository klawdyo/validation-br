// Exemplo de integração do validation-br com o Valibot.
// Valibot é uma alternativa modular e ultraleve ao Zod, focada em bundle size reduzido e inferência de tipos.
import * as v from 'valibot'
import { isCPF } from 'validation-br'
import { CPF } from 'validation-br/cpf'

// Combina v.check(isCPF) com v.transform para converter a string validada no Value Object CPF.
const CpfSchema = v.pipe(
  v.string(),
  v.check(isCPF, 'CPF inválido'),
  v.transform((value) => new CPF(value)),
)

// Compõe o schema do objeto reutilizando o schema de CPF.
const UserSchema = v.object({
  cpf: CpfSchema,
})

// Infere automaticamente o tipo de saída (com cpf tipado como instância de CPF).
type User = v.InferOutput<typeof UserSchema>

// Executa v.safeParse para validar sem lançar exceção e retorna o valor normalizado e mascarado.
function run(cpf: string) {
  const result = v.safeParse(UserSchema, { cpf })
  if (!result.success) {
    return { valid: false, message: result.issues[0].message }
  }
  const user: User = result.output
  return { valid: true, cpf: user.cpf.value, masked: user.cpf.mask() }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(run('906.259.666-51')) // -> { valid: true, cpf: '90625966651', masked: '906.259.666-51' }
console.log(run('906.259.666-52')) // -> { valid: false, message: 'CPF inválido' }
