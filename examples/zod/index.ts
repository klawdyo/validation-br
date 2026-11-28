// Exemplo de integração do validation-br com o Zod.
// Zod é a biblioteca de validação de schemas mais popular do ecossistema TypeScript, com inferência estática de tipos.
import { z } from 'zod'
import { isCPF } from 'validation-br'
import { CPF } from 'validation-br/cpf'

// Valida a string com isCPF e transforma o resultado diretamente no Value Object CPF.
const cpfSchema = z
  .string()
  .refine(isCPF, { message: 'CPF inválido' })
  .transform((value) => new CPF(value))

// Compõe o schema do objeto usando o schema de CPF definido acima.
const userSchema = z.object({
  cpf: cpfSchema,
})

// Infere automaticamente o tipo de saída (com cpf tipado como instância de CPF).
type User = z.infer<typeof userSchema>

// Executa safeParse para validar sem lançar exceção e retorna o valor normalizado e mascarado.
function run(cpf: string) {
  const result = userSchema.safeParse({ cpf })
  if (!result.success) {
    return { valid: false, message: result.error.issues[0].message }
  }
  const user: User = result.data
  return { valid: true, cpf: user.cpf.value, masked: user.cpf.mask() }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(run('906.259.666-51')) // -> { valid: true, cpf: '90625966651', masked: '906.259.666-51' }
console.log(run('906.259.666-52')) // -> { valid: false, message: 'CPF inválido' }
