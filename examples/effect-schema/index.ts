// Exemplo de integração do validation-br com o Effect Schema (effect).
// Effect Schema oferece validação e parseamento bidirecional (decode/encode), ideal para trabalhar com Value Objects.
import { Either, Schema } from 'effect'
import { isCPF } from 'validation-br'
import { CPF } from 'validation-br/cpf'

// Cria um schema de string filtrada usando isCPF do validation-br.
const CpfString = Schema.String.pipe(
  Schema.filter(isCPF, { message: () => 'CPF inválido' }),
)

// Define a transformação bidirecional entre string validada e o Value Object CPF.
const CpfSchema = Schema.transform(CpfString, Schema.instanceOf(CPF), {
  strict: true,
  decode: (value) => new CPF(value),
  encode: (cpf) => cpf.value,
})

// Compõe o schema da estrutura User usando o CpfSchema.
const UserSchema = Schema.Struct({
  cpf: CpfSchema,
})

// Infere o tipo decodificado (com cpf tipado como instância de CPF).
type User = typeof UserSchema.Type

// Cria a função de decodificação que retorna Either (Left em caso de erro, Right em caso de sucesso).
const decodeUser = Schema.decodeUnknownEither(UserSchema)

// Executa a decodificação e trata o Either retornado sem lançar exceção.
function run(cpf: string) {
  const result = decodeUser({ cpf })
  if (Either.isLeft(result)) {
    return { valid: false, message: result.left.message }
  }
  const user: User = result.right
  return { valid: true, cpf: user.cpf.value, masked: user.cpf.mask() }
}

// Testa um CPF válido e um CPF com dígito verificador inválido.
console.log(run('906.259.666-51')) // -> { valid: true, cpf: '90625966651', masked: '906.259.666-51' }
console.log(run('906.259.666-52')) // -> { valid: false, message: '{ readonly cpf: ({ string | filter } <-> CPF) }\n└─ ["cpf"]\n   └─ ({ string | filter } <-> CPF)\n      └─ Encoded side transformation failure\n         └─ CPF inválido' }
